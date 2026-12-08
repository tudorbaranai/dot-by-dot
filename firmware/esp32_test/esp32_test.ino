// Primul test ESP32: clipește LED-ul albastru și creează rețeaua WiFi "IaDigitala".
// Conectează-te cu telefonul (parola: bucovina) și deschide http://192.168.4.1
#include <WiFi.h>
#include <WebServer.h>

#if CONFIG_IDF_TARGET_ESP32C6
const int LED = 15; // LED-ul de pe ESP32-C6 Super Mini
#else
const int LED = 2;  // LED-ul albastru de pe ESP32 DevKit (WROOM-32)
#endif
WebServer server(80);

void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);

  WiFi.softAP("IaDigitala", "bucovina");
  Serial.print("WiFi pornit. Deschide http://");
  Serial.println(WiFi.softAPIP());

  server.on("/", []() {
    server.send(200, "text/html; charset=utf-8",
      "<meta name=viewport content='width=device-width'>"
      "<h1>Ia digitală 🧵</h1><p>ESP32 funcționează!</p>"
      "<a href='/led'><button style='font-size:2em'>Aprinde / stinge LED</button></a>");
  });
  server.on("/led", []() {
    static bool on = false;
    on = !on;
#if CONFIG_IDF_TARGET_ESP32C6
    rgbLedWrite(8, on ? 0 : 0, on ? 40 : 0, on ? 0 : 0);  // LED RGB (GPIO8) → verde
#endif
    digitalWrite(LED, on);
    server.sendHeader("Location", "/");
    server.send(303);
  });
  server.begin();
}

void loop() {
  server.handleClient();
}
