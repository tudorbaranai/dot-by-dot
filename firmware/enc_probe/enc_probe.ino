// Află pe ce pini Arduino sunt encoderele: numără schimbările de stare pe fiecare pin
// cât timp învârți roțile cu mâna. Afișează la fiecare secundă pinii care s-au schimbat.
const uint8_t pins[] = {2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, A0, A1, A2, A3};
const uint8_t N = sizeof(pins);
uint8_t last[N];
unsigned long cnt[N];

void setup() {
  Serial.begin(115200);
  for (uint8_t i = 0; i < N; i++) { pinMode(pins[i], INPUT_PULLUP); last[i] = digitalRead(pins[i]); }
  Serial.println("READY");
}

void loop() {
  static unsigned long t = millis();
  for (uint8_t i = 0; i < N; i++) {
    uint8_t v = digitalRead(pins[i]);
    if (v != last[i]) { last[i] = v; cnt[i]++; }
  }
  if (millis() - t >= 1000) {
    t = millis();
    bool any = false;
    for (uint8_t i = 0; i < N; i++) if (cnt[i]) {
      if (!any) { Serial.print("schimbari: "); any = true; }
      if (pins[i] >= A0) { Serial.print("A"); Serial.print(pins[i] - A0); } else Serial.print(pins[i]);
      Serial.print("="); Serial.print(cnt[i]); Serial.print("  ");
      cnt[i] = 0;
    }
    if (any) Serial.println();
  }
}
