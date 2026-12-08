// „Coase” — mașina coase motivul descoperit pe hârtie, cu pixul.
// Planificatorul e portat EXACT din tools/stitch.py (aceleași constante, aceeași ordine, același format),
// apoi transformat în job pentru ESP (POST /job): fără '$', câte o comandă pe linie,
// "W <ms>" = pauză locală pe ESP, "# <idx>" = cruciuliță terminată (apare în /status "stitched").
// Fără ESP (simulator) jobul e „cusut” de mașina virtuală din sat, cu aceleași mișcări.

// ---------------------------------------------------------------- planner (= tools/stitch.py)
export const PEN_HOP = 45;    // cât se ridică pixul între puncte (grade); 30 nu ridica destul pe tablă
export const PEN_DOWN = 0;   // unghiul servo implicit pentru pix jos (= tools/stitch.py, = `$S 90 21` pe mașină)
// unghiul salvat din Setări → Pix („Unghi pix jos”); fără setare (sau în node) rămâne PEN_DOWN
export function penDownSetting() {
  try {
    const v = +JSON.parse(localStorage.getItem('ia.penDownV') ?? 'null');
    if (Number.isFinite(v) && v >= 0 && v <= 60) return Math.round(v);
  } catch {}
  return PEN_DOWN;
}
export const DRIFT = 0.1;     // la fiecare mm lateral, mașina alunecă 0.1 mm înainte -> compensăm
export const X_FRAC = 0.85;   // X-ul puțin mai mic decât celula
export const CELL_SIZES = [5, 8, 10, 12, 15];
export const QUICK_N = 7;     // „Rapid: doar centrul 7×7”

// estimare timp — din firmware ia_robot (cfgDefaults: vel 60 mm/s, acc 200 mm/s², profil trapez în moveRel)
const VEL = 25, ACC = 50;   // valorile salvate efectiv pe mașină ($C: vel 25 acc 50)
const M_OVER = 0.28;          // frânare 60 ms + așezare + „dbg” pe serial + drum ESP<->UNO
const CMD_OVER = 0.03;        // A / Q: doar ok-ul
const PEN_P = 0.33;           // "P 0" are delay(300)

export const XG = 0.95;       // lateral pe tabla albă (8 Dec): 6×15 mm a ieșit 160 mm cu XG 1.7 -> 1.7×90/160
export const YG = 0.82;       // înainte/înapoi: 6×15 mm a ieșit 110 mm -> 90/110 (roțile sunt mai mari decât cei 50 mm din firmware)
export const MARGIN = 20;     // mm: mașina e pusă în colțul stânga-jos al foii; desenul începe la 2 cm în dreapta/înainte
const corr = (dx, dy) => [dx * XG, (dy - DRIFT * dx) * YG];

// Ca f"{v:.2f}" din Python (rotunjire la par pe valoarea binară exactă; toFixed rotunjește în sus la egalitate).
export function fmt2(v) {
  if (Object.is(v, -0)) return '-0.00';
  const a = Math.abs(v);
  // egalitate exactă (…xx5 reprezentabil) apare doar pentru multipli impari de 1/8
  if (Number.isInteger(a * 8) && !Number.isInteger(a * 4)) {
    const n = Math.floor(a * 100);           // exact (a*100 = k*12.5)
    const r = n % 2 === 0 ? n : n + 1;
    const s = (r / 100).toFixed(2);
    return (v < 0 ? '-' : '') + s;
  }
  return v.toFixed(2);
}

