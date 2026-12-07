# PR text template

The description answers three things before any detail: **what the car (or the
user) does differently**, **why**, and **how much can break**. It covers every
commit of the branch. The diff already lists the files, so the body never does.

## Gather

```bash
git log --oneline origin/main..HEAD
git diff --stat origin/main...HEAD
gh pr view --json number,title,body,url    # the live body, if a PR exists
```

Plus: what the user asked for, the evidence (pr-evidence), the hindsight and
code review rows.

## Title

What changed, plain words, under 70 characters:
`Drive the car from serial commands with a 1 s safety stop`.
Not "Update files", not "WIP".

## Body

Leave out a section marked "if" when it has nothing to say; never write an
empty heading or "N/A".

```markdown
## Summary

- **<What the car or user notices>:** <one line>
- **<Second theme>:** <one line>

## Evidence

<pr-evidence Markdown: compile table, serial excerpt, photos with captions>

| Check | Result |
| --- | --- |
| Compiles for Arduino Uno | ✅ |
| <acceptance item, tested how> | ✅ / ❌ / ⏭️ <reason> |

## Why

- **Why:** <the problem or the wish, in the user's words>
- **What is true after the merge:** <the behaviour now>

## Wiring (if pins or parts changed)

| Part | Pin | Note |
| --- | --- | --- |
| L298N IN1 | D5 | PWM |

## Impact

**Risk: <Low / Medium / High>** — <why, one line>

- **If it is wrong:** <what we would see on the car or screen>
- **Undo:** <plain revert / rewire / reflash main>
- **Look closely at:** <the one or two places a reviewer should read>

## Decisions

| # | Decision |
| --- | --- |
| 1 | <decision> — because <reason> |

**Hindsight** — "With all that I know at this moment, can I make the code cleaner?"

| # | Candidate | Outcome |
| --- | --- | --- |

**Code review**

| # | Finding | Outcome |
| --- | --- | --- |

## How this was made

- **AI assistance:** built with Claude Code (<model, as the session states it>); the team set the scope and approved the merge.
- **Claude ran:** <checks, review, evidence>
- **Team checked:** <what someone tested on the real car, or "not yet">
- **Not verified:** <what nobody checked yet, or "none">
```

| Risk | When |
| --- | --- |
| Low | A revert undoes it; only one sketch or tool affected |
| Medium | Shared code (serial protocol, pin map) that other parts depend on |
| High | Rewiring, power changes, anything that can damage a part or break the demo |

Writing rules:

- One idea per bullet, starting with a bold label.
- Plain, active sentences. Name what you see ("the car stops"), not the code,
  except in Wiring and "Look closely at".
- Backticks around paths, pins, values and commands.
- Full links to issues and PRs, never a bare `#12`.
- ✅ / ❌ / ⏭️ only in check tables; no other emoji.
- "Not verified" is never empty by accident. Behaviour on the real car is the
  team's to confirm unless someone ran it.

For an existing PR, read the live body again right before editing and keep
everything the team added, then `gh pr edit <number> --body-file ...`.

## Push summary (shown in chat before the push)

```markdown
**Branch `motor-driver` → main** (3 commits)

- The car drives forward, back and turns from serial commands; it stops by itself after 1 s without a command.
- Motor pins moved to D5/D6 (PWM).
- Compiles (Flash 21 %, RAM 24 %) · code review: 1 finding, fixed · evidence: serial log + 1 clip
```
