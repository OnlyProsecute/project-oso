import React, { createContext, useContext, useEffect, useState } from 'react';

// Define the shape of the data and the types of actions that can update the data
type SensorData = {
  temperature: number;
  humidity: number;
  volume: number;
};

type SensorDataContextType = {
  espData: Map<string, SensorData>;
  setEspData: React.Dispatch<React.SetStateAction<Map<string, SensorData>>>;
};

// Create the context with a default empty value
const SensorDataContext = createContext<SensorDataContextType | undefined>(undefined);

export const SensorDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [espData, setEspData] = useState<Map<string, SensorData>>(new Map());

    useEffect(() => {
        const handleLatest = (event: CustomEvent<any>) => {
            setEspData((prevMap) => {
            const updatedMap = new Map(prevMap);
            if (!updatedMap.has(event.detail.location)) {
                updatedMap.set(event.detail.location, { temperature: 0, humidity: 0, volume: 0});
            }

            const sensorData = updatedMap.get(event.detail.location)!;
            switch (event.detail.sensor_id) {
                case 1:
                sensorData.temperature = event.detail.sensor_value;
                break;
                case 2:
                sensorData.humidity = event.detail.sensor_value;
                break;
                case 3:
                sensorData.volume = event.detail.sensor_value;
                break;
                default:
                break;
            }

            updatedMap.set(event.detail.location, sensorData);
            return updatedMap;
            });
        };

        const handleMeasurement = (event: CustomEvent<any>) => {
            setEspData((prevMap) => {
            const updatedMap = new Map(prevMap);
            if (!updatedMap.has(event.detail.location)) {
                updatedMap.set(event.detail.location, { temperature: 0, humidity: 0, volume: 0});
            }

            const sensorData = updatedMap.get(event.detail.location)!;
            sensorData.temperature = event.detail.temperature;
            sensorData.humidity = event.detail.humidity;
            sensorData.volume = event.detail.volume;

            updatedMap.set(event.detail.location, sensorData);
            return updatedMap;
            });
        }

        document.addEventListener('db_latest', handleLatest as EventListener);
        document.addEventListener('db_measurement', handleMeasurement as EventListener);

        return () => {
            document.removeEventListener('db_latest', handleLatest as EventListener);
            document.removeEventListener('db_measurement', handleMeasurement as EventListener);
        };
    }, []);


    return (
        <SensorDataContext.Provider value={{ espData, setEspData }}>
            {children}
        </SensorDataContext.Provider>
    );
};

export function useSensorData() {
    const context = useContext(SensorDataContext);
    if (context === undefined) {
      throw new Error('useSensorData must be used within a SensorDataProvider');
    }
    return context;
}
  
