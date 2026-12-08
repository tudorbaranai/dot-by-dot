// HUD widgets: speech, cards, ia canvas, minimap, labels, virtual pad, confetti, voice commands.
import { drawMotif } from './util.js';

export const $ = (id) => document.getElementById(id);
export const MUTED = new URLSearchParams(location.search).get('mute') === '1';

export const KIND_LABEL = {
  monastery: 'Mănăstire pictată', wooden_church: 'Biserică de lemn', house: 'Casă țărănească', well: 'Fântână cu cumpănă',
  loom_house: 'Casa țesătoarei', hora_square: 'Hora satului', troita: 'Troiță', watermill: 'Moară de apă', gate: 'Poartă sculptată', sheepfold: 'Stână'
};

// ---------------- speech ----------------
export class Speaker {
  constructor() {
    this.voice = null; this.rate = 1; this.enabled = true; this.last = ''; this.live = $('live'); this.onstart = null; this.onend = null;
    const pick = () => {
      const vs = speechSynthesis?.getVoices?.() || [];
      const ro = vs.filter(v => /^ro/i.test(v.lang));
      this.voice = ro.find(v => /premium|enhanced|natural|neural|google/i.test(v.name)) || ro[0] || null;
    };
    // pauza rămasă de la o pagină anterioară (Chrome o păstrează și după reload) ar face totul mut
    if ('speechSynthesis' in window) { speechSynthesis.cancel(); speechSynthesis.resume(); pick(); speechSynthesis.onvoiceschanged = pick; }
  }
  get speaking() { return 'speechSynthesis' in window && speechSynthesis.speaking; }
  say(text, { interrupt = true, force = false, remember = true } = {}) {
    if (!text) return;
    if (remember) this.last = text;
    this.live.textContent = ''; setTimeout(() => { this.live.textContent = text; }, 30);
    if (MUTED || !('speechSynthesis' in window) || (!this.enabled && !force)) return;
    // Chrome: după pause() motorul rămâne pe pauză chiar și după cancel(), iar tot ce urmează tace.
    // Altă replică oprește povestea pusă pe pauză și repornește motorul.
    if (interrupt || speechSynthesis.paused) speechSynthesis.cancel();
    if (speechSynthesis.paused) speechSynthesis.resume();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ro-RO'; if (this.voice) u.voice = this.voice; u.rate = this.rate; u.pitch = 1;
    u.onstart = () => this.onstart?.(); u.onend = u.onerror = () => this.onend?.();
    speechSynthesis.speak(u);
    return u;
  }
  stop() { if ('speechSynthesis' in window) { speechSynthesis.cancel(); if (speechSynthesis.paused) speechSynthesis.resume(); } }
  repeat() { this.say(this.last, { force: true }); }
}

// ---------------- toast ----------------
let toastT = 0;
export function toast(msg, ms = 2600) {
  const t = $('toast'); t.textContent = msg; t.hidden = false; t.style.animation = 'none'; void t.offsetWidth; t.style.animation = '';
  clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, ms);
}

// ---------------- motif drawing helpers ----------------
export function motifCanvas(canvas, motif, ghost = false) {
  const g = canvas.getContext('2d'), w = canvas.width, h = canvas.height;
  g.clearRect(0, 0, w, h);
  g.fillStyle = '#f6f1e7'; g.fillRect(0, 0, w, h);
  // linen weave
  g.strokeStyle = 'rgba(120,100,70,0.06)'; g.lineWidth = 1;
  for (let i = 0; i < w; i += 4) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); }
  if (motif) drawMotif(g, motif.grid, motif.color || '#b3261e', w * 0.12, h * 0.12, w * 0.76, { ghost });
}

