#include "config.h"
#include "sensorHandler.h"
#include <Arduino.h>
#include "connectionHandler.h"

extern DHT dht;
extern ConnectionHandler connectionHandler;
extern byte mac[6];

SensorHandler::SensorHandler() : temperatureSum(0), humiditySum(0), volumeSum(0), count(0), lastSendTime(0), measurementInterval(2000), sendInterval(30000) {
  lastMeasureTime = millis();
}

void SensorHandler::update() {
  unsigned long currentMillis = millis();
  if (currentMillis - lastMeasureTime >= measurementInterval) {
    measure();
    lastMeasureTime = currentMillis;
  }
  if (currentMillis - lastSendTime >= sendInterval) {
    send();
    lastSendTime = currentMillis;
  }
}

/**
 * Measures the temperature, humidity, and volume readings from the sensors.
 * If any of the readings are invalid, it prints an error message and returns.
 * Otherwise, it adds the readings to the respective sum variables and increments the count.
 * Finally, it prints the current readings to the serial monitor.
 */
void SensorHandler::measure() {
  float hum = dht.readHumidity();
  float temp = dht.readTemperature();
  float vol = analogRead(VOLUMEPIN);
  if (isnan(hum) || isnan(temp) || isnan(vol)) {
    Serial.println("Failed to read from sensors!");
    Serial.print("Read Temp: ");
    Serial.print(temp);
    Serial.print("°C, Read Hum: ");
    Serial.print(hum);
    Serial.print("%, Read Vol: ");
    Serial.println(vol);
    return;
  }
  temperatureSum += temp;
  humiditySum += hum;
  volumeSum += vol;
  count++;
  Serial.print("Current Temp: ");
  Serial.print(temp);
  Serial.print("°C, Current Hum: ");
  Serial.print(hum);
  Serial.print("%, Current Vol: ");
  Serial.println(vol);
}

void SensorHandler::send() {
  if (count == 0) return;
  float avgTemp = round((temperatureSum / count) * 100) / 100.0;
  float avgHum = round((humiditySum / count) * 100) / 100.0;
  float avgVol = round((volumeSum / count) * 100) / 100.0;
  temperatureSum = 0;
  humiditySum = 0;
  volumeSum = 0;
  count = 0;
  Serial.println("Sending data...");
  Serial.print("Average Temp: ");
  Serial.print(avgTemp);
  Serial.print("°C, Average Hum: ");
  Serial.print(avgHum);
  Serial.print("%, Average Vol: ");
  Serial.print(avgVol);
  connectionHandler.sendData(avgTemp, avgHum, avgVol, mac);
}
