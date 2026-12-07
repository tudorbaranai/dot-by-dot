# 25H

<p align="center">
  <a href="docs/media/car-demo.mp4"><img src="docs/media/car-demo.gif" width="300" alt="The mecanum car driving on a wooden floor, steered with the PS2 gamepad"></a>
  <br>
  <sub>Test drive, 7 Dec 2026, 15:28. Click for the MP4.</sub>
</p>

A robot car that draws Bukovina folk motifs, such as the tree of life, on paper with a marker.
Our team's entry for 25H@USV 2026, the 25-hour student competition at USV Suceava,
where the theme is interactive, accessible AI applied to Romania's cultural heritage.

## Where we are

| Stage | Status |
|---|---|
| 1. The organizers' car runs | **Done.** Assembled and driving from the PS2 gamepad |
| 2. Car draws a motif | Planned: marker mount, then motif paths |
| 3. Extras | Not started |

Still open: which motifs we draw first, how the marker is held and lifted,
and where the AI comes in. Each answer goes into this README and `LOG.md` when it's decided.

## The idea

Romanian folk motifs, like the tree of life (pomul vieții) on Bucovina carpets, painted eggs
and embroidered blouses, are built from straight lines, zigzags, diamonds and stepped shapes.
A mecanum car can drive those lines directly: forward, sideways and diagonally, without turning.

We attach a pencil or marker to the car, put it on a large sheet of paper,
and let it draw the motif line by line.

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

## What's in here

| Path | What |
|---|---|
| [docs/brief.md](docs/brief.md) | Competition brief: theme, judging, stages, hardware received |
| [docs/hardware.md](docs/hardware.md) | The car: parts, Uno pin map, motor table, vendor notes |
| [docs/research/](docs/research/heritage-car-ideas.md) | Day-1 research: ten other heritage car ideas, with sources |
| [LOG.md](LOG.md) | Timestamped build log for the whole 25 hours |
| `firmware/` | Arduino Uno sketches, one folder per sketch |

## Known limitations

- The movement code now on the car isn't in this repo yet.
- The car has no servo, so the marker can't lift between strokes yet.
- Mecanum wheels slip, so long sideways lines drift. Small motifs drawn slowly come out best.

## Contributing

One branch per feature, then a pull request into `main`. After cloning, turn on the
shared pre-push hook once:

```bash
git config core.hooksPath .githooks
```

The hook scans pushed commits for secrets with repo-safe and checks repo hygiene with
repo-quality. It skips itself when those skills aren't installed.

We use Claude Code as a pair programmer; the decisions, wiring and testing are ours.