class Plan {
  constructor(x0 = 0, y0 = 0, penDown = PEN_DOWN) { this.cmds = []; this.steps = []; this.x = x0; this.y = y0; this.pen = null; this.penDown = penDown; }
  pen_set(down) {
    if (this.pen !== down) {
      const a = down ? this.penDown : this.penDown + PEN_HOP, ms = down ? 150 : 450;   // 450: servo-ul apucă să ridice markerul înainte să plece mașina
      this.cmds.push(`A ${a}`); this.steps.push({ t: 'A', down, cmd: `A ${a}` });
      this.cmds.push(`W ${ms}`); this.steps.push({ t: 'W', ms, cmd: `W ${ms}` });
      this.pen = down;
    }
  }
  go(x, y, down = false) {
    const dx = x - this.x, dy = y - this.y;
    if (Math.abs(dx) < 0.05 && Math.abs(dy) < 0.05) return;
    this.pen_set(down);
    const [cx, cy] = corr(dx, dy);
    const cmd = `M ${fmt2(cx)} ${fmt2(cy)}`;
    this.cmds.push(cmd);
    this.steps.push({ t: 'M', x0: this.x, y0: this.y, x1: x, y1: y, down, L: Math.abs(+fmt2(cx)) + Math.abs(+fmt2(cy)), cmd });
    this.x = x; this.y = y;
  }
  stitch(cx, cy, s) {
    const h = s / 2 * X_FRAC;
    this.go(cx - h, cy - h);
    this.go(cx + h, cy + h, true);
    this.go(cx + h, cy - h);          // salt înapoi, nu lateral
    this.go(cx - h, cy + h, true);
  }
  dot(cx, cy) {                       // punct: cel mai rapid și cel mai precis stil
    this.go(cx, cy); this.pen_set(true);
    this.cmds.push('W 80'); this.steps.push({ t: 'W', ms: 80, cmd: 'W 80' });
    this.pen_set(false);
  }
  mark(idx) { this.cmds.push(`# ${idx}`); this.steps.push({ t: '#', idx, cmd: `# ${idx}` }); }
}

// rows: listă de stringuri, rândul 0 = sus. Parcurgere șerpuită (boustrophedon) — identic cu grid_cells().
export function gridCells(rows, cell) {
  const cells = [], n = rows.length;
  rows.forEach((line, r) => {
    const cols = [];
    for (let c = 0; c < line.length; c++) if ('Xx#'.includes(line[c])) cols.push(c);
    if (r % 2) cols.reverse();
    for (const c of cols) cells.push({ r, c, x: c * cell, y: (n - 1 - r) * cell });
  });
  return cells;
}

// pe coloane, de la stânga la dreapta; în fiecare coloană de jos în sus
// (drumurile dintre puncte sunt mai ales înainte/înapoi = direcția cea mai precisă a mașinii)
export function colCells(rows, cell) {
  const cells = [], n = rows.length, W = Math.max(...rows.map(l => l.length));
  for (let c = 0; c < W; c++)
    for (let r = n - 1; r >= 0; r--)
      if ('Xx#'.includes(rows[r][c] || '.')) cells.push({ r, c, x: c * cell, y: (n - 1 - r) * cell });
  return cells;
}

// centrul n×n al unei grile (pentru demo rapid)
export function cropGrid(grid, n) {
  const R = grid.length, C = Math.max(...grid.map(l => l.length));
  if (!n || (R <= n && C <= n)) return { rows: grid.slice(), r0: 0, c0: 0 };
  const nr = Math.min(n, R), nc = Math.min(n, C);
  const r0 = Math.floor((R - nr) / 2), c0 = Math.floor((C - nc) / 2);
  return { rows: grid.slice(r0, r0 + nr).map(l => l.padEnd(C, '.').slice(c0, c0 + nc)), r0, c0 };
}

const countX = (rows) => rows.reduce((s, l) => s + [...l].filter(ch => 'Xx#'.includes(ch)).length, 0);

function moveTime(L) {
  if (L < 0.05) return 0;
  let a = ACC, v = VEL, ta = v / a, da = 0.5 * a * ta * ta;
  if (2 * da > L) { ta = Math.sqrt(L / a); v = a * ta; da = L / 2; }
  return 2 * ta + (L - 2 * da) / v;
}

