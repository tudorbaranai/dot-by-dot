// Afla ce canal PCA9685 (adresa 0x60) comanda fiecare motor / servo.
// Nu misca nimic pana nu primeste comanda pe serial:
//   "c <canal> <duty 0-4095>"  -> seteaza un canal
//   "s <canal> <unghi>"        -> puls de servo pe canal
//   "x"                        -> opreste tot
#include <Wire.h>

const uint8_t PCA = 0x60;

void w8(uint8_t reg, uint8_t v) { Wire.beginTransmission(PCA); Wire.write(reg); Wire.write(v); Wire.endTransmission(); }

void setPWM(uint8_t ch, uint16_t on, uint16_t off) {
  Wire.beginTransmission(PCA);
  Wire.write(0x06 + 4 * ch);
  Wire.write(on & 0xFF); Wire.write(on >> 8);
  Wire.write(off & 0xFF); Wire.write(off >> 8);
  Wire.endTransmission();
}

void setDuty(uint8_t ch, uint16_t d) {
  if (d == 0) setPWM(ch, 0, 4096);          // complet oprit
  else if (d >= 4095) setPWM(ch, 4096, 0);  // complet pornit
  else setPWM(ch, 0, d);
}

void allOff() { for (uint8_t c = 0; c < 16; c++) setDuty(c, 0); }

void setup() {
  Serial.begin(115200);
  Wire.begin();
  w8(0x00, 0x10);            // sleep
  w8(0xFE, 121);             // prescale -> ~50 Hz (25MHz / (4096*50) - 1)
  w8(0x00, 0x20);            // wake, auto-increment
  delay(5);
  w8(0x00, 0xA0);            // restart
  allOff();
  Serial.println("READY");
}

void loop() {
  if (!Serial.available()) return;
  char cmd = Serial.read();
  if (cmd == 'x') { allOff(); Serial.println("OFF"); }
  else if (cmd == 'c') {
    int ch = Serial.parseInt(), d = Serial.parseInt();
    setDuty(ch, d);
    Serial.print("CH "); Serial.print(ch); Serial.print(" duty "); Serial.println(d);
  } else if (cmd == 's') {
    int ch = Serial.parseInt(), a = Serial.parseInt();
    // 0.5ms..2.5ms la 50Hz -> 102..512 din 4096
    setDuty(ch, map(a, 0, 180, 102, 512));
    Serial.print("SERVO "); Serial.print(ch); Serial.print(" -> "); Serial.println(a);
  }
}
