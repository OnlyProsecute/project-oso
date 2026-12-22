# Architecture

## Table of Contents

- [Introduction](#introduction)
- [System Architecture](#system-architecture)
- [Components](#components)
  - [Sensor Hub](#sensor-hub)
  - [Data Storage](#data-storage)
  - [Website](#website)
  - [MQTT Broker](#mqtt-broker)
- [Rationale and Alternatives](#rationale-and-alternatives)
- [Potential Future Improvements](#potential-future-improvements)

## Introduction

This document outlines the technical specifications and architecture of project OSO. Aimed at enhancing the comfort within classrooms, this project utilizes real-time monitoring of temperature, humidity, and occupancy levels through sound levels.

## System Architecture

The system architecture comprises four main components: Sensor Hub, Data Storage, Website, and MQTT Broker. These components work collaboratively to collect, process, store, and present real-time data to end-users.

## Components

- ### Sensor Hub

    - **`Technology`**: 
        - ESP32
    - **`Sensors`**: 
        - Temperature 
        - Humidity
        - Decibel sensor
    - **`Functionality`**: [View the full sensor documentation](sensor/technical_documentation.md)

- ### Data Storage

    - **`Technology`**: 
        - MariaDB
    - **`Functionality`**: Stores sensor measurements for future reference and analysis.

- ### Website

    - **`Technology`**: 
        - React
        - TypeScript
        - Vite
    - **`Functionality`**: Provides a user interface to display current conditions in classrooms for students and additional historical data for admins. It allows students to view the temperature, humidity, and occupancy levels to decide the most comfortable classroom to study in.

- ### MQTT Broker

    - **`Technology`**: 
        - Mosquitto
    - **`Functionality`**: Handles real-time communication between the sensor hub and the server/website for immediate updates and notifications, especially useful for quick changes in occupancy.

## Rationale and Alternatives

- ### Sensor Hub

    #### Chosen Technology: ESP32
    **`Rationale`**: The ESP32 was selected for its low cost, Wi-Fi capabilities, and ease of use with IoT projects. It supports a wide range of sensors and can handle multiple tasks simultaneously, making it ideal for collecting data from our environmental sensors.

    | Technology                      | Pros                                                                 | Cons                                                          |
    |---------------------------------|----------------------------------------------------------------------|---------------------------------------------------------------|
    | **ESP32** (Chosen)              | Low cost, integrated Wi-Fi, supports a wide range of sensors, capable of multitasking. | Limited processing power compared to some alternatives.      |
    | Arduino Uno + Wi-Fi Shield      | Widely used, great community support.                                | Higher cost due to the need for an additional Wi-Fi shield, less efficient power usage. |
    | Raspberry Pi Zero W             | More powerful CPU, supports Linux, versatile.                        | Higher cost, larger power consumption, overkill for simple sensor tasks. |


- ### Data Storage

    #### Chosen Technology: MariaDB
    **`Rationale`**: We selected MariaDB due to its open-source nature, robust performance, and extensive feature set. It stands out for its ability to efficiently handle large volumes of data, making it perfectly suited for our sensor data storage and querying needs. Its strong community support and continuous development ensure we have a reliable and up-to-date database solution.

    | Technology | Pros | Cons |
    |------------|------|------|
    | **MariaDB** (Chosen) | Open-source, improved performance and features over similar databases, highly scalable. | Learning curve for some advanced features, requires migration if switching from other SQL databases. |
    | MySQL | Widely used, well-documented, strong performance for a range of applications. | Can be resource-intensive, complex setup and management for beginners. |
    | SQLite | Simple to set up, lightweight, ideal for smaller projects or standalone applications. | Not suitable for high concurrency or handling large volumes of data. |
    | MongoDB | Highly scalable, flexible schema design, great for projects with large, unstructured datasets. | Can require more complex queries, might have a steeper learning curve for those unfamiliar with NoSQL databases. |

- ### Website

    #### Chosen Technology: React framework
    **`Rationale`**: React was chosen for its ability to create dynamic, responsive web applications. It allows for the development of a single-page application that can update in real-time, providing a seamless user experience.

    | Technology | Pros | Cons |
    |------------|------|------|
    | **HTML, CSS, JavaScript (React)** (Chosen) | Dynamic, responsive design capabilities, strong community support. | Steeper learning curve for React compared to simpler HTML/CSS/JS sites. |
    | Angular | Comprehensive framework, great for SPA, good for large projects. | Steeper learning curve, more overhead for small projects. |
    | Vue.js | Easy to learn, lightweight, and versatile. | Less community support compared to React and Angular. |


- ### MQTT Broker

    #### Chosen Technology: Mosquitto
    **`Rationale`**: Mosquitto is lightweight, open-source, and easy to set up, making it an excellent choice for handling real-time messaging in IoT projects. It's well-documented and supports various Quality of Service (QoS) levels for message delivery.

    | Technology | Pros | Cons |
    |------------|------|------|
    | **Mosquitto** (Chosen) | Lightweight, easy to set up, open-source. | Less feature-rich compared to some commercial options. |
    | RabbitMQ | Supports a wide range of messaging protocols, scalable. | More complex to set up and manage compared to Mosquitto. |
    | Apache Kafka | Excellent for high-volume data feeds, scalable. | Overkill for most IoT projects, complex setup and management. |

## Potential Future Improvements

- Expansion of the sensor network to more classrooms and other environments within the school.
- Development of a mobile application for easier access to system information and alerts.