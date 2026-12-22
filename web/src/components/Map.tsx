import { useSensorData } from "../contexts/SensorContext";

const VOLUME_THRESHOLD = 130;

export default function FloorMap() {
  const { espData } = useSensorData();


    return (
      <>
        <div className="map-div">
          {Array.from(espData).map(([key, data]) => (
            <SensorMap key={key} ESPNAME={key} Free={data.volume < VOLUME_THRESHOLD} />
          ))}
          <img src={"/mapWithNumbers.png"} alt="Map of floor" className="map-img"/>
        </div>
      </>
    )
  }
  
  interface SensorMapProps {
    ESPNAME: string;
    Free: boolean;
  }
  
  function SensorMap({ ESPNAME, Free }: SensorMapProps) {
    let roomMap: string = "/roomMaps/map"+ESPNAME+".png"
    if (Free) {
      return (
        <img src={roomMap} className="map-img map-free"/>
      )
    }
    else {
      return (
        <img src={roomMap} className="map-img"/>
      )
    }
  }