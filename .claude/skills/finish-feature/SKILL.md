---
name: finish-feature
description: Finish a piece of work in the 25H repo and get it onto main. Checks that every changed sketch compiles for the Arduino Uno and the software runs, asks the hindsight question, runs the built-in code review, collects evidence (pr-evidence), updates LOG.md and the docs, writes the PR text, then asks the user once before it pushes the branch (the repo-safe and repo-quality pre-push hook runs), opens the pull request, and merges into main only after the user has reviewed it. Use when the user says the feature or the work is done, "push it", "push to remote", "open a PR", "merge it", "ship it", "wrap this up", "finish this", "commit and push". Use it instead of a plain git push in this repo.
---

# finish-feature

Work is done when it is proven, described and on main, not when the code is
written. Run the gates in order, ask the user once, then push and open the PR.
Merge only after the user says they reviewed it.

| # | Gate | How |
| --- | --- | --- |
| 0 | Context | § 0 |
| 1 | Checks | § 1 |
| 2 | Hindsight | § 2 |
| 3 | Code review | built-in `code-review` skill |
| 4 | Evidence | `pr-evidence` skill (collect and write; publishing waits for § 7) |
| 5 | Notes | § 5 |
| 6 | PR text | § 6 and [pr-template.md](pr-template.md) |
| 7 | Ask, push, PR, merge | § 7 |

After a fix in gates 2 to 4, run gate 1 again. A gate that does not apply is
reported as ⏭️ with its reason, never skipped in silence.

## 0. Context

```bash
git fetch origin
git status --short
git branch --show-current
git log --oneline origin/main..HEAD
git diff --stat origin/main...HEAD
```

1. **Already an open PR for this branch?** `gh pr view --json number,url,state`.
   If yes and nothing new was committed since its gates ran, go to § 7 and ask
   about the merge. New commits: run the gates for what they changed and update
   the PR body.
2. **Size of the change.**

   | The change | Path |
   | --- | --- |
   | Firmware, wiring, software, the AI part, anything the demo depends on | Feature: all gates, a branch and a PR |
   | Repo tooling: skills, hooks, CLAUDE.md | Feature path on a branch; gate 4 is ⏭️ unless behaviour changed |
   | Only LOG.md, docs, comments or a typo | Small: gates 0, 1, 5, then a direct push to main after the same ask in § 7 |

3. **Branch.** Feature work on `main` moves to a branch first:
   `git switch -c <short-name>` (uncommitted work comes along). Name it for
   what it does: `motor-driver`, `ultrasonic-stop`, `camera-detect`.
4. **Acceptance list.** Write down what the change must do, from the user's
   request and the conversation. Gates 3 and 4 check against it.

## 1. Checks

| What changed | Check | Pass when |
| --- | --- | --- |
| A sketch in `firmware/<name>/` | `arduino-cli compile -b arduino:avr:uno firmware/<name>` | Compiles with no warnings you introduced; RAM use under ~75 % (the Uno has 2 KB, the stack needs the rest) |
| Python in `software/` | `python3 -m py_compile` on changed files, plus the project's tests if any | No errors; tests pass |
| Other software | Its build / test command (note it in CLAUDE.md the first time) | Exit 0 and output read |
| Anything | `git status --short` | No `.env`, keys, `build/`, `.DS_Store`, scratch files, photos with location data about to be committed |

If `arduino-cli` is missing, say so, ask the user to compile in Arduino IDE
(Verify, the check-mark button) and paste the last lines of the output. Never
claim a compile you did not see.

A failure: fix the root cause, then run the checks again.

## 2. Hindsight

Ask over the whole branch, in these words:

> **"With all that I know at this moment, can I make the code cleaner?"**

Look for: the same logic in two places, a magic number that should be a named
`const` (pins, speeds, thresholds), `delay()` blocking a loop that must react
(sensors, stop commands), `String` on the Uno, a function doing two jobs, a
name that drifted, code the change left unused, a pin used twice.

