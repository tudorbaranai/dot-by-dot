---
name: pr-evidence
description: Collect before-and-after evidence for a 25H feature branch so a reviewer sees what changed without rebuilding the car. Text by default (compile size, serial log, test output, a before/after behaviour table); photos, screenshots, GIFs or short clips only when something visible changed. Files go to the repo's pr-evidence branch, one folder per feature branch, and the Markdown goes into the pull request. Use when finish-feature runs it, or when the user says "show what changed", "before and after", "evidence for the PR", "add a photo of the car to the PR".
---

# pr-evidence

A reviewer must see what changed and that it works, without flashing the Uno
or driving the car. Evidence is **text first**. Pictures only when the change
is visible: the car moves differently, a UI screen changed, wiring changed, the
camera now boxes an object.

## 1. Plan: what proves this change?

List each change from `git diff origin/main...HEAD` and pick the cheapest proof
that a stranger would believe:

| The change | Evidence |
| --- | --- |
| Firmware compiles / memory | `arduino-cli compile` size lines, before (main) and after (branch) |
| Firmware behaviour (motors, sensors) | Serial log excerpt from the real board, with the command sent and what came back |
| Car movement | Short clip or GIF from the user's phone; a photo if a still is enough |
| Wiring / new component | Photo of the wiring with the pins labelled in the caption, plus the pin table |
| Camera / AI recognition | Screenshot or saved frame with the detection box and label, and the model's output text |
| Laptop / UI software | Screenshot before and after; test output |
| Refactor, docs, tooling | No files. One line in the PR: "nothing visible changed", plus the check that proves it still works |

Do not invent evidence. If a proof needs the physical car and nobody ran it,
say so under **Not verified** in the PR.

## 2. Collect

Work in the session scratchpad, never in the working tree. `S` = scratchpad.

```bash
mkdir -p "$S/evidence"
```

- **Compile size, before and after** (needs `arduino-cli`):

  ```bash
  git fetch origin
  git worktree add --detach "$S/evidence/base" origin/main
  arduino-cli compile -b arduino:avr:uno "$S/evidence/base/firmware/<sketch>" 2>&1 | tail -3 > "$S/evidence/before_size.txt"
  arduino-cli compile -b arduino:avr:uno firmware/<sketch> 2>&1 | tail -3 > "$S/evidence/after_size.txt"
  ```

  Skip the before run for a brand new sketch.
- **Serial log:** ask the user to paste the Serial Monitor output, or capture it
  with `arduino-cli monitor -p <port> -c baudrate=115200` for a few seconds. Save as
  `NN_name.txt`. Keep it short: the lines that prove the claim.
- **Photos and clips:** ask the user to drop them in the chat or a folder;
  copy them into `$S/evidence/` as `NN_name.jpg`. Shrink anything over a few MB
  (`sips -Z 1600 in.jpg --out out.jpg` on macOS). Strip location data before
  publishing (`sips` re-encode drops most EXIF; the repo-safe hook also checks).

## 3. Write `evidence.md`

In `$S/evidence/evidence.md`, refer to each file by its bare name so the
publish script can rewrite the links:

```markdown
**Compile (Arduino Uno)**

| | Flash | RAM |
| --- | --- | --- |
| Before (main abc1234) | 4 210 B (13 %) | 312 B (15 %) |
| After (branch def5678) | 6 980 B (21 %) | 498 B (24 %) |

**Serial: drive forward 1 s, then stop** — [full log](02_serial.txt)

    > F 200 1000
    < OK drive L=200 R=200
    < OK stop

**Photo: ultrasonic sensor on the front bumper (TRIG D7, ECHO D8)**
![wiring](03_wiring.jpg)
```

Every image or clip gets a bold caption that says what it proves.
Text-only evidence goes straight into the PR body; it needs no publishing.

## 4. Look at it

Open every image with the Read tool. The caption must match what it shows.
Read every log you quote: it must be the real output, not a reconstruction.

## 5. Publish (needs the user's yes to push)

Only when there are files to link. Publishing pushes the `pr-evidence`
branch, so it waits for the push approval in finish-feature.

```bash
python3 .claude/skills/pr-evidence/scripts/publish_evidence.py "$S/evidence" --push
```

Without `--push` it is a dry run. It commits the files to
`pr-evidence/<branch>/` with git plumbing (no checkout; the working tree and
current branch stay as they are), pushes, and prints the Markdown with links
(also saved as `evidence.github.md`). Paste that into the Evidence section of
the PR. The repo is private, so only collaborators see the files.

## 6. Clean up

`git worktree remove --force "$S/evidence/base"` if you made one. When a later
commit changes something already captured, collect and publish again: the same
folder gets the new files, and the caption says "updated after review".
