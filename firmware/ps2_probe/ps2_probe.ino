// =====================================================================
//  ps2_probe — găsește pe ce pini UNO e receptorul PS2 de pe placa V5.5a
//  Încearcă toate permutările DAT/CMD/CLK/ATT pe D10..D13 și pe A0..A3
//  (protocol PS2 bit-bang), afișează combinația care răspunde corect,
//  apoi afișează continuu butoane + stick-uri + presiuni.
//  NU mișcă motoarele (PCA9685 pus pe "totul oprit").
//  Serial 115200.  Trimite 'r' = rescanare.
// =====================================================================
#include <Wire.h>

const uint8_t PCA = 0x60;
void pcaW8(uint8_t reg, uint8_t v) { Wire.beginTransmission(PCA); Wire.write(reg); Wire.write(v); Wire.endTransmission(); }
void pcaAllOff() {
  pcaW8(0x00, 0x10);           // sleep
  pcaW8(0xFE, 121);            // ~50 Hz
  pcaW8(0x00, 0x20);           // wake + auto-increment
  delay(5);
  pcaW8(0x00, 0xA0);
  pcaW8(0xFC, 0); pcaW8(0xFD, 0x10);   // ALL_LED_OFF = full off -> nimic nu se mișcă
}

// ------------------------- PS2 bit-bang -------------------------
const uint8_t PS2_US = 10;     // jumătate de perioadă CLK (us)
uint8_t pDat, pCmd, pClk, pAtt;
volatile uint8_t *datIn, *cmdOut, *clkOut, *attOut;
uint8_t datM, cmdM, clkM, attM;

void ps2Pins(uint8_t dat, uint8_t cmd, uint8_t clk, uint8_t att) {
  pDat = dat; pCmd = cmd; pClk = clk; pAtt = att;
  pinMode(dat, INPUT_PULLUP);
  pinMode(cmd, OUTPUT); pinMode(clk, OUTPUT); pinMode(att, OUTPUT);
  digitalWrite(cmd, HIGH); digitalWrite(clk, HIGH); digitalWrite(att, HIGH);
  datIn = portInputRegister(digitalPinToPort(dat));  datM = digitalPinToBitMask(dat);
  cmdOut = portOutputRegister(digitalPinToPort(cmd)); cmdM = digitalPinToBitMask(cmd);
  clkOut = portOutputRegister(digitalPinToPort(clk)); clkM = digitalPinToBitMask(clk);
  attOut = portOutputRegister(digitalPinToPort(att)); attM = digitalPinToBitMask(att);
}
void ps2Release() {            // toți pinii pe intrare (nu forțăm nimic)
  pinMode(pDat, INPUT); pinMode(pCmd, INPUT); pinMode(pClk, INPUT); pinMode(pAtt, INPUT);
}

uint8_t ps2Byte(uint8_t b) {
  uint8_t r = 0;
  for (uint8_t i = 0; i < 8; i++) {
    uint8_t s = SREG; cli();
    if (b & (1 << i)) *cmdOut |= cmdM; else *cmdOut &= ~cmdM;
    *clkOut &= ~clkM;
    SREG = s;
    delayMicroseconds(PS2_US);
    if (*datIn & datM) r |= (1 << i);
    s = SREG; cli(); *clkOut |= clkM; SREG = s;
    delayMicroseconds(PS2_US);
  }
  delayMicroseconds(10);
  return r;
}
// trimite n octeți (restul 0), răspunsul în resp
void ps2Xfer(const uint8_t* cmd, uint8_t nc, uint8_t* resp, uint8_t n) {
  uint8_t s = SREG; cli(); *attOut &= ~attM; SREG = s;
  delayMicroseconds(15);
  for (uint8_t i = 0; i < n; i++) resp[i] = ps2Byte(i < nc ? cmd[i] : 0);
  s = SREG; cli(); *attOut |= attM; SREG = s;
  delayMicroseconds(50);
}

uint8_t rx[21];
const uint8_t POLL[] = { 0x01, 0x42, 0x00, 0x00, 0x00 };
const uint8_t CFG_ENTER[]  = { 0x01, 0x43, 0x00, 0x01, 0x00 };
const uint8_t CFG_ANALOG[] = { 0x01, 0x44, 0x00, 0x01, 0x03, 0x00, 0x00, 0x00, 0x00 };   // analog, blocat
const uint8_t CFG_PRESS[]  = { 0x01, 0x4F, 0x00, 0xFF, 0xFF, 0x03, 0x00, 0x00, 0x00 };   // presiuni
const uint8_t CFG_EXIT[]   = { 0x01, 0x43, 0x00, 0x00, 0x5A, 0x5A, 0x5A, 0x5A, 0x5A };

bool validMode(uint8_t m) { return m == 0x41 || m == 0x73 || m == 0x79 || m == 0xF3; }
bool poll() {
  ps2Xfer(POLL, sizeof(POLL), rx, 21);
  return rx[2] == 0x5A && validMode(rx[1]);
}
void ps2Config() {
  uint8_t tmp[9];
  for (uint8_t i = 0; i < 3; i++) { poll(); delay(5); }
  ps2Xfer(CFG_ENTER, sizeof(CFG_ENTER), tmp, 9);   delay(5);
  ps2Xfer(CFG_ANALOG, sizeof(CFG_ANALOG), tmp, 9); delay(5);
  ps2Xfer(CFG_PRESS, sizeof(CFG_PRESS), tmp, 9);   delay(5);
  ps2Xfer(CFG_EXIT, sizeof(CFG_EXIT), tmp, 9);     delay(5);
}

