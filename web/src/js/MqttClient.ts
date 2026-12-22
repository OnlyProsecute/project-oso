import mqtt, { MqttClient as MQTTClient } from "mqtt";
import { Buffer } from "buffer";
import { ConnectionOptions } from "./ConnectionOptions";

/**
 * Represents an MQTT client.
 */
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
        document.addEventListener('db_add_sensor', this.addSensor.bind(this) as EventListener);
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

  /**
   * Subscribes to a topic.
   * @param topic - The topic to subscribe to.
   */
  subscribeToTopic(topic: string): void {
    console.log(`Subscribing to topic: ${topic}`);
    this.client.subscribe(topic, { qos: 2 });
  }

  /**
   * Publishes a message to a topic.
   * @param topic - The topic to publish to.
   * @param message - The message to publish.
   */
  publishToTopic(topic: string, message: Buffer): void {
    console.log(`Publishing to topic: ${topic}`);
    this.client.publish(topic, message, { qos: 2 });
  }

  private addSensor(event: CustomEvent<any>) {
    const data = new DataView(new ArrayBuffer(11));

    const macBytes = (event.detail.mac as string).split(':').map(hex => parseInt(hex, 16));
    for (let i = 0; i < 6; i++) {
      data.setUint8(i, macBytes[i]);
    }
    data.setString(6, (event.detail.location as string).substring(0, 5));
  
    const buffer = Buffer.from(data.buffer);
    this.publishToTopic('db/req/add_sensor', buffer);
  }

  /**
   * Handles a received message.
   * @param topic - The topic the message was received on.
   * @param message - The received message.
   */
  private handleMessage(topic: string, message: Buffer): void {
    console.log(`Received Message on topic: ${topic}`);
    const data = new DataView(message.buffer.slice(message.byteOffset, message.byteOffset + message.byteLength));

    switch (topic) { 
      case 'db/res/latest': 
        const packet_id = data.getUint32(0, true);
        for (let offset = 4; offset < data.byteLength; offset += 22) {
          const location = data.getString(offset, 5);
          const timestamp = data.getBigInt64(offset + 5, true);
          const nanoseconds = data.getUint32(offset + 13, true);
          const sensor_id = data.getUint8(offset + 17);
          const sensor_value = data.getFloat32(offset + 18, true);

          const event = new CustomEvent("db_latest", { detail: {
            packet_id: packet_id,
            location: location,
            timestamp: timestamp,
            nanoseconds: nanoseconds,
            sensor_id: sensor_id,
            sensor_value: sensor_value
          }});
          document.dispatchEvent(event);
        }
        break;
      case 'db/res/measurement':
          const location = data.getString(0, 5);
          const temperature = data.getFloat32(5, true);
          const humidity = data.getFloat32(9, true);
          const volume = data.getFloat32(13, true);

          const event = new CustomEvent("db_measurement", { detail: {
            location: location,
            temperature: temperature,
            humidity: humidity,
            volume: volume
          }});
          document.dispatchEvent(event);
      break;
      default: break;
    }

  }
}