// =====================================================================
//  Ia Digitală — firmware Arduino UNO pentru mașina mecanum "care coase"
//  Placa de motoare V5.5a: PCA9685 @0x60 (I2C) -> 4x AT8870, servo pe canal 1
//  Encodere: FL 8,9 | RL 6,7 | FR 4,5 | RR 2,3  (1440 impulsuri / tura roții)
//  Receptor PS2: pinii PS2_* de mai jos (de aflat cu ps2_probe)
//
//  Comenzi pe serial (115200, o comandă pe linie, prefix '$', răspuns "ok" / "err"):
//    M dx dy        mută relativ (mm), fără să rotească mașina (+x dreapta, +y înainte)
//    P 0|1          pix sus (0) / jos (1)
//    X s            desenează un X de latură s (mm) centrat în poziția curentă
//    V vel acc      viteză (mm/s) și accelerație (mm/s²)
//    K kx ky        factori de calibrare distanță lateral / înainte
//    G kp ki kv db  parametri regulator
//    S up down      unghiuri servo pentru pix sus / jos (se salvează)
//    A unghi        mișcă servo-ul la un unghi (pentru reglaj)
//    R fl fr rl rr  comandă directă motoare -4095..4095 (se oprește după 400 ms fără comandă nouă)
//    T              testează sensul encoderelor (roțile în aer!) și îl salvează
//    E              afișează encoderele     C  afișează configurația     H sau !  stop
//  Noi (drive mode / lumea 3D):
//    Q [0|1]        drive mode: fără argument = comută, cu argument = setează
//    J thr steer f  pad virtual din browser (thr/steer -255..255, f: 1=frână de mână, 2=pix)
//    Z              resetează odometria (0,0,0)
//    W lxly         (lx+ly) în mm pentru odometria unghiului (se salvează)
//    Y grade        rotire pe loc cu odometria (calibrare W), implicit 360
//  În drive mode M/X/R/T/Y răspund "err" (ieși întâi cu $Q 0 sau START).
//  Telemetrie: "@T ms x y th_mrad v flags" 20 Hz în mișcare / 2 Hz în repaus, "@B nume" la apăsare.
// =====================================================================
#include <Wire.h>
#include <EEPROM.h>

// ------------------------- PS2 (pini de setat după ps2_probe) -------------------------
const uint8_t PS2_DAT = 12;    // confirmat cu ps2_probe 2026-12-07
const uint8_t PS2_CMD = 11;
const uint8_t PS2_CLK = 13;
const uint8_t PS2_ATT = 10;
const uint8_t PS2_US  = 10;    // jumătate de perioadă CLK (us), mai lent = mai sigur

// ------------------------- Drive mode: "senzația de mașină" -------------------------
const float VMAX      = 750;   // mm/s viteză maximă înainte
const float ACC       = 2200;   // mm/s² accelerație la R2 complet
const float BRAKE     = 2500;  // mm/s² frână (L2 / oprire)
const float COAST     = 100;   // mm/s² frecare la rulare liberă
const float REV_K     = 0.9;   // înapoi: fracție din accelerație -> max ~0.6*VMAX
const float WMAX      = 2.2;   // rad/s rotire maximă (la viteză)
const float VSTEER    = 100;   // mm/s de la care virajul e complet
const float VSTRAFE   = 450;   // mm/s lateral (stick dreapta X)
const float TGRIP     = 0.15;  // s, cât de repede "prinde" după drift (~0.5 s total)
const float DRIFT_DEC = 180;   // mm/s² cât scade viteza în drift
const float WDRIFT    = 3.0;   // rad/s rotire în drift
const float WACC      = 10;    // rad/s² cât de repede se schimbă rotirea
const float WHEEL_MAX = 850;   // mm/s limită pe roată
const float SKEW      = 0.1;   // lateral pur => ~10% înainte (calibrare din MAPPING)

// ------------------------- PCA9685 -------------------------
const uint8_t PCA = 0x60;

void pcaW8(uint8_t reg, uint8_t v) {
  Wire.beginTransmission(PCA); Wire.write(reg); Wire.write(v); Wire.endTransmission();
}
void pcaSet(uint8_t ch, uint16_t on, uint16_t off) {
  Wire.beginTransmission(PCA);
  Wire.write(0x06 + 4 * ch);
  Wire.write(on & 0xFF); Wire.write(on >> 8);
  Wire.write(off & 0xFF); Wire.write(off >> 8);
  Wire.endTransmission();
}
void pcaDuty(uint8_t ch, int d) {
  if (d <= 0) pcaSet(ch, 0, 4096);
  else if (d >= 4095) pcaSet(ch, 4096, 0);
  else pcaSet(ch, 0, d);
}
void pcaInit() {
  pcaW8(0x00, 0x10);   // sleep
  pcaW8(0xFE, 121);    // ~50 Hz (necesar pentru servo)
  pcaW8(0x00, 0x20);   // wake + auto-increment
  delay(5);
  pcaW8(0x00, 0xA0);
}

