// Discovery cinematic: the camera swings round the building, the place comes alive,
// and the motif is stitched in the air before flying into the „ia” button.
// Camera/overlay only — telemetry and the real car keep running underneath.
import * as THREE from 'three';

const DUR = 4.2, IN = 0.9, OUT = 0.9;
let ctx = null, cur = null, shot = null;
const queue = [];
let wrap, cv, g, capKind, capName, dpr = 1;
const _c = new THREE.Vector3(), _p = new THREE.Vector3(), _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _o = new THREE.Object3D();
const ease = (x) => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
const KIND = {
  monastery: 'Mănăstire pictată', wooden_church: 'Biserică de lemn', house: 'Casă țărănească', well: 'Fântână cu cumpănă',
  loom_house: 'Casa țesătoarei', hora_square: 'Hora satului', troita: 'Troiță', watermill: 'Moară de apă', gate: 'Poartă sculptată', sheepfold: 'Stână'
};

export function initReveal(c) {
  ctx = c;
  wrap = document.createElement('div'); wrap.className = 'reveal'; wrap.setAttribute('aria-hidden', 'true');
  wrap.innerHTML = '<div class="rv-bar top"></div><div class="rv-bar bot"></div><div class="rv-cap"><div class="rv-kind"></div><div class="rv-name"></div><div class="rv-skip">Atinge sau apasă o tastă pentru a continua</div></div>';
  cv = document.createElement('canvas'); cv.className = 'rv-fx'; wrap.prepend(cv); g = cv.getContext('2d');
  capKind = wrap.querySelector('.rv-kind'); capName = wrap.querySelector('.rv-name');
  const vig = document.createElement('div'); vig.className = 'vignette'; vig.setAttribute('aria-hidden', 'true');
  document.body.append(vig, wrap);
  const size = () => { dpr = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; };
  size(); addEventListener('resize', size);
  const skip = (e) => { if (!cur || e.repeat) return; cur.fast = true; };
  addEventListener('keydown', skip, true); addEventListener('pointerdown', skip, true);
  // dev/screenshot hook: frame a building — __iaShot('voronet', azimuth, elevation, distance)
  window.__iaShot = (id, az = 0.5, el = 0.32, dist) => { if (!id) { shot = null; return; } const e = ctx.pois.find(p => p.poi.id === id); shot = e ? { e, az, el, dist: dist || e.size } : null; };
  window.__iaRevealT = () => cur ? cur.el : -1;
  window.__iaReveal = (id) => { const e = ctx.pois.find(p => p.poi.id === id); if (e) playReveal(e.poi, true); };
}

export function playReveal(poi, force = false) {
  if (!ctx) return;
  const e = ctx.pois.find(p => p.poi.id === poi.id); if (!e) return;
  const S = ctx.S || {};
  if (!force && (S.reduce || S.blind)) return;
  if (cur) { if (!queue.includes(e)) queue.push(e); return; }
  start(e);
}

function start(e) {
  const poi = e.poi, cam = ctx.camera;
  const c = e.center.clone(); c.y += e.top * 0.3;
  const camAz = Math.atan2(cam.position.x - c.x, cam.position.z - c.z), front = e.root.rotation.y;
  let da = camAz - front; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
  const a0 = front + da * 0.45;   // lean toward the building's best face (west wall, porch, gate…)
  const grid = poi.motif?.grid || [];
  const st = [];
  const rows = grid.length, cols = Math.max(0, ...grid.map(r => r.length));
  for (let r = 0; r < rows; r++) for (let k = 0; k < grid[r].length; k++) if (grid[r][k] === 'X' || grid[r][k] === 'x') st.push({ r, c: k, d: Math.hypot(r - (rows - 1) / 2, (k - (cols - 1) / 2) * 1.1) + Math.random() * 0.6 });
  st.sort((a, b) => a.d - b.d);
  cur = { e, c, a0, dir: da > 0 ? -1 : 1, el: 0, fast: false, st, rows, cols, color: poi.motif?.color || '#a8231c', got: false };
  e.fx.reveal = 0;
  const kind = KIND[poi.kind] || 'Loc';
  const norm = (x) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/a\b/g, '');
  capKind.textContent = norm(kind) === norm(poi.name) ? '' : kind; capName.textContent = poi.name;
  cur.cloth = cloth(cur.cols + 2, cur.rows + 2);
  document.body.classList.add('revealing'); wrap.classList.add('on');
}

