// =====================================================================
//  Ia Digitală — ESP32-C6: lumea 3D + WebSocket + coada de comenzi + punte TCP
//
//  - Lumea 3D:    http://iadigitala.local/  (world/ gzip din flash, vezi tools/embed_world.py)
//  - Pagina veche (cusut): /coase
//  - WebSocket :81  ESP->browser: @T/@B de la Arduino, @I <ip> <sta|ap> la conectare
//                   browser->ESP: "$..." trimis la Arduino (+\n); în timpul /job doar $H / $!
//  - POST /job    corp = comenzi, câte una pe linie, executate pe rând
//                 (local: "W ms" = pauză, "# idx" = cruciuliță terminată)
//  - GET /status  progres JSON      - POST /stop  oprește tot
//  - TCP :3333    punte directă spre Arduino (pentru unelte de pe laptop)
//
//  Legături (UART1, NU pinii TX/RX ai plăcii -> fără mesajele de pornire ale ESP32):
//    GPIO 4 (TX ESP) -> RX pe mufa BT/WIFI      GPIO 5 (RX ESP) <- TX pe mufa BT/WIFI
// =====================================================================
#include <WiFi.h>
#include <WebServer.h>
#include <ESPmDNS.h>
#include <HTTPUpdateServer.h>
#include <WebSocketsServer.h>   // biblioteca "WebSockets" (Markus Sattler / links2004)
#include <vector>
#include "wifi_secrets.h"
#include "page_html.h"
#include "world_files.h"

const int PIN_TX = 4, PIN_RX = 5;
HardwareSerial ARD(1);
WebServer web(80);
HTTPUpdateServer updater;   // actualizare prin WiFi: POST /update (fișier .bin)
WebSocketsServer ws(81);
WiFiServer tcp(3333);
WiFiClient client;

// ---------- coada de comenzi ----------
std::vector<String> job;
std::vector<int> stitched;
size_t jobPos = 0;
bool running = false, waitingOk = false;
unsigned long waitUntil = 0, sentAt = 0;
String msg = "Gata de cusut.";
String ardLine;

void stopJob(const String& why) {
  running = false; waitingOk = false; waitUntil = 0;
  job.clear(); jobPos = 0;
  msg = why;
  ARD.print("$H\n$P 0\n");
}

void onArduinoLine(const String& l) {
  if (client && client.connected()) { client.print(l); client.print('\n'); }
  if (l[0] == '@') {               // telemetrie/evenimente: doar spre browser, nu intră în ok/err
    if (l[1] == 'T' || l[1] == 'B') { String t = l; ws.broadcastTXT(t); }
    return;
  }
  if (!running || !waitingOk) return;
  if (l == "ok" || (l == "err" && jobPos == (size_t)-1)) { waitingOk = false; jobPos++; }  // "err" la H-ul inițial = gunoi în buffer, ignorăm
  else if (l == "err") stopJob("Oprit (robotul a raportat o eroare).");
}

void stepJob() {
  if (!running || waitingOk) return;
  if (waitUntil) { if (millis() < waitUntil) return; waitUntil = 0; jobPos++; }
  while (jobPos < job.size()) {
    String c = job[jobPos];
    c.trim();
    if (c.length() == 0) { jobPos++; continue; }
    if (c[0] == '#') { stitched.push_back(c.substring(1).toInt()); jobPos++; continue; }
    if (c[0] == 'W') { waitUntil = millis() + c.substring(1).toInt(); return; }
    ARD.print('$'); ARD.print(c); ARD.print('\n');
    waitingOk = true; sentAt = millis();
    return;
  }
  running = false;
  msg = "Gata! Motivul a fost cusut.";
}

// ---------- WebSocket ----------
String ipStr() { return (WiFi.status() == WL_CONNECTED ? WiFi.localIP() : WiFi.softAPIP()).toString(); }

void onWs(uint8_t num, WStype_t type, uint8_t* payload, size_t len) {
  if (type == WStype_CONNECTED) {
    String s = "@I " + ipStr() + (WiFi.status() == WL_CONNECTED ? " sta" : " ap");
    ws.sendTXT(num, s);
  } else if (type == WStype_TEXT) {
    while (len && (payload[len - 1] == '\n' || payload[len - 1] == '\r')) len--;
    if (len < 2 || payload[0] != '$') return;
    // job în curs: doar stop ($H) și oprire de urgență ($!) -> opresc și coada (altfel "ok"-ul lor ar avansa jobul)
    if (running) {
      bool stopCmd = (payload[1] == 'H' || payload[1] == '!') && (len == 2 || payload[2] == ' ');
      if (!stopCmd) return;
      stopJob("Oprit (din browser).");
      if (payload[1] == 'H') return;     // stopJob a trimis deja $H
    }
    ARD.write(payload, len);
    ARD.write('\n');
  }
}

// ---------- web ----------
// fișierele din world/ (gzip). true = trimis
bool serveWorld(String path) {
  if (path == "/") path = "/index.html";
  for (int i = 0; i < WORLD_COUNT; i++) {
    const WorldFile& f = WORLD_FILES[i];
    if (path != f.path) continue;
    if (web.header("If-None-Match") == f.etag) { web.sendHeader("ETag", f.etag); web.send(304); return true; }
    web.sendHeader("ETag", f.etag);
    web.sendHeader("Cache-Control", path.startsWith("/vendor/") ? "public, max-age=604800" : "no-cache");
    web.sendHeader("Content-Encoding", "gzip");
    web.send_P(200, f.mime, (PGM_P)f.gz, f.len);
    return true;
  }
  return false;
}

