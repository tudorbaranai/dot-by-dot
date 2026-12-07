# Placa V5.5a — PCA9685 @ 0x60 (I2C), PWM 50Hz
Motoare (AT8870, 2 canale/motor, confirmat 2026-12-07):
- FL: fwd 8,  back 9
- RL: fwd 10, back 11
- FR: fwd 13, back 12
- RR: fwd 15, back 14
Servo: canal 1 (rândul "1" de la Servo) — merge 0..180 cu puls 0.5-2.5ms
Encodere (pini Arduino, A/B, confirmat 2026-12-07):
- FL: 8, 9   (PCINT0, port B)
- RL: 6, 7   (PCINT2, port D)
- FR: 4, 5   (PCINT2, port D)
- RR: 2, 3   (INT0/INT1 sau PCINT2)
Encoder: 12 PPR x 1:30 = 360 impulsuri/rot pe canal, x4 quadratura = 1440/rot roata
ESP32 <-> UNO: header BT/WIFI pe placa (VCC 5V, GND, RX=D0, TX=D1)
Calibrare podea (2026-12-07, după schimbarea roților din față):
- M 0 200 -> 200 mm înainte (ky = 1.0)
- M 200 0 -> 200 mm la DREAPTA + ~20 mm înainte (mașina era pusă invers la măsurare)
- Corecție (în planner): cmd_x = dx ; cmd_y = dy - 0.1*dx   (VERIFICAT: 200 mm dreapta drept)

# ESP32 (esp_bridge/, ESP32-C6)
- UART1 spre UNO: GPIO4 TX, GPIO5 RX, 115200
- HTTP :80  `/` = lumea 3D (world/, gzip din flash; fără world/index.html -> pagina veche)
  `/coase` pagina veche de cusut · `POST /job` · `GET /status` · `POST /stop` · `POST /update` (OTA)
  CORS `*` pe tot (lumea poate fi servită de pe laptop în dev)
- WebSocket :81  ESP->browser: `@T`/`@B` (linii de la UNO), `@I <ip> <sta|ap>` la conectare
  browser->ESP: `$...` -> UNO (+\n); în timpul /job doar `$H`/`$!` (și opresc jobul)
- TCP :3333 punte directă spre UNO (neschimbat)
- Bibliotecă: `arduino-cli lib install WebSockets` (links2004, 2.7.2)
- Partiții: **no_fs** (2 x 1.9 MB APP, OTA ok, fără SPIFFS). Binarul (~1.4 MB) NU mai încape în schema veche
  (default, 1.25 MB) -> **prima încărcare cu no_fs trebuie făcută prin USB**; apoi OTA merge.
- Build: `tools/build_esp.sh` (regenerează esp_bridge/world_files.h din world/ și compilează în build/esp)
- USB:  `arduino-cli upload -b esp32:esp32:esp32c6:CDCOnBoot=cdc,PartitionScheme=no_fs -p /dev/cu.usbmodem* --input-dir build/esp esp_bridge`
- OTA:  `curl -H "Origin: http://iadigitala.local" -F "firmware=@build/esp/esp_bridge.ino.bin" http://iadigitala.local/update`
- După orice modificare în world/ trebuie rulat din nou build_esp.sh + OTA (fișierele sunt în firmware).

## PS2 / drive mode (firmware ia_robot, 2026-12-07)
Receptor PS2: pinii în `ia_robot.ino` sus (`PS2_DAT/CMD/CLK/ATT`). **Confirmat cu ps2_probe:**
DAT=D12 CMD=D11 CLK=D13 ATT=D10, mod 0x79 (presiuni progresive). Stick-uri în repaus ~128/127 (X 0=stânga, Y 0=sus).
Robustețe: cadru valid = octet 2 0x5A + mod 0x41/0x73/0x79; la cadru stricat se păstrează ultima stare,
deconectat abia după 5 cadre rele la rând (100 ms); butoanele trebuie stabile 2 cadre (evenimente fără glitch-uri);
accelerația/frâna din octeții de presiune (zonă moartă 12), stick-uri zonă moartă ±12, CLK 10 us.
Pad-ul e pus în analog + presiuni (mod 0x79) -> R2/L2 dau 0..255.

| control | efect |
|---|---|
| START | drive mode on/off (și `$Q`) |
| R2 (presiune) | accelerație |
| L2 (presiune) | frână, apoi marșarier după oprire |
| stick stânga X | viraj (rotirea crește cu viteza, ca la mașină; inversat în marșarier) |
| stick dreapta X | deplasare laterală (strafe) |
| PĂTRAT ținut | frână de mână -> drift (viteza rămâne fixă în lume, corpul se rotește; cu viraj se rotește și pe loc) |
| X (CROSS) ținut | pix jos |
| TRIUNGHI ținut | claxon (flag 16 în `@T`) |
| SELECT | reset odometrie (= `$Z`) |
| orice buton | `@B nume` la apăsare |

