#!/usr/bin/env bash
# Regenerează world_files.h și compilează esp_bridge pentru ESP32-C6 -> build/esp
# Utilizare: tools/build_esp.sh [dir_world]   (implicit world/)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
FQBN="esp32:esp32:esp32c6:CDCOnBoot=cdc,PartitionScheme=no_fs"   # 2 x 1.9 MB APP, OTA ok
OUT="$ROOT/build/esp"

python3 "$ROOT/software/tools/embed_world.py" "${1:-$ROOT/software/world}" "$ROOT/firmware/esp_bridge/world_files.h"
arduino-cli lib list | grep -q '^WebSockets ' || arduino-cli lib install WebSockets
arduino-cli compile -b "$FQBN" --output-dir "$OUT" "$ROOT/firmware/esp_bridge"

BIN="$OUT/esp_bridge.ino.bin"
SIZE=$(stat -f%z "$BIN" 2>/dev/null || stat -c%s "$BIN")
echo
echo "binar: $BIN  ($SIZE B din 2031616 B partiție app, $((SIZE * 100 / 2031616))%)"
echo
echo "USB (OBLIGATORIU prima dată după schimbarea schemei de partiții -> no_fs):"
echo "  arduino-cli upload -b \"$FQBN\" -p /dev/cu.usbmodem* --input-dir \"$OUT\" \"$ROOT/firmware/esp_bridge\""
echo
echo "OTA (doar dacă placa rulează deja un firmware cu schema no_fs):"
echo "  curl -F \"firmware=@$BIN\" http://iadigitala.local/update"
