# Project OSO: Smart Classroom Monitoring

An IoT system that measures temperature, humidity and noise levels in classrooms and shows them live on a floor map, so students can find a comfortable place to study and facility staff can see how rooms are used.

Built as a four-person team project for the HBO-ICT programme at the Amsterdam University of Applied Sciences (2024).

## Architecture

```
ESP32 sensor hubs ──MQTT over WSS──▶ nginx ──▶ Mosquitto ◀──MQTT over WSS── Rust connector ──▶ MariaDB
                                                   ▲
                    React dashboard ──MQTT over WSS┘
```

1. Each **sensor hub** (ESP32-S3 with a DHT11 and a KY-038 sound sensor) averages its readings and publishes them to the `measurement` topic.
2. **nginx** terminates TLS and proxies WebSocket traffic to the **Mosquitto** broker.
3. The **Rust connector** subscribes to the broker, stores measurements in **MariaDB** and answers data requests from the dashboard (`db/req/latest`, `db/req/add_sensor`).
4. The **React dashboard** shows the latest readings per room on a floor map, with an admin view for registering sensors.

## Tech stack

| Layer | Technology |
|---|---|
| Firmware | C++ (Arduino), ESP32-S3, DHT11, KY-038 |
| Messaging | MQTT (Mosquitto) over secure WebSockets, nginx |
| Server | Rust: tokio, rumqttc, mysql_async |
| Database | MariaDB |
| Web | React, TypeScript, Vite, MQTT.js |

## Repository layout

| Path | Contents |
|---|---|
| `arduino/sensorFirmwareV3/` | Sensor hub firmware |
| `server/` | Rust MQTT-to-MariaDB connector |
| `web/` | Dashboard |
| `docs/` | Architecture, hardware and setup documentation |

## Configuration

Credentials and server addresses have been replaced with `YOUR_*` placeholders. Fill them in before running:

- `arduino/sensorFirmwareV3/sensorFirmwareV3.ino` and `connectionHandler.cpp`: WiFi network, server address, MQTT login
- `server/src/main.rs`: database password, server address, MQTT login
- `web/src/js/MqttClient.ts` and `ConnectionOptions.ts`: server address, MQTT login
- `web/src/Login.tsx`: admin code

The connector embeds its TLS certificates at compile time from an `ssl/` directory next to the repository (`ssl.crt` and the CA certificate `hva.crt`).

## Running

```bash
# Dashboard
cd web && npm install && npm run dev

# Connector
cd server && cargo run --release
```

Flash the firmware with the Arduino IDE; see [Sensor hub module](docs/sensor/sensorhubModule.md).

## Documentation

- [Architecture](docs/architecture.md) and [requirements](docs/requirements.md)
- Sensor hub: [hardware](docs/sensor/sensorhubModule.md), [firmware](docs/sensor/technical_documentation.md), [sensor selection](docs/sensor/decision_proces.md)
- Server: [connector](docs/server/connector.md), [database](docs/server/database_refactor.md), [MQTT broker](docs/server/mqtt.md)
- Web: [MQTT connection](docs/website/mqtt_connection_website.md)
- Setup: [nginx](docs/setup/nginx.md), [MariaDB](docs/setup/mariadb.md), [React + TypeScript](docs/setup/react_ts.md)