export function drawIa(canvas, motifs, have) {
  const g = canvas.getContext('2d'), W = canvas.width, Hh = canvas.height;
  g.clearRect(0, 0, W, Hh);
  g.fillStyle = '#ece3d3'; g.fillRect(0, 0, W, Hh);
  // sleeve silhouette
  const top = 34, bot = Hh - 30, tl = 50, tr = W - 50, bl = 105, br = W - 105;
  const path = () => { g.beginPath(); g.moveTo(tl + 20, top); g.quadraticCurveTo(W / 2, top - 22, tr - 20, top); g.lineTo(br, bot - 26); g.quadraticCurveTo(W / 2, bot + 6, bl, bot - 26); g.closePath(); };
  g.save(); g.shadowColor = 'rgba(60,40,20,0.22)'; g.shadowBlur = 24; g.shadowOffsetY = 8; path(); g.fillStyle = '#fbf8f1'; g.fill(); g.restore();
  g.save(); path(); g.clip();
  g.strokeStyle = 'rgba(140,120,90,0.07)'; g.lineWidth = 1;
  for (let i = 0; i < W; i += 3) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, Hh); g.stroke(); }
  for (let i = 0; i < Hh; i += 3) { g.beginPath(); g.moveTo(0, i); g.lineTo(W, i); g.stroke(); }
  // folds
  g.fillStyle = 'rgba(120,100,70,0.05)'; for (let i = 0; i < 4; i++) { g.fillRect(140 + i * 90, top, 18, bot - top); }

  const list = motifs.map((m, i) => ({ m, ok: have(m) , i }));
  const nA = Math.min(3, list.length), rest = list.slice(nA);
  // altița (shoulder band)
  const aTop = top + 18, aH = 150;
  const red = '#b3261e';
  const border = (y) => { g.fillStyle = red; for (let x = 40; x < W - 40; x += 12) { g.fillRect(x, y, 6, 3); } };
  border(aTop); border(aTop + aH);
  const cell = Math.min(130, (W - 120) / Math.max(1, nA));
  for (let i = 0; i < nA; i++) {
    const it = list[i], x = W / 2 - (nA * cell) / 2 + i * cell;
    drawMotif(g, it.m.grid, it.m.color || red, x + 8, aTop + 10, cell - 16, { ghost: !it.ok });
  }
  // încreț (gathered band)
  const iy = aTop + aH + 14;
  g.strokeStyle = '#2a2320'; g.lineWidth = 2.2;
  g.beginPath(); for (let x = 60; x < W - 60; x += 10) { g.moveTo(x, iy); g.lineTo(x + 5, iy + 10); g.lineTo(x + 10, iy); } g.stroke();
  g.fillStyle = red; for (let x = 62; x < W - 60; x += 20) g.fillRect(x, iy + 16, 5, 5);
  // râuri (vertical rows)
  const rTop = iy + 34, rBot = bot - 40;
  const cols = Math.min(4, Math.max(1, rest.length));
  const span = (br - bl) - 30, cw = span / cols;
  for (let c = 0; c < cols; c++) {
    const cx = bl + 15 + c * cw;
    const mine = rest.filter((_, k) => k % cols === c);
    // thin border lines of each river
    g.fillStyle = 'rgba(179,38,30,0.75)';
    for (let y = rTop; y < rBot; y += 9) { g.fillRect(cx + 4, y, 2, 5); g.fillRect(cx + cw - 6, y, 2, 5); }
    const sz = Math.min(cw - 18, 96);
    let k = 0;
    for (let y = rTop + 4; y + sz < rBot; y += sz + 8, k++) {
      if (!mine.length) break;
      const it = mine[k % mine.length];
      drawMotif(g, it.m.grid, it.m.color || red, cx + (cw - sz) / 2, y, sz, { ghost: !it.ok });
    }
  }
  // cuff
  g.fillStyle = red; for (let x = 0; x < W; x += 14) g.fillRect(x, bot - 52, 7, 4);
  g.restore();
  g.strokeStyle = 'rgba(80,60,40,0.18)'; g.lineWidth = 1.2; path(); g.stroke();
}

