# Demo setup

How to get the car, the ESP32 and the game running, from a cold start. Written on 8 Dec 2026
for the 25H presentation.

## What talks to what

| Part | Job |
|---|---|
| Arduino Uno | Drives the motors and the pen servo; reads the PS2 pad |
| ESP32-C6 Pico | Joins the hotspot, serves the 3D game, passes commands to the Uno |
| Phone hotspot | The one network the ESP32 and the laptop share (2.4 GHz) |
| Laptop browser | Runs the game at the ESP32's address |

## Before the demo (5 minutes)

1. Phone: turn on the hotspot. Band **2.4 GHz**. Name and password are the ones in
   `firmware/esp_bridge/wifi_secrets.h` (not in Git; the phone remembers them).
2. Laptop: connect to the same hotspot.
3. Car: battery in, ESP32 VBUS wire connected. Wait about 15 s.
4. Browser: open `http://<ESP32 address>/`. The address is printed on the ESP32 serial port.
   If it doesn't load, see "Find the ESP32's address" below.
5. PS2 pad: switch it on, wait for the receiver LED to stay lit, press **START** once to drive.

Drive: R2 forward, L2 back, sticks steer and strafe, X pen up/down.
START again switches to menu mode: the pad moves through the page and the car stays still.

## Drawing on the board

- Board: 45 × 60 cm, flat on the floor. Car: 22 × 21 cm, pen 3 cm in front, centred.
- Place the car centred left to right, **pen 9 cm below the top edge**.
- In the game, open a place's card → **Coase** → Puncte, 15 mm. Try "Rapid 7×7" first.
- The car draws the top row first and backs down row by row, so the wheels never cross fresh marker.
  Widest motif: ±9 cm. Tallest: 18 cm.

## Find the ESP32's address

The hotspot can give the ESP32 a new address. To read it:

1. Battery out, unplug the ESP32's **VBUS** wire (keep GND and GP4/GP5).
2. USB-C cable from the laptop to the ESP32.
3. Read its serial output; it prints `IP: ...` every few seconds:

```bash
~/.local/bin/arduino-cli monitor -p /dev/cu.usbmodem* -c baudrate=115200
```

4. Unplug USB-C, VBUS wire back, battery in.

If the hotspot isn't found, the ESP32 makes its own network after 15 s: `IaDigitala`, password
`bucovina`, game at `http://192.168.4.1/`. The laptop loses internet while on it.

## Rebuild and upload the ESP32

Needed only when `software/world/` or `firmware/esp_bridge/` changes, or for a new hotspot.

1. Wi-Fi details: copy `firmware/esp_bridge/wifi_secrets.example.h` to `wifi_secrets.h` and fill in
   the hotspot name and password.
2. Build (also packs the game files into the firmware):

```bash
PATH="$HOME/.local/bin:$PATH" bash software/tools/build_esp.sh
```

3. Battery out, VBUS wire off, USB-C in, then upload:

```bash
~/.local/bin/arduino-cli upload -b "esp32:esp32:esp32c6:CDCOnBoot=cdc,PartitionScheme=no_fs" -p /dev/cu.usbmodem* --input-dir build/esp firmware/esp_bridge
```

One-time setup on a new Mac: `arduino-cli config add board_manager.additional_urls
https://espressif.github.io/arduino-esp32/package_esp32_index.json`, then
`arduino-cli core install esp32:esp32` and `arduino-cli lib install WebSockets`.

The Uno sketch is `firmware/ia_robot`; upload it from Arduino IDE (board: Arduino Uno), with the battery out
and the ESP32 TX wire unplugged from the Uno RX pin (the upload fails otherwise).

## Browser fixes

- **"This site can't be reached" in Chrome while Terminal works:** System Settings →
  Privacy & Security → **Local Network** → turn on Google Chrome, then quit and reopen Chrome.
- **Voice commands don't work:** browsers only allow the microphone on https pages. In Chrome open
  `chrome://flags/#unsafely-treat-insecure-origin-as-secure`, add `http://<ESP32 address>`
  (the ESP32's address), set it to Enabled and relaunch.
- **Narration sounds robotic:** the game uses the best Romanian voice the browser has. On this Mac
  that's Ioana. For a better one, download "Ioana (Enhanced)" in System Settings → Accessibility →
  Spoken Content → System voice → Manage Voices → Romanian, or open the game in Microsoft Edge,
  which has a natural online Romanian voice.
