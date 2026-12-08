import * as THREE from 'three';
import { buildWorld } from './scene.js';
import { buildPOI } from './builders.js';
import { buildCar, PoseBuffer } from './car.js';
import { Trails } from './trails.js';
import { AudioEngine, SOUND_PHRASE } from './audio.js';
import { Link } from './net.js';
import { Input, Sim } from './sim.js';
import { $, Speaker, toast, motifCanvas, drawIa, drawMinimap, celebrate, bindVirtualPad, makeVoice, KIND_LABEL } from './ui.js';
import { angDiff, clamp } from './util.js';
import { Stitcher } from './stitch.js';
import { Controls } from './controls.js';
import { initReveal, playReveal, tickReveal } from './reveal.js';

// ---------------- content ----------------
const Q = new URLSearchParams(location.search);
let C;
try { C = Q.has('stub') ? await import('./dev/stub-content.js') : await import('./content.js'); }
catch (e) { console.warn('content.js indisponibil, folosesc stub-ul', e); C = await import('./dev/stub-content.js'); }
const { WORLD, ACCESS, POIS } = C;
const MOTIFS = POIS.filter(p => p.motif).map(p => ({ ...p.motif, poiId: p.id }));

// ---------------- settings / persistence ----------------
const store = {
  get(k, d) { try { const v = localStorage.getItem('ia.' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('ia.' + k, JSON.stringify(v)); } catch {} }
};
const prefersReduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch = matchMedia('(pointer: coarse)').matches;
const S = {
  blind: Q.get('mode') === 'blind' || store.get('blind', false),
  bunici: Q.get('mode') === 'bunici' || store.get('bunici', false),
  reduce: store.get('reduce', prefersReduce),
  narr2: store.get('narr2', false),   // narațiunea automată e oprită implicit (doar la „Ascultă povestea”)
  vol: store.get('vol', 0.8),
  scale: store.get('scale', 0.04),
  pad: store.get('pad', touch),
  voice: false,
};
const found = new Set(store.get('found', []).filter(id => POIS.some(p => p.id === id)));

// ---------------- renderer ----------------
const canvas = $('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
let pixelRatio = Math.min(devicePixelRatio || 1, touch ? 1.75 : 2);
renderer.setPixelRatio(pixelRatio);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const camera = new THREE.PerspectiveCamera(55, 1, 0.3, 900);

const W = buildWorld(POIS);
const scene = W.scene;
if (touch) W.setShadowSize(1024);
const pois = POIS.map(p => { const b = buildPOI(p, W.H, W.riverPts); scene.add(b.root, b.marker, b.ring); return { ...b, poi: p }; });
initReveal({ camera, pois, S, H: W.H });
const car = buildCar(); scene.add(car.root);
const trails = new Trails(scene);

// ---------------- state ----------------
const audio = new AudioEngine();
const speaker = new Speaker();
const input = new Input();
const sim = new Sim();
const poseBuf = new PoseBuffer();
const pose = { x: 0, z: 0, yaw: 0, speed: 0, yawRate: 0, flags: 0 };
let started = false, haveTelemetry = false, lastTelemetry = 0, telV = 0, telFlags = 0, prevFlags = 0, camMode = 'chase', cardPoi = null, cardPinned = false;
let lastHint = 0, nearWarned = new Set(), lastHonk = 0, completed = found.size === POIS.length && POIS.length > 0;

const link = new Link({
  status(s) {
    const el = $('status'), txt = $('statusText');
    el.classList.toggle('ok', s === 'open'); el.classList.toggle('busy', s === 'connecting' || s === 'lost');
    txt.textContent = { sim: 'Simulator', connecting: 'Se conectează…', open: 'Conectat la mașină', lost: 'Reconectare…' }[s] || s;
    el.setAttribute('aria-label', 'Stare: ' + txt.textContent);
    if (s === 'open' && started) speaker.say('Conectat la mașină.', { interrupt: false, remember: false });
    if (s !== 'open') haveTelemetry = false;
  },
  telemetry(ms, x, y, th, v, flags) {
    const now = performance.now();
    poseBuf.push(ms, x * S.scale, -y * S.scale, th / 1000, v, flags, now);
    haveTelemetry = true; lastTelemetry = now; telV = v; telFlags = flags;
    lastTel = { x, y, th }; stitch?.onTelemetry(x, y, th);
  },
  button(name) {
    if (controls.button(name, 'car')) return;   // Meniu / legendă / ○ pe card (controls.js)
    padButton(name);
  },
  info(ip, mode) { toast(`Mașina: ${ip} · ${mode === 'ap' ? 'punct de acces' : 'rețea Wi-Fi'}`); },
});
function padButton(name) {
    if (!started) return;
    if (name === 'triangle') honk();
    else if (name === 'circle') describeHere();
    else if (name === 'up') whereHint(true);
    else if (name === 'l1' || name === 'r1') cycleCam();
    else if (name === 'r3') { if (link.open) poseBuf.clear(); else recenter(); }   // R3 = reset odometrie (SELECT = Meniu)
}

// ---------------- Coase (stitch.js) ----------------
let lastTel = null;
// HTTP-ul ESP-ului = aceeași gazdă ca WebSocket-ul (net.js), portul 80
const espHttpBase = () => `http://${(link.override || location.hostname).replace(/^wss?:\/\//, '').replace(/\/.*$/, '').replace(/:\d+$/, '')}`;
const stitch = new Stitcher({
  scene, sim, trails, car: car.root, H: W.H, scale: () => S.scale, toast,
  isReal: () => link.open && haveTelemetry && !(telFlags & 64), /* „doar web” -> cusutul e simulat */ httpBase: espHttpBase, lastTelemetry: () => lastTel,
  announce: (t) => speaker.say(t, { force: S.blind, interrupt: false, remember: false }),
  onStart: () => hideCard(),
});
const NO_INPUT = { thr: 0, brake: 0, steer: 0, hand: false, pen: false, horn: false, active: false, events: [] };
const controls = new Controls({
  S, store, speaker, link, input, stitch, POIS, pose, toast,
  started: () => started, start: () => start(), hideCard: () => hideCard(),
  telFlags: () => telFlags, real: () => link.open && haveTelemetry,
});

// ---------------- UI wiring ----------------
$('brandTitle').textContent = WORLD.title || 'Ia Digitală';
$('brandSub').textContent = WORLD.subtitle || '';
$('startTitle').textContent = WORLD.title || 'Ia Digitală';
$('startSub').textContent = WORLD.subtitle || '';
$('startIntro').textContent = WORLD.intro || '';
document.title = `${WORLD.title} · ${WORLD.subtitle}`;
{ const c = $('startMotif'), m = MOTIFS[0]; if (m) { const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); import('./util.js').then(u => u.drawMotif(g, m.grid, m.color || '#b3261e', 8, 8, c.width - 16)); } }

function applyModes() {
  document.body.classList.toggle('blind', S.blind);
  document.body.classList.toggle('bunici', S.bunici);
  document.body.classList.toggle('reduce', S.reduce);
  document.body.classList.toggle('has-pad', S.pad);
  $('vpad').hidden = !S.pad || !started;
  speaker.rate = S.bunici ? 0.82 : 1.0;
  speaker.enabled = S.narr2 || S.blind;
  $('optBlind').checked = S.blind; $('optBunici').checked = S.bunici; $('optReduce').checked = S.reduce; $('optNarr').checked = S.narr2;
  $('optPad').checked = S.pad; $('optVol').value = S.vol; $('optScale').value = S.scale; $('scaleVal').textContent = `${(+S.scale).toFixed(3)} unități / mm`;
  $('startBlind').setAttribute('aria-pressed', S.blind); $('startBunici').setAttribute('aria-pressed', S.bunici);
  sim.lim = 80 / S.scale;
  resize();
}
const bindToggle = (id, key, after) => $(id).addEventListener('change', (e) => { S[key] = e.target.checked; store.set(key, S[key]); applyModes(); after?.(S[key]); });
bindToggle('optBlind', 'blind', (v) => { if (v) speaker.say(ACCESS.help, { force: true }); });
bindToggle('optBunici', 'bunici', (v) => { if (v) speaker.say(ACCESS.bunici, { force: true }); });
bindToggle('optReduce', 'reduce'); bindToggle('optNarr', 'narr2', (v) => { if (!v) speaker.stop(); }); bindToggle('optPad', 'pad');
$('optVol').addEventListener('input', (e) => { S.vol = +e.target.value; store.set('vol', S.vol); audio.setVolume(S.vol); });
$('optScale').addEventListener('input', (e) => { S.scale = +e.target.value; store.set('scale', S.scale); poseBuf.clear(); trails.ink.break(); applyModes(); });
$('optWs').value = link.override;
$('optWs').addEventListener('change', (e) => link.setOverride(e.target.value));
$('btnReconnect').addEventListener('click', () => link.reconnect());
$('btnClear').addEventListener('click', () => { trails.clear(); toast('Urmele au fost șterse'); });
$('btnReset').addEventListener('click', () => { found.clear(); store.set('found', []); completed = false; nearWarned.clear(); refreshProgress(); hideCard(); toast('Joc nou — satul te așteaptă'); });
const voice = makeVoice(onVoice, (v) => { S.voice = v; $('optVoice').checked = v; });
if (!voice) { $('optVoice').disabled = true; $('voiceHint').textContent = 'Indisponibil în acest browser'; }
else if (!window.isSecureContext) { $('voiceHint').textContent = 'Microfonul merge doar pe https: pornește flag-ul din docs/demo-setup.md'; }
$('optVoice').addEventListener('change', (e) => { S.voice = e.target.checked; voice?.set(S.voice); if (S.voice) speaker.say('Te ascult. Spune: unde sunt, ce e aici, sau repetă.', { force: true }); });

const openSheet = (id) => { for (const s of ['settings', 'iaPanel']) $(s).hidden = s !== id ? true : !$(s).hidden; if (!$(id).hidden) $(id).querySelector('button')?.focus(); };
$('btnSettings').addEventListener('click', () => openSheet('settings'));
$('status').addEventListener('click', () => openSheet('settings'));
$('setClose').addEventListener('click', () => { $('settings').hidden = true; $('btnSettings').focus(); });
$('btnIa').addEventListener('click', () => { renderIa(); openSheet('iaPanel'); if (S.blind) speakIa(); });
$('iaClose').addEventListener('click', () => { $('iaPanel').hidden = true; $('btnIa').focus(); });
$('btnCam').addEventListener('click', cycleCam);
$('btnCenter').addEventListener('click', recenter);
// Povestea din card: Ascultă -> Pauză -> Continuă; Închide oprește povestea.
let story = null;   // utterance-ul poveștii care se aude sau e pe pauză
function listenLabel(t) { $('cardListen').textContent = t; }
function stopStory() { if (story) { story = null; if (speechSynthesis.paused) speechSynthesis.resume(); speaker.stop(); } listenLabel('Ascultă povestea'); }
$('cardClose').addEventListener('click', () => { stopStory(); hideCard(); canvas.focus(); });
$('cardListen').addEventListener('click', () => {
  if (story && speechSynthesis.paused) { speechSynthesis.resume(); listenLabel('Pauză'); return; }
  if (story && speechSynthesis.speaking) { speechSynthesis.pause(); listenLabel('Continuă'); return; }
  if (!cardPoi) return;
  const u = narrate(cardPoi, true);
  if (!u) return;
  story = u; listenLabel('Pauză');
  u.addEventListener('end', () => { if (story === u) { story = null; listenLabel('Ascultă povestea'); } });
  u.addEventListener('error', () => { if (story === u) { story = null; listenLabel('Ascultă povestea'); } });
});
$('cardSew').addEventListener('click', () => cardPoi?.motif && found.has(cardPoi.id) && stitch.open(cardPoi.motif));
$('startBlind').addEventListener('click', () => { S.blind = !S.blind; store.set('blind', S.blind); applyModes(); });
$('startBunici').addEventListener('click', () => { S.bunici = !S.bunici; store.set('bunici', S.bunici); applyModes(); });
$('btnStart').addEventListener('click', start);
bindVirtualPad(input.vp, honk);

addEventListener('keydown', (e) => {
  if (e.target.closest?.('input')) return;
  const k = e.key.toLowerCase();
  if (!started) { if (k === 'enter' && !e.target.closest?.('button')) start(); return; }
  if (e.repeat) return;
  if (k === 'c') cycleCam();
  else if (k === 'i') $('btnIa').click();
  else if (k === 'n') whereHint(true);
  else if (k === 'r') speaker.repeat();
  else if (k === 'q') describeHere();
  else if (k === 'v') { audio.muted = !audio.muted; audio.mute(audio.muted); toast(audio.muted ? 'Sunet oprit' : 'Sunet pornit'); }
  else if (k === 'escape') { if (!$('settings').hidden || !$('iaPanel').hidden) { $('settings').hidden = $('iaPanel').hidden = true; } else hideCard(); }
});

// ---------------- start ----------------
async function start() {
  if (started) return;
  started = true;
  $('start').classList.add('gone'); setTimeout(() => $('start').hidden = true, 650);
  try { await audio.start(); audio.setVolume(S.vol); for (const p of POIS) audio.addPOI(p, 2.5); } catch (e) { console.warn('audio', e); }
  applyModes();
  canvas.tabIndex = 0; canvas.focus();
  const intro = S.blind ? ACCESS.help : S.bunici ? `${WORLD.intro} ${ACCESS.bunici}` : WORLD.intro;
  speaker.say(intro, { force: S.blind });
  if (!S.blind && !S.narr2) toast(WORLD.intro, 5000);
  lastHint = performance.now() + 6000;
}

// ---------------- discovery ----------------
function refreshProgress() {
  $('progress').textContent = `${found.size}/${POIS.length}`;
  $('btnIa').setAttribute('aria-label', `Ia ta — ${found.size} din ${POIS.length} locuri descoperite`);
  for (const p of pois) { p.marker.visible = !found.has(p.poi.id); p.ring.material.opacity = found.has(p.poi.id) ? 0.12 : 0.35; }
  if (!$('iaPanel').hidden) renderIa();
}
function renderIa() {
  const have = (m) => found.has(m.poiId);
  drawIa($('iaCanvas'), MOTIFS, have);
  const n = MOTIFS.filter(have).length;
  $('iaSub').textContent = `Motive adunate: ${n} din ${MOTIFS.length}`;
  const ul = $('motifList'); ul.innerHTML = '';
  for (const m of MOTIFS) {
    const li = document.createElement('li'); const ok = have(m); li.className = ok ? '' : 'missing';
    const c = document.createElement('canvas'); c.width = c.height = 60; motifCanvas(c, m, !ok);
    const poi = POIS.find(p => p.id === m.poiId);
    const s = document.createElement('span'); s.textContent = ok ? `${m.name} — ${m.meaning}` : `Nedescoperit · ${poi ? KIND_LABEL[poi.kind] || '' : ''}`;
    li.append(c, s);
    if (ok) { const b = document.createElement('button'); b.className = 'btn small primary sew'; b.textContent = 'Coase'; b.setAttribute('aria-label', `Coase motivul ${m.name} cu mașina`); b.addEventListener('click', () => stitch.open(m)); li.append(b); }
    ul.append(li);
  }
}
function speakIa() {
  const got = MOTIFS.filter(m => found.has(m.poiId));
  speaker.say(got.length ? `Ia ta are ${got.length} motive din ${MOTIFS.length}: ${got.map(m => m.name).join(', ')}.` : 'Ia ta este încă albă. Descoperă locurile satului ca să aduni motive.', { force: true });
}
function showCard(p) {
  if (cardPoi !== p) stopStory();
  cardPoi = p;
  $('cardKind').textContent = KIND_LABEL[p.kind] || 'Loc';
  $('cardName').textContent = p.name;
  $('cardShort').textContent = p.short || '';
  const m = p.motif;
  $('cardMotifInfo').hidden = !m; $('cardMotif').hidden = !m;
  if (m) { $('cardMotifName').textContent = `Motiv: ${m.name}`; $('cardMotifMeaning').textContent = m.meaning || ''; motifCanvas($('cardMotif'), m); $('cardMotif').setAttribute('aria-label', `Motivul ${m.name}, cusut în cruciuliță`); }
  $('cardSew').hidden = !(m && found.has(p.id)); if (m) $('cardSew').setAttribute('aria-label', `Coase motivul ${m.name} cu mașina`);
  $('card').hidden = false;
}
function hideCard() { $('card').hidden = true; cardPoi = null; cardPinned = false; }
function narrate(p, force = false) {
  const m = p.motif;
  const body = p.narration || p.short || '';
  const lead = body.toLowerCase().includes(p.name.toLowerCase()) ? '' : `${p.name}. `;
  const txt = `${lead}${body}${m ? ` Ai primit motivul ${m.name}: ${m.meaning}` : ''}`;
  return speaker.say(txt, { force });
}
function discover(p) {
  found.add(p.id); store.set('found', [...found]);
  refreshProgress();
  audio.earcon('found');
  showCard(p);
  playReveal(p);
  narrate(p);
  if (!S.narr2 && !S.blind) toast(`${p.name} · ${found.size}/${POIS.length}`);
  if (found.size === POIS.length && !completed) {
    completed = true;
    const fin = () => {
      audio.earcon('win'); if (!S.reduce) celebrate();
      toast('Felicitări! Ia ta este gata.', 5000);
      speaker.say(WORLD.outro, { interrupt: false });
      setTimeout(() => { renderIa(); $('iaSub').textContent = WORLD.outro || $('iaSub').textContent; $('iaPanel').hidden = false; }, 1800);
    };
    setTimeout(fin, 2500);
  }
}
function nearestUndiscovered(px, pz) {
  let best = null, bd = 1e9;
  for (const p of POIS) { if (found.has(p.id)) continue; const d = Math.hypot(p.pos[0] - px, p.pos[1] - pz); if (d < bd) { bd = d; best = p; } }
  return best ? { p: best, d: bd } : null;
}
function directionText(p) {
  const dx = p.pos[0] - pose.x, dz = p.pos[1] - pose.z;
  const fx = -Math.sin(pose.yaw), fz = -Math.cos(pose.yaw), rx = Math.cos(pose.yaw), rz = -Math.sin(pose.yaw);
  const a = Math.atan2(dx * rx + dz * rz, dx * fx + dz * fz) * 180 / Math.PI, A = Math.abs(a), side = a > 0 ? 'dreapta' : 'stânga';
  const dir = A < 25 ? 'în față' : A < 70 ? `în față, spre ${side}` : A < 120 ? `în ${side}` : A < 155 ? `în spate, spre ${side}` : 'în spate';
  const d = Math.hypot(dx, dz) - (p.radius || 6);
  const dist = d < 8 ? 'foarte aproape' : d < 22 ? 'aproape' : d < 45 ? 'la o distanță medie' : 'departe';
  return { dir, dist };
}
function whereHint(force = false) {
  const n = nearestUndiscovered(pose.x, pose.z);
  if (!n) { speaker.say(`Ai descoperit tot satul. ${WORLD.outro}`, { force }); return; }
  const { dir, dist } = directionText(n.p);
  const phrase = SOUND_PHRASE[n.p.sound] || 'Un loc nou este';
  speaker.say(`${phrase} ${dir}, ${dist}: ${n.p.name}.`, { force, remember: force });
}
function describeHere() {
  let best = null, bd = 1e9;
  for (const p of POIS) { const d = Math.hypot(p.pos[0] - pose.x, p.pos[1] - pose.z) - (p.radius || 6); if (d < bd) { bd = d; best = p; } }
  if (best && bd < 6) { showCard(best); cardPinned = true; narrate(best, true); }
  else whereHint(true);
}
function onVoice(cmd) {
  if (cmd === 'where') whereHint(true); else if (cmd === 'what') describeHere(); else if (cmd === 'repeat') speaker.repeat();
  else if (cmd === 'help') speaker.say(ACCESS.help, { force: true }); else if (cmd === 'ia') { $('btnIa').click(); speakIa(); }
}
function honk() { const t = performance.now(); if (t - lastHonk < 350) return; lastHonk = t; audio.honk(); }
function recenter() {
  if (link.send('$Z')) { poseBuf.clear(); toast('Odometria a fost resetată'); }
  else { sim.reset(); toast('Mașina a revenit în centrul satului'); }
  trails.ink.break(); trails.skids.forEach(s => s.break());
}
function cycleCam() {
  camMode = { chase: 'top', top: 'orbit', orbit: 'chase' }[camMode];
  const name = { chase: 'Cameră din spate', top: 'Vedere de sus', orbit: 'Cameră liberă — trage ca să rotești' }[camMode];
  toast(name, 1600); $('live').textContent = name;
}

// ---------------- camera ----------------
const cam = { pos: new THREE.Vector3(0, 30, 40), vel: new THREE.Vector3(), look: new THREE.Vector3(), yaw: 0, az: 0.6, el: 0.55, dist: 26 };
{
  let drag = null;
  canvas.addEventListener('pointerdown', (e) => { if (camMode === 'orbit') { drag = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); } });
  canvas.addEventListener('pointermove', (e) => { if (!drag) return; cam.az -= (e.clientX - drag.x) * 0.006; cam.el = clamp(cam.el + (e.clientY - drag.y) * 0.004, 0.12, 1.4); drag = { x: e.clientX, y: e.clientY }; });
  canvas.addEventListener('pointerup', () => drag = null);
  canvas.addEventListener('wheel', (e) => { if (camMode !== 'chase') { cam.dist = clamp(cam.dist * (1 + Math.sign(e.deltaY) * 0.1), 8, 90); e.preventDefault(); } }, { passive: false });
}
const _t = new THREE.Vector3(), _l = new THREE.Vector3();
function updateCamera(dt, t) {
  const calm = S.bunici || S.reduce;
  const H = W.H;
  const sc = started && stitch.camTarget();   // în timpul cusutului: de sus, peste motiv
  if (sc) {
    const gh = H(sc.x, sc.z); _t.set(sc.x, gh + sc.d, sc.z + sc.d * 0.28); cam.pos.lerp(_t, Math.min(1, dt * 2.5)); cam.vel.set(0, 0, 0);
    _l.set(sc.x, gh, sc.z); cam.look.lerp(_l, Math.min(1, dt * 4));
  } else if (!started) {
    const a = t * 0.05;
    _t.set(Math.sin(a) * 62, 30, Math.cos(a) * 62); _l.set(0, 2, 0);
    cam.pos.copy(_t); cam.look.copy(_l);
  } else if (camMode === 'chase') {
    cam.yaw += angDiff(cam.yaw, pose.yaw) * Math.min(1, dt * (calm ? 1.6 : 3.2));
    const dist = (S.bunici ? 15 : 12) + Math.min(4, Math.abs(pose.speed) * 0.12), h = S.bunici ? 8 : 6.5;
    _t.set(pose.x + Math.sin(cam.yaw) * dist, 0, pose.z + Math.cos(cam.yaw) * dist);
    _t.y = Math.max(H(_t.x, _t.z) + 2, H(pose.x, pose.z) + h);
    const w = calm ? 2.4 : 4.2;
    // critically damped spring, fixed sub-steps → identical feel at any frame rate
    const steps = Math.ceil(dt / (1 / 120)), h2 = dt / steps;
    for (let i = 0; i < steps; i++) {
      _l.copy(_t).sub(cam.pos).multiplyScalar(w * w * h2);
      cam.vel.add(_l).addScaledVector(cam.vel, -2 * w * h2);
      cam.pos.addScaledVector(cam.vel, h2);
    }
    _l.set(pose.x - Math.sin(pose.yaw) * 3, H(pose.x, pose.z) + 1.6, pose.z - Math.cos(pose.yaw) * 3);
    cam.look.lerp(_l, Math.min(1, dt * (calm ? 4 : 8)));
  } else if (camMode === 'top') {
    _t.set(pose.x, H(pose.x, pose.z) + 62, pose.z + 18); cam.pos.lerp(_t, Math.min(1, dt * 3));
    _l.set(pose.x, 0, pose.z); cam.look.lerp(_l, Math.min(1, dt * 5));
  } else {
    _l.set(pose.x, H(pose.x, pose.z) + 1.5, pose.z); cam.look.lerp(_l, Math.min(1, dt * 6));
    _t.set(Math.sin(cam.az) * Math.cos(cam.el), Math.sin(cam.el), Math.cos(cam.az) * Math.cos(cam.el)).multiplyScalar(cam.dist).add(cam.look);
    cam.pos.lerp(_t, Math.min(1, dt * 8));
  }
  camera.position.copy(cam.pos); camera.lookAt(cam.look);
  const fov = 55 + (!calm && camMode === 'chase' ? Math.min(8, Math.abs(pose.speed) * 0.3) : 0);
  if (Math.abs(camera.fov - fov) > 0.05) { camera.fov += (fov - camera.fov) * Math.min(1, dt * 3); camera.updateProjectionMatrix(); }
}

