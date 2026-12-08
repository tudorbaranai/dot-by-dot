#!/usr/bin/env python3
# Împachetează world/ în esp_bridge/world_files.h (gzip, PROGMEM) pentru ESP32.
# Utilizare: python3 tools/embed_world.py [dir_sursa] [header_iesire]
import gzip, hashlib, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "world")
out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(ROOT, "esp_bridge", "world_files.h")

MIME = {
    ".html": "text/html; charset=utf-8", ".htm": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8", ".json": "application/json",
    ".map": "application/json", ".txt": "text/plain; charset=utf-8",
    ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif",
    ".ico": "image/x-icon", ".glb": "model/gltf-binary", ".gltf": "model/gltf+json",
    ".bin": "application/octet-stream", ".wasm": "application/wasm",
    ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".wav": "audio/wav", ".m4a": "audio/mp4",
    ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf",
    ".webmanifest": "application/manifest+json",
}
SKIP_EXT = {".md", ".py", ".sh"}   # fișiere de lucru, nu se servesc

files = []
if os.path.isdir(src):
    for d, dirs, names in os.walk(src):
        dirs[:] = sorted(x for x in dirs if not x.startswith("."))
        for n in sorted(names):
            if n.startswith(".") or os.path.splitext(n)[1].lower() in SKIP_EXT:
                continue
            p = os.path.join(d, n)
            rel = "/" + os.path.relpath(p, src).replace(os.sep, "/")
            files.append((rel, p))
else:
    print(f"atentie: {src} nu exista -> tabel gol (/ va servi pagina veche)", file=sys.stderr)

lines = ["// GENERAT de tools/embed_world.py — nu edita de mână", "#pragma once",
         "#include <pgmspace.h>", "",
         "struct WorldFile { const char* path; const char* mime; const uint8_t* gz; uint32_t len; const char* etag; };", ""]
table, total_raw, total_gz = [], 0, 0
for i, (rel, p) in enumerate(files):
    raw = open(p, "rb").read()
    gz = gzip.compress(raw, compresslevel=9, mtime=0)
    total_raw += len(raw); total_gz += len(gz)
    mime = MIME.get(os.path.splitext(rel)[1].lower(), "application/octet-stream")
    etag = '"' + hashlib.sha1(raw).hexdigest()[:12] + '"'
    lines.append(f"// {rel}  {len(raw)} -> {len(gz)} B")
    lines.append(f"static const uint8_t WF_{i}[] PROGMEM = {{")
    for k in range(0, len(gz), 32):
        lines.append(",".join(str(b) for b in gz[k:k + 32]) + ",")
    lines.append("};")
    esc = lambda s: s.replace("\\", "\\\\").replace('"', '\\"')
    table.append(f'  {{"{esc(rel)}", "{mime}", WF_{i}, {len(gz)}, "{esc(etag)}"}},')
    print(f"  {rel:50s} {len(raw):8d} -> {len(gz):7d}  {mime}")

lines.append("")
lines.append("static const WorldFile WORLD_FILES[] = {")
lines += table
lines.append('  {nullptr, nullptr, nullptr, 0, nullptr}')   # santinelă (tabel niciodată gol)
lines.append("};")
lines.append(f"static const int WORLD_COUNT = {len(files)};")
lines.append(f"// total: {len(files)} fișiere, {total_raw} B brut, {total_gz} B gzip")
open(out, "w", encoding="utf-8").write("\n".join(lines) + "\n")
print(f"{len(files)} fișiere, {total_raw} B -> {total_gz} B gzip  => {out}")