void handleNotFound() {
  if (web.method() == HTTP_OPTIONS) {   // preflight CORS (lumea servită de pe laptop în dev)
    web.sendHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    web.sendHeader("Access-Control-Allow-Headers", "*");
    web.send(204);
    return;
  }
  if (web.method() == HTTP_GET && serveWorld(web.uri())) return;
  web.send(404, "text/plain", "not found");
}

void handleJob() {
  if (running) { web.send(409, "text/plain", "busy"); return; }
  String body = web.arg("plain");
  job.clear(); stitched.clear(); jobPos = 0;
  int start = 0;
  while (start < (int)body.length()) {
    int nl = body.indexOf('\n', start);
    if (nl < 0) nl = body.length();
    job.push_back(body.substring(start, nl));
    start = nl + 1;
  }
  ARD.print("\n$H\n");         // linie goală + stop: curăță bufferul Arduino
  waitingOk = true; sentAt = millis();
  jobPos = (size_t)-1;          // primul "ok" (de la H) aduce jobPos la 0
  running = true;
  msg = "";
  web.send(200, "text/plain", "ok");
}

void handleStatus() {
  size_t done = (jobPos == (size_t)-1) ? 0 : jobPos;
  String s = "{\"running\":";
  s += running ? "true" : "false";
  s += ",\"done\":" + String(done) + ",\"total\":" + String(job.size());
  s += ",\"msg\":\"" + msg + "\",\"stitched\":[";
  for (size_t i = 0; i < stitched.size(); i++) { if (i) s += ','; s += stitched[i]; }
  s += "]}";
  web.send(200, "application/json", s);
}

void setup() {
  Serial.begin(115200);
  ARD.setRxBufferSize(4096);   // servirea fișierelor mari blochează bucla ~1 s
  ARD.begin(115200, SERIAL_8N1, PIN_RX, PIN_TX);
  delay(300);

  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASS);
  unsigned long t = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - t < 15000) delay(250);
  if (WiFi.status() != WL_CONNECTED) {
    // rețeaua proprie + continuăm să căutăm hotspotul în fundal
    WiFi.mode(WIFI_AP_STA);
    WiFi.softAP("IaDigitala", "bucovina");
    WiFi.begin(WIFI_SSID, WIFI_PASS);
  }
  WiFi.setAutoReconnect(true);
  MDNS.begin("iadigitala");
  MDNS.addService("http", "tcp", 80);
  MDNS.addService("ws", "tcp", 81);

  web.enableCORS(true);        // Access-Control-Allow-Origin: * pe toate răspunsurile
  const char* hdrs[] = {"If-None-Match"};
  web.collectHeaders(hdrs, 1);
  web.on("/", HTTP_GET, []() {
    if (!serveWorld("/")) web.send_P(200, "text/html; charset=utf-8", PAGE_HTML);  // fără world/ -> pagina veche
  });
  web.on("/coase", HTTP_GET, []() { web.send_P(200, "text/html; charset=utf-8", PAGE_HTML); });
  web.on("/job", HTTP_POST, handleJob);
  web.on("/status", handleStatus);
  web.on("/stop", HTTP_POST, []() { stopJob("Oprit."); web.send(200, "text/plain", "ok"); });
  web.onNotFound(handleNotFound);
  updater.setup(&web);
  web.begin();
  ws.begin();
  ws.onEvent(onWs);
  ws.enableHeartbeat(15000, 3000, 2);   // închide clienții morți (telefoane adormite)
  tcp.begin();
  tcp.setNoDelay(true);
  ARD.print("\n");
}

void loop() {
  static unsigned long lastTry = 0;   // hotspot pierdut / neapărut încă -> reîncercăm la 20 s
  if (WiFi.status() != WL_CONNECTED && millis() - lastTry > 20000) {
    lastTry = millis();
    WiFi.disconnect(false, false); WiFi.begin(WIFI_SSID, WIFI_PASS);
  }
  web.handleClient();
  ws.loop();

  // client TCP nou -> îl înlocuiește pe cel vechi
  WiFiClient c = tcp.accept();
  if (c) { if (client) client.stop(); client = c; client.setNoDelay(true); }
  if (client && client.connected() && !running) {
    while (client.available()) ARD.write(client.read());
  }

  while (ARD.available()) {
    char ch = ARD.read();
    if (ch == '\r') continue;
    if (ch == '\n') { if (ardLine.length()) onArduinoLine(ardLine); ardLine = ""; }
    else if (ardLine.length() < 200) ardLine += ch;
  }

  if (running && waitingOk && millis() - sentAt > 30000) stopJob("Robotul nu răspunde.");
  stepJob();

  static unsigned long lastPrint = 0;
  if (millis() - lastPrint > 5000) {
    lastPrint = millis();
    Serial.print("IP: ");
    Serial.print(ipStr());
    Serial.print("  ws clienti: ");
    Serial.println(ws.connectedClients());
  }
}
