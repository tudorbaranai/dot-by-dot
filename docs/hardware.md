# Hardware: V2 metal mecanum car

Notes from the vendor manual (`V2_metal_car.zip`, by QGPMaker / 7gp.cn) and photos of our
unpacked kit (7 Dec, 12:24). Things marked **check** are not confirmed on our car yet.

## What it is

A 4-wheel **mecanum** car (the vendor's "wheat wheel" is a mistranslation). Each wheel has
angled rollers, so the car can drive forward/back, slide sideways, go diagonally and spin in place.
The **chassis** is the metal frame everything bolts onto: in our kit, the orange aluminium plates.

## Our kit (checked from photos)

| # | Part | Qty | What we have | Seen in a photo |
|---|---|---|---|---|
| 1 | Chassis plates | 3 | Orange anodised aluminium, pre-drilled for the motors | ✅ (still wrapped; count **check**) |
| 2 | Mecanum wheels | 4 | Angled-roller wheels | ❌ no photo yet |
| 3 | Motors | 4 | **GM37-520**, 12 V, 333 rpm, 1:30 gearbox, Hall encoder 12 ppr, A/B phase | ✅ |
| 4 | Arduino Uno | 1 | Blue Uno R3 clone, ATmega328P + CH340 USB chip | ✅ |
| 5 | Motor shield | 1 | **".pi" V5.5a** (QGPMaker). Same motor channels and encoder pins as the V5.3 schematic and the V5.5 library | ✅ |
| 6 | Battery | 1 | **LiPo 3S 11.1 V 4000 mAh**, XT60 plug + white balance lead | ✅ |
| 7 | Power cable | 1 | Red/black lead with XT60, next to the battery | ✅ (partly) |
| 8 | Charger / "adapter" | ? | Mentioned, not photographed | ❌ **check**: a LiPo needs a 3S balance charger |
| 9 | PS2 wireless gamepad | 1 | SELECT / MODE / START, 2 sticks | ✅ |
| 10 | PS2 receiver dongle | 1 | Plugs into the PS2 socket | ✅ |
| 11 | PS2x Connector board | 1 | PS2 socket on a small board with a 6-pin cable plug (VCC GND CLK DATA CMD ATT), to mount the receiver away from the shield | ✅ |
| 12 | Cables | several | Motor/encoder leads, blue USB cable (inside the chassis wrap) | ✅ (partly) |
| 13 | Screws, nuts, standoffs | 1 bag | | ✅ |
| 14 | Camera in a metal case | 1 | Unknown model | ❌ **check**: need a photo of it and its label |

Not in our kit, although the shield has a header for them: **ultrasonic sensor**, **WiFi/BT module**,
**servos / robot arm**. So the vendor's obstacle-avoidance and arm examples won't run as-is.

| Part | Details |
|---|---|
| Motor shield chips | PCA9685 PWM chip on I2C `0x60`, 4× TB67H450 motor drivers, MP2307 DC-DC (battery → 5 V) |
| Shield connectors (V5.5a photo) | Battery: blue screw terminal + DC barrel jack + white 2-pin VIN; yellow jumper by the terminal (**check** what it selects); M1–M4 screw terminals each with a small white encoder plug; built-in PS2 socket; I2C (GND VCC SCL SDA); ultrasonic (VCC TRIG ECHO GND); BT/WiFi; servo headers 0–7 |
| Encoder counts | 12 ppr × 30 (gearbox) × 4 (both edges, both channels) = **1440 counts per wheel turn**. The vendor library defaults to 4320 (a 1:90 motor), so pass 1440: `QGPMaker_Encoder enc(1, 1440);` |
| Top speed | 333 rpm at the wheel. With ~80 mm wheels (**check**) that is about 1.4 m/s: far too fast indoors, so cap the speed in code |
| Battery runtime | 4000 mAh; the 4 motors draw roughly 0.3–0.5 A each when cruising, so about an hour of driving. Stop at 3.5 V per cell (10.5 V) |

## Pin map (Uno)

| Pin | Used by | Note |
|---|---|---|
| D0 / D1 | USB serial, shared with the WiFi/BT header | Unplug a BT module while uploading |
| D2, D3 | Encoder 3 | pin-change interrupts |
| D4, D5 | Encoder 4 | |
| D6, D7 | Encoder 2 | |
| D8, D9 | Encoder 1 | |
| D10–D13 | PS2 receiver: ATT D10, CMD D11, DAT D12, CLK D13 | `config_gamepad(13, 11, 10, 12, …)` |
| A0 / A1 | Ultrasonic TRIG / ECHO | from the vendor's obstacle-avoidance example |
| A2, A3 | **free** | |
| A4 / A5 | I2C SDA / SCL to the PCA9685 | shared with the I2C header |

Motors and servos are **not** on Uno pins: they are PCA9685 channels, driven over I2C.

| Motor | PCA9685 channels (A, B) |
|---|---|
| M1 | 2, 3 |
| M2 | 1, 4 |
| M3 | 5, 7 |
| M4 | 0, 6 |

Servo outputs `getServo(0..7)` are the remaining PWM headers on the shield.

**Consequence:** the Uno has only A2/A3 free, so a camera cannot hang off it. The camera and the
AI run on a separate device (ESP32-CAM, phone or laptop) and send commands to the car over the
WiFi/BT serial header or I2C.

## Driving the wheels

Vendor library: `QGPMaker_MotorShield` (Adafruit Motor Shield V2 API, renamed).

```cpp
#include <Wire.h>
#include "QGPMaker_MotorShield.h"

QGPMaker_MotorShield AFMS;                 // I2C address 0x60
QGPMaker_DCMotor *m1 = AFMS.getMotor(1);   // 1..4

void setup() { AFMS.begin(50); }           // PWM frequency; the demo uses 50 Hz (servos)
void loop()  { m1->setSpeed(200); m1->run(FORWARD); }   // speed 0..255; FORWARD, BACKWARD, BRAKE, RELEASE
```

Mecanum moves from the vendor's `Mecanum4WD.ino` (speed 200):

| Move | M1 | M2 | M3 | M4 |
|---|---|---|---|---|
| Forward | F | F | F | F |
| Backward | B | B | B | B |
| Turn left | B | B | F | F |
| Turn right | F | F | B | B |
| Slide left | B | F | B | F |
| Slide right | F | B | F | B |

So M1+M2 are one side and M3+M4 the other. **Check** which corner each motor is on and flip a
motor's two wires (or its direction in code) if a wheel spins the wrong way.

Encoders: `QGPMaker_Encoder enc(1, 1440);` (1..4, pins above; 1440 counts per wheel turn for our 1:30 motors), uses the bundled `PinChangeInterrupt` code.

## What the zip contains

| Folder | What | Use it? |
|---|---|---|
| `UNO R3 Arduino code/QGPMakerMotorShield_V5.2.zip` | Library + tests (DC motor, encoder, encoder RPM, servo, PWM, PS2, stepper) + examples (`Mecanum4WD`, `ArmCar_2WD`, `Tank2WD_Joystick`) | Yes: our starting point |
| `UNO R3 Arduino code/Motor_Shield_V1.zip` | Older Adafruit-based library and PS2 arm-car sketches | Only for reference |
| `ESP32 Mixly for arduino/` | Mixly block-programming versions of the same demos | No; told us the ultrasonic pins |
| `Mc4WD_firmware/` | Ready-made `.hex` + Arduloader (Windows only) | No; Arduino IDE does this |
| `Motor-Shield-V5.3SCH.pdf` | Shield schematic | Yes, pin questions |
| `3D_Model/*.STEP` | 25 MB chassis model, unreadable file name | Not opened |
| `CH340 serial port driver/` | Windows driver | Not needed on macOS |

## Vendor warnings

- The Uno ships **without code**. Upload a sketch before closing up the chassis.
- Only the Uno can read the encoder motors; an ESP32 board cannot.
- Motors run from the battery, never from USB. Battery and Uno share ground through the shield.
- LiPo safety (ours, not the vendor's): charge only with a balance charger, never below 3.0 V per cell, unplug the battery when not driving, and stop using it if it puffs up.

## Links

- Assembly video: https://www.7gp.cn/archives/973
- Arduino driver info: https://www.7gp.cn/archives/308
- Mixly: https://www.7gp.cn/archives/322