// ------------------------- Motoare -------------------------
enum { FL, FR, RL, RR };
const uint8_t CH_FWD[4]  = { 8, 13, 10, 15 };
const uint8_t CH_BACK[4] = { 9, 12, 11, 14 };
const uint8_t SERVO_CH = 1;
int lastDuty[4] = { 9999, 9999, 9999, 9999 };

void motor(uint8_t m, int d) {
  d = constrain(d, -4095, 4095);
  if (d == lastDuty[m]) return;
  int old = lastDuty[m];
  lastDuty[m] = d;
  bool same = old != 9999 && ((old >= 0) == (d >= 0));   // același sens -> nu mai scriem canalul oprit
  if (d >= 0) { if (!same) pcaDuty(CH_BACK[m], 0); pcaDuty(CH_FWD[m], d); }
  else        { if (!same) pcaDuty(CH_FWD[m], 0);  pcaDuty(CH_BACK[m], -d); }
}
void coastAll() { for (uint8_t m = 0; m < 4; m++) motor(m, 0); }
void brakeAll() {
  for (uint8_t m = 0; m < 4; m++) { pcaDuty(CH_FWD[m], 4095); pcaDuty(CH_BACK[m], 4095); lastDuty[m] = 9999; }
}

// ------------------------- Encodere -------------------------
volatile long enc[4];
volatile uint8_t encPrev[4];
const int8_t QD[16] = { 0, -1, 1, 0, 1, 0, 0, -1, -1, 0, 0, 1, 0, 1, -1, 0 };

static inline void encUpd(uint8_t m, uint8_t cur) {
  enc[m] += QD[(encPrev[m] << 2) | cur];
  encPrev[m] = cur;
}
ISR(PCINT2_vect) {               // port D: pini 2..7
  uint8_t d = PIND;
  encUpd(RR, (d >> 2) & 3);
  encUpd(FR, (d >> 4) & 3);
  encUpd(RL, (d >> 6) & 3);
}
ISR(PCINT0_vect) {               // port B: pini 8, 9
  encUpd(FL, PINB & 3);
}
void encInit() {
  for (uint8_t p = 2; p <= 9; p++) pinMode(p, INPUT_PULLUP);
  encPrev[RR] = (PIND >> 2) & 3; encPrev[FR] = (PIND >> 4) & 3;
  encPrev[RL] = (PIND >> 6) & 3; encPrev[FL] = PINB & 3;
  PCMSK2 = 0b11111100;
  PCMSK0 = 0b00000011;
  PCICR |= (1 << PCIE2) | (1 << PCIE0);
}

// ------------------------- Configurație (EEPROM) -------------------------
struct Cfg {
  uint16_t magic;
  int8_t sign[4];
  float kx, ky;
  float kp, ki, kv, db;
  float vel, acc;
  uint8_t penUp, penDown;
  float lxly;                    // nou: lx+ly (mm) pentru odometria unghiului
};
Cfg cfg;
const uint16_t MAGIC = 0x1A08;
const uint16_t MAGIC_OLD = 0x1A07; // versiunea fără lxly -> păstrăm calibrarea, adăugăm câmpul

void cfgDefaults() {
  cfg.magic = MAGIC;
  for (uint8_t m = 0; m < 4; m++) cfg.sign[m] = 1;
  cfg.kx = 1.0; cfg.ky = 1.0;
  cfg.kp = 40; cfg.ki = 0; cfg.kv = 0.5; cfg.db = 250;
  cfg.vel = 60; cfg.acc = 200;
  cfg.penUp = 60; cfg.penDown = 20;
  cfg.lxly = 140;
}
void cfgSave() { EEPROM.put(0, cfg); }
void cfgLoad() {
  EEPROM.get(0, cfg);
  if (cfg.magic == MAGIC_OLD) { cfg.magic = MAGIC; cfg.lxly = 140; cfgSave(); }
  else if (cfg.magic != MAGIC) { cfgDefaults(); cfgSave(); }
  if (!(cfg.lxly > 20 && cfg.lxly < 1000)) cfg.lxly = 140;
}

long pos(uint8_t m) {
  noInterrupts(); long v = enc[m]; interrupts();
  return v * cfg.sign[m];
}

const float WHEEL_D = 50.0;                    // mm
const float CPMM = 1440.0 / (PI * WHEEL_D);    // impulsuri / mm

// ------------------------- Servo / pix -------------------------
unsigned long lastServoMs = 0;     // mișcările așteaptă servo-ul (pixul se ridică înainte să plece mașina)
// Servo-ul nu împinge markerul în tablă: după o mișcare în jos îi tăiem semnalul (SERVO_RELAX_MS),
// ca să nu se blocheze bâzâind; la următoarea comandă (ridicare) primește din nou semnal.
const unsigned long SERVO_RELAX_MS = 200;
int lastAngle = 180;
bool servoRelaxPending = false;
unsigned long servoRelaxAt = 0;
void servoTick() {
  if (servoRelaxPending && millis() - servoRelaxAt >= SERVO_RELAX_MS) { pcaDuty(SERVO_CH, 0); servoRelaxPending = false; }
}
void servoAngle(int a) {
  lastServoMs = millis();
  a = constrain(a, 0, 180);
  servoRelaxPending = a < lastAngle; servoRelaxAt = lastServoMs; lastAngle = a;
  long us = map(a, 0, 180, 500, 2500);
  pcaDuty(SERVO_CH, us * 4096L / 20000L);
}
bool penIsDown = false;
bool debug = true;
void pen(bool down) {
  servoAngle(down ? cfg.penDown : cfg.penUp);
  if (down != penIsDown) delay(300);
  penIsDown = down;
}
bool ghost = false;               // „doar web”: motoarele stau, mașina virtuală e condusă de pad (odometrie din comenzi)
void penSet(bool down) {          // fără delay (drive mode)
  if (down == penIsDown) return;
  if (!ghost || !down) servoAngle(down ? cfg.penDown : cfg.penUp);
  penIsDown = down;
}