// ---------------- minimap ----------------
export function drawMinimap(canvas, data) {
  const g = canvas.getContext('2d'), W = canvas.width, Hh = canvas.height, cx = W / 2, cy = Hh / 2;
  const range = 62, k = (W / 2 - 14) / range;
  const P = (x, z) => [cx + x * k, cy + z * k];
  g.clearRect(0, 0, W, Hh);
  g.save();
  g.beginPath(); g.roundRect ? g.roundRect(0, 0, W, Hh, 40) : g.rect(0, 0, W, Hh); g.clip();
  g.fillStyle = 'rgba(222, 230, 196, 0.55)'; g.fillRect(0, 0, W, Hh);
  // river
  g.strokeStyle = 'rgba(90,150,190,0.85)'; g.lineWidth = 9; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); data.river.forEach((p, i) => { const [x, y] = P(p.x, p.y); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke();
  // roads
  g.strokeStyle = 'rgba(176,140,95,0.9)'; g.lineWidth = 5;
  for (const r of data.roads) { g.beginPath(); r.forEach((p, i) => { const [x, y] = P(p.x, p.y); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); }
  // POIs
  const t = performance.now() / 1000;
  for (const p of data.pois) {
    const [x, y] = P(p.pos[0], p.pos[1]);
    const found = data.found.has(p.id);
    if (p.id === data.targetId && !found) { g.strokeStyle = 'rgba(179,38,30,0.6)'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 14 + Math.sin(t * 4) * 4, 0, 7); g.stroke(); }
    g.save(); g.translate(x, y); g.rotate(Math.PI / 4);
    if (found) { g.fillStyle = p.motif?.color || p.color || '#b3261e'; g.fillRect(-8, -8, 16, 16); g.strokeStyle = '#fff'; g.lineWidth = 3; g.strokeRect(-8, -8, 16, 16); }
    else { g.fillStyle = 'rgba(255,255,255,0.85)'; g.fillRect(-7, -7, 14, 14); g.strokeStyle = 'rgba(60,50,40,0.55)'; g.lineWidth = 2.5; g.strokeRect(-7, -7, 14, 14); }
    g.restore();
  }
  // car
  let [x, y] = P(data.car.x, data.car.z);
  x = Math.max(14, Math.min(W - 14, x)); y = Math.max(14, Math.min(Hh - 14, y));
  g.save(); g.translate(x, y); g.rotate(-data.car.yaw);
  g.fillStyle = '#1d1d1f'; g.strokeStyle = '#fff'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(0, -15); g.lineTo(10, 11); g.lineTo(0, 6); g.lineTo(-10, 11); g.closePath(); g.stroke(); g.fill();
  g.restore();
  g.restore();
}

// ---------------- confetti ----------------
export function celebrate() {
  const box = $('celebrate'); const cols = ['#b3261e', '#1f2a44', '#e0b43a', '#2f5fa7', '#f4efe4'];
  for (let i = 0; i < 90; i++) {
    const d = document.createElement('div'); d.className = 'confetti';
    d.style.left = Math.random() * 100 + 'vw'; d.style.background = cols[i % cols.length];
    d.style.setProperty('--dx', (Math.random() - 0.5) * 200 + 'px');
    d.style.animationDuration = 2.5 + Math.random() * 2.5 + 's'; d.style.animationDelay = Math.random() * 1.2 + 's';
    box.appendChild(d); setTimeout(() => d.remove(), 6500);
  }
}

// ---------------- virtual pad ----------------
export function bindVirtualPad(vp, onHorn) {
  const steer = $('vpSteer'), knob = $('vpKnob');
  let steerId = null;
  const setSteer = (e) => {
    const r = steer.getBoundingClientRect(); const half = r.width / 2 - 30;
    const v = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / half));
    vp.steer = Math.abs(v) < 0.08 ? 0 : v; knob.style.transform = `translateX(${v * half}px)`; steer.setAttribute('aria-valuenow', Math.round(v * 100));
  };
  steer.addEventListener('pointerdown', (e) => { steerId = e.pointerId; steer.setPointerCapture(e.pointerId); steer.classList.add('active'); setSteer(e); upd(); });
  steer.addEventListener('pointermove', (e) => { if (e.pointerId === steerId) setSteer(e); });
  const endSteer = (e) => { if (e.pointerId !== steerId) return; steerId = null; vp.steer = 0; knob.style.transform = ''; steer.classList.remove('active'); upd(); };
  steer.addEventListener('pointerup', endSteer); steer.addEventListener('pointercancel', endSteer);
  const hold = (el, key) => {
    const on = (e) => { e.preventDefault(); el.setPointerCapture?.(e.pointerId); vp[key] = key === 'hand' ? true : 1; el.classList.add('held'); upd(); };
    const off = () => { vp[key] = key === 'hand' ? false : 0; el.classList.remove('held'); upd(); };
    el.addEventListener('pointerdown', on); el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('lostpointercapture', off);
    el.addEventListener('contextmenu', e => e.preventDefault());
  };
  hold($('vpGas'), 'thr'); hold($('vpBrake'), 'brake'); hold($('vpHand'), 'hand');
  $('vpPen').addEventListener('click', () => { vp.pen = !vp.pen; $('vpPen').setAttribute('aria-pressed', vp.pen); });
  $('vpHorn').addEventListener('pointerdown', (e) => { e.preventDefault(); onHorn(); });
  function upd() { vp.active = !!(vp.thr || vp.brake || vp.steer || vp.hand || steerId !== null); }
}

// ---------------- voice commands ----------------
export function makeVoice(onCommand, onState) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return null;
  const r = new SR(); r.lang = 'ro-RO'; r.continuous = true; r.interimResults = false;
  let on = false;
  r.onresult = (e) => {
    const res = e.results[e.results.length - 1]; if (!res.isFinal) return;
    const t = res[0].transcript.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    if (/unde (sunt|sint|e|este)|unde merg|incotro/.test(t)) onCommand('where');
    else if (/ce (e|este) aici|ce e asta|ce loc/.test(t)) onCommand('what');
    else if (/repet/.test(t)) onCommand('repeat');
    else if (/ajutor/.test(t)) onCommand('help');
    else if (/\bia\b|motive/.test(t)) onCommand('ia');
  };
  r.onend = () => { if (on) try { r.start(); } catch {} };
  r.onerror = (e) => { if (e.error === 'not-allowed') { on = false; onState(false); } };
  return { set(v) { on = v; try { v ? r.start() : r.stop(); } catch {} } };
}
