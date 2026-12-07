# Hardware: V2 metal mecanum car

Notes from the vendor manual (`V2_metal_car.zip`, by QGPMaker / 7gp.cn). Things marked
**check** are not confirmed on our car yet.

## What it is

A 4-wheel **mecanum** chassis (the vendor's "wheat wheel" is a mistranslation). Each wheel has
angled rollers, so the car can drive forward/back, slide sideways, go diagonally and spin in place.

| Part | Details |
|---|---|
| Controller | Arduino Uno R3 clone, CH340 USB chip (macOS has the driver built in) |
| Motor shield | QGPMaker MotorShield V5.3: PCA9685 PWM chip on I2C `0x60`, 4× TB67H450 motor drivers, MP2307 DC-DC (battery → 5 V) |
| Motors | 4 DC gear motors with quadrature encoders, 4320 counts per wheel turn |
| Battery | 11.1–12 V Li-ion, the vendor suggests 3× 18650 (3500 mAh lasts longer) |
| Shield headers | Ultrasonic (TRIG/ECHO), PS2 gamepad receiver, WiFi/BT (TX/RX), I2C, 8 servo outputs (PWM0–PWM7) |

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

Encoders: `QGPMaker_Encoder enc(1);` (1..4, pins above), uses the bundled `PinChangeInterrupt` code.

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

## Links

- Assembly video: https://www.7gp.cn/archives/973
- Arduino driver info: https://www.7gp.cn/archives/308
- Mixly: https://www.7gp.cn/archives/322
