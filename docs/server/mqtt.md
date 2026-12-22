# Mosquitto MQTT

## Introduction

In this documentation, I will explain why I chose Mosquitto MQTT as the messaging protocol for our project. MQTT (Message Queuing Telemetry Transport) is a lightweight publish-subscribe messaging protocol that is widely used in IoT (Internet of Things) applications. Mosquitto is an open-source MQTT broker that provides a reliable and scalable messaging solution. After explaining why, we'll explain how to install and use the MQTT broker.

## Reasons for Choosing Mosquitto MQTT

1. **Lightweight**: Mosquitto MQTT is designed to be lightweight, making it ideal for resource-constrained devices like the Raspberry Pi. It has a small footprint and low overhead, allowing efficient communication between devices.

2. **Ease of Use**: Mosquitto MQTT provides a simple and intuitive API, making it easy to implement and integrate into my Raspberry Pi project. It offers client libraries for various programming languages, so it fits right in our project.

3. **Scalability**: Mosquitto MQTT supports a publish-subscribe messaging pattern, which enables communication between multiple devices in a scalable manner. It allows me to easily add or remove devices from the network without affecting the overall system performance. This allows us to add more sensorhubs easily.

4. **Security**: Mosquitto MQTT provides built-in security features, including support for TLS (Transport Layer Security) encryption and authentication. This ensures that the communication between devices is secure and protected from unauthorized access. This will make sure our sensorhubs are not disabled by third parties.

## How to Install Mosquitto MQTT

1. Update your Raspberry Pi's package list with the following command:

    ```bash
    sudo apt-get update
    ```

2. Install Mosquitto with the following command:

    ```bash
    sudo apt-get install mosquitto mosquitto-clients
    ```

This will install both the Mosquitto broker and the Mosquitto clients.

## How to Configure Mosquitto MQTT

Our configuration is quite exotic, as we are operating in a school building with a bunch of network security. This means we have to use a websocket, over which the normal MQTT connection. And that websocket is also reverse proxied through port 80 since that is the only port available to us. Anyhow, heres the configuration we used.

```conf
# Place your local configuration in /etc/mosquitto/conf.d/
#
# A full description of the configuration file is at
# /usr/share/doc/mosquitto/examples/mosquitto.conf.example

#pid_file /run/mosquitto/mosquitto.pid

persistence true
persistence_location /var/lib/mosquitto/

#log_dest file /var/log/mosquitto/mosquitto.log

password_file /etc/mosquitto/passwords/password
include_dir /etc/mosquitto/conf.d

# TCP listener
listener 5900
protocol mqtt

# WebSocket listener
listener 8080
protocol websockets


connection_messages true
log_timestamp true
```

Here are some notable lines:

- `persistence true`: This enables message persistence, meaning that messages will be stored and not lost if the broker goes down.

- `persistence_location /var/lib/mosquitto/`: This sets the location where persistent messages will be stored.

- `password_file /etc/mosquitto/passwords/password`: This sets the location of the file containing the usernames and passwords for client authentication.

- `include_dir /etc/mosquitto/conf.d`: This includes all the configuration files in the specified directory.

- `listener 5900`: This sets up a TCP listener on port 5900 for MQTT connections.

- `protocol mqtt`: This specifies that the protocol used on this listener is MQTT.

- `listener 8080`: This sets up another listener on port 8080.

- `protocol websockets`: This specifies that the protocol used on this listener is WebSockets, allowing MQTT over WebSockets.

- `connection_messages true`: This enables connection messages, which means the broker will log when clients connect and disconnect.

- `log_timestamp true`: This enables timestamps in log messages.

The lines starting with `#` are comments and are ignored by the broker. They are typically used to provide information about the configuration or to disable certain settings. For example, the `#pid_file /run/mosquitto/mosquitto.pid` line is commented out, so the broker won't write its process ID to a file. This was done since the program had no write permissions, so it would crash when those settings were enabled.

## Conclusion

In conclusion, this document provides a comprehensive guide on how to set up and use Mosquitto MQTT for IoT applications, specifically in a constrained environment like a school building. We've discussed why Mosquitto MQTT is an excellent choice due to its lightweight nature, ease of use, scalability, and security features. We've also walked through the installation process on a Raspberry Pi and explained how to configure the MQTT broker to work in a restricted network environment.

We hope this documentation explained our process and helped you on your journey as well.
