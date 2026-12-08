# Ia Digitală — „Satul descoperit” (plan v2, 2026-12-07)

The real mecanum car, driven with the PS2 controller GTA-style, is mirrored live
in a 3D Bucovina village in the browser (laptop + mobile). Driving near places
unlocks their story (Romanian narration) and collects motifs for the „ia”.
The pen can be lowered while driving (draw by driving; drift = skid marks).
Accessibility: the world is explorable by positional 3D sound (blind users),
big-text / calm "bunici" mode, on-screen + voice driving for those who can't hold a controller.

## Architecture
```
PS2 pad ─► UNO  (car physics, drift, pen, encoder odometry) ──UART 115200──► ESP32-C6
                                                                              │ WiFi
                                 browser (laptop / phone) ◄── WebSocket :81 ──┘
                                 Three.js world, served by ESP32 (or laptop for dev)
```

## Directories / owners
| dir | what |
|---|---|
| `ia_robot/` | UNO firmware (existing commands kept + drive mode + telemetry) |
| `ps2_probe/` | sketch that finds PS2 receiver pins |
| `esp_bridge/` | ESP32-C6: WebSocket :81, serves `world/` gzipped from flash, keeps /job,/status,/stop,/update, TCP :3333 |
| `world/` | browser app (static, no build step, ES modules, vendored three.js in `world/vendor/`) |
| `world/content.js` | POIs, narration texts, motifs (Romanian) |

## CONTRACT (all parts must match exactly)

### Coordinates
- Real world: millimetres. Origin = where the car was at boot / last `$Z`.
- +y = car's initial forward, +x = initial right. Heading `th` in **milliradians**,
  0 = facing +y, **positive = counter-clockwise (turning left)**.
- Browser maps real → world: `worldX = x_mm * S`, `worldZ = -y_mm * S`, with `S = 0.04`
  world units per mm (1 real metre = 40 world units). S adjustable in the app settings.
  Three.js: world Y is up; car yaw = th/1000 (rad, CCW around +Y).

### UNO → ESP lines (UART), 20 Hz while anything moves, 2 Hz when idle
```
@T <ms> <x_mm> <y_mm> <th_mrad> <v_mm_s> <flags>
```
integers; `flags` bits: 1=pen down, 2=handbrake, 4=pad connected, 8=drive mode active,
16=horn (triangle held), 32=menu mode = drive mode OFF with pad connected (START or SELECT toggle drive/menu; pad drives the web UI; R3 = reset odometry). Other lines (`ok`, `err`, `ready…`, `dbg…`) unchanged.
Event lines: `@B <name>` on button press edge (names: `start select triangle circle cross square l1 r1 l3 r3 up down left right`).

### ESP → browser (WebSocket text frames)
Forwards each `@T` / `@B` line verbatim (without trailing newline). Also sends
`@I <ip> <mode>` once on connect (mode = `sta`|`ap`).

### browser → ESP (WebSocket text frames)
- `$...` lines are forwarded to the UNO verbatim (+`\n`), e.g. `$Z`, `$P 1`.
- `$J <thr> <steer> <flags>` = virtual pad from the app (accessibility driving):
  thr −255..255 (neg = brake/reverse), steer −255..255 (neg = left), flags value 1 = handbrake,
  value 2 = pen (OR-able, e.g. 3 = both). Must be resent every ≤200 ms; UNO stops after 300 ms without one.
  The real PS2 pad has priority when it's active (any input in the last 500 ms).

### New UNO commands (added to existing ones, same `$` prefix + ok/err)
- `$Z` reset odometry to 0,0,0
- `$J thr steer flags` (above)
- `$W lx_ly_mm` set (lx+ly) half-wheelbase+half-track sum for heading odometry (EEPROM)
- `$Q` toggle drive mode on/off (also START on pad)

## Car feel (UNO drive mode)
R2 (pressure 0–255) = throttle, L2 = brake then reverse, left stick X = steer
(yaw rate scales with speed, like a car), right stick X = optional strafe,
SQUARE = handbrake → drift: body yaws while velocity keeps its world direction and
decays slowly (mecanum can do this kinematically), CROSS held = pen down,
TRIANGLE = horn (event to browser), START = toggle drive mode, SELECT = `$Z`.
Inertia: speed ramps up/down, coasting when no throttle. Motor velocity loop on
encoders. Pen servo must not block the loop (no delay()).

## Milestones
1. PS2 probe + drive mode + telemetry on UNO
2. ESP WebSocket + serving world
3. World: village, car mirroring, trails/skid marks, discovery, narration, 3D audio
4. Accessibility modes, mobile UI, polish, pitch