Fără input: rulează liber și se oprește singură. Pad deconectat și fără `$J` -> frânează până la oprire.
Prioritate: pad folosit în ultimele 500 ms > `$J` (expiră la 300 ms) > pad în repaus > oprire.

Comenzi noi (`$` + ok/err):
- `$Q` comută drive mode; `$Q 1` / `$Q 0` setează explicit
- `$J thr steer flags` — thr/steer −255..255; flags: **1 = frână de mână, 2 = pix**. Primul `$J` cu thr/steer ≠ 0 intră singur în drive mode
- `$Z` reset odometrie; `$W lxly` (mm, implicit 140, în EEPROM); `$Y [grade]` rotire pe loc cu odometria (implicit 360) pentru calibrarea `$W`
- `$H` în drive mode = oprește mașina, rămâne în drive mode; `$!` = oprește și iese din drive mode
- În drive mode `$M $X $R $T $Y` răspund `err` (ieși întâi cu `$Q 0` / START). `$P` merge (fără delay)
- Telemetrie mereu (și în timpul `$M`): `@T ms x y th_mrad v flags`, 20 Hz în mișcare / 2 Hz în repaus. `th` nu e împachetat (continuu, poate trece de ±6283)
- EEPROM: MAGIC 0x1A08; o configurație veche 0x1A07 e migrată (păstrează sign/kx/ky/kp/servo, adaugă lxly=140)
- Constante „senzație” sus în firmware: VMAX 400 mm/s, ACC 450, BRAKE 1200, WMAX 2.2 rad/s, drift etc.
  Drive mode aplică și corecția SKEW 0.1 (lateral -> 10% înainte) și kx/ky; odometria la fel.

## TESTING (când UNO e conectat)
Port: `ls /dev/cu.usb*` -> mai jos `PORT=/dev/cu.usbmodemXXXX`. **Upload-ul pe UNO eșuează dacă firul ESP GPIO4 -> UNO RX (D0) e conectat: scoate-l la upload, pune-l la loc după.**
1. **Probe pini PS2** (mașina poate sta pe masă, motoarele sunt oprite):
   ```
   arduino-cli compile --fqbn arduino:avr:uno ps2_probe && arduino-cli upload -p $PORT --fqbn arduino:avr:uno ps2_probe
   arduino-cli monitor -p $PORT -c baudrate=115200
   ```
   Pornește controllerul (LED-ul receptorului devine fix). Caută `GASIT ...` / `>>> in ia_robot.ino: PS2_DAT=..`.
   Apasă butoane / L2 / R2 -> trebuie să apară numele și presiunile (`mod=79`). `r` = rescanare.
2. (Făcut: pinii D12/D11/D13/D10 sunt deja în `ia_robot.ino`.) Dacă alt receptor -> pune pinii găsiți (`PS2_DAT/CMD/CLK/ATT`, A0=14..A3=17).
3. **Flash firmware**:
   ```
   arduino-cli compile --fqbn arduino:avr:uno ia_robot && arduino-cli upload -p $PORT --fqbn arduino:avr:uno ia_robot
   ```
   În monitor: `ready IaDigitala`, apoi `@T ...` la 2 Hz. `$C` -> `pad 1 mode 79`, `lxly 140`, semnele vechi păstrate.
4. **Roțile în aer**: `$M 0 50` încă merge (desen). START -> flag 8 în `@T`. R2 ușor -> toate roțile înainte, viteză crește lin;
   eliberare -> încetinesc lin. L2 -> frână apoi înapoi. Stick stânga cu R2 -> roțile din dreapta mai repede la viraj stânga.
   PĂTRAT + stick -> roțile se rotesc ca la rotire pe loc. X -> pixul coboară, eliberare -> urcă. Oprește controllerul -> roțile se opresc.
   Dacă o roată merge invers față de restul: `$Q 0`, `$T` (roți în aer) și reia.
5. **Pe podea**: viteză mică întâi. Verifică `@T`: înainte -> y crește; dreapta (strafe) -> x crește; viraj stânga -> th crește.
   Dacă mașina oscilează/zumzăie: scade kp cu `$G kp ki kv db` (ex. `$G 25 0 0.5 250`).
6. **Calibrare `$W`**: `$Q 0`, marchează direcția mașinii pe podea, `$Z`, `$Y 360`. Mașina se rotește pe loc până când
   odometria zice 360°. Măsoară unghiul real `A`: `nou = lxly × 360 / A` (ex. s-a rotit doar 330° -> 140×360/330 = 153) -> `$W 153`, repetă până ~360°.
   Apoi la drive: un cerc complet pe pad -> `th` ≈ ±6283.
