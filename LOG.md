# Build log

Newest entries at the bottom. One line per thing done, decided, or broken.
Format: `HH:MM` what happened. Day 1 is Mon 7 Dec 2026, day 2 is Tue 8 Dec 2026.

## Day 1, Mon 7 Dec

- 10:56 Repo created. Brief written from the 25H site and the opening-meeting notes (`docs/brief.md`).
- 10:56 Installed 7 Arduino/embedded agent skills in `.claude/skills/` (MIT, from wedsamuel1230/arduino-skills).
- 10:56 Waiting on: kit inventory (car, camera), the organizers' files, team idea.
- 11:28 Invited RobuGabrie to the repo (write access). Andronic Alexandru Stefan works without Git.
- 11:28 Rule: one branch per feature; push/PR/merge only through the finish-feature skill.
- 11:28 Added local skills finish-feature and pr-evidence (adapted from our Godot workflow, Arduino-specific checks).
- 11:28 Installed the pre-push hook: repo-safe blocks secrets, repo-quality warns.
- 11:50 Installed arduino-cli 1.6.0 and the arduino:avr 1.8.8 core; a test sketch compiles for the Uno.
- 12:05 Read the car manual: 4WD mecanum chassis, QGPMaker MotorShield V5.3 (I2C 0x60), 4 encoder motors, 12 V battery. Pin map in docs/hardware.md. Only A2/A3 free, so the camera goes on a separate device.
- 12:26 Checked the unpacked kit from 11 photos: shield is V5.5a, motors GM37-520 1:30 (1440 encoder counts per wheel turn, not the library's 4320), LiPo 3S 4000 mAh. No ultrasonic, BT or servos in the kit. Wheels, camera and charger still need photos.
- 15:28 Car assembled and driving from the PS2 gamepad with movement code already on the Uno (not in the repo yet). Video and 5 photos in docs/media and docs/img.
- 15:45 Idea chosen: the car draws Bukovina folk motifs (tree of life first) on paper with a marker. Motifs, marker mount and the AI part still open.
- 15:50 Branch project-idea: README rewritten around the drawing car; day-1 research moved to docs/research/.