// ------------------------- Odometrie -------------------------
float wv[4];                      // țintă viteză roată (mm/s)
float ox, oy, oth, ov;            // mm, mm, rad (CCW +), mm/s
long encLast[4];
int16_t encD[4];                  // impulsuri de la ultimul tick
unsigned long odoUs, lastMoveMs;

void odomSync() { for (uint8_t m = 0; m < 4; m++) encLast[m] = pos(m); odoUs = micros(); }
void odomReset() { ox = oy = oth = 0; }

void odomTick() {
  servoTick();
  unsigned long now = micros();
  float dt = (now - odoUs) * 1e-6; odoUs = now;
  float a[4];
  bool mv = false;
  for (uint8_t m = 0; m < 4; m++) {
    long c = pos(m), d = c - encLast[m];
    encLast[m] = c;
    encD[m] = constrain(d, -30000, 30000);
    if (ghost) { a[m] = wv[m] * dt; if (wv[m] != 0) mv = true; continue; }
    if (d) mv = true;
    a[m] = d / CPMM;
  }
  if (mv) lastMoveMs = millis();
  // cinematica directă mecanum (+x dreapta, +y înainte, CCW +)
  float by = (a[FL] + a[FR] + a[RL] + a[RR]) * 0.25;
  float bx = (a[FL] - a[FR] - a[RL] + a[RR]) * 0.25;
  float bt = (-a[FL] + a[FR] - a[RL] + a[RR]) * 0.25 / cfg.lxly;
  bx /= cfg.kx;
  by = by / cfg.ky + SKEW * bx;
  float tm = oth + bt * 0.5, c = cos(tm), s = sin(tm);
  ox += bx * c - by * s;
  oy += bx * s + by * c;
  oth += bt;
  if (dt > 0.001) {
    float sp = sqrt(bx * bx + by * by) / dt;
    if (by < 0) sp = -sp;
    ov += (sp - ov) * 0.3;
  }
}

// ------------------------- Regulator viteză roți -------------------------
float perr[4];                    // eroare de poziție integrată (impulsuri)

void wheelReset() { for (uint8_t m = 0; m < 4; m++) { wv[m] = 0; perr[m] = 0; } }
void wheelCtrl(float dt) {
  if (ghost) { coastAll(); return; }
  for (uint8_t m = 0; m < 4; m++) {
    float tv = wv[m] * CPMM;
    perr[m] = constrain(perr[m] + tv * dt - encD[m], -120, 120);
    float u = cfg.kv * tv + cfg.kp * perr[m];
    if (fabs(tv) < 1 && fabs(perr[m]) <= 4) u = 0;
    else if (fabs(u) > 1) u += (u > 0 ? cfg.db : -cfg.db);
    motor(m, (int)u);
  }
}

// ------------------------- Telemetrie -------------------------
bool driveMode = false, hbOn = false, hornOn = false, menuMode = false;   // menuMode: pad-ul controlează doar pagina web
bool padOk = false;
unsigned long lastTel;

uint8_t flagsNow() {
  return (penIsDown ? 1 : 0) | (hbOn ? 2 : 0) | (padOk ? 4 : 0) | (driveMode ? 8 : 0) | (hornOn ? 16 : 0) | (!driveMode && padOk ? 32 : 0) | (ghost ? 64 : 0);   // condus oprit = meniu
}
void telem() {
  unsigned long now = millis();
  if (now - lastTel < (now - lastMoveMs < 300 ? 50UL : 500UL)) return;
  if (Serial.availableForWrite() < 50) return;     // nu blocăm bucla
  lastTel = now;
  char b[56];
  sprintf_P(b, PSTR("@T %lu %ld %ld %ld %d %u"), now, (long)ox, (long)oy, (long)(oth * 1000), (int)ov, flagsNow());
  Serial.println(b);
}

// ------------------------- Mișcare -------------------------
bool abortRequested() {
  if (Serial.available() && (Serial.peek() == '!' || Serial.peek() == 'H')) {
    while (Serial.available()) Serial.read();
    return true;
  }
  return false;
}

