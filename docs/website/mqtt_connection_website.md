# MQTT Connection on the Website

This document provides a comprehensive guide on how the website establishes a connection with the MQTT (Message Queuing Telemetry Transport) broker. MQTT is a lightweight messaging protocol that is often used for data transmission in IoT (Internet of Things) scenarios.

We will delve into the specifics of how the website interacts with the MQTT broker, including the connection process, data transmission, and the subsequent display of this data to the user. This guide aims to provide a clear understanding of the underlying mechanisms that enable seamless data flow from the MQTT broker to the user interface.

- [MQTT Connection on the Website](#mqtt-connection-on-the-website)
  - [Understanding MQTT](#understanding-mqtt)
  - [Installing / Setting up the MQTT Broker](#installing--setting-up-the-mqtt-broker)
  - [Establishing MQTT Connection from the Website](#establishing-mqtt-connection-from-the-website)
  - [Subscribing to Topics](#subscribing-to-topics)
  - [Publishing Messages](#publishing-messages)
  - [Handling Incoming Messages](#handling-incoming-messages)
  - [Displaying Data to the User](#displaying-data-to-the-user)
  - [Conclusion](#conclusion)

## Understanding MQTT

## Installing / Setting up the MQTT Broker

This is actually in another document [MQTT](../server/mqtt.md). This will tell you how to install and configure the broker. We are using MQTT over WebSockets to get data from the Broker to the Website.

## Establishing MQTT Connection from the Website

To establish an MQTT connection from the Website, we are using a library called [MQTT](https://github.com/mqttjs/MQTT.js), which is a client library for the MQTT protocol, written in JavaScript for node.js and the browser. It allows us to easily make a connection with a MQTT client via Websockets. There are two classes of our own that implement this library; ``ConnectionOptions`` and ``MqttClient``.

```ts
export class ConnectionOptions implements IClientOptions {
  keepalive: number = 5;
  clientId: string = 'mqttjs_' + Math.random().toString(16);
  protocolId: "MQTT" | "MQIsdp" | undefined = 'MQTT';
  protocolVersion: 4 | 5 | 3 | undefined = 4;
  clean: boolean = true;
  reconnectPeriod: number = 10000;
  connectTimeout: number = 30 * 1000;
  username: string = 'redacted';
  password: string = 'redacted';
}
```

Above is the ``ConnectionOptions`` class. It uses inheritance from the library to save all the settings. These settings are all necessary for a succesfull connection with the WebSocket. It creates a clientId, which is something that every MQTT client has.

Below is the constructor of the ``MqttClient`` class. It uses private fields (``client``, ``host``, and ``options``) which are used in the methods from the class. This is encapsulation! Furthermore, the class features an instance method, which is called on creation. This function connects to the WebSocket and handles any errors, disconnects and relays incoming messages to our handleMessage method.

```ts
export class MqttClient {
  private client: MQTTClient = {} as MQTTClient;
  private host: string = 'wss://YOUR_SERVER_IP/mqtt';
  private options: ConnectionOptions = new ConnectionOptions();

  /**
   * Connects the MQTT client to the broker.
   * @returns A promise that resolves when the client is connected.
   */
  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.client = mqtt.connect(this.host, this.options);

      this.client.on('connect', () => {
        console.log(`Client connected: ${this.options.clientId}`);
        document.addEventListener('db_add_sensor', this.addSensor as EventListener);
        resolve();
      });

      this.client.on('message', (topic, message) => {
        this.handleMessage(topic, message);
      });

      this.client.on('error', (err) => {
        console.log('Connection error: ', err);
        this.client.end();
        reject(err);
      });

      this.client.on('reconnect', () => {
        console.log('Client is trying to reconnect');
      });

      this.client.on('close', () => {
        console.log('Connection closed');
      });
    });
  }

  // ... rest of the MqttClient class code ...
}
```

## Subscribing to Topics

To subscribe to topics, we use this method. It subscribes to a provided topic with a QoS (Quality Of Service) of 2 (which is Exactly Once), since that's what we decided on as a team. It also logs this to the console.

```ts
  /**
   * Subscribes to a topic.
   * @param topic - The topic to subscribe to.
   */
  subscribeToTopic(topic: string): void {
    console.log(`Subscribing to topic: ${topic}`);
    this.client.subscribe(topic, { qos: 2 });
  }
```

## Publishing Messages

This function publishes messages. It does this by calling the ``client.publish`` function from the ``MQTT`` library. This publishes a message in a specified topic, again with a QoS of 2.

```ts
  /**
   * Publishes a message to a topic.
   * @param topic - The topic to publish to.
   * @param message - The message to publish.
   */
  publishToTopic(topic: string, message: Buffer): void {
    console.log(`Publishing to topic: ${topic}`);
    this.client.publish(topic, message, { qos: 2 });
  }
```

## Handling Incoming Messages

The `handleMessage` method is responsible for processing incoming messages from the MQTT broker. It takes two parameters: the `topic` on which the message was received, and the `message` itself, which is a Buffer. The method first logs the topic of the received message, then creates a DataView from the message buffer.

The method then uses a switch statement to handle messages based on their topic. If the topic is 'db/res/latest', it reads various pieces of data from the message, including packet ID, location, timestamp, nanoseconds, sensor ID, and sensor value. It then creates a new CustomEvent with these data and dispatches it.

If the topic is 'db/res/measurement', it reads the location, temperature, humidity, and volume from the message, creates a new CustomEvent with these data, and dispatches it.

This method demonstrates how to handle binary data in JavaScript and how to use the CustomEvent interface to create and dispatch custom events. This allows other parts of the application to listen for these events and react accordingly, providing a way to handle real-time data updates from the MQTT broker.

Here are some code snippets from the `handleMessage` method:

1. **Creating a DataView from the message buffer:**

    ```ts
    const data = new DataView(message.buffer.slice(message.byteOffset, message.byteOffset + message.byteLength));
    ```

2. **Switch statement to handle messages based on their topic:**

    ```ts
    switch (topic) { 
      case 'db/res/latest': 
        // ...
        break;
      case 'db/res/measurement':
        // ...
        break;
      default: break;
    }
    ```

3. **Reading data from the message and creating a new CustomEvent for 'db/res/latest' topic:**

    ```ts
    const packet_id = data.getUint32(0, true);
    // ...
    const event = new CustomEvent("db_latest", { detail: {
      packet_id: packet_id,
      // ...
    }});
    document.dispatchEvent(event);
    ```

4. **Reading data from the message and creating a new CustomEvent for 'db/res/measurement' topic:**

    ```ts
    const location = data.getString(0, 5);
    // ...
    const event = new CustomEvent("db_measurement", { detail: {
      location: location,
      // ...
    }});
    document.dispatchEvent(event);
    ```

## Displaying Data to the User

The sensor data is displayed in the `SensorDataBlock` component using the following steps:

1. **Contexts**: The `SensorDataBlock` component uses three contexts: `AuthContext`, `NavigationContext`, and `SensorContext`. These contexts provide the necessary data and functions to the component.

    ```tsx
    import { useAuth } from '../contexts/AuthContext';
    import { useNavigation } from '../contexts/NavigationContext';
    import { useSensorData } from '../contexts/SensorContext';
    ```

2. **Data Extraction**: The `isLoggedIn` status from `AuthContext`, the `currentPath` from `NavigationContext`, and the `espData` from `SensorContext` are extracted using the respective hooks.

    ```tsx
    const { currentPath } = useNavigation();
    const { isLoggedIn } = useAuth();
    const { espData } = useSensorData();
    ```

3. **Conditional Styling**: The `containerClass` is conditionally set based on whether the user is logged in and the current path is '/admin'.

    ```tsx
    const containerClass = `sensor-data-background ${isLoggedIn && currentPath === '/admin' ? 'admin-extra' : ''}`;
    ```

4. **Rendering**: The `SensorDataBlock` component renders a `div` with the `containerClass`. If `espData` is empty, it displays a message "No Sensors found". Otherwise, it maps over the `espData` and for each entry, it renders a `SensorData` component with the `Location`, `Temperature`, and `Humidity` props.

    ```tsx
    return (
      <div className={containerClass}>
        {espData.size === 0 ? <h2>No Sensors found</h2> : null}
        {Array.from(espData).map(([key, data]) => (
          <SensorData key={key} Location={key} Temperature={data.temperature} Humidity={data.humidity} />
        ))}
      </div>
    );
    ```

5. **SensorData Component**: The `SensorData` component is a functional component that takes `Location`, `Temperature`, and `Humidity` as props and renders them in a `div`.

    ```tsx
    function SensorData({ Location, Temperature, Humidity }: SensorDataProps) {
      return (
        <div className="sensor-data-block">
          <h2>ROOM <br></br>{Location}</h2>
          // ...
        </div>
      );
    }
    ```

This is how the sensor data gets displayed in the `SensorDataBlock` component.

## Conclusion

In conclusion, this document has provided a detailed guide on how our website establishes a connection with the MQTT broker, and how it handles data transmission and display. We've discussed the use of the MQTT.js library and our custom classes, `ConnectionOptions` and `MqttClient`, to facilitate this process. We've also touched on the topic of subscribing to topics, publishing messages, and handling incoming messages. This guide should provide a clear understanding of the underlying mechanisms that enable seamless data flow from the MQTT broker to the user interface. As we continue to develop and refine our system, we aim to improve the efficiency and reliability of our MQTT connection, ensuring a robust and responsive user experience.
