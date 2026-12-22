import { useAuth } from '../contexts/AuthContext';
import { useNavigation } from '../contexts/NavigationContext';
import { useSensorData } from '../contexts/SensorContext';

/**
 * Renders a block of sensor data.
 * @returns The SensorDataBlock component.
 */
export default function SensorDataBlock() {
  const { currentPath } = useNavigation();
  const { isLoggedIn } = useAuth();
  const { espData } = useSensorData();

  const containerClass = `sensor-data-background ${isLoggedIn && currentPath === '/admin' ? 'admin-extra' : ''}`;

  return (
    <div className={containerClass}>
      {espData.size === 0 ? <h2>No Sensors found</h2> : null}
      {Array.from(espData).map(([key, data]) => (
        <SensorData key={key} Location={key} Temperature={data.temperature} Humidity={data.humidity} />
      ))}
    </div>
  );
}

interface SensorDataProps {
  Location: string;
  Temperature: number;
  Humidity: number;
}

function SensorData({ Location, Temperature, Humidity }: SensorDataProps) {
  return (
    <div className="sensor-data-block">
      <h2>ROOM <br></br>{Location}</h2>
      <div className="sensor-data-content">
        <div className="sensor-data-item">
          <p>TEMPERATURE</p>
          <p> {Temperature.toFixed(2)} °C</p>
        </div>
        <hr className="gradient"></hr>
        <div className="sensor-data-item">
          <p>HUMIDITY</p> 
          <p> {Humidity.toFixed(2)} %</p>
        </div>
      </div>
    </div>
  )
}