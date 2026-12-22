#ifndef SensorHandler_h
#define SensorHandler_h

#include <DHT.h>

class SensorHandler {
public:
  SensorHandler();
  void update();

private:
  void measure();
  void send();
  float temperatureSum;
  float humiditySum;
  float volumeSum;
  int count;
  unsigned long lastSendTime;
  unsigned long lastMeasureTime;
  unsigned long measurementInterval;
  unsigned long sendInterval;
};

#endif