// ---------------- labels ----------------
const labelBox = $('labels');
for (const p of pois) { const el = document.createElement('div'); el.className = 'plabel'; labelBox.append(el); p.label = el; }
const _v = new THREE.Vector3();
function updateLabels() {
  const w = innerWidth, h = innerHeight;
  for (const p of pois) {
    const [x, z] = p.poi.pos; const d = Math.hypot(x - camera.position.x, z - camera.position.z);
    _v.set(x, p.marker.position.y + (found.has(p.poi.id) ? -0.5 : 1.4), z).project(camera);
    const vis = started && _v.z < 1 && d < 85 && Math.abs(_v.x) < 1.1 && Math.abs(_v.y) < 1.1;
    p.label.style.display = vis ? '' : 'none';
    if (!vis) continue;
    const ok = found.has(p.poi.id);
    const txt = ok ? p.poi.name : '?';
    if (p.label.dataset.t !== txt) { p.label.dataset.t = txt; p.label.className = 'plabel' + (ok ? '' : ' unknown'); p.label.innerHTML = ok ? `<span class="sw" style="background:${p.poi.motif?.color || p.poi.color}"></span>` : ''; p.label.append(txt); }
    const sy = (-_v.y * 0.5 + 0.5) * h;
    if (sy < 86) { p.label.style.display = 'none'; continue; }
    p.label.style.transform = `translate(${(_v.x * 0.5 + 0.5) * w}px, ${sy}px) translate(-50%, -100%)`;
    p.label.style.opacity = clamp(1.6 - d / 60, 0.25, 1);
  }
}