bool moveRel(float dx, float dy) {
  while (millis() - lastServoMs < 220) { odomTick(); }   // servo-ul încă se mișcă -> așteptăm
  float ex = dx * cfg.kx, ey = dy * cfg.ky;
  float d[4];
  d[FL] = ey + ex; d[FR] = ey - ex; d[RL] = ey - ex; d[RR] = ey + ex;

  float L = 0;
  for (uint8_t m = 0; m < 4; m++) L = max(L, fabs(d[m]));
  if (L < 0.05) return true;

  float a = cfg.acc, v = cfg.vel;
  float ta = v / a, da = 0.5 * a * ta * ta;
  if (2 * da > L) { ta = sqrt(L / a); v = a * ta; da = L / 2; }
  float tc = (L - 2 * da) / v;
  float T = 2 * ta + tc;

  long start[4]; float integ[4];
  for (uint8_t m = 0; m < 4; m++) { start[m] = pos(m); integ[m] = 0; }

  unsigned long t0 = micros(), last = t0;
  bool ok = true;
  while (true) {
    unsigned long now = micros();
    if (now - last < 10000) continue;           // 100 Hz
    float dt = (now - last) * 1e-6; last = now;
    float t = (now - t0) * 1e-6;
    odomTick(); telem();                        // odometria merge și în timpul M

    float s, sv;
    if (t < ta)           { s = 0.5 * a * t * t;      sv = a * t; }
    else if (t < ta + tc) { s = da + v * (t - ta);    sv = v; }
    else if (t < T)       { float tr = T - t; s = L - 0.5 * a * tr * tr; sv = a * tr; }
    else                  { s = L; sv = 0; }

    bool settled = true;
    for (uint8_t m = 0; m < 4; m++) {
      float frac = d[m] / L;
      float target = start[m] + frac * s * CPMM;
      float tv = frac * sv * CPMM;
      float err = target - pos(m);
      integ[m] = constrain(integ[m] + err * dt, -200, 200);
      float u = cfg.kv * tv + cfg.kp * err + cfg.ki * integ[m];
      if (fabs(u) > 1) u += (u > 0 ? cfg.db : -cfg.db);
      if (t >= T && fabs(err) <= 8) u = 0;
      if (fabs(err) > 8) settled = false;
      motor(m, (int)u);
    }
    if (t >= T && settled) break;
    if (t > T + 0.5) break;                      // nu bloca la infinit (așezarea finală durează mult, 1 mm e destul)
    if (abortRequested()) { ok = false; break; }
  }
  brakeAll(); delay(60); coastAll();
  if (debug) {
    Serial.print(F("dbg T=")); Serial.print(T, 2);
    Serial.print(F(" t=")); Serial.print((micros() - t0) * 1e-6, 2);
    Serial.print(F(" err"));
    for (uint8_t m = 0; m < 4; m++) {
      Serial.print(' '); Serial.print((long)(start[m] + d[m] * CPMM - pos(m)));
    }
    Serial.println();
  }
  return ok;
}

bool drawX(float s) {
  float h = s / 2;
  pen(false);
  if (!moveRel(-h, -h)) return false;
  pen(true);
  if (!moveRel(s, s)) return false;
  pen(false);
  if (!moveRel(-s, 0)) return false;
  pen(true);
  if (!moveRel(s, -s)) return false;
  pen(false);
  return moveRel(-h, h);
}

// rotire pe loc până când odometria zice "deg" grade -> calibrare $W
bool spinCal(float deg) {
  if (deg == 0) deg = 360;
  float dir = deg > 0 ? 1 : -1, goal = fabs(deg) * PI / 180, th0 = oth, w = 0;
  wheelReset();
  unsigned long t0 = millis(), last = micros();
  bool ok = true;
  while (true) {
    unsigned long now = micros();
    if (now - last < 10000) continue;
    float dt = (now - last) * 1e-6; last = now;
    odomTick(); telem();
    float rem = goal - (oth - th0) * dir;
    if (rem <= 0.005) break;
    w = fminf(fminf(1.2, 0.15 + rem * 1.5), w + 2 * dt);   // rampă + încetinire la final
    float r = dir * w * cfg.lxly;
    wv[FL] = -r; wv[RL] = -r; wv[FR] = r; wv[RR] = r;
    wheelCtrl(dt);
    if (millis() - t0 > 20000 || abortRequested()) { ok = false; break; }
  }
  brakeAll(); delay(60); coastAll();
  wheelReset();
  Serial.print(F("dbg th=")); Serial.println((oth - th0) * 180 / PI, 1);
  return ok;
}

// ------------------------- Test sens encodere -------------------------
void signTest() {
  const char* const names[4] = { "FL", "FR", "RL", "RR" };
  for (uint8_t m = 0; m < 4; m++) {
    noInterrupts(); long a = enc[m]; interrupts();
    motor(m, 1500); delay(400); coastAll(); delay(300);
    noInterrupts(); long b = enc[m]; interrupts();
    long delta = b - a;
    if (delta != 0) cfg.sign[m] = delta > 0 ? 1 : -1;
    Serial.print(names[m]); Serial.print(F(" delta=")); Serial.print(delta);
    Serial.print(F(" sign=")); Serial.println(cfg.sign[m]);
  }
  cfgSave();
  odomSync();                    // semnele s-au putut schimba
}

