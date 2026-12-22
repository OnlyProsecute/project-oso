# Sensor Data Collection and Transmission Documentation

This document provides an overview of a program designed to collect environmental data using different sensors in combination with an ESP32. The collected data is averaged over time and sent at predefined intervals. The ESP32 attempts to connect to a Wi-Fi network using the WiFiMulti library for flexibility in network management.

## Dependencies

- `WiFiMulti.h`: Enables the ESP32 to connect to multiple WiFi networks.
- `DHT.h`: Library for interfacing with DHT humidity and temperature sensors.
- `WebSocketsClient.h`: A library for communicating with websockets.
- `MQTTPubSubClient.h`: A library for handling an MQTT connection.

## Program Structure

### Global Definitions and Instances

- **DHT Sensor Setup**: Defines the pin connected to the DHT sensor (`DHTPIN`) and specifies the type of DHT sensor used (`DHTTYPE`).
- **SensorData Class**: Manages the collection, averaging, and transmission of sensor data.

### Classes

#### Connection Handler Class
  
  We created the Connection Handler so the ESP can connect to different networks without having to be reflashed. It also maintains the connection to the MQTT broker. This makes adding and changing connections easy: the class only needs the credentials of a WiFi network and the address of the MQTT server, and handles everything else.

```mermaid
classDiagram
  class ConnectionHandler {
    +ConnectionHandler(server: const char*, port: int, url: const char*)
    +addWiFi(ssid: const char*, password: const char*)
    +connect()
    +sendData(temperature: float, humidity: float, volume: float)
    +update()
    -awaitWifi()
    -awaitBroker()
    -wifi: WiFiMulti
    -websocket: WebSocketsClient
    -mqtt: MQTTPubSubClient
    -server: const char*
    -url: const char*
    -port: int
  }

    ConnectionHandler --|> WiFiMulti : uses
    ConnectionHandler --|> WebSocketsClient : uses
    ConnectionHandler --|> MQTTPubSubClient : uses
    MQTTPubSubClient --|> WebSocketsClient : uses
    WebSocketsClient --|> WiFiMulti : uses
```

- **Private properties**:
  - `WiFiMulti`: Enables the wifi connection.
  - `WebSocketsClient`: Enables the secure connection over websocket.
  - `MQTTPubSubClient`: Enables the sending and recieving of MQTT messages.
  - `server`, `url` and `port`: Establishes the server address and port with which the program communicates.

- **Public Methods**:
  - `ConnectionHandler`: Constructor initializes `server`, `url` and `port`.
  - `addWiFi`: Saves a wifi credentials for estableshing a wifi connection.
  - `connect`: Establishes all the necessary connections to communicate with MQTT.
  - `sendData`: Transmits data to the MQTT broker.

- **Private Methods**:
  - `awaitWifi`: Waits for the wifi connection to become available.
  - `awaitBroker`: Waits for the MQTT connection to become available.


#### Sensor Handler Class

  We created the Sensor Handler so the ESP produces reliable measurements. It takes multiple readings and averages them, and the interval between measurements is configurable.

```mermaid
  classDiagram
    class SensorHandler {
        -float temperatureSum
        -float humiditySum
        -float volumeSum
        -int count
        -unsigned long lastSendTime
        -unsigned long lastMeasureTime
        -unsigned long measurementInterval
        -unsigned long sendInterval
        +SensorHandler() 
        +update() void
        -measure() void
        -send() void
    }

  SensorHandler --|> DHT : uses
```

- **Private properties**:
  - `temperatureSum`, `humiditySum` and `volumeSum`: Accumulate respective sensor readings for averaging.
  - `count`: Tracks the number of readings taken.
  - `lastSendTime` and `lastMeasureTime`: Track the last times data was sent and measured, respectively.
  - `measurementInterval` and `sendInterval`: Control how often measurements are taken and sent.

- **Public Methods**:
  - `SensorHandler()`: Constructor initializes `lastMeasureTime`.
  - `update()`: Checks if it's time to measure or send data.

- **Private Methods**:
  - `measure()`: Takes a new measurement and updates sums and counts.
  - `send()`: Calculates averages, resets counters, and prints the data.

### Main Program Flow

- #### Flowchart

  ```mermaid
  flowchart LR
      A[Start ESP32] --> B{Connect to WiFi}
      B -- Success --> C[Running]
      B -- Fail --> D[Reset ESP32]
      D --> B
      C --> E{10 Seconds Elapsed?}
      E -- Yes --> F[Measure metrics]
      E -- No --> C
      F --> G{5 Minutes Elapsed?}
      G -- Yes --> H[Calculate & Send Averages to database]
      G -- No --> C
      H --> C
  ```

  - **Setup**:
    - Initializes serial communication for debugging output.
    - Adds WiFi networks to the `wifiMulti` instance for connection attempts.
    - Initializes the DHT sensor.

  - **Loop**:
    - Attempts to connect to WiFi, retrying every second if not connected.
    - Once connected, it periodically checks and sends sensor data by calling `sensorData.update()`.

- #### Usage

1. **Serial Monitor**: Open the serial monitor to view debug messages, including connection status, sensor readings, and average temperature and humidity.

2. **Customization**:
   - Modify `measurementInterval` and `sendInterval` to adjust how often readings are taken and data is sent.
   - Add or modify WiFi networks in `setup()` for different environments.

3. **Deployment**: After uploading the code to the ESP32, place the device within range of the configured WiFi networks and in a location where it can accurately measure environmental conditions.