// ---------------- resize / perf ----------------
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  trails.setPixelScale(h * pixelRatio);
}
addEventListener('resize', resize);
let perfAcc = 0, perfN = 0;
function adaptPerf(dt) {
  perfAcc += dt; perfN++;
  if (perfN >= 90) {
    const avg = perfAcc / perfN; perfAcc = perfN = 0;
    if (avg > 0.03 && pixelRatio > 1) { pixelRatio = Math.max(1, pixelRatio - 0.25); renderer.setPixelRatio(pixelRatio); resize(); }
  }
}

// ---------------- main loop ----------------
const _w = new THREE.Vector3();
let last = performance.now(), jTimer = 0, jWasActive = false, frame = 0, prevSimFlags = 0;
function loop(now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now; const t = now / 1000; frame++;
  const inp0 = started ? input.read() : { thr: 0, brake: 0, steer: 0, hand: false, pen: false, horn: false, active: false, events: [] };
  for (const e of inp0.events) { if (controls.button(e, 'gamepad')) continue; if (e === 'start') cycleCam(); else if (e !== 'triangle') padButton(e); }
  const inp = controls.driveInput(inp0, sim, NO_INPUT);   // Meniu: mașina frânează și nu mai ascultă de manete

  stitch.update(dt, W.H);
  const real = link.open && haveTelemetry;
  let flags;
  if (real) {
    poseBuf.sample(now, pose);
    pose.speed = telV * S.scale; flags = pose.flags;
    // virtual pad / keyboard / laptop gamepad → $J
    jTimer -= dt;
    if (inp.active && jTimer <= 0) {
      jTimer = 0.1;
      const thr = Math.round(clamp(inp.thr - inp.brake, -1, 1) * 255), st = Math.round(inp.steer * 255);
      link.send(`$J ${thr} ${st} ${(inp.hand ? 1 : 0) | (inp.pen ? 2 : 0)}`); jWasActive = true;
    } else if (!inp.active && jWasActive) { link.send('$J 0 0 0'); jWasActive = false; }
    if (inp.horn) honk();
  } else {
    if (link.open && inp.active) { jTimer -= dt; if (jTimer <= 0) { jTimer = 0.1; link.send(`$J ${Math.round(clamp(inp.thr - inp.brake, -1, 1) * 255)} ${Math.round(inp.steer * 255)} ${(inp.hand ? 1 : 0) | (inp.pen ? 2 : 0)}`); } }
    const s = sim.step(dt, stitch.simActive ? NO_INPUT : inp);
    pose.x = s.x * S.scale; pose.z = -s.y * S.scale; pose.yaw = s.th / 1000; pose.speed = s.v * S.scale; pose.yawRate = sim.yawRate;
    flags = (inp.pen ? 1 : 0) | (s.drift ? 2 : 0) | (inp.horn ? 16 : 0);
  }
  if (stitch.active) flags = (flags & ~1) | (stitch.penDown() ? 1 : 0);   // pixul vizual urmează planul
  controls.frame(dt, flags, real);
  if ((flags & 16) && !(prevFlags & 16)) honk();

  car.update(dt, pose, W.H, flags);

  // trails
  const gy = W.H(pose.x, pose.z) + 0.06;
  if ((flags & 1) && !stitch.active) trails.ink.add(pose.x, gy, pose.z); else trails.ink.break();   // cusutul are cerneala lui, fină
  const sliding = (flags & 2) && (Math.abs(pose.speed) > 0.6 || Math.abs(pose.yawRate) > 0.4 || real);
  for (let i = 0; i < 4; i++) {
    if (sliding) { car.wheelWorld(i, _w); trails.skids[i].add(_w.x, W.H(_w.x, _w.z) + 0.05, _w.z); if (Math.random() < 0.5) trails.puff(_w.x, W.H(_w.x, _w.z), _w.z, 1); }
    else trails.skids[i].break();
  }
  if (!sliding && Math.abs(pose.speed) > 10 && Math.random() < 0.15) { car.wheelWorld(2 + (frame & 1), _w); trails.puff(_w.x, W.H(_w.x, _w.z), _w.z, 0.3); }
  trails.update(dt);
  prevFlags = flags;

  // audio listener + motor
  if (audio.enabled) {
    audio.setListener(pose.x, W.H(pose.x, pose.z) + 1.5, pose.z, pose.yaw);
    audio.setMotor(pose.speed / (720 * S.scale), sliding);
    audio.skid(sliding);
  }

  // discovery + proximity
  if (started) {
    // zona de declanșare: intri în cerc și încetinești ~0,8 s (ca un marcaj de misiune);
    // locurile deja descoperite își arată din nou cardul când revii; ieșirea are histerezis
    const slow = Math.abs(pose.speed) < 260 * S.scale;          // ~0,26 m/s reali
    for (const p of POIS) {
      const tp = p.trig || p.pos, d = Math.hypot(tp[0] - pose.x, tp[1] - pose.z), r = (p.radius || 6) + 1.5;
      const inside = d < r;
      p._dwell = inside && slow ? (p._dwell || 0) + dt : inside ? Math.max(0, (p._dwell || 0) - dt) : 0;
      if (inside && p._dwell > 0.8 && !p._shown) {
        p._shown = true;
        if (!found.has(p.id)) discover(p); else if (cardPoi !== p) showCard(p);
      }
      if (!found.has(p.id) && !inside) {
        if (d < r * 2 && !nearWarned.has(p.id)) { nearWarned.add(p.id); audio.earcon('near'); if (S.blind) speaker.say(`Te apropii de ${p.name}. Oprește în cerc.`, { interrupt: false, remember: false }); }
        else if (d > r * 3) nearWarned.delete(p.id);
      }
      if (d > r + 5) { p._shown = false; if (cardPoi === p && !cardPinned) hideCard(); }
      if (cardPoi === p && cardPinned && d > r * 3) hideCard();
    }
    window.__dwell = POIS.map(p => p._dwell || 0);   // pentru inelul de progres din builders/reveal
    if (S.blind && now > lastHint && !speaker.speaking) { lastHint = now + 11000; whereHint(false); }
  }

  // world animation
  W.update(dt, t, pose);
  for (const p of pois) {
    if (p.update && Math.hypot(p.poi.pos[0] - camera.position.x, p.poi.pos[1] - camera.position.z) < 160) p.update(t, dt, S.reduce);
    if (p.marker.visible) { p.marker.rotation.y = t * 1.2; p.marker.position.y = p.root.position.y + p.top + 1.2 + Math.sin(t * 2 + p.poi.pos[0]) * 0.3; }
  }

  updateCamera(dt, t); tickReveal(dt, t, camera);
  if (started) updateLabels();
  if (frame % 3 === 0) {
    const tgt = nearestUndiscovered(pose.x, pose.z);
    drawMinimap($('minimap'), { river: W.riverPts, roads: W.roads, pois: POIS, found, car: pose, targetId: tgt?.p.id });
  }
  renderer.render(scene, camera);
  adaptPerf(dt);
  requestAnimationFrame(loop);
}

applyModes();
refreshProgress();
link.connect();
requestAnimationFrame(loop);
window.__ia = { pose, sim, found, link, start, discover: (id) => discover(POIS.find(p => p.id === id)), POIS, renderer, setCam: (m) => camMode = m, stitch, controls };

// „Mașina fizică” on/off: $F 1 = doar web (motoarele stau, mașina virtuală e condusă de pad), $F 0 = normal
document.getElementById('optPhysical')?.addEventListener('change', (e) => {
  if (!link.open) { toast('Mașina nu e conectată'); e.target.checked = true; return; }
  link.send(e.target.checked ? '$F 0' : '$F 1');
  toast(e.target.checked ? 'Mașina fizică pornită' : 'Doar web: mașina stă, explorezi cu controllerul');
});