/**
 * grid: motif.grid (stringuri, 'X' = cusătură)
 * opts.cell mm; opts.quick = doar centrul 7×7; opts.origin 'center' (pixul în centrul motivului) | 'corner' (= stitch.py)
 * → { lines: job pentru ESP, core: comenzile ca stitch.py, steps, cells, ... }
 */
export function planStitch(grid, { cell = 15, quick = false, origin = 'top', style = 'dot', markers = true, penDown = penDownSetting() } = {}) {
  const C0 = Math.max(...grid.map(l => l.length));
  const { rows, r0, c0 } = cropGrid(grid, quick ? QUICK_N : 0);
  const nR = rows.length, nC = Math.max(...rows.map(l => l.length));
  const cells = gridCells(rows, cell).map(k => ({ ...k, idx: (k.r + r0) * C0 + (k.c + c0) }));
  // 'top' (tabla 45×60 cm): pixul pornește pe punctul din mijlocul rândului de sus; mașina coboară rând cu rând,
  // așa că roțile (în spatele pixului) calcă doar unde nu s-a desenat încă.
  const ox = origin === 'center' || origin === 'top' ? (nC - 1) / 2 * cell : origin === 'page' ? -MARGIN : 0;
  const oy = origin === 'center' ? (nR - 1) / 2 * cell : origin === 'top' ? (nR - 1) * cell : origin === 'page' ? -MARGIN : 0;
  const p = new Plan(ox, oy, penDown);
  if (style === 'x') {
    for (const k of cells) { p.stitch(k.x, k.y, cell); if (markers) p.mark(k.idx); }
  } else {
    const byCol = colCells(rows, cell).map(k => ({ ...k, idx: (k.r + r0) * C0 + (k.c + c0) }));
    const h = cell / 2 * X_FRAC;
    if (style === 'cont') {
      // linie continuă: fiecare șir vertical de pătrățele = o singură linie trasă înainte
      let i = 0;
      while (i < byCol.length) {
        let j = i;
        while (j + 1 < byCol.length && byCol[j + 1].c === byCol[i].c && byCol[j + 1].r === byCol[j].r - 1) j++;
        const a = byCol[i], b = byCol[j];
        p.go(a.x, a.y - h); p.go(b.x, b.y + h, true);
        if (markers) for (let k = i; k <= j; k++) p.mark(byCol[k].idx);
        i = j + 1;
      }
    } else {
      for (const k of byCol) {
        if (style === 'dash') { p.go(k.x, k.y - h); p.go(k.x, k.y + h, true); }   // liniuță verticală, trasă înainte
        else p.dot(k.x, k.y);
        if (markers) p.mark(k.idx);
      }
    }
  }
  p.pen_set(false);
  if (origin !== 'page' && origin !== 'top') p.go(ox, oy);   // 'top': nu urcă înapoi peste desen   // „page”: rămâne pe foaie unde a terminat (întoarcerea în colț ieșea de pe foaie)
  p.cmds.push('P 0'); p.steps.push({ t: 'P', cmd: 'P 0' });   // la final pixul sus de tot
  const core = p.cmds.slice();
  const lines = ['Q 0', ...core];     // ieșim din drive mode, altfel UNO răspunde err la M
  const steps = [{ t: 'Q', cmd: 'Q 0' }, ...p.steps];
  let secs = 0;
  for (const s of steps) {
    s.dur = s.t === 'M' ? moveTime(s.L) + M_OVER : s.t === 'W' ? s.ms / 1000 : s.t === 'P' ? PEN_P : s.t === '#' ? 0 : CMD_OVER;
    s.ideal = s.t === 'M' ? moveTime(s.L) : s.dur;
    secs += s.dur;
  }
  // segmente cu pixul jos, în mm față de punctul de start (pentru cerneala din telemetrie)
  const segs = steps.filter(s => s.t === 'M' && s.down).map(s => [s.x0 - ox, s.y0 - oy, s.x1 - ox, s.y1 - oy]);
  return {
    lines, core, steps, cells, segs, origin: [ox, oy], cell,
    rows, r0, c0, nR, nC, fullRows: grid.length, fullCols: C0,
    total: countX(grid), count: cells.length,
    widthMm: nC * cell, heightMm: nR * cell, seconds: secs,
  };
}