| Candidate | Action |
| --- | --- |
| Inside this change, a revert undoes it | Fix it now |
| A one-way door (rewiring, a serial protocol the laptop side depends on, folder moves) | Ask the user in chat now |
| Costs more than it saves in a 25-hour build | One line why |

Record one row per candidate for the PR, or one row naming what you checked
when there was nothing.

## 3. Code review

Commit the work in progress locally first (stage files by name), then run the
built-in `code-review` skill with the branch as the target. Also check these
Arduino points:

- pin numbers clash (D0/D1 are the USB serial; PWM only on D3, D5, D6, D9, D10, D11; `Servo` disables PWM on D9/D10)
- motors driven from the Uno's 5 V pin, or no common ground between battery and Uno
- a stop/safety path that a blocking `delay()` or `pulseIn()` without timeout can starve
- `millis()` comparisons written as `now > start + interval` (overflow) instead of `now - start >= interval`
- `Serial` baud rate not matching the laptop side; unbounded serial buffers

For every finding: check it against the code first (a reviewer can be wrong),
then fix it or answer it with evidence. Record each as a row for the PR.

## 4. Evidence

Run the `pr-evidence` skill. Text first; photos or clips only for visible
changes. Do not publish yet: publishing pushes, which waits for § 7.

## 5. Notes

Update in the same branch what the change made untrue:

- `LOG.md`: one line per step, decision or breakage (`HH:MM` + what)
- `docs/brief.md`: the hardware table (parts, pins, status)
- `README.md`: what the project does now, how to run it, known limitations
- `CLAUDE.md`: a new rule, build command or folder

## 6. PR text

Write the title and body from [pr-template.md](pr-template.md) with the Write
tool to `<scratchpad>/pr_body.md` (a heredoc can break backticks). It covers
the whole branch, not only the last commit. Also write the short push summary
(end of the template).

## 7. Ask, push, open the PR, merge

1. **Commit** what is left: stage files by name (never `git add .`), a
   message that says what changed and why, and the attribution lines your
   instructions give.
2. **Show, then ask once.** Show the push summary in chat and send any evidence
   images (SendUserFile) so the user sees them first. Then ask with clickable
   answers (wrap_up with buttons, or AskUserQuestion), never as plain text:
   - **Push and open PR** — push, publish evidence, open the PR; merge after you review
   - **Add something first** — stop here

   Never push before the user picks one. "Push it" at the start does not skip
   this question.
3. **On "Push and open PR":**

   ```bash
   git push -u origin <branch>
   ```

   The pre-push hook (`.githooks/pre-push`) runs **repo-safe** (secrets,
   `.env`, keys, personal data: a real finding **blocks** the push) and then
   **repo-quality** (README, hygiene, commit subjects: warnings only). If
   repo-safe blocks: show the finding, fix it (remove the file, rotate the key,
   rewrite the unpushed commit), push again. Read the repo-quality warnings and
   fix the ones this change caused. Never `--no-verify`.

   Then publish the evidence (pr-evidence § 5), paste its Markdown into the body
   file, and create the PR:

   ```bash
   gh pr create --base main --head "$(git branch --show-current)" \
     --title "<title>" --body-file <scratchpad>/pr_body.md
   gh pr view <number>     # tables, code fences and image links intact
   ```

4. **Merge only after the user reviewed.** Ask with buttons: **Merge into
   main** / **Changes needed**. On merge:

   ```bash
   gh pr merge <number> --merge --delete-branch
   git switch main && git pull --ff-only
   ```

5. **Small path** (§ 0): commit on main, the same question with "Push it" /
   "Add something first", then `git push` (the hook still runs).
6. **Clean up** evidence worktrees and scratch files.

## 8. Report

- The PR link (full URL) and whether it is merged.
- A table with one row per gate: `| Gate | Result |`, with ✅, ❌ or ⏭️ and the reason.
- What the user should test on the real car.
- Open questions, numbered.

## Never

- Push, merge or publish evidence without the user's answer in § 7.
- Merge with a failed check or an open review finding.
- `--no-verify`, a force-push, or a rewrite of main's history.
- Claim a compile, a test, a drive or a photo that you did not run and look at.
