# 25H

<p align="center">
  <a href="docs/media/car-demo.mp4"><img src="docs/media/car-demo.gif" width="300" alt="The mecanum car driving on a wooden floor, steered with the PS2 gamepad"></a>
  <br>
  <sub>Test drive, 7 Dec 2026, 15:28. Click for the MP4.</sub>
</p>

A robot car that draws Bucovina folk motifs, such as the tree of life, on paper with a marker.

Our team's entry for 25H@USV 2026 at USV Suceava, where this year's theme is interactive,
accessible AI applied to Romania's cultural heritage.

## Where we are

| Stage | Status |
|---|---|
| 1. The organizers' car runs | **Done.** Assembled and driving from the PS2 gamepad |
| 2. Car draws a motif | **Working.** SG90 lifts the marker; motifs drawn as dots (cleanest), dashes or X on a 45 × 60 cm whiteboard |
| 3. Extras | **Working.** 3D Bucovina village in the browser mirrors the real car; places to discover, narration, accessibility modes |

How the pieces fit:

```
PS2 pad -> Uno (car physics, drift, pen, encoder odometry) -> UART -> ESP32-C6 -> Wi-Fi
        -> browser (laptop / phone): Three.js village served by the ESP32 at http://iadigitala.local
```

- **Drive**: START or SELECT switches between driving and menu. R2 gas, L2 brake/reverse, left stick steers,
  right stick strafes, square drifts, X held lowers the pen. In menu mode the pad navigates the web app.
- **Draw ("Coase")**: every discovered place gives a motif. Put the car centred on the board with the pen 9 cm below
  the top edge; it draws the top row first and backs down row by row, 15 mm apart, so the wheels never cross fresh ink.
- **Web only**: Settings → „Mașina fizică” off keeps the motors still and drives only the car in the village.
- Contract between Uno, ESP32 and browser: [docs/plan.md](docs/plan.md). Pins, calibration, flashing: [docs/mapping.md](docs/mapping.md).

## The idea

Romanian folk motifs, like the tree of life (pomul vieții) on Bucovina carpets, painted eggs
and embroidered blouses, are built from straight lines, zigzags, diamonds and stepped shapes.
A mecanum car can drive those lines directly: forward, sideways and diagonally, without turning.

We attach a pencil or marker to the car, put it on a large sheet of paper,
and let it draw the motif line by line.

Cold start to demo, step by step: [docs/demo-setup.md](docs/demo-setup.md).

## The game

You drive the real car through a Bucovina village. Each place, from Voroneț to the shepherds' fold,
unlocks a motif and what it means; then the car draws it on the board.

| | |
|---|---|
| ![The 3D village with the car](docs/img/game-village.jpg) | ![A place card: the sun motif and its meaning](docs/img/game-place-card.jpg) |
| ![Choosing how to draw a motif](docs/img/game-stitch-menu.jpg) | ![The village car close up](docs/img/game-car-closeup.jpg) |

## Getting started

Firmware: open a sketch folder under `firmware/` in Arduino IDE, choose **Arduino Uno**
and the right port, then upload. Or compile from the terminal:

```bash
~/.local/bin/arduino-cli compile -b arduino:avr:uno firmware/<sketch>
```

The motors run only from the LiPo on the shield's battery terminal, never from USB.
Pin map, motor channels and the mecanum move table: [docs/hardware.md](docs/hardware.md).

## The hardware

The organizers' kit: a 4WD mecanum chassis with four GM37-520 encoder motors (12 V, 1:30),
an Arduino Uno clone, a QGPMaker V5.5a motor shield (PCA9685 over I2C), a 3S 4000 mAh LiPo
and a PS2 wireless gamepad. Full inventory and notes in [docs/hardware.md](docs/hardware.md).

## Build progress

| | | |
|---|---|---|
| ![Car from the front, Uno and shield on top](docs/img/car-front.jpg) | ![Car from the front left, battery on top](docs/img/car-front-angle.jpg) | ![Car from above the front](docs/img/car-front-top.jpg) |
| ![Car from the right side, mecanum wheels](docs/img/car-right-side.jpg) | ![Car from the back, 3S LiPo strapped on top](docs/img/car-back.jpg) | |
| ![SG90 servo and whiteboard marker taped across the front](docs/img/pen-mount-front.jpg) | ![The pen mount from the side](docs/img/pen-mount-side.jpg) | ![First marks on the board: a dot, a plus and an X](docs/img/board-first-marks.jpg) |

## What's in here

| Path | What |
|---|---|
| [docs/brief.md](docs/brief.md) | Competition brief: theme, judging, stages, hardware received |
| [docs/hardware.md](docs/hardware.md) | The car: parts, Uno pin map, motor table, vendor notes |
| [docs/demo-setup.md](docs/demo-setup.md) | Cold start to demo: hotspot, ESP32 address, uploads, browser fixes |
| [docs/research/](docs/research/heritage-car-ideas.md) | Day-1 research: ten other heritage car ideas, with sources |
| [LOG.md](LOG.md) | Timestamped build log for the whole 25 hours |
| `firmware/` | Arduino Uno sketches, one folder per sketch; `ia_robot` is the car, `ps2_probe` finds the pad pins, `esp_bridge` is the ESP32-C6 Wi-Fi bridge |
| `software/world/` | The browser app (Three.js village, no build step; vendored three.js) |
| `software/tools/` | Stitch planner, serial/TCP sender, ESP32 build + embed scripts |
| [docs/plan.md](docs/plan.md), [docs/mapping.md](docs/mapping.md) | Architecture contract; pins, calibration and flashing steps |

## Known limitations

- Mecanum wheels slip on a whiteboard, so short sideways moves cover ~60 % of the distance; the planner multiplies them by 1.7. Forward/back is precise, so drawings are planned in columns.
- The marker sits off-centre and slightly slanted; pen-down is calibrated to 3° on our mount (Settings → Pix to recalibrate).
- The ESP32-C6 only does 2.4 GHz: an iPhone hotspot needs "Maximize Compatibility", and the hotspot screen open while the ESP joins.
- Uploading to the Uno fails while the ESP32's TX wire is on the Uno's RX pin; unplug it for uploads.
- The pen servo sometimes buzzes and stays down instead of lifting. Not solved yet.
- Narration uses the browser's Romanian voice, which sounds robotic in Chrome.
- Voice commands need https, or the Chrome flag in the demo setup.

## Contributing

One branch per feature, then a pull request into `main`. After cloning, turn on the
shared pre-push hook once:

```bash
git config core.hooksPath .githooks
```

The hook scans pushed commits for secrets with repo-safe and checks repo hygiene with
repo-quality. It skips itself when those skills aren't installed.

We use Claude Code as a pair programmer; the decisions, wiring and testing are ours.