// a small piece of linen (pânză) with a red running-stitch hem
function cloth(cw, ch) {
  const u = 14, c = document.createElement('canvas'); c.width = cw * u; c.height = ch * u;
  const x = c.getContext('2d'); x.fillStyle = '#f3eee3'; x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = 'rgba(120,98,70,0.07)';
  for (let i = 0; i < c.width; i += 3) x.fillRect(i, 0, 1, c.height);
  for (let i = 0; i < c.height; i += 3) x.fillRect(0, i, c.width, 1);
  x.strokeStyle = '#a8231c'; x.lineWidth = 2; x.setLineDash([6, 5]); x.strokeRect(u * 0.45, u * 0.45, c.width - u * 0.9, c.height - u * 0.9);
  return c;
}

function finish() {
  const e = cur.e; e.fx.reveal = -1; cur = null;
  document.body.classList.remove('revealing'); wrap.classList.remove('on');
  g.clearRect(0, 0, cv.width, cv.height);
  const card = document.getElementById('card');
  if (card && !card.hidden) { card.style.animation = 'none'; void card.offsetWidth; card.style.animation = ''; }
  if (queue.length) start(queue.shift());
}

function orbitPose(c, az, el, dist, out) {
  out.set(c.x + Math.sin(az) * Math.cos(el) * dist, c.y + Math.sin(el) * dist, c.z + Math.cos(az) * Math.cos(el) * dist);
  if (ctx.H) out.y = Math.max(out.y, ctx.H(out.x, out.z) + 2);
  return out;
}

export function tickReveal(dt, t, camera) {
  if (!ctx) return;
  if (shot && !cur) {
    const e = shot.e, c = _c.copy(e.center); c.y += e.top * 0.32;
    orbitPose(c, e.root.rotation.y + shot.az, shot.el, shot.dist, _p);
    camera.position.copy(_p); camera.lookAt(c); return;
  }
  if (!cur) return;
  cur.el += dt * (cur.fast ? 3.5 : 1);
  if (window.__iaRevealHold != null) cur.el = Math.min(cur.el, window.__iaRevealHold);  // screenshot hook
  const T = cur.el, e = cur.e;
  e.fx.reveal = Math.min(1, T / DUR);
  // camera: blend chase → slow orbit → chase
  const w = ease(T / IN) * (1 - ease((T - (DUR - OUT)) / OUT));
  const az = cur.a0 + cur.dir * 0.95 * ease(T / DUR);
  const asp = innerWidth / innerHeight;
  orbitPose(cur.c, az, 0.34, e.size * (asp < 1 ? 1 / Math.sqrt(asp) : 1), _p);
  _o.position.copy(_p); _o.up.set(0, 1, 0); _o.lookAt(cur.c); // Object3D.lookAt points +Z at target → flip for camera
  _o.rotateY(Math.PI);
  camera.position.lerp(_p, w); _q.copy(camera.quaternion).slerp(_o.quaternion, w); camera.quaternion.copy(_q);
  drawStitches(T, camera);
  if (T >= DUR) finish();
}

