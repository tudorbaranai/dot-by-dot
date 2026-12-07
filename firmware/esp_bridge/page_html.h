#pragma once
const char PAGE_HTML[] PROGMEM = R"HTML(<!doctype html>
<html lang="ro">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Ia digitală</title>
<style>
  :root {
    --bg: #f7f3ec; --card: #fffdf9; --ink: #1d1a17; --muted: #6f665c;
    --red: #b3261e; --line: #e4dccf; --cell: #fbf8f3;
  }
  @media (prefers-color-scheme: dark) {
    :root { --bg: #171412; --card: #221e1b; --ink: #f2ece4; --muted: #a89d90; --red: #e0574d; --line: #3a332d; --cell: #1c1916; }
  }
  * { box-sizing: border-box; }
  body { margin: 0; font: 16px/1.45 -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif; background: var(--bg); color: var(--ink); }
  header { padding: 20px 16px 8px; max-width: 980px; margin: 0 auto; }
  h1 { font-size: 26px; margin: 0; letter-spacing: -.01em; }
  h1 span { color: var(--red); }
  header p { margin: 4px 0 0; color: var(--muted); }
  .band { height: 10px; margin: 14px 0 0; background:
    repeating-linear-gradient(45deg, var(--red) 0 3px, transparent 3px 10px),
    repeating-linear-gradient(-45deg, var(--red) 0 3px, transparent 3px 10px); opacity: .85; border-radius: 2px; }
  main { max-width: 980px; margin: 0 auto; padding: 8px 16px 40px; display: grid; gap: 16px; grid-template-columns: 1fr; }
  @media (min-width: 820px) { main { grid-template-columns: minmax(0, 1fr) 340px; } }
  .card { background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 16px; }
  .card h2 { font-size: 15px; text-transform: uppercase; letter-spacing: .06em; color: var(--muted); margin: 0 0 10px; font-weight: 600; }
  #grid { display: grid; gap: 2px; touch-action: none; user-select: none; margin: 0 auto; max-width: 520px; }
  #grid div { aspect-ratio: 1; background: var(--cell); border: 1px solid var(--line); border-radius: 3px; position: relative; }
  #grid div.on::before, #grid div.on::after { content: ""; position: absolute; left: 12%; right: 12%; top: 46%; height: 9%; background: var(--red); border-radius: 2px; }
  #grid div.on::before { transform: rotate(45deg); } #grid div.on::after { transform: rotate(-45deg); }
  #grid div.done::before, #grid div.done::after { background: var(--ink); }
  #grid.fir div.on::before { transform: none; left: 30%; right: 30%; top: 8%; bottom: 8%; height: auto;
    background: repeating-linear-gradient(90deg, var(--red) 0 22%, transparent 22% 39%); }
  #grid.fir div.done::before { background: repeating-linear-gradient(90deg, var(--ink) 0 22%, transparent 22% 39%); }
  #grid.fir div.on::after { display: none; }
  .seg { display: flex; border: 1px solid var(--line); border-radius: 12px; overflow: hidden; }
  .seg button { flex: 1; min-height: 44px; border: 0; background: var(--cell); color: var(--ink); font: 600 15px/1.2 inherit; font-family: inherit; cursor: pointer; }
  .seg button.sel { background: var(--red); color: #fff; }
  .motifs { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 8px; }
  .motif { border: 1px solid var(--line); border-radius: 12px; padding: 10px; background: var(--cell); cursor: pointer; text-align: left; color: inherit; font: inherit; }
  .motif.sel { border-color: var(--red); box-shadow: 0 0 0 1px var(--red) inset; }
  .motif b { display: block; font-size: 15px; }
  .motif small { color: var(--muted); }
  #meaning { margin: 12px 0 0; padding: 12px; border-left: 3px solid var(--red); background: var(--cell); border-radius: 0 10px 10px 0; min-height: 48px; }
  .row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
  button.act { flex: 1; min-height: 48px; border-radius: 12px; border: 1px solid var(--line); background: var(--cell); color: var(--ink); font: 600 16px/1 inherit; font-family: inherit; cursor: pointer; }
  button.primary { background: var(--red); color: #fff; border-color: var(--red); }
  button:disabled { opacity: .45; cursor: default; }
  label { color: var(--muted); font-size: 14px; }
  input[type=range] { width: 100%; accent-color: var(--red); }
  .prog { height: 10px; background: var(--cell); border: 1px solid var(--line); border-radius: 6px; overflow: hidden; margin: 10px 0 6px; }
  .prog i { display: block; height: 100%; width: 0; background: var(--red); transition: width .3s; }
  #status { color: var(--muted); font-size: 14px; min-height: 20px; }
  .stats { display: flex; gap: 16px; color: var(--muted); font-size: 14px; margin-top: 8px; }
  .stats b { color: var(--ink); }
</style>
</head>
<body>
<header>
  <h1>Ia <span>digitală</span></h1>
  <p>Un robot care coase motive tradiționale din Bucovina, cruciuliță cu cruciuliță.</p>
  <div class="band"></div>
</header>
<main>
  <section class="card">
    <h2>Grila de cusut</h2>
    <div id="grid"></div>
    <div class="stats"><span>Cruciulițe: <b id="count">0</b></span><span>Timp estimat: <b id="eta">–</b></span></div>
  </section>
  <aside style="display:grid; gap:16px; align-content:start">
    <section class="card">
      <h2>Robotul</h2>
      <div class="row">
        <button class="act primary" id="sew">Coase</button>
        <button class="act" id="stop">Stop</button>
      </div>
      <div class="prog"><i id="bar"></i></div>
      <div id="status">Se conectează…</div>
    </section>
    <section class="card">
      <h2>Tipul cusăturii</h2>
      <div class="seg" id="style">
        <button data-s="fir" class="sel">Pe fir</button>
        <button data-s="x">Cruciuliță</button>
      </div>
      <p id="styleInfo" style="margin:8px 0 0;color:var(--muted);font-size:14px"></p>
      <label style="display:block;margin-top:8px" id="densWrap">Fire pe pătrățel: <span id="densVal">2</span>
        <input type="range" id="dens" min="1" max="3" value="2"></label>
    </section>
    <section class="card">
      <h2>Mărimea pătrățelului</h2>
      <input type="range" id="size" min="8" max="30" value="15">
      <label><span id="sizeVal">15</span> mm pe pătrățel · motiv de <span id="total">–</span></label>
    </section>
    <section class="card">
      <h2>Editare</h2>
      <div class="row">
        <button class="act" id="clear">Șterge</button>
        <button class="act" id="mirror">Oglindește</button>
      </div>
    </section>
  </aside>
  <section class="card" style="grid-column: 1 / -1">
    <h2>Desen liber</h2>
    <p style="margin:0 0 10px;color:var(--muted)">Desenează cu degetul. Robotul repetă desenul pe hârtie, la mărimea aleasă.</p>
    <canvas id="free" style="width:100%;max-width:520px;aspect-ratio:1;display:block;margin:0 auto;background:var(--cell);border:1px solid var(--line);border-radius:12px;touch-action:none"></canvas>
    <label style="display:block;margin-top:10px">Lățimea desenului pe hârtie: <span id="fwVal">100</span> mm</label>
    <input type="range" id="fw" min="40" max="180" value="100">
    <div class="row" style="margin-top:10px">
      <button class="act" id="fclear">Șterge desenul</button>
      <button class="act primary" id="fsend">Desenează</button>
    </div>
  </section>
  <section class="card" style="grid-column: 1 / -1">
    <h2>Motive tradiționale</h2>
    <div class="motifs" id="motifs"></div>
    <div id="meaning">Alege un motiv sau desenează-l tu pe grilă, apoi apasă „Coase”.</div>
  </section>
</main>
<script>
const N = 11;
// Motive pe grilă 11x11 ('X' = cruciuliță). Semnificațiile sunt cele asociate în mod obișnuit în tradiția populară.
const MOTIFS = [
  { name: "Romb", sub: "rombul cu punct", m:
    ["...........",".....X.....","....X.X....","...X...X...","..X..X..X..",".X..X.X..X.","..X..X..X..","...X...X...","....X.X....",".....X.....","..........."],
    meaning: "Rombul este asociat cu pământul roditor și cu fertilitatea: un ogor semănat, cu bobul în mijloc. Apare pe ii, pe ouăle încondeiate și pe covoarele din Bucovina." },
  { name: "Pomul vieții", sub: "arborele lumii", m:
    [".....X.....","....XXX....","...X.X.X...",".....X.....","..X..X..X..","...X.X.X...","....XXX....",".....X.....",".X...X...X.","..X.XXX.X..","...XXXXX..."],
    meaning: "Pomul vieții leagă cerul de pământ și generațiile între ele: rădăcinile sunt strămoșii, ramurile sunt urmașii. E unul dintre cele mai vechi motive ale cusăturii românești." },
  { name: "Coarnele berbecului", sub: "spirala dublă", m:
    ["...........","..XX...XX..",".X..X.X..X.",".X...X...X.","..X..X..X..",".....X.....",".....X.....",".....X.....","....XXX....","...........","..........."],
    meaning: "Coarnele berbecului simbolizează puterea, vitalitatea și belșugul turmei. Motivul vine din lumea păstorească a satului de munte." },
  { name: "Spicul de grâu", sub: "rodul câmpului", m:
    [".....X.....","....X.X....",".....X.....","....X.X....",".....X.....","....X.X....",".....X.....","....X.X....",".....X.....",".....X.....",".....X....."],
    meaning: "Spicul de grâu înseamnă pâinea, belșugul și hărnicia. Era cusut cu gândul la un an îmbelșugat pentru familie." },
  { name: "Steaua", sub: "steaua cu opt colțuri", m:
    ["...........",".....X.....",".X...X...X.","..X..X..X..","...X.X.X...",".XXXXXXXXX.","...X.X.X...","..X..X..X..",".X...X...X.",".....X.....","..........."],
    meaning: "Steaua (sau luceafărul) este lumina care călăuzește și ocrotește casa. Apare des pe piept și pe mânecile iei." },
  { name: "Crucea", sub: "crucea ocrotitoare", m:
    ["...........",".....X.....","....XXX....",".....X.....","..X..X..X..",".XXXXXXXXX.","..X..X..X..",".....X.....","....XXX....",".....X.....","..........."],
    meaning: "Crucea ocrotește purtătorul iei și casa. În cusătură apare adesea împodobită cu brațe ramificate sau cu romburi mici." },
];

const grid = document.getElementById("grid");
grid.style.gridTemplateColumns = `repeat(${N}, 1fr)`;
const cells = [];
for (let i = 0; i < N * N; i++) { const d = document.createElement("div"); grid.appendChild(d); cells.push(d); }
let painting = null;
function cellAt(e) { const el = document.elementFromPoint(e.clientX, e.clientY); return cells.indexOf(el); }
grid.addEventListener("pointerdown", e => { const i = cellAt(e); if (i < 0) return; painting = !cells[i].classList.contains("on"); cells[i].classList.toggle("on", painting); grid.setPointerCapture(e.pointerId); update(); });
grid.addEventListener("pointermove", e => { if (painting === null) return; const i = cellAt(e); if (i >= 0) { cells[i].classList.toggle("on", painting); update(); } });
window.addEventListener("pointerup", () => painting = null);

function setMotif(m) { m.forEach((row, r) => [...row].forEach((ch, c) => cells[r * N + c].classList.toggle("on", ch === "X"))); cells.forEach(c => c.classList.remove("done")); update(); }
const motifsEl = document.getElementById("motifs");
MOTIFS.forEach((mo, idx) => {
  const b = document.createElement("button"); b.className = "motif";
  b.innerHTML = `<b>${mo.name}</b><small>${mo.sub}</small>`;
  b.onclick = () => { document.querySelectorAll(".motif").forEach(x => x.classList.remove("sel")); b.classList.add("sel"); setMotif(mo.m); document.getElementById("meaning").textContent = mo.meaning; };
  motifsEl.appendChild(b);
});
document.getElementById("clear").onclick = () => { cells.forEach(c => c.classList.remove("on", "done")); update(); };
document.getElementById("mirror").onclick = () => {
  const on = cells.map(c => c.classList.contains("on"));
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) cells[r * N + c].classList.toggle("on", on[r * N + (N - 1 - c)]);
  update();
};
const size = document.getElementById("size");
size.oninput = update;

// ---------- Planificare: cruciulițe -> comenzi pentru robot ----------
const DRIFT = 0.1;        // compensare alunecare laterală (calibrat)
let PEN_DOWN = 13;        // unghi servo: pix pe hârtie
const PEN_HOP = 20;       // între linii pixul se ridică doar puțin (13 -> 33°); la final urcă la 90°
function plan() {
  const s = +size.value, h = s / 2;
  const out = [], order = [];
  let x = 0, y = 0, pen = null;
  const penSet = d => { if (pen === d) return; out.push(`A ${d ? PEN_DOWN : PEN_DOWN + PEN_HOP}`); out.push(d ? "W 120" : "W 250"); pen = d; };
  const go = (tx, ty, d = false) => {
    const dx = tx - x, dy = ty - y; if (Math.abs(dx) < .05 && Math.abs(dy) < .05) return;
    penSet(d); out.push(`M ${dx.toFixed(2)} ${(dy - DRIFT * dx).toFixed(2)}`); x = tx; y = ty;
  };
  // coasem pe COLOANE (sus-jos), șerpuit: mersul lateral e cel mai imprecis la roțile mecanum,
  // așa că îl folosim doar la trecerea de la o coloană la alta
  for (let c = 0; c < N; c++) {
    const rows = []; for (let r = N - 1; r >= 0; r--) if (cells[r * N + c].classList.contains("on")) rows.push(r);
    if (c % 2) rows.reverse();
    for (const r of rows) order.push([r, c]);
  }
  for (const [r, c] of order) {
    const cx = c * s, cy = (N - 1 - r) * s;
    // diagonala 1: stânga-jos -> dreapta-sus; salt ÎNAPOI (nu lateral) la dreapta-jos; diagonala 2: -> stânga-sus
    go(cx - h, cy - h); go(cx + h, cy + h, true); go(cx + h, cy - h); go(cx - h, cy + h, true);
    out.push(`# ${r * N + c}`);   // marcaj: cruciuliță terminată
  }
  out.push("P 0");   // la final: pixul sus de tot
  return { cmds: out, n: order.length };
}
// ---------- Stil: "pe fir" = doar linii sus-jos (mișcarea cea mai precisă a mașinii) ----------
let STYLE = "fir";
const STYLE_INFO = {
  fir: "Cusătură pe fir: motivul se umple cu fire paralele, cusute de-a lungul firului pânzei. Robotul merge doar înainte-înapoi când coase, deci liniile ies drepte.",
  x: "Cruciuliță: fiecare pătrățel primește un X. Diagonalele cer mers lateral, unde roțile mecanum alunecă mai mult.",
};
const dens = document.getElementById("dens");
dens.oninput = () => { document.getElementById("densVal").textContent = dens.value; update(); };
document.querySelectorAll("#style button").forEach(b => b.onclick = () => {
  STYLE = b.dataset.s;
  document.querySelectorAll("#style button").forEach(x => x.classList.toggle("sel", x === b));
  grid.classList.toggle("fir", STYLE === "fir");
  document.getElementById("densWrap").style.display = STYLE === "fir" ? "" : "none";
  document.getElementById("styleInfo").textContent = STYLE_INFO[STYLE];
  update();
});
grid.classList.add("fir");
document.getElementById("styleInfo").textContent = STYLE_INFO.fir;

function planFir() {
  const s = +size.value, L = +dens.value, gap = s * 0.06, out = [];
  const on = (r, c) => cells[r * N + c].classList.contains("on");
  let x = 0, y = 0, pen = null, dir = 1, n = 0;
  const penSet = d => { if (pen === d) return; out.push(`A ${d ? PEN_DOWN : PEN_DOWN + PEN_HOP}`); out.push(d ? "W 120" : "W 250"); pen = d; };
  const go = (tx, ty, d = false) => {
    const dx = tx - x, dy = ty - y; if (Math.abs(dx) < .05 && Math.abs(dy) < .05) return;
    penSet(d);
    // mutările laterale lungi (pix sus) le spargem în pași de ~10 mm cu pauză: mașina se rotește mai puțin
    const steps = !d && Math.abs(dx) > 20 ? Math.ceil(Math.abs(dx) / 10) : 1;
    for (let i = 0; i < steps; i++) {
      out.push(`M ${(dx / steps).toFixed(2)} ${((dy - DRIFT * dx) / steps).toFixed(2)}`);
      if (steps > 1) out.push("W 150");
    }
    x = tx; y = ty;
  };
  for (let c = 0; c < N; c++) {
    // pătrățele consecutive pe coloană -> un singur fir continuu
    const runs = [];
    for (let r = N - 1; r >= 0; ) {
      if (!on(r, c)) { r--; continue; }
      const rb = r; while (r >= 0 && on(r, c)) r--; runs.push([rb, r + 1]);
    }
    if (!runs.length) continue;
    for (let k = 0; k < L; k++) {
      const lx = c * s - s / 2 + (k + 0.5) * s / L;
      for (const [rb, rt] of (dir > 0 ? runs : [...runs].reverse())) {
        const y0 = (N - 1 - rb) * s - s / 2 + gap, y1 = (N - 1 - rt) * s + s / 2 - gap;
        const [ya, yb] = dir > 0 ? [y0, y1] : [y1, y0];
        // apropiere de 3 mm din direcția în care vom desena: jocul și alunecarea se așază mereu la fel
        const sg = Math.sign(yb - ya);
        go(lx, ya - 3 * sg); go(lx, ya); go(lx, yb, true);
        if (k === L - 1) for (let r = rt; r <= rb; r++) { out.push(`# ${r * N + c}`); n++; }
      }
      dir = -dir;
    }
  }
  out.push("P 0");
  return { cmds: out, n };
}

function update() {
  const n = cells.filter(c => c.classList.contains("on")).length, s = +size.value;
  document.getElementById("count").textContent = n;
  document.getElementById("sizeVal").textContent = s;
  document.getElementById("total").textContent = `${(N * s / 10).toFixed(1)} × ${(N * s / 10).toFixed(1)} cm`;
  const sec = n * (4 * (s * 1.2 / 25 + 1.2)) + 5;
  document.getElementById("eta").textContent = n ? (sec < 90 ? `${Math.round(sec)} s` : `${Math.round(sec / 60)} min`) : "–";
}

// ---------- Comunicare cu ESP32 ----------
const statusEl = document.getElementById("status"), bar = document.getElementById("bar");
const sewBtn = document.getElementById("sew");
sewBtn.onclick = async () => {
  const { cmds, n } = STYLE === "fir" ? planFir() : plan();
  if (!n) { statusEl.textContent = "Desenează ceva pe grilă mai întâi."; return; }
  cells.forEach(c => c.classList.remove("done"));
  const r = await fetch("/job", { method: "POST", body: cmds.join("\n") });
  statusEl.textContent = r.ok ? "Robotul coase…" : "Robotul e ocupat.";
};
document.getElementById("stop").onclick = () => fetch("/stop", { method: "POST" });
async function poll() {
  try {
    const st = await (await fetch("/status")).json();
    if (st.penDown) PEN_DOWN = st.penDown;
    bar.style.width = st.total ? `${100 * st.done / st.total}%` : "0";
    (st.stitched || []).forEach(i => cells[i] && cells[i].classList.add("done"));
    sewBtn.disabled = st.running;
    statusEl.textContent = st.running ? `Coase… ${st.done} / ${st.total} pași` : (st.msg || "Gata de cusut.");
  } catch { statusEl.textContent = "Nu găsesc robotul."; }
  setTimeout(poll, 700);
}
// ---------- Desen liber ----------
const cv = document.getElementById("free"), cx2 = cv.getContext("2d");
let strokes = [], cur = null;
function fitCanvas() { const r = cv.getBoundingClientRect(); cv.width = r.width * devicePixelRatio; cv.height = r.height * devicePixelRatio; drawFree(); }
function drawFree() {
  cx2.clearRect(0, 0, cv.width, cv.height);
  cx2.lineWidth = 3 * devicePixelRatio; cx2.lineCap = cx2.lineJoin = "round";
  cx2.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--red");
  for (const st of strokes) { cx2.beginPath(); st.forEach(([x, y], i) => i ? cx2.lineTo(x * cv.width, y * cv.height) : cx2.moveTo(x * cv.width, y * cv.height)); cx2.stroke(); }
}
function pt(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; }
cv.addEventListener("pointerdown", e => { cur = [pt(e)]; strokes.push(cur); cv.setPointerCapture(e.pointerId); });
cv.addEventListener("pointermove", e => { if (!cur) return; cur.push(pt(e)); drawFree(); });
cv.addEventListener("pointerup", () => cur = null);
window.addEventListener("resize", fitCanvas); fitCanvas();
const fw = document.getElementById("fw");
fw.oninput = () => document.getElementById("fwVal").textContent = fw.value;
document.getElementById("fclear").onclick = () => { strokes = []; drawFree(); };
// simplificare Ramer–Douglas–Peucker (puncte în mm)
function rdp(p, eps) {
  if (p.length < 3) return p;
  const [a, b] = [p[0], p[p.length - 1]]; let iMax = 0, dMax = 0;
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-9;
  for (let i = 1; i < p.length - 1; i++) {
    const d = Math.abs((b[0] - a[0]) * (a[1] - p[i][1]) - (a[0] - p[i][0]) * (b[1] - a[1])) / L;
    if (d > dMax) { dMax = d; iMax = i; }
  }
  if (dMax <= eps) return [a, b];
  return rdp(p.slice(0, iMax + 1), eps).slice(0, -1).concat(rdp(p.slice(iMax), eps));
}
document.getElementById("fsend").onclick = async () => {
  if (!strokes.length) { statusEl.textContent = "Desenează ceva mai întâi."; return; }
  const W = +fw.value, out = [];
  let x = 0, y = 0, pen = null;
  const penSet = d => { if (pen === d) return; out.push(`A ${d ? PEN_DOWN : PEN_DOWN + PEN_HOP}`); out.push(d ? "W 120" : "W 250"); pen = d; };
  const go = (tx, ty, d) => {
    const dx = tx - x, dy = ty - y; if (Math.hypot(dx, dy) < 0.5) return;
    penSet(d); out.push(`M ${dx.toFixed(2)} ${(dy - DRIFT * dx).toFixed(2)}`); x = tx; y = ty;
  };
  // punctul (0,0) = colțul stânga-jos al zonei de desen = poziția de start a pixului
  for (const st of strokes) {
    const mm = rdp(st.map(([u, v]) => [u * W, (1 - v) * W]), 1.2);
    go(mm[0][0], mm[0][1], false);
    for (const [px, py] of mm.slice(1)) go(px, py, true);
  }
  penSet(false); go(0, 0, false); out.push("P 0");
  const r = await fetch("/job", { method: "POST", body: out.join("\n") });
  statusEl.textContent = r.ok ? "Robotul desenează…" : "Robotul e ocupat.";
};

setMotif(MOTIFS[0].m); document.querySelector(".motif").classList.add("sel");
document.getElementById("meaning").textContent = MOTIFS[0].meaning;
poll();
</script>
</body>
</html>
)HTML";
