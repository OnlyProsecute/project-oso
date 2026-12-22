#include "config.h"
#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <DHT.h>
#include "sensorHandler.h"
#include "connectionHandler.h"
#include <WiFiMulti.h>
#include "ledHandler.h"


#define DHTPIN 6
#define DHTTYPE DHT11
byte mac[6];

DHT dht(DHTPIN, DHTTYPE);
SensorHandler sensorHandler;
ConnectionHandler connectionHandler("YOUR_SERVER_IP", 443, "/mqtt");

void setup() {
  // Initialize the leds pinMode
  pinMode(GREENPIN, OUTPUT);
  pinMode(REDPIN, OUTPUT);
  
  // Indicate startup
  ledblink(0);

  Serial.begin(115200);
  Serial.setDebugOutput(true);
  WiFi.macAddress(mac);
  // Add one or more networks; the strongest available one is used
  connectionHandler.addWiFi("YOUR_WIFI_SSID", "YOUR_WIFI_PASSWORD");
  connectionHandler.connect();
  dht.begin();
  pinMode(VOLUMEPIN, INPUT);
}

void loop() {
  sensorHandler.update();
  connectionHandler.update();
}
