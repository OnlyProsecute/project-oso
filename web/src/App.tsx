import Nav from "./components/Nav";
import Map from "./components/Map";
import SensorDataBlock from "./components/SensorDataBlock";
import { MqttClient } from "./js/MqttClient";
import { Buffer } from 'buffer';

/**
 * Represents the main application component.
 */
const mqttClient = new MqttClient();

mqttClient.connect().then(() => {
  mqttClient.subscribeToTopic('db/res/measurement');
  mqttClient.subscribeToTopic('db/res/latest');

  const randomBuffer = Buffer.alloc(4);
  crypto.getRandomValues(randomBuffer);

  console.log(`Publishing to topic: db/req/latest with id: ${randomBuffer.readUInt32LE()}`);
  mqttClient.publishToTopic('db/req/latest', randomBuffer);
}, (err: Error) => {
  console.error('Failed to connect:', err);
});

/**
 * The root component of the application.
 * It renders the navigation bar and the content.
 */
export default function App() {
  return (
    <>
      <Nav />
      <Content />
    </>
  )
}

/**
 * The content component of the application.
 * It contains the map and the sensor data block.
 */
function Content() {
  return (
    <>
      <div className="padding">
        <Map />
        <SensorDataBlock />
      </div>
    </>
  )
}