function drawStitches(T, camera) {
  const W = innerWidth, H = innerHeight, st = cur.st, n = st.length;
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  if (!n) return;
  const phone = W <= 700;
  const size = phone ? Math.min(190, W * 0.46) : Math.min(230, Math.min(W, H) * 0.3), cell = size / Math.max(cur.rows, cur.cols);
  const pw = cur.cols * cell + cell * 2, ph = cur.rows * cell + cell * 2;
  // anchor above the building (screen space), smoothed so the patch floats rather than jitters
  _v.copy(cur.e.center); _v.y += cur.e.top + 1.5; _v.project(camera);
  let ax = (_v.x * 0.5 + 0.5) * W, ay = (-_v.y * 0.5 + 0.5) * H - size * 0.55;
  if (phone) { ax = (W - 100) / 2; ay = Math.max(ph / 2 + H * 0.07 + 20, Math.min(H * 0.3, ay)); }
  else { ax = Math.max(pw / 2 + 24, Math.min(W - pw / 2 - 220, ax)); ay = Math.max(ph / 2 + H * 0.07 + 24, Math.min(H * 0.42, ay)); }
  if (cur.ax == null || T < 0.6) { cur.ax = ax; cur.ay = ay; }
  else if (T < 2.7) { cur.ax += (ax - cur.ax) * 0.06; cur.ay += (ay - cur.ay) * 0.06; }
  const btn = document.getElementById('btnIa'), br = btn?.getBoundingClientRect();
  const tx = br ? br.left + br.width / 2 : W - 40, ty = br ? br.top + br.height / 2 : 40;
  // flight: the finished patch folds down and flies into the „ia” button
  const k = ease((T - 2.75) / 0.85);
  if (k >= 1) { if (!cur.got) { cur.got = true; btn?.classList.remove('got'); void btn?.offsetWidth; btn?.classList.add('got'); } return; }
  const cx = (1 - k) * (1 - k) * cur.ax + 2 * (1 - k) * k * (cur.ax + (tx - cur.ax) * 0.25) + k * k * tx;
  const cy = (1 - k) * (1 - k) * cur.ay + 2 * (1 - k) * k * (Math.min(cur.ay, ty) - 90) + k * k * ty;
  const sc = 1 - 0.88 * k, fold = 1 - 0.55 * Math.sin(k * Math.PI);   // a little „fold” mid-flight
  g.save(); g.translate(cx, cy); g.scale(sc, sc * fold); g.rotate(-0.18 * Math.sin(k * Math.PI));
  const appear = Math.min(1, Math.max(0, (T - 0.45) / 0.4));
  g.globalAlpha = appear * (1 - k * 0.5);
  g.shadowColor = 'rgba(40,25,10,0.28)'; g.shadowBlur = 22; g.shadowOffsetY = 8;
  g.drawImage(cur.cloth, -pw / 2, -ph / 2, pw, ph);
  g.shadowColor = 'transparent';
  const ox = -cur.cols * cell / 2, oy = -cur.rows * cell / 2, lw = Math.max(1.4, cell * 0.2), pd = cell * 0.18;
  g.lineCap = 'round'; g.lineWidth = lw; g.globalAlpha = 1 - k * 0.3;
  for (let i = 0; i < n; i++) {
    const s = st[i], p = (T - (0.8 + 1.6 * i / n)) / 0.2;
    if (p <= 0) continue;
    const x = ox + s.c * cell, y = oy + s.r * cell, c = cell, q1 = Math.min(1, p * 2), q2 = Math.min(1, Math.max(0, p * 2 - 1));
    g.strokeStyle = 'rgba(60,20,10,0.22)';
    g.beginPath(); g.moveTo(x + pd + 0.8, y + pd + 1); g.lineTo(x + pd + (c - 2 * pd) * q1 + 0.8, y + pd + (c - 2 * pd) * q1 + 1); g.stroke();
    g.strokeStyle = cur.color;
    g.beginPath(); g.moveTo(x + pd, y + pd); g.lineTo(x + pd + (c - 2 * pd) * q1, y + pd + (c - 2 * pd) * q1);
    if (q2 > 0) { g.moveTo(x + c - pd, y + pd); g.lineTo(x + c - pd - (c - 2 * pd) * q2, y + pd + (c - 2 * pd) * q2); }
    g.stroke();
  }
  g.restore();
}