// ------------------------- PS2 bit-bang -------------------------
volatile uint8_t *ps2DatIn, *ps2CmdOut, *ps2ClkOut, *ps2AttOut;
uint8_t ps2DatM, ps2CmdM, ps2ClkM, ps2AttM;
uint8_t ps2[21];                  // ultimul răspuns la poll
uint16_t padBtn, padRaw;          // 1 = apăsat (padBtn = stabil 2 cadre)
uint8_t padFail, padCfgStep, padTries;
unsigned long padLastCfg, padLastInput;

// config DualShock 2: intră config, analog blocat, presiuni, ieși
const uint8_t PS2_CFG[4][9] PROGMEM = {
  { 0x01, 0x43, 0x00, 0x01, 0x00, 0x00, 0x00, 0x00, 0x00 },
  { 0x01, 0x44, 0x00, 0x01, 0x03, 0x00, 0x00, 0x00, 0x00 },
  { 0x01, 0x4F, 0x00, 0xFF, 0xFF, 0x03, 0x00, 0x00, 0x00 },
  { 0x01, 0x43, 0x00, 0x00, 0x5A, 0x5A, 0x5A, 0x5A, 0x5A },
};
// numele butoanelor pe biți (gol = fără eveniment: L2/R2)
const char BTN_NAMES[] PROGMEM =
  "select\0l3\0r3\0start\0up\0right\0down\0left\0\0\0l1\0r1\0triangle\0circle\0cross\0square\0";
enum { B_SELECT = 0x0001, B_START = 0x0008, B_RIGHT = 0x0020, B_LEFT = 0x0080, B_L2 = 0x0100, B_R2 = 0x0200,
       B_TRI = 0x1000, B_CROSS = 0x4000, B_SQ = 0x8000 };

void ps2Init() {
  pinMode(PS2_DAT, INPUT_PULLUP);
  pinMode(PS2_CMD, OUTPUT); pinMode(PS2_CLK, OUTPUT); pinMode(PS2_ATT, OUTPUT);
  digitalWrite(PS2_CMD, HIGH); digitalWrite(PS2_CLK, HIGH); digitalWrite(PS2_ATT, HIGH);
  ps2DatIn = portInputRegister(digitalPinToPort(PS2_DAT));   ps2DatM = digitalPinToBitMask(PS2_DAT);
  ps2CmdOut = portOutputRegister(digitalPinToPort(PS2_CMD)); ps2CmdM = digitalPinToBitMask(PS2_CMD);
  ps2ClkOut = portOutputRegister(digitalPinToPort(PS2_CLK)); ps2ClkM = digitalPinToBitMask(PS2_CLK);
  ps2AttOut = portOutputRegister(digitalPinToPort(PS2_ATT)); ps2AttM = digitalPinToBitMask(PS2_ATT);
}
uint8_t ps2Byte(uint8_t b) {
  uint8_t r = 0;
  for (uint8_t i = 0; i < 8; i++) {
    uint8_t s = SREG; cli();
    if (b & 1) *ps2CmdOut |= ps2CmdM; else *ps2CmdOut &= ~ps2CmdM;
    *ps2ClkOut &= ~ps2ClkM;
    SREG = s;
    b >>= 1;
    delayMicroseconds(PS2_US);
    r >>= 1;
    if (*ps2DatIn & ps2DatM) r |= 0x80;
    s = SREG; cli(); *ps2ClkOut |= ps2ClkM; SREG = s;
    delayMicroseconds(PS2_US);
  }
  delayMicroseconds(10);
  return r;
}
// cfg = rând din PS2_CFG (PROGMEM) sau NULL pentru poll; n = câți octeți citim
void ps2Xfer(const uint8_t* cfgRow, uint8_t n) {
  uint8_t s = SREG; cli(); *ps2AttOut &= ~ps2AttM; SREG = s;
  delayMicroseconds(15);
  for (uint8_t i = 0; i < n; i++) {
    uint8_t c;
    if (cfgRow) c = pgm_read_byte(cfgRow + i);
    else c = i == 0 ? 0x01 : (i == 1 ? 0x42 : 0x00);
    uint8_t r = ps2Byte(c);
    if (!cfgRow) ps2[i] = r;
  }
  s = SREG; cli(); *ps2AttOut |= ps2AttM; SREG = s;
}

void setDrive(bool on);

