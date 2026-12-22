#ifndef ConnectionHandler_h
#define ConnectionHandler_h

#include <WiFiMulti.h>
#include <WebSocketsClient.h>
#include <MQTTPubSubClient.h>

class ConnectionHandler {
public:
  ConnectionHandler(const char* server, int port, const char* url);
  void addWiFi(const char* ssid, const char* password);
  void connect();
  void sendData(float temperature, float humidity, float volume, byte* macAddress);
  void update();
  
private:
  WiFiMulti wifi;
  WebSocketsClient websocket;
  MQTTPubSubClient mqtt;
  const char* server;
  const char* url;
  int port;

  void awaitWifi();
  void awaitBroker();
};

#endif