// comenzile în forma lui stitch.py (pentru test): W ms -> "sleep s", fără '#'
export function asPython(core) {
  return core.filter(c => c[0] !== '#').map(c => c[0] === 'W' ? `sleep ${+c.slice(2) / 1000}` : c);
}

export const fmtTime = (s) => s < 60 ? `${Math.max(5, Math.round(s / 5) * 5)} s` : `${Math.round(s / 60)} min`;
export const fmtCm = (mm) => (mm / 10).toFixed(1).replace('.', ',');

// ---------------------------------------------------------------- runtime (browser only below)
const $ = (id) => document.getElementById(id);
const ease = (u) => u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u);

function segDist(px, py, s) {
  const [ax, ay, bx, by] = s, vx = bx - ax, vy = by - ay, L2 = vx * vx + vy * vy;
  const t = L2 ? ((px - ax) * vx + (py - ay) * vy) / L2 : 0;
  if (t < -0.03 || t > 1.03) return Infinity;      // nu și capetele: acolo pornesc salturile cu pixul sus
  return Math.hypot(px - ax - vx * t, py - ay - vy * t);
}

// Desenul de progres: grila motivului, X gri = de cusut, roșu = cusut, foarte pal = în afara zonei.
export function drawProgress(canvas, plan, motif, done = new Set()) {
  const g = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
  const R = plan.fullRows, Cc = plan.fullCols, cell = Math.min(W, H) / Math.max(R, Cc) * 0.9;
  const ox = (W - Cc * cell) / 2, oy = (H - R * cell) / 2;
  g.clearRect(0, 0, W, H);
  g.fillStyle = '#f6f1e7'; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(120,100,70,0.08)'; g.lineWidth = 1;
  for (let i = 0; i <= Cc; i++) { g.beginPath(); g.moveTo(ox + i * cell, oy); g.lineTo(ox + i * cell, oy + R * cell); g.stroke(); }
  for (let i = 0; i <= R; i++) { g.beginPath(); g.moveTo(ox, oy + i * cell); g.lineTo(ox + Cc * cell, oy + i * cell); g.stroke(); }
  const inPlan = new Set(plan.cells.map(k => k.idx));
  if (plan.r0 || plan.c0 || plan.nR < R || plan.nC < Cc) {
    g.strokeStyle = 'rgba(29,29,31,.35)'; g.setLineDash([4, 4]); g.lineWidth = 1.5;
    g.strokeRect(ox + plan.c0 * cell - 2, oy + plan.r0 * cell - 2, plan.nC * cell + 4, plan.nR * cell + 4); g.setLineDash([]);
  }
  const red = motif.color || '#b3261e';
  g.lineCap = 'round';
  for (let r = 0; r < R; r++) for (let c = 0; c < (motif.grid[r] || '').length; c++) {
    if (!'Xx#'.includes(motif.grid[r][c])) continue;
    const idx = r * Cc + c, x = ox + c * cell, y = oy + r * cell, p = cell * 0.2;
    g.strokeStyle = done.has(idx) ? red : inPlan.has(idx) ? 'rgba(60,50,40,.32)' : 'rgba(60,50,40,.1)';
    g.lineWidth = Math.max(1.2, cell * (done.has(idx) ? 0.2 : 0.12));
    g.beginPath(); g.moveTo(x + p, y + p); g.lineTo(x + cell - p, y + cell - p); g.moveTo(x + cell - p, y + p); g.lineTo(x + p, y + cell - p); g.stroke();
  }
}

/**
 * Controlerul „Coase”. deps: { scene, sim, link, car, trails, H, scale(), isReal(), announce(text), toast(text), onEnd() }
 */