// ------------------------- scanare -------------------------
const uint8_t BANKS[2][4] = { { 10, 11, 12, 13 }, { A0, A1, A2, A3 } };
bool found = false;
uint8_t fDat, fCmd, fClk, fAtt;

void pinName(uint8_t p) {
  if (p >= A0) { Serial.print('A'); Serial.print(p - A0); }
  else { Serial.print('D'); Serial.print(p); }
}
void printMap(uint8_t d, uint8_t c, uint8_t k, uint8_t a) {
  Serial.print(F("DAT=")); pinName(d);
  Serial.print(F(" CMD=")); pinName(c);
  Serial.print(F(" CLK=")); pinName(k);
  Serial.print(F(" ATT=")); pinName(a);
}

void scan() {
  found = false;
  Serial.println(F("scanare..."));
  for (uint8_t bk = 0; bk < 2; bk++) {
    const uint8_t* P = BANKS[bk];
    for (uint8_t d = 0; d < 4; d++) for (uint8_t c = 0; c < 4; c++) for (uint8_t k = 0; k < 4; k++) for (uint8_t a = 0; a < 4; a++) {
      if (d == c || d == k || d == a || c == k || c == a || k == a) continue;
      ps2Pins(P[d], P[c], P[k], P[a]);
      delay(3);
      uint8_t good = 0, mode = 0;
      for (uint8_t i = 0; i < 4; i++) { if (poll()) { good++; mode = rx[1]; } delay(4); }
      ps2Release();
      if (good >= 3) {
        Serial.print(F("GASIT ")); printMap(P[d], P[c], P[k], P[a]);
        Serial.print(F("  mod=0x")); Serial.print(mode, HEX);
        Serial.print(F("  (")); Serial.print(good); Serial.println(F("/4)"));
        if (!found) { found = true; fDat = P[d]; fCmd = P[c]; fClk = P[k]; fAtt = P[a]; }
      }
    }
  }
  if (!found) {
    Serial.println(F("nimic. Controller pornit? (LED receptor fix = conectat). Reîncerc in 3 s."));
    return;
  }
  Serial.print(F(">>> FOLOSESC ")); printMap(fDat, fCmd, fClk, fAtt); Serial.println();
  Serial.print(F(">>> in ia_robot.ino: PS2_DAT=")); Serial.print(fDat);
  Serial.print(F(" PS2_CMD=")); Serial.print(fCmd);
  Serial.print(F(" PS2_CLK=")); Serial.print(fClk);
  Serial.print(F(" PS2_ATT=")); Serial.println(fAtt);
  Serial.println(F("(A0=14 A1=15 A2=16 A3=17)"));
  ps2Pins(fDat, fCmd, fClk, fAtt);
  ps2Config();
}

const char* const BTN[16] = { "SELECT", "L3", "R3", "START", "UP", "RIGHT", "DOWN", "LEFT",
                              "L2", "R2", "L1", "R1", "TRI", "CIRC", "CROSS", "SQ" };

void setup() {
  Serial.begin(115200);
  Wire.begin();
  Wire.setWireTimeout(3000, true);
  pcaAllOff();
  Serial.println(F("ps2_probe gata"));
  delay(300);
  scan();
}

unsigned long lastScan = 0, lastPrint = 0, lastCfg = 0;

void loop() {
  if (Serial.available()) { if (Serial.read() == 'r') { lastScan = millis(); if (found) ps2Release(); scan(); } }
  if (!found) {
    if (millis() - lastScan > 3000) { lastScan = millis(); scan(); }
    return;
  }
  if (millis() - lastPrint < 100) return;
  lastPrint = millis();
  bool ok = poll();
  if (!ok) { Serial.println(F("fara raspuns (controller oprit / deconectat?)")); return; }
  if (rx[1] != 0x79 && millis() - lastCfg > 2000) { lastCfg = millis(); ps2Config(); }   // re-config după reconectare
  uint16_t b = ~(rx[3] | (rx[4] << 8));
  Serial.print(F("mod=")); Serial.print(rx[1], HEX);
  Serial.print(F(" LX=")); Serial.print(rx[7]); Serial.print(F(" LY=")); Serial.print(rx[8]);
  Serial.print(F(" RX=")); Serial.print(rx[5]); Serial.print(F(" RY=")); Serial.print(rx[6]);
  if (rx[1] == 0x79) {
    Serial.print(F(" | L2=")); Serial.print(rx[19]); Serial.print(F(" R2=")); Serial.print(rx[20]);
    Serial.print(F(" X=")); Serial.print(rx[15]); Serial.print(F(" SQ=")); Serial.print(rx[16]);
  }
  Serial.print(F(" |"));
  for (uint8_t i = 0; i < 16; i++) if (b & (1 << i)) { Serial.print(' '); Serial.print(BTN[i]); }
  Serial.println();
}
