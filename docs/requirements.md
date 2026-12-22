# Product Documentation: Smart Campus Solution

## Project Introduction

This document outlines the technical requirements for our Smart Campus Solution, designed to enhance the educational environment by monitoring and managing environmental factors within campus facilities. The system comprises a web-based user interface (Web HUB), a server backend with database management, and sensor hardware for real-time data collection.

## System Requirements

The Smart Classroom Monitoring System consists of three main components:

1. **Web HUB**: A user-friendly interface for both administrators and students to interact with the system.
2. **Server**: Manages data storage, processing, and communication between the sensors and the Web HUB.
3. **Sensors**: ESP32 modules equipped with decibel and temperature sensors.

### Web HUB

#### Design Principles

The design of the Web Hub focuses on clarity and accessibility for both the student and the facilities staff. Specific attention will be given to:

- **User Experience (UX)**: Intuitive navigation and layout to facilitate easy access to real-time data and system management features.
- **User Interface (UI)**: A clean, minimalistic design with visual indicators (such as color-coded room status) to provide at-a-glance information.


#### Admin Features

- **Admin Login**: Secure access to the system's administrative functions.
- **Add ESP to System**: Register new ESP32 sensors into the monitoring system.
- **Localize ESP**: Adjust the physical location (classroom assignment) of an ESP32 sensor within the system.
- **ESP Clock Management**: Set or adjust the ESP32's internal clock.

#### Sensor Status Monitoring

- **Online/Offline Status**: Display the connectivity status of each sensor.
- **Decibel Levels**: Display the sound level in decibels for each classroom.
- **Temperature**: Present the current temperature in each classroom.
- **Room Occupancy**: Indicate whether a classroom is currently in use.

### Server

- **Database Management**: Store and manage data collected from the sensors, including decibel levels temperature, and room occupancy status.

### Sensors

- **Decibel Meter**: Measures the sound level in decibels.
- **Temperature Meter**: Measures the ambient temperature.
- **Data Collection Frequency**: Sensors measure data every 10 seconds.
- **Data Transmission**: Sensors send the average measurements to the database every 5 minutes.

## Views

### Student View

- **Floor Map**: Interactive map displaying the layout of the monitored floor.
- **Room Status**: Rooms highlighted in green (available) or red (occupied or unsuitable conditions).
- **Temperature Display**: Shows the current temperature of each room.

### Admin View

- **Secure Login**: Access control through login or code entry.
- **Comprehensive Data Overview**: View all collected data in detail.
- **Graphical Data Representation**: Visualize data trends over time through graphs.
- **ESP Schedule Management**: Modify the operational schedule of ESP32 sensors, including sleep and wake times.
- **ESP Vacation Mode**: Temporarily alter the monitoring schedule or suspend monitoring during school holidays or periods of inactivity.