# Dot by Dot

A mecanum robot car that draws Bucovina folk motifs as dots on a whiteboard, driven from a 3D village in the browser.

**3rd place at 25H@USV 2026**, USV Suceava, 7–8 December 2026. This year's theme was interactive, accessible AI applied to Romania's cultural heritage.

<p align="center">
  <a href="#user-content-competition-diploma">View the third-place diploma</a>
</p>

<table>
  <tr>
    <td width="50%"><video src="https://github.com/user-attachments/assets/63243e2c-dd18-4820-9be9-6936a40b7d05" controls muted></video></td>
    <td width="50%"><video src="https://github.com/user-attachments/assets/aad24b4c-58bc-488b-970a-5411cda14ece" controls muted></video></td>
  </tr>
  <tr>
    <td align="center"><sub>Test drive and drift on day one, steered with the PS2 gamepad.</sub></td>
    <td align="center"><sub>The car drawing a motif dot by dot on the whiteboard.</sub></td>
  </tr>
</table>

[![License](https://img.shields.io/github/license/tudorbaranai/dot-by-dot?cacheSeconds=3600)](LICENSE)
[![Release](https://img.shields.io/github/v/release/tudorbaranai/dot-by-dot)](https://github.com/tudorbaranai/dot-by-dot/releases)
[![Links](https://github.com/tudorbaranai/dot-by-dot/actions/workflows/links.yml/badge.svg)](https://github.com/tudorbaranai/dot-by-dot/actions/workflows/links.yml)

## The game

You drive the real car through a Bucovina village with a PS2 gamepad. Each place, from Voroneț to the shepherds' fold,
unlocks a motif and what it means, read aloud in Romanian. Then the car draws that motif on the board.
A blind mode (audio only, bigger hints) and a grandparents mode (slower narration, larger text) make it usable for more people.

| | |
|---|---|
| ![The 3D village with the car](docs/img/game-village.jpg) | ![A place card: the sun motif and its meaning](docs/img/game-place-card.jpg) |
| ![Choosing how to draw a motif](docs/img/game-stitch-menu.jpg) | ![The village car close up](docs/img/game-car-closeup.jpg) |


## Build progress

| | | |
|---|---|---|
| ![Car from the front, Uno and shield on top](docs/img/car-front.jpg) | ![Car from the front left, battery on top](docs/img/car-front-angle.jpg) | ![Car from above the front](docs/img/car-front-top.jpg) |
| ![Car from the right side, mecanum wheels](docs/img/car-right-side.jpg) | ![Car from the back, 3S LiPo strapped on top](docs/img/car-back.jpg) | ![SG90 servo and whiteboard marker taped across the front](docs/img/pen-mount-front.jpg) |
| ![The pen mount from the side](docs/img/pen-mount-side.jpg) | ![First marks on the board: a dot, a plus and an X](docs/img/board-first-marks.jpg) | ![The finished car drawing a motif as dots](docs/img/board-dots-drawn.jpg) |

## Where we ended up

| Stage | Status |
|---|---|
| 1. The organizers' car runs | **Done.** Assembled and driving from the PS2 gamepad |
| 2. Car draws a motif | **Done.** SG90 lifts the marker; motifs drawn as dots (cleanest), dashes or X on a 45 × 60 cm whiteboard |
| 3. Extras | **Done.** 3D Bucovina village in the browser mirrors the real car; places to discover, narration, accessibility modes |

<details>
<summary><b>How the pieces fit</b></summary>
<br>

<img src="docs/img/how-it-fits.svg" width="100%" alt="PS2 gamepad to Arduino Uno, UART to ESP32-C6, WebSocket to the browser; the Uno drives four GM37-520 motors and the SG90 pen servo from a 3S LiPo">

- **Drive**: START or SELECT switches between driving and menu. R2 gas, L2 brake/reverse, left stick steers,
  right stick strafes, square drifts, X held lowers the pen. In menu mode the pad navigates the web app.
- **Draw ("Coase")**: every discovered place gives a motif. Put the car centred on the board with the pen 9 cm below
  the top edge; it draws the top row first and backs down row by row, 15 mm apart, so the wheels never cross fresh ink.
- **Web only**: Settings → „Mașina fizică” off keeps the motors still and drives only the car in the village.
- **Contract** between Uno, ESP32 and browser: [docs/plan.md](docs/plan.md). Pins, calibration, flashing: [docs/mapping.md](docs/mapping.md).

</details>

## Getting started

Cold start to demo, step by step: [docs/demo-setup.md](docs/demo-setup.md). To compile a sketch for the Uno:

```bash
~/.local/bin/arduino-cli compile -b arduino:avr:uno firmware/<sketch>
```

The motors run only from the LiPo on the shield's battery terminal, never from USB.

<details>
<summary><b>Or hand it to your AI agent</b></summary>
<br>

Copy this into Claude Code, Codex or any coding agent opened in a clone of this repo:

```text
Read this repository and explain it to me before we touch anything.
It is a mecanum robot car (Arduino Uno + QGPMaker V5.5a shield, ESP32-C6 Wi-Fi bridge,
PS2 gamepad, SG90 servo holding a marker) that draws Bucovina folk motifs as dots on a
whiteboard, driven from a 3D village in the browser.

1. In plain words, how do the parts talk to each other? (README, docs/plan.md)
2. List the hardware I need to rebuild it and what each part does. (docs/hardware.md)
3. Ask me which parts, board and computer I have, then walk me step by step through
   flashing the Uno and the ESP32 and opening the game. (docs/demo-setup.md, docs/mapping.md)
Wait for my OK before any command that uploads firmware or powers the motors.
```

</details>

## The hardware

The organizers' kit: a 4WD mecanum chassis with four GM37-520 encoder motors (12 V, 1:30),
an Arduino Uno clone, a QGPMaker V5.5a motor shield (PCA9685 over I2C), a 3S 4000 mAh LiPo
and a PS2 wireless gamepad. Full inventory and notes in [docs/hardware.md](docs/hardware.md).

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

- Mecanum wheels slip on a whiteboard, so the planner scales every move (`XG`, `YG`, `DRIFT` in `software/world/stitch.js`), measured on our board. Another surface needs a new calibration.
- The marker sits off-centre and slightly slanted; pen-down is calibrated to 3° on our mount (Settings → Pix to recalibrate).
- The ESP32-C6 only does 2.4 GHz: an iPhone hotspot needs "Maximize Compatibility", and the hotspot screen open while the ESP joins.
- Uploading to the Uno fails while the ESP32's TX wire is on the Uno's RX pin; unplug it for uploads.
- Calibration depends on the battery: with a low LiPo the car drifts to the right halfway through a drawing.
- Narration uses the system's Romanian voice; install "Ioana (Enhanced)" on macOS or it sounds robotic ([docs/demo-setup.md](docs/demo-setup.md)).
- Voice commands need https, or the Chrome flag in the demo setup.

## Credits

- **Robu Gabriel** ([@RobuGabrie](https://github.com/RobuGabrie)) wrote V1 of the code: the Uno firmware `ia_robot`,
  the ESP32-C6 bridge `esp_bridge`, the 3D village app, the probes and the tools (commit `03b82f8`).
  He also built the car together with Tudor.
- **Tudor Baranai** built the car with Gabriel, then took V1 to the final version: updated the Uno firmware (pen lift,
  servo release), calibrated the movement and fitted every motif to the board, rebuilt the ESP32 bridge, polished the
  3D village, and added the Romanian text-to-speech narration for blind players. He also wrote the docs and the repo workflow.

<details>
<summary>Competition diploma</summary>

<a name="competition-diploma"></a>

<p align="center">
  <a href="docs/img/25h-usv-2026-third-prize.jpg"><img src="docs/img/25h-usv-2026-third-prize.jpg" width="520" alt="Third-prize team diploma from 25H@USV 2026"></a>
</p>

</details>

## License

[MIT](LICENSE). The vendored three.js keeps its own MIT license.

## Contributing

One branch per feature, then a pull request into `main`. After cloning, turn on the
shared pre-push hook once:

```bash
git config core.hooksPath .githooks
```

The hook scans pushed commits for secrets with repo-safe and checks repo hygiene with
repo-quality. It skips itself when those skills aren't installed.

We use Claude Code as a pair programmer; the decisions, wiring and testing are ours.
