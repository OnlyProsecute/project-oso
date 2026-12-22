import { useState } from 'react';
import { useAuth } from './contexts/AuthContext';
import ContainerTemplate from './components/ContainerTemplate';
import Nav from './components/Nav';
import SensorDataBlock from './components/SensorDataBlock';
import InputField from './components/InputField';

/**
 * Renders the Admin component.
 * 
 * @returns JSX.Element
 */
export default function Admin() {
  const { isLoggedIn} = useAuth();

  const [sensorMac, setSensorMac] = useState('');
  const [sensorLocation, setSensorLocation] = useState('');

  /**
   * Adds a sensor to the database.
   */
  const addSensor = () => {
    const event = new CustomEvent('db_add_sensor', { detail: {
      mac: sensorMac,
      location: sensorLocation
    }});
    document.dispatchEvent(event);
  };

  if(isLoggedIn) {
    return (
      <>
        <Nav />
        <div className="admin-container">
          <div className="sensor-data-block-container">
            <SensorDataBlock />
          </div>
          <div className="settings-container">
            <ContainerTemplate title="ADD SENSOR" additionalContainerClass='admin-settings'>
              <InputField
                label="MAC address"
                value={sensorMac}
                onChange={(e) => setSensorMac(e.target.value)}
              />
              <InputField
                label="Location"
                value={sensorLocation}
                onChange={(e) => setSensorLocation(e.target.value)}
              />
              <button className="button admin-button" onClick={addSensor}>SAVE</button>
            </ContainerTemplate>
          </div>
        </div>
      </>
    );
  } else { 
    return (
    <div>
      <Nav />
      <h1>Please, log in before attempting to access this data.</h1>
    </div>
    );
  }
}