void padPoll() {
  if (padCfgStep) {               // config pas cu pas, câte un pachet la fiecare poll (fără delay)
    ps2Xfer(PS2_CFG[padCfgStep - 1], 9);
    padCfgStep = padCfgStep >= 4 ? 0 : padCfgStep + 1;
    return;
  }
  ps2Xfer(NULL, 21);
  uint8_t mode = ps2[1];
  bool valid = ps2[2] == 0x5A && (mode == 0x41 || mode == 0x73 || mode == 0x79);
  // receptor fără controller: totul 0xFF
  if (valid && mode != 0x41 && (ps2[3] & ps2[4] & ps2[5] & ps2[6] & ps2[7] & ps2[8]) == 0xFF) valid = false;
  if (!valid) {
    if (padFail < 255) padFail++;
    if (padFail >= 5 && padOk) { padOk = false; padBtn = 0; padTries = 0; hornOn = false; }
    return;
  }
  padFail = 0;
  uint16_t b = ~(ps2[3] | (ps2[4] << 8));
  if (!padOk) { padOk = true; padBtn = padRaw = b; }   // fără fronturi false la conectare
  bool stable = b == padRaw;                          // un cadru stricat nu produce evenimente
  padRaw = b;
  uint16_t press = 0, rel = 0;
  if (stable) { press = b & ~padBtn; rel = ~b & padBtn; padBtn = b; }
  b = padBtn;
  unsigned long now = millis();
  bool sticks = false;
  if (mode != 0x41)
    for (uint8_t i = 5; i <= 8; i++) if (abs((int)ps2[i] - 128) > 20) sticks = true;
  if (b || sticks) padLastInput = now;
  hornOn = b & B_TRI;
  if (mode != 0x79 && padTries < 3 && now - padLastCfg > 1000) { padLastCfg = now; padTries++; padCfgStep = 1; }

  if (press) {
    const char* p = BTN_NAMES;
    for (uint8_t i = 0; i < 16; i++) {
      if ((press & (1 << i)) && pgm_read_byte(p)) { Serial.print(F("@B ")); Serial.println((const __FlashStringHelper*)p); }
      while (pgm_read_byte(p)) p++;
      p++;
    }
  }
  // SELECT = comută modul meniu (mașina stă, pad-ul navighează pagina); R3 = recentrare
  // condus oprit = meniu: START sau SELECT comută între condus și pagina web
  if (press & (B_SELECT | B_START)) { setDrive(!driveMode); if (!driveMode) penSet(false); }
  menuMode = !driveMode;
  if (press & 0x0004) odomReset();
  if (menuMode) {                  // stick stânga -> săgeți pentru navigare în pagină
    static uint8_t sdir = 0;
    uint8_t d = 0;
    if (ps2[7] < 50) d = 1; else if (ps2[7] > 205) d = 2; else if (ps2[8] < 50) d = 3; else if (ps2[8] > 205) d = 4;
    if (d && d != sdir) { Serial.print(F("@B ")); Serial.println(d == 1 ? F("left") : d == 2 ? F("right") : d == 3 ? F("up") : F("down")); }
    sdir = d;
    hornOn = false;
    return;
  }
  if (driveMode) {                 // pix pe fronturi -> $P merge când pad-ul stă
    if (press & B_CROSS) penSet(true);
    if (rel & B_CROSS) penSet(false);
  }
}

// ------------------------- Drive mode -------------------------
unsigned long rawUntil = 0;
int16_t jThr, jSteer; uint8_t jFlags;
unsigned long jLast;
float vf, lat, vsx, wz;           // viteză înainte, lateral (drift), strafe (mm/s), rotire (rad/s)

void driveStop() { vf = lat = vsx = wz = 0; wheelReset(); coastAll(); }
void setDrive(bool on) {
  if (on == driveMode) return;
  driveMode = on;
  rawUntil = 0;
  driveStop();
  hbOn = false;
  if (!on) penSet(false);
}

float stick(uint8_t v) {
  int d = (int)v - 128;
  if (abs(d) <= 12) return 0;                       // zonă moartă ±12
  return constrain((d - (d > 0 ? 12 : -12)) / 115.0, -1, 1);
}

