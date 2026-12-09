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

- 16:30 Mapped the shield: PCA9685 @0x60, motor channels 8–15, servo on channel 1, encoders on D2–D9. First firmware with encoder moves and an X-stitch command.
- 18:30 ESP32-C6 bridge: web page, job queue and TCP bridge to the Uno over UART1.
- 22:40 Automatic cross-stitch was too inaccurate (mecanum slip, no IMU). Pivot: drive with the PS2 pad, mirror the car in a 3D village in the browser, keep drawing as a feature.
- 23:20 PS2 receiver found on D10–D13 (pressure mode works). Drive mode: R2/L2 by pressure, steering, strafe, handbrake drift, launch, pen on X.
- 23:40 ESP32 on the hotspot; WebSocket telemetry reaches the browser. Three.js village with 10 places, Romanian narration, positional audio, blind and „bunici” modes.

## Day 2, Tue 8 Dec

- 00:20 Detailed buildings and a discovery cinematic; controller menu mode (drive off = pad navigates the web app); „Coase” sends a motif to the car.
- 00:50 Marker remounted vertically; pen-down calibrated. Lines appeared because the car left before the servo lifted: the Uno now waits for the servo before any move.
- 01:20 Dots are the fastest and most precise style; sideways moves scaled ×1.7, drawings planned in columns from the bottom-left corner of the page. Web-only mode keeps the motors still.
- 01:40 App: choose dots, dashes, X or continuous line per motif. Code moved into this repo (branch drawing-car-village).
- 03:05 Branch board-layout: dots start at the top-middle of the motif and go down row by row, 15 mm apart, for the 45×60 cm board (pen area ~20×33 cm). All 10 motifs fit within ±9 cm and 18 cm down.
- 04:10 ESP32 reflashed over USB with our hotspot; game reachable by IP. UI pass: woven-label status tags, visible scene in blind mode, bigger hints, no continuous-line drawing. docs/demo-setup.md written for the presentation.
- 04:46 Narration switched to Ioana (Enhanced). Story button now toggles Pauză / Continuă; Închide stops the story.
- 05:02 Photos of the pen mount (SG90 + whiteboard marker) and the first marks on the board: dot, plus, X.
- 05:25 First board test (cross, 7×7 dots): 160 mm wide and 110 mm tall instead of 90×90; pen dragged lines between dots. Set XG 1.7→0.95, new YG 0.82, pen lift 30°→45° with 450 ms wait.
- 05:51 Test 2 with the new factors and the pen just touching: the cross came out well, 2 dragged lines in the whole motif. Cause: the servo presses the marker into the board, stalls (buzz) and the taped mount flexes, so it sometimes lifts too late. Next: servo released while down (Uno) and a floating pen mount.
- 06:49 Servo release on the Uno tested: cross drawn cleanly. This is the demo version.
01:38 Publish polish (uncommitted, branch publish-polish): README media first, 3rd place, credits for Gabriel, MIT license, drawing video + photo, GitHub topics/description
02:01 README: drift and drawing videos side by side at the top, then the game text and its 4 screenshots
02:15 README: square 480x480 cuts of both videos so the side-by-side players match in height; the drawing crop follows the dots
02:28 README trimmed: How the pieces fit is a collapsible with an SVG diagram, agent prompt under Getting started, The idea section cut
02:38 Project renamed Dot by Dot in README, docs, game titles and comments; Wi-Fi name IaDigitala and iadigitala.local kept. Diagram redrawn plain, no red
02:51 Badges: 3rd place, license, release, links; links check workflow over README and docs (research archive skipped)
03:27 License badge showed a cached 'repo not found' from the private days; new badge URL so GitHub fetches it fresh
