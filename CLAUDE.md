# 25H project notes for Claude

- 25-hour hackathon, 7–8 Dec 2026. Speed beats polish. Working demo first, then the idea, then extras.
- Read `docs/brief.md` for theme, judging and stages. Keep the hardware table there current.
- Append a line to `LOG.md` (`HH:MM` + what) for every meaningful step, decision or breakage, and commit often with short imperative subjects. Push to `origin main`.
- Firmware targets **Arduino Uno (ATmega328P, 5 V logic, 2 KB RAM)** and is edited in Arduino IDE.
  Each sketch lives in `firmware/<name>/<name>.ino`. Avoid `String` and big buffers; use `F()` for literals; no blocking `delay()` in control loops.
- Never commit API keys. Use `.env` (gitignored).
- Embedded skills live in `.claude/skills/` (arduino-cli, runtime-and-control, diagnostics, buses, pin planning, power, sensing).
