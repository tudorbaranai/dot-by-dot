# Competition brief

## 25H@USV, 12th edition

- When: 7–8 December 2026 (25 hours, non-stop)
- Where: FIESC (Facultatea de Inginerie Electrică și Știința Calculatoarelor), USV Suceava, Mansarda Corp C
- Site: http://www.eed.usv.ro/25h/ (works over plain http; the https endpoint fails on TLS)
- Teams: 3 students, max 4 teams this edition

### Official theme (from the site)

> "dezvoltarea de soluții interactive și accesibile folosind inteligența artificială"

Interactive and accessible solutions using AI. Each team gets a piece of equipment
from the organizers and **must use it** to solve the theme. Any other technology,
framework or library is allowed.

### Judging (from the site)

1. Functionality of the project
2. Originality of the idea and creativity of the implementation
3. The pitch / defence of the project (susținerea proiectului)

Jury: Prof. Radu-Daniel Vatavu, drd. Alexandra-Elena Guriță, dr. Mihail Terenti.

## Notes from the opening meeting

- Focus: **cultural heritage (patrimoniu cultural)** + AI. Heritage is what matters; AI is the tool.
- Question to answer: how can we contribute to Romania's cultural heritage, and how can we
  keep those values alive among us?
- The organizers' hardware must be part of whatever idea we choose.

### Stages

1. **Hardware running.** The kit we received (robot car on an Arduino Uno, possibly a camera)
   works and is demonstrable. This alone is the first milestone.
2. **Idea connected.** The hardware is wired into our heritage + AI idea and we can demo it.
3. **Extras.** Anything beyond the organizers' kit (extra sensors, extra features, extra ideas).
   Only if time allows.

Also required: a Git repository for the project (this one).

## Hardware received

| Item | Details | Status |
|---|---|---|
| Robot car kit | V2 metal 4WD mecanum: 3 aluminium chassis plates, 4 mecanum wheels, 4× GM37-520 encoder motors (12 V, 1:30) | assembled, drives from the PS2 gamepad (7 Dec, 15:28) |
| Motor shield | QGPMaker ".pi" V5.5a (PCA9685 over I2C `0x60`, 4× TB67H450) | photographed |
| Arduino Uno | Uno R3 clone (CH340), programmed from Arduino IDE | no code on it yet |
| Battery | LiPo 3S 11.1 V 4000 mAh, XT60 | photographed; charger to check |
| Remote | PS2 wireless gamepad + receiver + PS2x connector board | photographed |
| Camera | In a metal case, model unknown. Must be a separate device: the Uno has only A2/A3 free | needs a photo |
| Not in the kit | Ultrasonic sensor, WiFi/BT module, servos | — |

Full pin map, motor table and vendor notes: [hardware.md](hardware.md).
Photos go in `docs/img/`.
