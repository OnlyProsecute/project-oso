import { IClientOptions } from "mqtt";

/**
 * `ConnectionOptions` class implements the `IClientOptions` interface from the MQTT.js library.
 * This class is used to configure the options for the MQTT client connection.
 */
export class ConnectionOptions implements IClientOptions {
  keepalive: number = 5;
  clientId: string = 'mqttjs_' + Math.random().toString(16);
  protocolId: "MQTT" | "MQIsdp" | undefined = 'MQTT';
  protocolVersion: 4 | 5 | 3 | undefined = 4;
  clean: boolean = true;
  reconnectPeriod: number = 10000;
  connectTimeout: number = 30 * 1000;
  username: string = 'YOUR_MQTT_USERNAME';
  password: string = 'YOUR_MQTT_PASSWORD';
}