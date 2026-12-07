# 25H project notes for Claude

- 25-hour hackathon, 7–8 Dec 2026. Speed beats polish. Working demo first, then the idea, then extras.
- Read `docs/brief.md` for theme, judging and stages. Keep the hardware table there current.
- Append a line to `LOG.md` (`HH:MM` + what) for every meaningful step, decision or breakage.

## Git workflow

- **Every new feature gets its own branch** (`git switch -c <short-name>`). Commit often on it, short imperative subjects.
- When the user says push, push to remote, open a PR, merge, ship or finish: run the **`finish-feature`** skill, never a bare `git push`.
  It checks, asks the hindsight question, reviews, collects evidence (`pr-evidence`), writes the PR text, and asks once before pushing.
- The pre-push hook (`.githooks/pre-push`) runs **repo-safe** (blocks on secrets, `.env`, keys, personal data) and then **repo-quality** (warns).
  Never bypass it with `--no-verify`. It needs the skills in `~/.claude/skills/`; if they are missing it prints a skip note.
- Merge into `main` only after the user says they reviewed the PR.
- Evidence files live on the `pr-evidence` branch, one folder per feature branch. Text evidence is fine when nothing visible changed.
- Only LOG.md / docs / typo changes may go straight to `main`, still through finish-feature's ask.

## Firmware

- Target: **Arduino Uno (ATmega328P, 5 V logic, 2 KB RAM)**, edited in Arduino IDE; compile-check with `arduino-cli compile -b arduino:avr:uno firmware/<name>` (installed at `~/.local/bin/arduino-cli`, core `arduino:avr` 1.8.8; not on PATH, so call it by full path).
- Each sketch lives in `firmware/<name>/<name>.ino`. Avoid `String` and big buffers; use `F()` for literals; no blocking `delay()` in control loops.
- Motors never run from the Uno's 5 V pin; battery and Uno share ground.

## Secrets

- Never commit API keys. Use `.env` (gitignored).

## Skills in `.claude/skills/`

- `finish-feature`, `pr-evidence`: our branch → PR → merge workflow.
- Embedded (MIT, from wedsamuel1230/arduino-skills): `arduino-cli-skill`, `runtime-and-control`, `runtime-and-error-diagnostics`,
  `interface-and-bus-debugging`, `hardware-selection-and-layout`, `power-and-battery-systems`, `sensing-and-measurement`.
