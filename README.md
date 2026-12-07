# 25H

Our team's entry for 25H@USV 2026, the 25-hour student hardware and software competition
at USV Suceava. Theme: interactive, accessible AI solutions, applied to Romania's cultural heritage.

The idea is still being decided. This README gets rewritten once it is.

## What's in here

| Path | What |
|---|---|
| `docs/brief.md` | Competition brief: theme, judging, stages, hardware received |
| `docs/hardware.md` | The car: parts, Uno pin map, motor table, vendor notes |
| `LOG.md` | Timestamped build log for the whole 25 hours |
| `firmware/` | Arduino Uno sketches (one folder per sketch, opened in Arduino IDE) |
| `software/` | Laptop / phone side: AI, camera processing, UI |

## Plan

1. Get the organizers' car running on the Arduino Uno.
2. Connect it to our heritage + AI idea and demo it.
3. Extras beyond the kit, if time allows.

## Getting started

Firmware: open the sketch folder under `firmware/` in Arduino IDE, select
**Arduino Uno** and the right port, then upload.

Contributing: one branch per feature, then a pull request into `main`.
After cloning, turn on the shared pre-push hook once:

```bash
git config core.hooksPath .githooks
```

The hook scans pushed commits for secrets with repo-safe and checks repo
hygiene with repo-quality. It skips itself when those skills aren't installed.
