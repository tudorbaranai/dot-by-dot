// Scanează magistrala I2C ca să aflăm ce cip comandă motoarele/servo-urile pe placa V5.5a.
// 0x40 = PCA9685 (driver PWM 16 canale) -> motoarele și servo-urile se comandă prin I2C.
#include <Wire.h>

void setup() {
  Serial.begin(115200);
  Wire.begin();
  delay(500);
  Serial.println("Scanare I2C...");
  int found = 0;
  for (byte addr = 1; addr < 127; addr++) {
    Wire.beginTransmission(addr);
    if (Wire.endTransmission() == 0) {
      Serial.print("Gasit dispozitiv la 0x");
      if (addr < 16) Serial.print("0");
      Serial.println(addr, HEX);
      found++;
    }
  }
  Serial.print("Total: ");
  Serial.println(found);
}

void loop() {}
