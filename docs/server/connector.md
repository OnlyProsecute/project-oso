## Overview

The MQTT-Database Connector is an asynchronous application, developed in Rust, that acts as an intermediary between the sensor hub and database. It uses MQTT for receiving sensor data and subsequently stores this data in the database. Additionally, it can query stored measurement data and send it via MQTT to interested clients.

## Table of Contents

1. [Overview](#overview)
2. [System Requirements](#system-requirements)
3. [External Dependencies](#external-dependencies)
4. [Architecture](#architecture)
   - [MQTTClient](#mqttclient)
   - [Handlers](#handlers)
5. [Database Interactions](#database-interactions)
6. [Security](#security)
7. [Usage](#usage)

## System Requirements

- Rust programming language and Cargo package manager.
- Access to an MQTT broker that supports WSS (WebSocket Secure).

## External Dependencies

The application utilizes several external crates, including:

- `rumqttc` for MQTT communication.
- `mysql_async` for asynchronous interaction with the database.
- `log` and `env_logger` for logging.
- `tokio` as an asynchronous runtime.

## Architecture

- ### MQTTClient

    Responsible for establishing a connection with an MQTT broker and subscribing to predefined topics. It handles incoming messages by forwarding them to the appropriate handlers.

    - #### Initialization

        MQTTClient is initialized with MQTT connection options, including the broker's URL, port, username, and password. TLS configuration is also set here for secure communication.

        ```rust 
        let mut mqtt_options = MqttOptions::new("mqtt-db-connector", "wss://broker.url/mqtt", 8883);
        // Use WebSocket Secure (WSS) with Rustls for TLS
        mqtt_options.set_transport(Transport::Wss(TlsConfiguration::Rustls(config))); 
        // Set authentication credentials
        mqtt_options.set_credentials("username", "password");
         // Set keep-alive interval to 5 seconds 
        mqtt_options.set_keep_alive(Duration::from_secs(5));

        // Create MQTT client with the configured options and database connection
        let mut client = MQTTClient::new(mqtt_options, db);
        ```

    - #### Message Processing

        Incoming messages on subscribed topics are processed in the `handle_packet` function. This function determines the nature of the message (e.g., measurement data or a data retrieval request) and routes it to the respective handler.

        ```rust 
        pub async fn handle_measurement(payload: &[u8], size: usize, db: Arc<Pool>) -> Result<Option<Payload>, ConnectorError> {
            // Ensure payload is of expected size
            if size != 12 {
                return Err(ConnectorError::PayloadInvalidSize { expected: 12, found: size });
            }
            // Process and store the measurement data
            ...
        }
        ```

- ### Handlers

    - #### handle_measurement

        Convert incoming measurement data to `f32` and store in the database:

        ```rust
        pub async fn handle_measurement(payload: &[u8], size: usize, db: Arc<Pool>) -> Result<Option<Payload>, ConnectorError> {
            // Return an error if payload size doesn't match expected 12 bytes
            if size != 12 {
                return Err(ConnectorError::PayloadInvalidSize { expected: 12, found: size });
            }

            // Extract temperature, humidity, and volume from payload
            let temperature = get_float(&payload[0..4])?;

            // Log measurements
            info!("Temperature: {}, Humidity: {}, Volume: {}", temperature, humidity, volume);

            // Insert measurements into database
            db.get_conn().await?
                .execute(
                    "INSERT INTO sensorData (Temperature, Humidity, Volume) VALUES (?, ?, ?)",
                    (temperature, humidity, volume),
                ).await?;

            Ok(None)
        }

        ```

    - #### retrieve_measurement

        Fetch measurement data from database and send via MQTT:

        ```rust
        pub async fn retrieve_measurement(_payload: &[u8], _size: usize, db: Arc<Pool>) -> Result<Option<Payload>, ConnectorError> {
            info!("Retrieving measurements");

            // Define your query here to fetch the required measurements from the database

            let mut payload: Vec<u8> = Vec::new();
            // Iterate over the result set and construct the payload from the temperature, humidity, and volume data
            result.iter().for_each(|(temperature, humidity, volume)| {
                // Add each measurement to the payload
            });

            info!("Sending measurements");
            // Return the constructed payload to be sent over MQTT
            Ok(Some(Payload {
                // Populate the Payload struct with the necessary information before sending
            }))
        }
        ```
        
- ### Database Interactions

    The application uses `mysql_async` for asynchronously executing queries and interactions with the MySQL database. This ensures efficient data storage and retrieval without blocking the asynchronous execution.
    
    ```rust
    async fn fetch_data() {
        let query_result = "SELECT * FROM sensor_data".to_string();
        println!("Query result: {}", query_result);
    }
    ```

## Security

TLS security is configured by loading the necessary certificates and setting up the `ClientConfig` with these certificates.

- `Loading Certificates: ` Certificates are loaded from files.

    ```rust
    let cert = include_bytes!("../../../ssl/ssl.crt");
    let ca = include_bytes!("../../../ssl/hva.crt");
    ```

- `Combining Certificates`: The loaded certificates are combined into a single Vec<u8> to facilitate parsing. This step prepares the certificates in a format suitable for further processing.
    ```rust
    let mut combined = Vec::new();
    combined.extend_from_slice(cert);
    combined.extend_from_slice(ca);
    ```

- `Parsing Certificates:` The combined certificates are parsed using rustls_pemfile::certs. This parsing transforms the byte representation into a list of CertificateDer, a format compatible with rustls, enabling the library to process and utilize the certificates.
    ```rust
    let mut reader = BufReader::new(&combined[..]);
    let certs: Vec<CertificateDer<'static>> = rustls_pemfile::certs(&mut reader)...;
    ```

- `Root Cert Store:` A RootCertStore is instantiated and populated with the parsed certificates. The RootCertStore contains the certificates that the client trusts.
    ```rust
    let mut root_store = RootCertStore::empty();
    for cert in certs {
        root_store.add(cert).unwrap();
    }
    ```

- `Client Configuration:` The MQTT client's TLS settings are defined by creating a ClientConfig with the root certificates. This configuration specifies that the client does not use client authentication.
    ```rust
    let config =  Arc::new(ClientConfig::builder()
    .with_root_certificates(root_store)
    .with_no_client_auth());
    ```

- `Applying TLS Configuration to MQTT Options:` The TLS configuration is applied to the MQTT client through the MQTT options, specifying the use of TLS in the connection with the broker.
    ```rust
    mqtt_options.set_transport(Transport::Wss(TlsConfiguration::Rustls(config)));
    ```

## Usage

- ### Configuration

    **MQTT Options:** Configure the `MqttOptions` with your MQTT broker's URL, port, username, and password.
    **Database URL:** Set the URL for your MySQL database in the form `mysql://user:password@host/database`.

- ### Execution

    Run the application by using the appropriate command in the terminal. The application will automatically subscribe to the defined topics and start processing incoming messages.

    - For development : Use the `cargo run` command.
    - For release : Build the application using `cargo build --release` then run the executable.