uint8_t launch = 0; unsigned long launchT = 0;
void driveStep(float dt) {
  // ---- intrare: pad real (dacă a fost folosit recent) > $J > pad în repaus > oprire
  unsigned long now = millis();
  bool jOn = jLast && now - jLast < 300;
  bool padRecent = padOk && now - padLastInput < 500;
  float thr = 0, brk = 0, st = 0, sf = 0;
  bool hb = false, kill = false;
  if (padRecent || (!jOn && padOk && (!jLast || now - jLast > 1500))) {
    uint8_t mode = ps2[1];
    if (mode == 0x79) {
      // presiunile (nu biții digitali, care uneori sar un cadru)
      if (ps2[20] > 12) thr = (ps2[20] - 12) / 243.0;
      if (ps2[19] > 12) brk = (ps2[19] - 12) / 243.0;
    } else {
      if (padBtn & B_R2) thr = 1;
      if (padBtn & B_L2) brk = 1;
    }
    if (mode == 0x41) st = (padBtn & B_RIGHT ? 1 : 0) - (padBtn & B_LEFT ? 1 : 0);
    else { st = stick(ps2[7]); sf = stick(ps2[5]); }
    hb = padBtn & B_SQ;
    if (menuMode) { thr = brk = st = sf = 0; hb = false; kill = !jOn; }   // în meniu pad-ul nu mișcă mașina (oprire)
  } else if (jOn) {
    if (jThr > 0) thr = jThr / 255.0; else brk = -jThr / 255.0;
    st = jSteer / 255.0;
    hb = jFlags & 1;
    penSet(jFlags & 2);
  } else kill = true;
  if (kill) hb = false;
  hbOn = hb;

  // ---- strafe
  float sxT = kill ? 0 : sf * VSTRAFE;
  vsx += constrain(sxT - vsx, -ACC * dt, ACC * dt);

  // ---- rotire: ca la mașină, proporțională cu viteza (în drift se poate și pe loc)
  float spd = sqrt(vf * vf + lat * lat), wT;
  if (hb) wT = -st * WDRIFT * fminf(1.0, 0.3 + spd / VSTEER);
  else    wT = -st * WMAX * constrain(vf / VSTEER, -1, 1);
  wz += constrain(wT - wz, -WACC * dt, WACC * dt);

  if (hb) {
    // drift: viteza rămâne fixă în lume, corpul se rotește sub ea; scade încet
    float vx = vsx + lat, vy = vf, an = -wz * dt, c = cos(an), s = sin(an);
    float nx = vx * c - vy * s, ny = vx * s + vy * c;
    float m = sqrt(nx * nx + ny * ny);
    if (m > 0.01) { float k = fmaxf(0, m - DRIFT_DEC * dt) / m; nx *= k; ny *= k; }
    lat = nx - vsx; vf = ny;
  } else {
    // aderență: componenta laterală se rotește spre înainte (păstrăm modulul)
    if (lat != 0) {
      float m2 = lat * lat + vf * vf;
      lat *= fmaxf(0, 1 - dt / TGRIP);
      if (fabs(lat) < 1) lat = 0;
      float f = sqrt(fmaxf(0, m2 - lat * lat));
      vf = vf < 0 ? -f : f;
    }
    float a;
    if (kill)          a = vf > 0 ? -BRAKE : (vf < 0 ? BRAKE : 0);
    else if (vf > 5)   a = thr * ACC - brk * BRAKE;              // înainte: R2 accel, L2 frână
    else if (vf < -5)  a = thr * BRAKE - brk * ACC * REV_K;      // înapoi: L2 accel, R2 frână
    else if (thr > 0.5 && brk > 0.5) { a = 0; vf = 0; launch = 1; }   // R2+L2 pe loc: "lansare" pregătită
    else               a = (thr - brk * REV_K) * ACC;            // aproape oprit: alegem sensul
    if (launch == 1 && brk < 0.2) { launch = 2; launchT = now; } // L2 eliberat -> start în forță
    if (launch == 2) { if (now - launchT < 700 && thr > 0.3) a += ACC * 0.8; else launch = 0; }
    if (launch == 1 && thr < 0.2) launch = 0;
    a -= vf * (ACC / VMAX);                                      // rezistență -> max VMAX
    if (thr == 0 && brk == 0) a -= vf > 0 ? COAST : (vf < 0 ? -COAST : 0);
    float nv = vf + a * dt;
    if ((vf > 0 && nv < 0) || (vf < 0 && nv > 0)) nv = 0;        // nu trecem prin zero dintr-un pas
    vf = constrain(nv, -VMAX, VMAX);
  }

  // ---- cinematica inversă mecanum (aceeași convenție ca moveRel)
  float vx = vsx + lat, vy = vf;
  if (fabs(vx) < 1 && fabs(vy) < 1 && fabs(wz) < 0.01 && fabs(wT) < 0.01) {
    vf = lat = vsx = wz = 0;
    wheelReset();                 // repaus: motoare libere, nu ținem poziția
    coastAll();
    return;
  }
  float ex = vx * cfg.kx, ey = (vy - SKEW * vx) * cfg.ky, r = wz * cfg.lxly;
  wv[FL] = ey + ex - r; wv[FR] = ey - ex + r; wv[RL] = ey - ex - r; wv[RR] = ey + ex + r;
  float mx = 0;
  for (uint8_t m = 0; m < 4; m++) mx = fmaxf(mx, fabs(wv[m]));
  if (mx > WHEEL_MAX) for (uint8_t m = 0; m < 4; m++) wv[m] *= WHEEL_MAX / mx;
  wheelCtrl(dt);
}

// ------------------------- Comenzi -------------------------
char buf[64];
uint8_t blen = 0;

void printCfg() {
  Serial.print(F("sign ")); for (uint8_t m = 0; m < 4; m++) { Serial.print(cfg.sign[m]); Serial.print(' '); }
  Serial.print(F("| kx ")); Serial.print(cfg.kx, 3); Serial.print(F(" ky ")); Serial.print(cfg.ky, 3);
  Serial.print(F(" | kp ")); Serial.print(cfg.kp); Serial.print(F(" ki ")); Serial.print(cfg.ki);
  Serial.print(F(" kv ")); Serial.print(cfg.kv); Serial.print(F(" db ")); Serial.print(cfg.db);
  Serial.print(F(" | vel ")); Serial.print(cfg.vel); Serial.print(F(" acc ")); Serial.print(cfg.acc);
  Serial.print(F(" | pen up ")); Serial.print(cfg.penUp); Serial.print(F(" down ")); Serial.print(cfg.penDown);
  Serial.print(F(" | lxly ")); Serial.print(cfg.lxly, 1);
  Serial.print(F(" | pad ")); Serial.print(padOk); Serial.print(F(" mode ")); Serial.println(ps2[1], HEX);
}

