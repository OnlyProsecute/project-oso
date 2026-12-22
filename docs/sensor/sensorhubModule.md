# Hardware

## Bill of materials

> This list includes parts to produce one (1) sensorhub module.

Electrical parts were acquired through HvA component desk. The sensorhub module housing was designed within PowerPoint and printed on a homemade 3d-printer. The three sensorhub modules were manufactured through the course of 3 days spread out over 2 weekends.

### Component List

| Component Name | Amount |
|----------------|--------|
| ESP32 S3 Dev module | 1 |
| DHT11 Temperature and humidity sensor | 1 |
| KY-038 sound detection sensor | 1 |
| 3 mm red LED | 1 |
| 3 mm green LED | 1 |
| USB-A connector with exposed power wires | 1 |
| USB brick charger 5V 1~2A | 1 |
| 1K resistor | 2 |
| 10K resistor | 1 |
| DHT11 pin connection extender | 1 |
| 2 mm red electrical wire | - |
| 2 mm black electrical wire | - |
| 2 mm yellow electrical wire | - |
| 15 mm double sided foam tape | - |
| 15 mm electrical tape | - |
| sensorhub module housing front | 1 |
| sensorhub module housing back | 1 |

Three sensorhub modules were built. They share the same inner construction; the notable difference is that one uses a smaller 5V 1A USB charger instead of the 5V 2A charger in the others. The modules also come in different exterior colours, ranging from black to white.

![The three sensorhub modules](../assets/allSensorhubModules.jpg)

## Hardware Setup

### Pinout Diagram

![pinout microcontroller](../assets/pinoutDiagramMicrocontrollerv3.png)

### Pinout Table

| ESP32 S3 dev pin | To | Component pin |
|-|-|-|
| GPIO17   | 3 mm red LED | IN |
| GPIO16   | 3 mm green LED | IN |
| GPIO6    | DHT11 Temperature and humidity sensor | DATA |
| GPIO5    | KY-038 sound detection sensor | DIGITAL|
| GPIO4    | KY-038 sound detection sensor | ANALOGE |
| 3V3      | DHT11 Temperature and humidity sensor | IN |
| 3V3      | KY-038 sound detection sensor | IN |
| GND      | 3 mm red LED | GND |
| GND      | 3 mm green LED | GND |
| GND      | DHT11 Temperature and humidity sensor | GND |
| GND      | KY-038 sound detection sensor | GND |
| GND      | USB brick charger 5V 1~2A | GND |
| 5VIN     | USB brick charger 5V 1~2A | IN |

## Housing 
### Layout

A single sensorhub module is easily used as a client and just plugs into the wall. The sensorhub module will activate immediately when power is applied. The housing is compact and discrete. Two indicator leds are visible to show the hubs status. (See below)

![opened](../assets/sensorhubModule2.jpg)

![closed](../assets/sensorhubModule1.jpg)

### Specifications

![Component names](../assets/componentNames.png)

![Housing dimensions](../assets/housingDimensions.png)

### Firmware Flashing

Every sensorhub module is programmed to gather data from one room. The ESP32 S3 must be flashed with the sensorFirmwareV3 firmware. This action requires an interfacing cable connected to the ESP32 S3 dev board. This firmware is most easily uploaded via the Arduino IDE software.

The USB 5V power brick is removable to attain access to the ESP32 S3 Serial USB-C connections. This is required for Firmware updates via the Serial connection.