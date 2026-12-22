use log::{info, warn};
use rumqttc::tokio_rustls::rustls::pki_types::CertificateDer;
use rumqttc::tokio_rustls::rustls::{ClientConfig, RootCertStore};
use rumqttc::{AsyncClient, ClientError, Event, EventLoop, MqttOptions, Packet, Publish, TlsConfiguration, Transport};
use mysql_async::Pool;
use std::error::Error;
use std::io::BufReader;
use std::sync::Arc;
use std::time::Duration;

mod handlers;
use handlers::{handle_measurement, retrieve_latest_measurement, handle_add_sensor};

mod errors;
use errors::ConnectorError;

pub struct Payload {
    topic: String,
    payload: Vec<u8>,
    qos: rumqttc::QoS,
    retain: bool,
}

async fn handle_packet(packet: Publish, db: Arc<Pool>, client: AsyncClient) -> () {
    let result = match packet.topic.as_str() {
        "measurement" => handle_measurement(&packet.payload, packet.payload.len(), db).await,
        "db/req/latest" => retrieve_latest_measurement(&packet.payload, packet.payload.len(), db).await,
        "db/req/add_sensor" => handle_add_sensor(&packet.payload, packet.payload.len(), db).await,
        _ => Err(ConnectorError::UnknownTopic),
    };

    let result: Result<(), ConnectorError> = match result {
        Ok(Some(payload)) => client.publish(payload.topic, payload.qos, payload.retain, payload.payload).await.map_err(|e| ConnectorError::from(e)),
        Err(e) => Err(e),
        _ => Ok(())
    };

    if let Err(e) = result {
        warn!("Error occurred: {:?}", e);
        warn!("Caused by: {:?}", e.source());
    }
}

struct MQTTClient {
    client: AsyncClient,
    event_loop: EventLoop,
    db: Arc<Pool>,
}

/// Represents an MQTT client.
impl MQTTClient {
    /// Creates a new MQTTClient instance.
    ///
    /// # Arguments
    ///
    /// * `mqtt_options` - The MQTT options for configuring the client.
    /// * `db` - The database connection pool.
    ///
    /// # Returns
    ///
    /// A new MQTTClient instance.
    fn new(mqtt_options: MqttOptions, db: Arc<Pool>) -> Self {
        let (client, event_loop) = AsyncClient::new(mqtt_options, 10);
        Self { client, event_loop, db }
    }

    /// Subscribes to a specific topic.
    ///
    /// # Arguments
    ///
    /// * `topic` - The topic to subscribe to.
    ///
    /// # Returns
    ///
    /// A `Result` indicating success or failure.
    async fn subscribe(&mut self, topic: &str) -> Result<(), ClientError> {
        self.client.subscribe(topic, rumqttc::QoS::ExactlyOnce).await
    }

    /// Runs the MQTT client event loop.
    ///
    /// # Returns
    ///
    /// A `Result` indicating success or an error implementing the `Error` trait.
    async fn run(&mut self) -> Result<(), Box<dyn Error>> {
        loop {
            let notification = self.event_loop.poll().await?;
            info!("Received notification: {:?}", notification);
            match notification {
                Event::Incoming(Packet::Publish(msg)) => {
                    info!("Received message: {:?}", msg.topic.clone());
                    let db = self.db.clone();
                    tokio::spawn(handle_packet(msg, db, self.client.clone()));
                },
                _ => {}
            }
        }
    }
}

#[tokio::main(flavor = "multi_thread")] // This attribute is used to run the async main function
async fn main() -> Result<(), Box<dyn Error>> {
    env_logger::builder().filter_level(log::LevelFilter::Debug).init();

    let url = "mysql://connector:YOUR_DB_PASSWORD@localhost/oso_data";
    let db = Arc::new(Pool::new(url));

    let cert = include_bytes!("../../../ssl/ssl.crt");
    let ca = include_bytes!("../../../ssl/hva.crt");

    let mut combined = Vec::new();
    combined.extend_from_slice(cert);
    combined.extend_from_slice(ca);

    let mut reader = BufReader::new(&combined[..]);
    let certs: Vec<CertificateDer<'static>> = rustls_pemfile::certs(&mut reader).collect::<Result<Vec<CertificateDer<'static>>, _>>()?;

    let mut root_store = RootCertStore::empty();
    for cert in certs {
        root_store.add(cert).unwrap();
    }

    info!("Root store size: {}", root_store.roots.len());

    let config =  Arc::new(ClientConfig::builder()
    .with_root_certificates(root_store)
    .with_no_client_auth());

    let mut mqtt_options = MqttOptions::new("mqtt-db-connector", "wss://YOUR_SERVER_IP/mqtt", 80);
    mqtt_options.set_transport(Transport::Wss(TlsConfiguration::Rustls(config)));
    mqtt_options.set_credentials("YOUR_MQTT_USERNAME", "YOUR_MQTT_PASSWORD");
    mqtt_options.set_keep_alive(Duration::from_secs(5));

    let mut client = MQTTClient::new(mqtt_options, db);
    
    client.subscribe("measurement").await?;
    client.subscribe("db/req/latest").await?;
    client.subscribe("db/req/add_sensor").await?;

    client.run().await?;
    Ok(())
}
