#include "WiFiType.h"
#include "connectionHandler.h"
#include "config.h"
#include "ledHandler.h"

ConnectionHandler::ConnectionHandler(const char* server, int port, const char* url) : server(server), port(port), url(url) {
  this->mqtt.setTimeout(600000);
}

void ConnectionHandler::awaitWifi() {
  while (this->wifi.run() != WL_CONNECTED) {
    Serial.print(".");
    ledblink(1);
  }
  Serial.println("Connected to WiFi.");
  ledblink(2);
}

/**
 * @brief Connects to the MQTT broker and waits until the connection is established.
 * 
 * This function connects to the MQTT broker using the specified server, port, and URL.
 * It sets the reconnect interval to 2000 milliseconds and blinks an LED twice.
 * It then enters a loop and tries to connect to the MQTT broker using the provided credentials.
 * If the connection fails, it blinks an LED once and checks for WiFi and WebSocket disconnections.
 * If the WiFi is disconnected, it waits for the WiFi connection to be established.
 * If the WebSocket is disconnected, it waits for the WebSocket connection to be established.
 * Once the connection to the MQTT broker is established, it blinks an LED twice and returns.
 */
void ConnectionHandler::awaitBroker() {
  Serial.println("connecting to host...");

  this->websocket.disconnect();
  this->websocket.beginSSL(this->server, this->port, this->url, "", "mqttv3.1");
  this->websocket.setReconnectInterval(2000);

  ledblink(2);

  Serial.print("connecting to mqtt broker...");

  while (!mqtt.connect("sensorhub", "YOUR_MQTT_USERNAME", "YOUR_MQTT_PASSWORD")) {
      Serial.print(".");
      ledblink(1);

      if (this->wifi.run() != WL_CONNECTED) {
          Serial.println("WiFi disconnected");
          ledblink(1);
          this->awaitWifi();
      }
      if (!this->websocket.isConnected()) {
          Serial.println("WebSocketsClient disconnected");
          ledblink(1);
          this->awaitBroker();
      }
  }
  Serial.println("Connected to broker!");
  ledblink(2);
}

void ConnectionHandler::addWiFi(const char* ssid, const char* password) {
  this->wifi.addAP(ssid, password);
  ledblink(2);
}

void ConnectionHandler::connect() {
  this->awaitWifi();
  this->mqtt.begin(this->websocket);
  this->awaitBroker();
}

void ConnectionHandler::update() {
  this->mqtt.update();
  if (this->wifi.run() != WL_CONNECTED) {
    this->awaitWifi();
  }
  if (!this->mqtt.isConnected()) {
    this->awaitBroker();
  }
}

void ConnectionHandler::sendData(float temperature, float humidity, float volume, byte* macAddress) {
  uint8_t packedData[18];
  memcpy(packedData, (uint8_t *) macAddress, 6);
  memcpy(packedData + 6, (uint8_t *) &temperature, sizeof(float));
  memcpy(packedData + 10, (uint8_t *) &humidity, sizeof(float));
  memcpy(packedData + 14, (uint8_t *) &volume, sizeof(float));
  this->mqtt.publish("measurement", (uint8_t*)packedData, 18);
}