export class Stitcher {
  constructor(deps) {
    this.d = deps; this.state = 'idle'; this.plan = null; this.motif = null; this.opts = { cell: 15, quick: false, style: 'dot', origin: 'top' };
    this.run = null; this.cam = null; this.camUntil = 0; this.penIsDown = false; this.lastAnn = -1;
    // cerneală fină, separată de urma groasă a pixului de condus (X-urile au doar câțiva cm)
    this.ink = new deps.trails.ink.constructor(deps.scene, 30000, 0.055, '#a51f18', 1, 0.012);
    this.bindUI();
  }

  get active() { return this.state === 'running'; }
  get simActive() { return this.active && this.run?.kind === 'sim'; }
  penDown() { return this.active && this.penIsDown; }
  clearInk() { this.ink.clear(); }

  // ------------------------------------------------ UI
  bindUI() {
    const sh = $('stitchSheet');
    $('stitchCancel').addEventListener('click', () => this.close());
    $('stitchClose').addEventListener('click', () => this.close());
    $('stitchGo').addEventListener('click', () => this.start());
    $('stitchStop').addEventListener('click', () => this.stop());
    $('stitchDone').addEventListener('click', () => this.close());
    sh.addEventListener('change', (e) => {
      if (e.target.name === 'stitchCell') this.opts.cell = +e.target.value;
      if (e.target.name === 'stitchStyle') this.opts.style = e.target.value;
      if (e.target.name === 'stitchSpan') this.opts.quick = e.target.value === 'quick';
      this.replan();
    });
    sh.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.state !== 'running') { e.stopPropagation(); this.close(); }
      // nu lăsăm tastele să conducă mașina / să schimbe camera cât timp lucrăm în panou
      if (!['Tab', 'Escape'].includes(e.key)) e.stopPropagation();
    });
    $('btnClear')?.addEventListener('click', () => this.clearInk());
  }

  open(motif) {
    if (this.active) { this.show('run'); return; }
    this.motif = motif; this.state = 'confirm';
    const big = Math.max(motif.grid.length, ...motif.grid.map(l => l.length)) > QUICK_N;
    $('stitchSpanQuick').closest('label').hidden = !big;
    if (!big) { this.opts.quick = false; $('stitchSpanFull').checked = true; }
    for (const el of document.querySelectorAll('input[name=stitchCell]')) el.checked = +el.value === this.opts.cell;
    $(this.opts.quick ? 'stitchSpanQuick' : 'stitchSpanFull').checked = true;
    $('stitchTitle').textContent = `Coase: ${motif.name}`;
    this.replan();
    this.show('confirm');
    for (const s of ['settings', 'iaPanel']) $(s).hidden = true;
    $('stitchSheet').hidden = false;
    $('stitchGo').focus();
  }

  replan() {
    if (!this.motif) return;
    const real = this.d.isReal();
    this.plan = planStitch(this.motif.grid, this.opts);
    const P = this.plan, full = planStitch(this.motif.grid, { ...this.opts, quick: false });
    $('stitchMode').textContent = real ? 'Mașina reală' : 'Simulare — fără mașină conectată';
    $('stitchMode').classList.toggle('sim', !real);
    $('stitchSpanFullTxt').textContent = `Tot motivul · ${full.count} cruciulițe`;
    if (P.fullRows > QUICK_N || P.fullCols > QUICK_N) {
      const q = planStitch(this.motif.grid, { ...this.opts, quick: true });
      $('stitchSpanQuickTxt').textContent = `Rapid: doar centrul ${QUICK_N}×${QUICK_N} · ${q.count} cruciulițe`;
    }
    $('stitchEst').textContent = `≈ ${fmtCm(P.widthMm)} × ${fmtCm(P.heightMm)} cm · aprox. ${fmtTime(P.seconds)} · ${P.count} cruciulițe, ${P.lines.length} comenzi`;
    $('stitchWarn').textContent = real
      ? 'Pune mașina în colțul din stânga-jos al foii. Desenul începe la 2 cm în dreapta și în față, la final mașina rămâne pe foaie, cu pixul sus.'
      : 'Simulare: mașina din sat coase motivul cu aceleași mișcări pe care le-ar face mașina reală (accelerat).';
    $('stitchGo').textContent = real ? 'Începe cusutul' : 'Pornește simularea';
    drawProgress($('stitchCanvas'), P, this.motif);
  }

  show(which) {
    $('stitchConfirm').hidden = which !== 'confirm';
    $('stitchRun').hidden = which !== 'run';
    $('stitchSheet').classList.toggle('running', which === 'run');
  }

  close() {
    if (this.state === 'running') { $('stitchSheet').hidden = true; return; }   // continuă în fundal
    $('stitchSheet').hidden = true; this.state = 'idle';
    this.d.onClose?.();
  }

  setMsg(t) { $('stitchMsg').textContent = t; }

  // ------------------------------------------------ start / stop
  async start() {
    if (!this.plan || this.state === 'running') return;
    const P = this.plan, real = this.d.isReal();
    this.show('run');
    $('stitchRunTitle').textContent = `${real ? 'Se coase' : 'Simulare'}: ${this.motif.name}`;
    $('stitchStop').hidden = false; $('stitchDone').hidden = true;
    this.done = new Set(); this.lastAnn = -1; this.ink.break();
    this.progress({ running: true, done: 0, total: P.lines.length, stitched: [], msg: '' });
    if (real) {
      const o = this.d.lastTelemetry?.();
      if (!o) { this.setMsg('Aștept poziția mașinii…'); }
      this.run = { kind: 'real', origin: o ? { x: o.x, y: o.y, th: o.th / 1000 } : { x: 0, y: 0, th: 0 }, prevOn: false };
      this.setMsg('Trimit lucrarea la mașină…');
      let r;
      try { r = await fetch(`${this.d.httpBase()}/job`, { method: 'POST', body: P.lines.join('\n'), headers: { 'Content-Type': 'text/plain' } }); }
      catch { return this.fail('Nu găsesc mașina (fără răspuns la /job).'); }
      if (r.status === 409) return this.fail('Mașina e ocupată cu altă lucrare. Oprește-o întâi.');
      if (!r.ok) return this.fail(`Mașina a refuzat lucrarea (${r.status}).`);
      this.state = 'running'; this.setMsg('Mașina coase…');
      this.announce(`Începe cusutul motivului ${this.motif.name}.`);
      this.poll();
    } else {
      const s = this.d.sim;
      const speed = Math.max(1, Math.min(16, Math.round(P.seconds / 40)));
      this.run = { kind: 'sim', i: 0, t: 0, speed, x0: s.x, y0: s.y, th: s.th, pos: [P.origin[0], P.origin[1]], lines: 0, stitched: [] };
      this.state = 'running';
      this.setMsg(`Simulare accelerată ×${speed}`);
      this.announce(`Începe simularea cusutului pentru ${this.motif.name}.`);
    }
    this.focusCam();
    this.d.onStart?.();
    $('stitchStop').focus();
  }

  fail(msg) {
    this.state = 'confirm'; this.run = null; this.show('confirm');
    $('stitchWarn').textContent = msg; this.announce(msg); this.d.toast?.(msg);
    $('stitchGo').focus();
  }

  async stop() {
    if (!this.active) return;
    if (this.run.kind === 'real') {
      try { await fetch(`${this.d.httpBase()}/stop`, { method: 'POST' }); } catch {}
      this.setMsg('Opresc…');
    } else {
      this.finish({ running: false, done: this.run.lines, total: this.plan.lines.length, stitched: this.run.stitched, msg: 'Oprit.' });
    }
  }

  async poll() {
    const run = this.run;
    while (this.run === run && this.state === 'running') {
      try {
        const st = await (await fetch(`${this.d.httpBase()}/status`, { cache: 'no-store' })).json();
        if (this.run !== run) return;
        if (st.running) this.progress(st); else { this.finish(st); return; }
        run.miss = 0;
      } catch { run.miss = (run.miss || 0) + 1; if (run.miss > 6) this.setMsg('Nu primesc starea de la mașină… reîncerc.'); }
      await new Promise(r => setTimeout(r, 500));
    }
  }

  progress(st) {
    const P = this.plan;
    for (const i of st.stitched || []) this.done.add(+i);
    const n = this.done.size, pct = P.count ? Math.round(n / P.count * 100) : 0;
    const bar = $('stitchBar');
    bar.style.setProperty('--p', pct + '%'); bar.setAttribute('aria-valuenow', pct);
    bar.setAttribute('aria-valuetext', `${n} din ${P.count} cruciulițe`);
    $('stitchCount').textContent = `${n} din ${P.count} cruciulițe · ${pct}%`;
    drawProgress($('stitchRunCanvas'), P, this.motif, this.done);
    const q = Math.floor(pct / 25);
    if (q > this.lastAnn && pct < 100) { if (this.lastAnn >= 0) this.announce(`Cusut ${pct} la sută.`); this.lastAnn = q; }
  }

  finish(st) {
    this.progress(st);
    const ok = this.done.size >= this.plan.count && !/oprit|eroare|răspunde/i.test(st.msg || '');
    const msg = st.msg || (ok ? 'Gata! Motivul a fost cusut.' : 'Oprit.');
    this.setMsg(this.run?.kind === 'sim' && ok ? 'Gata! Simularea a cusut motivul.' : msg);
    this.state = 'finished'; this.penIsDown = false; this.ink.break();
    $('stitchStop').hidden = true; $('stitchDone').hidden = false; $('stitchSheet').hidden = false;
    $('stitchDone').focus();
    this.announce(ok ? `Gata! Motivul ${this.motif.name} a fost cusut.` : `Cusutul s-a oprit: ${msg}`);
    this.camUntil = performance.now() + 3500;   // mai privim puțin motivul, apoi camera revine
    this.d.onEnd?.(ok);
  }

  announce(t) { this.d.announce?.(t); }

  // ------------------------------------------------ camera
  focusCam() {
    const P = this.plan, S = this.d.scale();
    let wx, wz, yaw;
    if (this.run.kind === 'sim') { wx = this.run.x0 * S; wz = -this.run.y0 * S; }
    else { const o = this.run.origin; wx = o.x * S; wz = -o.y * S; }
    const ext = Math.max(P.widthMm, P.heightMm) * S;
    this.cam = { x: wx, z: wz, d: Math.max(5, ext * 1.25 + 3.2) };
    this.camUntil = Infinity;
  }
  camTarget() {
    if (!this.cam) return null;
    if (performance.now() > this.camUntil) { this.cam = null; return null; }
    return this.cam;
  }

  // ------------------------------------------------ per frame
  // plan (mm, față de start) -> lume reală (mm) cu poziția/orientarea de start
  toReal(px, py, x0, y0, th) {
    const c = Math.cos(th), s = Math.sin(th);
    return [x0 + px * c - py * s, y0 + px * s + py * c];
  }

  // mașina devine translucidă cât timp camera stă deasupra motivului (pixul e sub ea)
  ghost(on) {
    const root = this.d.car; if (!root || on === !!this.ghosted) return;
    this.ghosted = on;
    if (on) { this.mats = new Map(); root.traverse(o => { if (o.isMesh && !this.mats.has(o.material)) { const m = o.material; this.mats.set(m, [m.transparent, m.opacity, m.depthWrite]); m.transparent = true; m.opacity = 0.22; m.depthWrite = false; m.needsUpdate = true; } }); }
    else { for (const [m, [t, op, dw]] of this.mats || []) { m.transparent = t; m.opacity = op; m.depthWrite = dw; m.needsUpdate = true; } this.mats = null; }
  }

  update(dt, H) {
    this.ink.endFrame();
    const top = !!this.camTarget();
    this.ghost(top);
    // de sus, cerneala se vede și prin mașina translucidă (pixul e chiar sub ea)
    const im = this.ink.mesh.material;
    if (im.depthTest === top) { im.depthTest = !top; this.ink.mesh.renderOrder = top ? 10 : 2; }
    if (!this.active || this.run.kind !== 'sim') return;
    const R = this.run, P = this.plan, S = this.d.scale(), steps = P.steps;
    R.t += dt * R.speed;
    let guard = 0;
    while (R.i < steps.length && guard++ < 400) {
      const s = steps[R.i];
      if (s.t === 'M') {
        const u = Math.min(1, R.t / Math.max(0.05, s.ideal));
        const e = ease(u);
        R.pos = [s.x0 + (s.x1 - s.x0) * e, s.y0 + (s.y1 - s.y0) * e];
        this.penIsDown = s.down;
        if (u < 1) break;
        R.t -= Math.max(0.05, s.ideal) + (s.dur - s.ideal);
      } else if (s.t === '#') {
        R.stitched.push(s.idx);
      } else {
        if (s.t === 'A') this.penIsDown = s.down;
        if (s.t === 'P') this.penIsDown = false;
        if (R.t < s.dur) break;
        R.t -= s.dur;
      }
      R.i++; R.lines = R.i;
      if (s.t === '#') this.progress({ running: true, done: R.i, total: steps.length, stitched: R.stitched });
    }
    // poziționăm mașina simulată pe traseu
    const [ox, oy] = P.origin;
    const [X, Y] = this.toReal(R.pos[0] - ox, R.pos[1] - oy, R.x0, R.y0, R.th);
    const sim = this.d.sim; sim.x = X; sim.y = Y; sim.vx = sim.vy = 0; sim.yawRate = 0; sim.th = R.th;
    const wx = X * S, wz = -Y * S;
    if (this.penIsDown) this.ink.add(wx, H(wx, wz) + 0.07, wz); else this.ink.break();
    if (R.i >= steps.length) this.finish({ running: false, done: R.i, total: steps.length, stitched: R.stitched, msg: '' });
  }

  // telemetrie reală în timpul jobului: cerneala apare unde traseul cade pe o diagonală cu pixul jos
  onTelemetry(x, y, th) {
    if (!this.active || this.run.kind !== 'real') return;
    const o = this.run.origin, dx = x - o.x, dy = y - o.y, c = Math.cos(o.th), s = Math.sin(o.th);
    const px = dx * c + dy * s, py = -dx * s + dy * c;
    // pixul e „jos” dacă punctul e pe o diagonală cu pixul jos ȘI mașina se mișcă de-a lungul ei
    // (salturile cu pixul sus pornesc din capetele diagonalelor, dar pe altă direcție)
    const R = this.run, tol = Math.max(1.6, this.plan.cell * 0.12);
    const mx = R.prev ? px - R.prev[0] : 0, my = R.prev ? py - R.prev[1] : 0, ml = Math.hypot(mx, my);
    R.prev = [px, py];
    let on = R.prevOn;
    if (ml > 0.3) on = this.plan.segs.some(sg => {
      if (segDist(px, py, sg) >= tol) return false;
      const sx = sg[2] - sg[0], sy = sg[3] - sg[1];
      return (mx * sx + my * sy) / (ml * Math.hypot(sx, sy)) > 0.85;   // același sens ca diagonala cusută
    });
    R.prevOn = on;
    this.penIsDown = on;
    const S = this.d.scale(), wx = x * S, wz = -y * S;
    if (on) this.ink.add(wx, this.d.H(wx, wz) + 0.07, wz); else this.ink.break();
  }
}