void handle(char* line) {
  // acceptăm doar comenzi care încep cu '$' -> zgomotul de pe serial nu mai poate declanșa nimic
  if (line[0] != '$') return;
  line++;
  char c = line[0];
  char* p = line + 1;
  while (*p == ' ') p++;
  bool hasArg = *p != 0;
  float a = strtod(p, &p), b = strtod(p, &p), c3 = strtod(p, &p), d4 = strtod(p, &p);
  bool ok = true;
  if ((driveMode || ghost) && (c == 'M' || c == 'X' || c == 'R' || c == 'T' || c == 'Y')) { Serial.println(F("err")); return; }
  switch (c) {
    case 'M': ok = moveRel(a, b); break;
    case 'P': if (driveMode) penSet(a > 0.5); else pen(a > 0.5); break;
    case 'X': ok = drawX(a > 0 ? a : 10); break;
    case 'V': if (a > 0) cfg.vel = a; if (b > 0) cfg.acc = b; cfgSave(); break;
    case 'K': if (a > 0) cfg.kx = a; if (b > 0) cfg.ky = b; cfgSave(); break;
    case 'G': cfg.kp = a; cfg.ki = b; cfg.kv = c3; cfg.db = d4; cfgSave(); break;
    case 'S':
      if (!hasArg || a < 0 || a > 180 || b < 0 || b > 180 || fabs(a - b) < 10) { ok = false; break; }   // unghiuri absurde = gunoi, nu salvăm
      cfg.penUp = a; cfg.penDown = b; cfgSave(); penIsDown = true; pen(false); break;
    case 'A': servoAngle((int)a); penIsDown = fabs(a - cfg.penDown) < 8; break;   // flag pix pentru telemetrie (cusut cu A)
    case 'R': motor(FL, a); motor(FR, b); motor(RL, c3); motor(RR, d4); rawUntil = millis() + 400; break;
    case 'T': signTest(); break;
    case 'E':
      for (uint8_t m = 0; m < 4; m++) { Serial.print(pos(m)); Serial.print(' '); }
      Serial.println(); break;
    case 'C': printCfg(); break;
    case 'D': debug = a > 0.5; break;
    case 'H': driveStop(); rawUntil = 0; break;                 // oprește, rămâne în drive mode
    case '!': setDrive(false); coastAll(); rawUntil = 0; break; // oprire de urgență: iese din drive mode
    case 'Q': setDrive(hasArg ? a > 0.5 : !driveMode); break;
    case 'O': {   // punct: O [ms_jos] [unghi_sus] -> pix jos, așteaptă, sus (totul local, fără drumuri prin WiFi)
      if (ghost) { ok = false; break; }
      servoAngle(cfg.penDown); penIsDown = true;
      delay(a > 0 ? (int)a : 110);
      servoAngle(b > 0 ? (int)b : cfg.penDown + 30); penIsDown = false;
      break; }   // moveRel-ul următor așteaptă singur să urce pixul
    case 'F': ghost = hasArg ? a > 0.5 : !ghost; coastAll(); wheelReset(); if (ghost) servoAngle(cfg.penUp); break;   // doar web on/off
    case 'J':
      jThr = constrain((int)a, -255, 255); jSteer = constrain((int)b, -255, 255); jFlags = (uint8_t)c3;
      jLast = millis(); if (!jLast) jLast = 1;
      if (!driveMode && (jThr || jSteer)) setDrive(true);       // app-ul intră singur în drive mode
      break;
    case 'Z': odomReset(); break;
    case 'W': if (a > 20 && a < 1000) { cfg.lxly = a; cfgSave(); } else ok = false; break;
    case 'Y': ok = spinCal(hasArg ? a : 360); break;
    default: ok = false;
  }
  Serial.println(ok ? F("ok") : F("err"));
}

void setup() {
  Serial.begin(115200);
  Wire.begin();
  Wire.setClock(400000);
  Wire.setWireTimeout(3000, true);   // nu bloca programul dacă I2C se agață (zgomot de la servo/motoare)
  pcaInit();
  cfgLoad();
  coastAll();
  encInit();
  odomSync();
  ps2Init();
  pen(false);
  Serial.println(F("ready IaDigitala"));
}

unsigned long tickUs, padMs;

void loop() {
  servoTick();
  if (Wire.getWireTimeoutFlag()) { Wire.clearWireTimeoutFlag(); pcaInit(); for (uint8_t m = 0; m < 4; m++) lastDuty[m] = 9999; }
  if (rawUntil && millis() > rawUntil) { coastAll(); rawUntil = 0; }
  while (Serial.available()) {
    char ch = Serial.read();
    if (ch == '\n' || ch == '\r') {
      if (blen) { buf[blen] = 0; handle(buf); blen = 0; }
    } else if (blen < sizeof(buf) - 1) {
      buf[blen++] = ch;
    }
  }
  unsigned long us = micros();
  if (us - tickUs >= 10000) {                 // 100 Hz: odometrie + control
    float dt = (us - tickUs) * 1e-6; tickUs = us;
    if (dt > 0.05) dt = 0.05;
    odomTick();
    if (driveMode) driveStep(dt);
    telem();
  }
  if (millis() - padMs >= 20) { padMs = millis(); padPoll(); }   // PS2 la 50 Hz
}
