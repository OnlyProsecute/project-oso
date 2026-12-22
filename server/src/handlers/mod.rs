use std::sync::Arc;
use chrono::NaiveDateTime;
use log::info;
use mysql_async::{params, Pool};
use mysql_async::prelude::*;

use crate::errors::ConnectorError;
use crate::Payload;

fn get_float(payload: &[u8]) -> Result<f32, ConnectorError> {
    let float_bytes: [u8; 4] = payload.try_into()?;
    Ok(f32::from_le_bytes(float_bytes))
}

fn get_mac(payload: &[u8])-> Result<[u8; 6], ConnectorError> {
    let mac_byte: [u8; 6] = payload.try_into()?;
    Ok(mac_byte)
}

pub async fn handle_measurement(payload: &[u8], size: usize, db: Arc<Pool>) -> Result<Option<Payload>, ConnectorError> {
    if size != 18 {
        return Err(ConnectorError::PayloadInvalidSize { expected: 18, found: size });
    }

    let mac = get_mac(&payload[0..6])?;
    let temperature = get_float(&payload[6..10])?;
    let humidity = get_float(&payload[10..14])?;
    let volume = get_float(&payload[14..18])?;

    info!("Received measurement from {:02X}:{:02X}:{:02X}:{:02X}:{:02X}:{:02X}", mac[0], mac[1], mac[2], mac[3], mac[4], mac[5]);

    let mut conn = db.get_conn().await?;

    let sensorhub: Option<(u8, i32)> = "SELECT id, location_id FROM sensorhub WHERE mac = :mac".with(params! {
        "mac" => mac,
    }).first(&mut conn).await?;

    let location: Option<String> = match sensorhub {
        Some((sensorhub_id, location_id)) => {
            "INSERT INTO data_frame (sensorhub_id, location_id, read_time) VALUES (:sensorhub_id, :location_id, NOW())".with(params! {
                "sensorhub_id" => sensorhub_id,
                "location_id" => location_id,
            }).ignore(&mut conn).await?;

            match conn.last_insert_id() {
                Some(frame_id) => {
                    for (sensor_type, measurement) in [(1, temperature), (2, humidity), (3, volume)].iter() {
                        "INSERT INTO sensor_data (frame_id, type, value) VALUES (:frame_id, :type, :value)".with(params! {
                            "frame_id" => frame_id,
                            "type" => sensor_type,
                            "value" => measurement,
                        }).ignore(&mut conn).await?;
                    }

                    "SELECT name FROM location WHERE id = :id".with(params! {
                        "id" => location_id,
                    }).first(&mut conn).await?
                },
                None => None
            }
        },
        None => None
    };

    let ret: Option<Payload> = match location {
        Some(location) => {
            let mut r_payload: Vec<u8> = Vec::new();
            r_payload.extend_from_slice(location.as_bytes());
            r_payload.extend_from_slice(&temperature.to_le_bytes());
            r_payload.extend_from_slice(&humidity.to_le_bytes());
            r_payload.extend_from_slice(&volume.to_le_bytes());

            Some(Payload {
                topic: "db/res/measurement".to_string(),
                payload: r_payload,
                qos: rumqttc::QoS::ExactlyOnce,
                retain: false,
            })
        },
        None => None
    };

    Ok(ret)
}

pub async fn handle_add_sensor(payload: &[u8], size: usize, db: Arc<Pool>) -> Result<Option<Payload>, ConnectorError> {
    if size != 11 {
        return Err(ConnectorError::PayloadInvalidSize { expected: 11, found: size });
    }

    let mac = get_mac(&payload[0..6])?;
    let location = String::from_utf8(payload[6..size].to_vec())?;

    info!("Received request to add sensor {:02X}:{:02X}:{:02X}:{:02X}:{:02X}:{:02X} to location {}", mac[0], mac[1], mac[2], mac[3], mac[4], mac[5], location);

    let mut conn = db.get_conn().await?;

    let location_id: Option<u32> = "SELECT id FROM location WHERE name = :name".with(params! {
        "name" => &location,
    }).first(&mut conn).await?;

    let location_id: u32 = match location_id {
        Some(id) => id,
        None => {
            info!("Location {} not found, creating new location", location);

            "INSERT INTO location (name) VALUES (:name)".with(params! {
                "name" => &location,
            }).ignore(&mut conn).await?;

            match conn.last_insert_id() {
                Some(id) => id as u32,
                None => return Err(ConnectorError::InsertFailed)
            }
        }
    };

    info!("Location ID: {}", location_id);

    "INSERT INTO sensorhub (mac, location_id, last_startup) VALUES (:mac, :location, NOW()) ON DUPLICATE KEY UPDATE location_id = :location".with(
        params! {
            "mac" => mac,
            "location" => location_id,
        }
    ).ignore(&mut conn).await?;

    info!("Sensor added to location");

    Ok(None)
}

pub async fn retrieve_latest_measurement(payload: &[u8], _size: usize, db: Arc<Pool>) -> Result<Option<Payload>, ConnectorError> {
    let mut conn = db.get_conn().await?;

    let result: Vec<(String, NaiveDateTime, u8, f32)> = "SELECT l.name, df.read_time, sd.type, sd.value FROM location l JOIN data_frame df ON l.id = df.location_id JOIN sensor_data sd ON df.id = sd.frame_id WHERE df.read_time = (   SELECT MAX(df2.read_time)   FROM data_frame df2   WHERE df2.location_id = l.id )".map(&mut conn, |(l, r, n, v)| (l, r, n, v)).await?;

    let mut r_payload: Vec<u8> = Vec::new();

    r_payload.extend_from_slice(payload);
    result.iter().for_each(|(location, read_time, sensor_name, sensor_value)| {
        r_payload.extend_from_slice(location.as_bytes());
        r_payload.extend_from_slice(&read_time.and_utc().timestamp().to_le_bytes());
        r_payload.extend_from_slice(&read_time.and_utc().timestamp_subsec_nanos().to_le_bytes());
        r_payload.push(*sensor_name);
        r_payload.extend_from_slice(&sensor_value.to_le_bytes());
    });

    Ok(Some(Payload {
        topic: "db/res/latest".to_string(),
        payload: r_payload,
        qos: rumqttc::QoS::ExactlyOnce,
        retain: false,
    }))
}
