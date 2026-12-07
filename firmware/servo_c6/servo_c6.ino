// Test servo direct pe ESP32-C6 (fără placa de motoare), ca să vedem dacă servo-ul e bun.
// Servo: maro -> G, roșu -> Vbus (5V din USB-C), portocaliu -> GPIO 4
const int SERVO_PIN = 4;

void writeAngle(int a) {
  // 50 Hz, rezoluție 14 biți: perioadă 20 ms = 16384 pași
  uint32_t us = map(a, 0, 180, 500, 2500);
  ledcWrite(SERVO_PIN, us * 16384 / 20000);
}

void setup() {
  Serial.begin(115200);
  ledcAttach(SERVO_PIN, 50, 14);
}

void loop() {
  for (int a : {90, 45, 90, 135}) {
    writeAngle(a);
    Serial.println(a);
    delay(1500);
  }
}
