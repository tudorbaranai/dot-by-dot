// Procedural low-poly Bucovina buildings. Local frame: +Z faces the village centre.
// One shared vertex-colour material with a tiny procedural detail atlas (shingles, logs, planks,
// lime, stone, woven wool, wicker) → each static building is a single merged draw call.
import * as THREE from 'three';
import { Kit, rng } from './util.js';

const WOOD_D = '#5a3f2a', WOOD = '#86613f', WOOD_L = '#a88460', OAK = '#6e4a2e';
const SHINGLE = '#8d7c6a', SHINGLE_D = '#6f6153', STONE = '#b3aa98', LIME = '#f4f0e6';
const SKIN = '#e2bb95', GILT = '#c7a457', INK = '#2a2420', RED = '#a8231c', LINEN = '#f2ede2';
const tint = (hex, t, to = '#ffffff') => '#' + new THREE.Color(hex).lerp(new THREE.Color(to), t).getHexString();

// ---------------- detail atlas (4×2 tiles, generated once) ----------------
export const T = { flat: 0, shingle: 1, logs: 2, planks: 3, lime: 4, stone: 5, wool: 6, wicker: 7 };
const DENS = [1, 0.62, 0.55, 0.5, 0.3, 0.42, 0.55, 0.9];
let ATLAS = null;
function atlas() {
  if (ATLAS) return ATLAS;
  const S = 256, c = document.createElement('canvas'); c.width = S * 4; c.height = S * 2;
  const g = c.getContext('2d'), R = rng(424242);
  const v = (x) => { const k = Math.round(Math.max(0, Math.min(1, x)) * 255); return `rgb(${k},${k},${k})`; };
  const tile = (i, fn) => { g.save(); g.translate((i % 4) * S, Math.floor(i / 4) * S); g.beginPath(); g.rect(0, 0, S, S); g.clip(); fn(); g.restore(); };
  tile(0, () => { g.fillStyle = '#fff'; g.fillRect(0, 0, S, S); });
  tile(1, () => { // split shingles (șindrilă), overlapping rows
    g.fillStyle = v(0.42); g.fillRect(0, 0, S, S);
    const rh = 32;
    for (let r = 0; r < S / rh; r++) {
      let x = r % 2 ? -12 : 0;
      while (x < S) {
        const w = 16 + Math.floor(R() * 12), b = 0.78 + R() * 0.2;
        const gr = g.createLinearGradient(0, r * rh, 0, r * rh + rh);
        gr.addColorStop(0, v(b * 0.82)); gr.addColorStop(0.75, v(b)); gr.addColorStop(1, v(b * 0.9));
        g.fillStyle = gr; g.fillRect(x + 1, r * rh, w - 2, rh - 3);
        g.strokeStyle = 'rgba(0,0,0,0.10)'; g.lineWidth = 1;
        for (let k = 0; k < 3; k++) { const gx = x + 3 + R() * (w - 6); g.beginPath(); g.moveTo(gx, r * rh + 2); g.lineTo(gx + R() * 2 - 1, r * rh + rh - 4); g.stroke(); }
        x += w;
      }
      g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(0, r * rh + rh - 3, S, 3);
    }
  });
  tile(2, () => { // horizontal hewn logs with chinking
    const lh = 32;
    for (let r = 0; r < S / lh; r++) {
      const b = 0.78 + R() * 0.16, gr = g.createLinearGradient(0, r * lh, 0, r * lh + lh);
      gr.addColorStop(0, v(b * 0.7)); gr.addColorStop(0.35, v(b)); gr.addColorStop(0.8, v(b * 0.92)); gr.addColorStop(1, v(b * 0.55));
      g.fillStyle = gr; g.fillRect(0, r * lh, S, lh);
      g.strokeStyle = 'rgba(0,0,0,0.12)';
      for (let k = 0; k < 5; k++) { const y = r * lh + 5 + R() * (lh - 10); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(S * 0.3, y + R() * 4 - 2, S * 0.6, y + R() * 4 - 2, S, y); g.stroke(); }
      g.fillStyle = v(0.86); g.fillRect(0, r * lh + lh - 2, S, 2);
    }
  });
  tile(3, () => { // vertical planks
    let x = 0;
    while (x < S) { const w = 26 + Math.floor(R() * 14), b = 0.76 + R() * 0.2; g.fillStyle = v(b); g.fillRect(x, 0, w, S);
      g.strokeStyle = 'rgba(0,0,0,0.1)'; for (let k = 0; k < 4; k++) { const gx = x + 4 + R() * (w - 8); g.beginPath(); g.moveTo(gx, 0); g.lineTo(gx + R() * 6 - 3, S); g.stroke(); }
      g.fillStyle = 'rgba(0,0,0,0.38)'; g.fillRect(x + w - 2, 0, 2, S); x += w; }
  });
  tile(4, () => { // lime wash
    g.fillStyle = v(0.97); g.fillRect(0, 0, S, S);
    for (let i = 0; i < 220; i++) { g.fillStyle = `rgba(${R() < 0.5 ? '0,0,0' : '255,255,255'},${0.02 + R() * 0.04})`; const r = 6 + R() * 26; g.beginPath(); g.ellipse(R() * S, R() * S, r, r * 0.6, R() * 3, 0, 7); g.fill(); }
  });
  tile(5, () => { // fieldstone courses
    g.fillStyle = v(0.55); g.fillRect(0, 0, S, S);
    let y = 0;
    while (y < S) { const h = 26 + Math.floor(R() * 14); let x = -R() * 30;
      while (x < S) { const w = 30 + R() * 40; g.fillStyle = v(0.72 + R() * 0.24); g.beginPath(); g.roundRect(x + 2, y + 2, w - 4, h - 4, 7); g.fill(); x += w; }
      y += h; }
  });
  tile(6, () => { // woven wool (scoarță): bands + rhombs, true colours (multiplied by white)
    const cols = ['#a8231c', '#2a2420', '#efe6d2', '#c99a3e', '#2f5a8a', '#5b7a43'];
    for (let y = 0; y < S; y += 4) { const band = Math.floor(y / 32) % 6; g.fillStyle = cols[[0, 1, 0, 3, 0, 1][band]]; g.fillRect(0, y, S, 4); }
    for (let k = 0; k < 2; k++) { const cy = 64 + k * 128; for (let cx = 32; cx < S; cx += 64) {
      for (let s = 7; s > 0; s--) { g.fillStyle = cols[s % 2 ? 2 : (k ? 4 : 1)]; g.beginPath(); g.moveTo(cx, cy - s * 6); g.lineTo(cx + s * 4, cy); g.lineTo(cx, cy + s * 6); g.lineTo(cx - s * 4, cy); g.fill(); } } }
    g.fillStyle = 'rgba(0,0,0,0.12)'; for (let x = 0; x < S; x += 3) g.fillRect(x, 0, 1, S);
  });
  tile(7, () => { // wicker (gard de nuiele)
    g.fillStyle = v(0.35); g.fillRect(0, 0, S, S);
    const rh = 16;
    for (let r = 0; r < S / rh; r++) for (let x = (r % 2) * 16 - 16; x < S; x += 32) {
      const gr = g.createLinearGradient(0, r * rh, 0, r * rh + rh); gr.addColorStop(0, v(0.6)); gr.addColorStop(0.5, v(0.95 - R() * 0.1)); gr.addColorStop(1, v(0.55));
      g.fillStyle = gr; g.beginPath(); g.ellipse(x + 16, r * rh + rh / 2, 17, rh / 2 - 1, 0, 0, 7); g.fill();
    }
  });
  const t = new THREE.CanvasTexture(c); t.flipY = false; t.anisotropy = 4; t.colorSpace = THREE.NoColorSpace;
  ATLAS = t; return t;
}
let TMAT = null;
export function tmat() {
  if (TMAT) return TMAT;
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.9, metalness: 0 });
  const tex = atlas();
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uAtlas = { value: tex };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 tuv; attribute float tile; varying vec2 vT; varying float vTile;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvT = tuv; vTile = tile;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uAtlas; varying vec2 vT; varying float vTile;')
      .replace('#include <color_fragment>', `#include <color_fragment>
      { float ti = floor(vTile + 0.5); vec2 sc = vec2(0.25, 0.5); vec2 cell = vec2(mod(ti, 4.0), floor(ti / 4.0));
        vec2 a = (cell + 0.02 + fract(vT) * 0.96) * sc;
        diffuseColor.rgb *= textureGrad(uAtlas, a, dFdx(vT) * 0.96 * sc, dFdy(vT) * 0.96 * sc).rgb; }`);
  };
  m.customProgramCacheKey = () => 'ia-tmat';
  TMAT = m; return m;
}

// Kit that also emits detail-atlas coordinates. Set k.t = T.shingle etc. before adding parts.
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();
class TK extends Kit {
  constructor(seed) { super(seed); this.t = 0; this.jitter = 0.04; }
  add(geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    _e.set(rx, ry, rz); _q.setFromEuler(_e); _p.set(x, y, z); _s.set(sx, sy, sz); _m.compose(_p, _q, _s); g.applyMatrix4(_m);
    const P = g.attributes.position.array, n = P.length / 3;
    const col = new Float32Array(n * 3), uv = new Float32Array(n * 2), tl = new Float32Array(n);
    _c.set(color);
    const d = DENS[this.t], uo = this.r() * 7, vo = this.r() * 7;
    for (let i = 0; i + 2 < n; i += 3) {
      const a = i * 3, b = a + 3, cc = a + 6;
      const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[cc] - P[a], vy = P[cc + 1] - P[a + 1], vz = P[cc + 2] - P[a + 2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
      let tx = nz, tz = -nx; let tlen = Math.hypot(tx, tz); if (tlen < 0.25) { tx = 1; tz = 0; tlen = 1; } tx /= tlen; tz /= tlen;
      const bx = ny * tz, by = nz * tx - nx * tz, bz = -ny * tx;
      const j = 1 + (this.r() - 0.5) * 2 * this.jitter;
      for (let k = 0; k < 3; k++) {
        const o = (i + k) * 3, px = P[o], py = P[o + 1], pz = P[o + 2];
        uv[(i + k) * 2] = (px * tx + pz * tz) * d + uo; uv[(i + k) * 2 + 1] = (px * bx + py * by + pz * bz) * d + vo;
        col[o] = _c.r * j; col[o + 1] = _c.g * j; col[o + 2] = _c.b * j; tl[i + k] = this.t;
      }
    }
    for (const key of Object.keys(g.attributes)) if (key !== 'position') g.deleteAttribute(key);
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('tuv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('tile', new THREE.BufferAttribute(tl, 1));
    this.parts.push(g); return this;
  }
  geometry() {
    let count = 0; for (const g of this.parts) count += g.attributes.position.count;
    const pos = new Float32Array(count * 3), col = new Float32Array(count * 3), uv = new Float32Array(count * 2), tl = new Float32Array(count);
    let o = 0;
    for (const g of this.parts) { const n = g.attributes.position.count; pos.set(g.attributes.position.array, o * 3); col.set(g.attributes.color.array, o * 3); uv.set(g.attributes.tuv.array, o * 2); tl.set(g.attributes.tile.array, o); o += n; g.dispose(); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.setAttribute('tuv', new THREE.BufferAttribute(uv, 2)); geo.setAttribute('tile', new THREE.BufferAttribute(tl, 1));
    geo.computeVertexNormals(); geo.computeBoundingSphere(); this.parts = [];
    return geo;
  }
  mesh(mat = tmat()) { const m = new THREE.Mesh(this.geometry(), mat); m.castShadow = true; m.receiveShadow = true; return m; }
  // band between two closed rings of [x,y,z] points; hint: 'out' | 'down' | 'up'
  loft(A, B, color, hint = 'out', open = false) {
    const pos = [], n = A.length, cx = A.reduce((s, p) => s + p[0], 0) / n, cz = A.reduce((s, p) => s + p[2], 0) / n;
    for (let i = 0; i < (open ? n - 1 : n); i++) {
      const j = (i + 1) % n, a = A[i], b = A[j], c = B[j], d = B[i];
      const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
      let e3 = e2; if (Math.hypot(...e1) < 1e-5) e3 = [c[0] - b[0], c[1] - b[1], c[2] - b[2]];
      const nx = e1[1] * e3[2] - e1[2] * e3[1], ny = e1[2] * e3[0] - e1[0] * e3[2], nz = e1[0] * e3[1] - e1[1] * e3[0];
      const mx = (a[0] + b[0] + c[0] + d[0]) / 4 - cx, mz = (a[2] + b[2] + c[2] + d[2]) / 4 - cz;
      const want = hint === 'down' ? -ny : hint === 'up' ? ny : nx * mx + nz * mz + ny * 0.001;
      const q = want >= 0 ? [a, b, c, a, c, d] : [a, c, b, a, d, c];
      for (const p of q) pos.push(p[0], p[1], p[2]);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    return this.add(g, color);
  }
  cap(A, color, up = true) { // fan from centroid
    const n = A.length, c = [0, 0, 0]; for (const p of A) { c[0] += p[0] / n; c[1] += p[1] / n; c[2] += p[2] / n; }
    const pos = [];
    for (let i = 0; i < n; i++) { const a = A[i], b = A[(i + 1) % n]; const cr = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]); const fl = (cr < 0) === up; for (const p of fl ? [a, b, c] : [a, c, b]) pos.push(p[0], p[1], p[2]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    return this.add(g, color);
  }
}

// ---------------- polygon helpers ----------------
const at = (poly, y) => poly.map(p => [p[0], y, p[1]]);
function offsetPoly(poly, d) {
  const n = poly.length; let area = 0;
  for (let i = 0; i < n; i++) { const a = poly[i], b = poly[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }
  const s = area > 0 ? 1 : -1;
  return poly.map((p, i) => {
    const a = poly[(i - 1 + n) % n], b = poly[(i + 1) % n];
    let e1x = p[0] - a[0], e1z = p[1] - a[1], e2x = b[0] - p[0], e2z = b[1] - p[1];
    const l1 = Math.hypot(e1x, e1z) || 1, l2 = Math.hypot(e2x, e2z) || 1;
    const n1 = [s * e1z / l1, -s * e1x / l1], n2 = [s * e2z / l2, -s * e2x / l2];
    let mx = n1[0] + n2[0], mz = n1[1] + n2[1]; const ml = Math.hypot(mx, mz) || 1; mx /= ml; mz /= ml;
    const k = d / Math.max(0.45, mx * n1[0] + mz * n1[1]);
    return [p[0] + mx * k, p[1] + mz * k];
  });
}
function arc(cx, cz, r, a0, a1, n, out) { for (let i = 1; i < n; i++) { const a = a0 + (a1 - a0) * i / n; out.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); } }
const ngon = (r, n, rot = 0) => Array.from({ length: n }, (_, i) => [Math.cos(rot + i / n * Math.PI * 2) * r, Math.sin(rot + i / n * Math.PI * 2) * r]);
const star = (R, n = 8) => Array.from({ length: n * 2 }, (_, i) => { const r = i % 2 ? R * 0.765 : R, a = i / (n * 2) * Math.PI * 2 + Math.PI / 8; return [Math.cos(a) * r, Math.sin(a) * r]; });
const shift = (poly, x, z) => poly.map(p => [p[0] + x, p[1] + z]);
// roof that follows the plan: flared eave → steep slope → ridge along an axis
function roof(k, plan, yWall, { eave = 1.2, flare = 0.6, rise = 4, axis = 'z', r0 = 0, r1 = 0, color = SHINGLE, soffit = WOOD_D, drop = 0.3 }) {
  const cx = plan.reduce((s, p) => s + p[0], 0) / plan.length, cz = plan.reduce((s, p) => s + p[1], 0) / plan.length;
  const ridge = plan.map(p => axis === 'z' ? [cx, yWall + rise, Math.max(r0, Math.min(r1, p[1]))] : axis === 'x' ? [Math.max(r0, Math.min(r1, p[0])), yWall + rise, cz] : [cx, yWall + rise, cz]);
  const tip = at(offsetPoly(plan, eave), yWall - drop), mid = at(offsetPoly(plan, eave * 0.18), yWall + flare), base = at(offsetPoly(plan, 0.02), yWall - 0.05);
  k.t = T.planks; k.loft(base, tip, soffit, 'down');
  k.t = T.shingle; k.loft(tip, mid, color); k.loft(mid, ridge, color);
  k.t = T.planks; k.loft(at(offsetPoly(plan, eave), yWall - drop - 0.14), tip, tint(soffit, 0.1));
  k.t = 0;
}
function wallsUp(k, plan, y0, y1, color, tile) { k.t = tile; k.loft(at(plan, y0), at(plan, y1), color); k.t = 0; }
function cross(k, x, y, z, s = 1, c = GILT) {
  k.t = 0; k.boxc(0.07 * s, 1.0 * s, 0.07 * s, c, x, y + 0.5 * s, z); k.boxc(0.5 * s, 0.06 * s, 0.07 * s, c, x, y + 0.68 * s, z); k.boxc(0.32 * s, 0.05 * s, 0.07 * s, c, x, y + 0.85 * s, z);
  k.boxc(0.36 * s, 0.05 * s, 0.07 * s, c, x, y + 0.32 * s, z, 0, 0, -0.35);
}
function gothicWindow(k, x, y, z, ry, w = 0.32, h = 0.7, frame = '#d9d0bd') {
  k.t = T.stone; k.boxc(w + 0.16, h, 0.12, frame, x, y, z, 0, ry, 0); k.boxc((w + 0.16) * 0.72, (w + 0.16) * 0.72, 0.12, frame, x, y + h / 2, z, 0, ry, Math.PI / 4);
  k.t = 0; k.boxc(w, h - 0.06, 0.16, '#1f1d1c', x, y, z, 0, ry, 0); k.boxc(w * 0.7, w * 0.7, 0.16, '#1f1d1c', x, y + h / 2 - 0.05, z, 0, ry, Math.PI / 4);
}
function lathe(prof, seg = 10) { return new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), seg); }

// shared smoke puffs (instanced, one draw per source)
const SMOKE_GEO = new THREE.IcosahedronGeometry(0.4, 0);
let SMOKE_MAT = null;
function smoke(parent, x, y, z, n = 9, size = 1) {
  SMOKE_MAT ||= new THREE.MeshLambertMaterial({ color: '#efebe4', emissive: '#6d6862', flatShading: true, transparent: true, opacity: 0.42, depthWrite: false });
  const im = new THREE.InstancedMesh(SMOKE_GEO, SMOKE_MAT, n); im.frustumCulled = false; parent.add(im);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3();
  let acc = 0;
  return (t, dt, boost = 0) => {
    acc += dt * (0.22 + boost * 0.5);
    for (let i = 0; i < n; i++) {
      const l = (acc + i / n) % 1, w = Math.sin(t * 0.7 + i) * 0.3;
      p.set(x + l * l * 2.2 + w * l, y + l * 4.2 * size, z + l * 0.6);
      const sc = size * (0.35 + l * 1.5) * Math.min(1, (1 - l) * 3) * (1 + boost * 0.35);
      s.setScalar(Math.max(0.001, sc)); q.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, i + l * 2);
      m4.compose(p, q, s); im.setMatrixAt(i, m4);
    }
    im.instanceMatrix.needsUpdate = true;
  };
}

// ---------------- Voroneț fresco ----------------
function frescoTexture(westFrac) {
  const W = 1536, Hh = 288, c = document.createElement('canvas'); c.width = W; c.height = Hh;
  const g = c.getContext('2d'), R = rng(1488);
  const BLUE = '#2d5f98', BLUE_D = '#23497a';
  const robes = ['#a9442e', '#c79a4b', '#557a5c', '#e7ddc8', '#7d3326', '#b9763c'];
  g.fillStyle = BLUE; g.fillRect(0, 0, W, Hh);
  const top = 16, bot = Hh - 40, nReg = 4, rh = (bot - top) / nReg;
  const saint = (x, y, h, robe, mantle, halo = true) => {
    const w = h * 0.32;
    if (halo) { g.fillStyle = '#d4ad55'; g.beginPath(); g.arc(x, y + h * 0.13, w * 0.42, 0, 7); g.fill(); g.strokeStyle = '#8c6a2a'; g.lineWidth = 1; g.stroke(); }
    g.fillStyle = robe; g.beginPath(); g.moveTo(x - w * 0.34, y + h * 0.27); g.lineTo(x + w * 0.34, y + h * 0.27); g.lineTo(x + w * 0.46, y + h); g.lineTo(x - w * 0.46, y + h); g.closePath(); g.fill();
    g.fillStyle = mantle; g.beginPath(); g.moveTo(x - w * 0.36, y + h * 0.28); g.lineTo(x + w * 0.1, y + h * 0.3); g.lineTo(x + w * 0.46, y + h * 0.82); g.lineTo(x - w * 0.42, y + h * 0.95); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(40,20,10,0.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y + h * 0.4); g.lineTo(x + w * 0.05, y + h); g.stroke();
    g.fillStyle = '#d6b08a'; g.beginPath(); g.ellipse(x, y + h * 0.14, w * 0.2, w * 0.25, 0, 0, 7); g.fill();
    g.fillStyle = '#4a3324'; g.fillRect(x - w * 0.2, y + h * 0.04, w * 0.4, w * 0.12);
    g.fillStyle = '#d6b08a'; g.beginPath(); g.ellipse(x + w * 0.12, y + h * 0.5, w * 0.1, w * 0.12, 0, 0, 7); g.fill();
  };
  // registers of saints under arcades (rest of the perimeter)
  const x0 = W * westFrac;
  for (let r = 0; r < nReg; r++) {
    const y = top + r * rh, h = rh - 10, step = h * 0.48;
    for (let x = x0 + step / 2; x < W; x += step) {
      g.strokeStyle = 'rgba(230,214,170,0.55)'; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(x - step / 2 + 1, y + h + 5); g.lineTo(x - step / 2 + 1, y + 12); g.arc(x, y + 12, step / 2 - 1, Math.PI, 0); g.lineTo(x + step / 2 - 1, y + h + 5); g.stroke();
      saint(x, y + 8, h - 2, robes[Math.floor(R() * robes.length)], robes[Math.floor(R() * robes.length)], true);
    }
  }
  // Last Judgement on the west wall
  const jw = x0, cx = jw / 2;
  g.fillStyle = BLUE_D; g.fillRect(0, 0, jw, Hh);
  g.fillStyle = '#e8dcbc'; g.beginPath(); g.ellipse(cx, top + 34, 22, 30, 0, 0, 7); g.fill();
  saint(cx, top + 8, 52, '#a9442e', '#e7ddc8');
  for (let s = -1; s <= 1; s += 2) for (let i = 0; i < 6; i++) saint(cx + s * (34 + i * 17), top + 22, 34, robes[(i + (s > 0 ? 2 : 0)) % 6], robes[(i + 3) % 6]);
  for (let row = 0; row < 2; row++) for (let x = 14; x < jw - 10; x += 15) saint(x, top + 66 + row * 40, 32, robes[Math.floor(R() * 6)], robes[Math.floor(R() * 6)], row === 0);
  // river of fire from the throne down to the right
  g.fillStyle = '#c4562e'; g.beginPath(); g.moveTo(cx + 6, top + 60); g.bezierCurveTo(cx + 30, top + 130, jw * 0.85, top + 150, jw - 4, bot); g.lineTo(jw - 30, bot); g.bezierCurveTo(jw * 0.7, top + 160, cx + 10, top + 130, cx - 6, top + 60); g.fill();
  g.fillStyle = '#e3a446'; g.beginPath(); g.moveTo(cx + 2, top + 70); g.bezierCurveTo(cx + 22, top + 130, jw * 0.8, top + 160, jw - 14, bot); g.lineTo(jw - 20, bot); g.bezierCurveTo(jw * 0.75, top + 165, cx + 12, top + 132, cx - 2, top + 70); g.fill();
  // paradise garden + gate (left)
  g.fillStyle = '#4f6e48'; g.fillRect(6, top + 150, jw * 0.36, bot - top - 150);
  for (let i = 0; i < 6; i++) { g.fillStyle = '#6e8f55'; g.beginPath(); g.arc(14 + i * jw * 0.055, top + 160 + (i % 2) * 14, 9, 0, 7); g.fill(); }
  g.fillStyle = '#d4ad55'; g.fillRect(jw * 0.3, top + 150, 10, bot - top - 150);
  // scales of judgement (centre)
  g.strokeStyle = '#e8dcbc'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - 18, top + 186); g.lineTo(cx + 18, top + 180); g.moveTo(cx, top + 170); g.lineTo(cx, top + 200); g.stroke();
  for (let x = jw * 0.4; x < jw * 0.62; x += 14) saint(x, top + 196, 28, robes[Math.floor(R() * 6)], robes[Math.floor(R() * 6)], false);
  // horizontal bands between registers + top frieze + painted drapery socle
  g.fillStyle = '#7b2a20';
  for (let r = 0; r <= nReg; r++) g.fillRect(x0, top + r * rh - 2, W - x0, 4);
  g.fillStyle = '#8c3426'; g.fillRect(0, 0, W, top);
  g.fillStyle = '#d4ad55'; for (let x = 4; x < W; x += 22) { g.beginPath(); g.arc(x, top / 2, 4, 0, 7); g.fill(); }
  g.fillStyle = '#e6dcc6'; g.fillRect(0, bot, W, Hh - bot);
  g.fillStyle = '#a9442e'; for (let x = 0; x < W; x += 28) { g.beginPath(); g.moveTo(x, bot); g.quadraticCurveTo(x + 14, bot + 34, x + 28, bot); g.fill(); }
  g.fillStyle = '#7b2a20'; g.fillRect(0, bot, W, 3);
  // weathering: the north side is more faded, flakes everywhere
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(236,228,210,${0.04 + R() * 0.12})`; const r = 1 + R() * 5; g.beginPath(); g.ellipse(R() * W, R() * Hh, r * 1.6, r, R() * 3, 0, 7); g.fill(); }
  const fade = g.createLinearGradient(W * 0.55, 0, W * 0.95, 0); fade.addColorStop(0, 'rgba(230,222,200,0)'); fade.addColorStop(1, 'rgba(230,222,200,0.22)'); g.fillStyle = fade; g.fillRect(x0, 0, W, Hh);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.wrapS = THREE.RepeatWrapping;
  return t;
}
function frescoMaterial(tex) {
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92, flatShading: true });
  const u = { uPaint: { value: 0 } };
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uPaint = u.uPaint;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uPaint;')
      .replace('#include <map_fragment>', `#include <map_fragment>
      { vec2 q = vMapUv; float nb = 5.0; float bi = floor((1.0 - q.y) * nb);              // painted top-down, like the old masters on scaffolding
        float local = clamp(uPaint * (nb + 1.0) - bi, 0.0, 1.0);
        float x = fract(q.x * 7.0) + sin(q.y * 90.0 + q.x * 40.0) * 0.025;
        float p = smoothstep(x - 0.05, x, local * 1.1);
        float l = dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15));
        vec3 sinopia = mix(vec3(0.55, 0.30, 0.22), vec3(0.86, 0.81, 0.71), smoothstep(0.02, 0.10, l));
        vec3 ghost = mix(diffuseColor.rgb, vec3(0.84, 0.80, 0.72), 0.62) * 0.96;
        diffuseColor.rgb = mix(mix(ghost, sinopia, 0.25 * (1.0 - smoothstep(0.0, 0.5, local))), diffuseColor.rgb, p); }`);
  };
  m.customProgramCacheKey = () => 'ia-fresco';
  return { m, u };
}
function frescoBand(plan, y0, y1) {
  const n = plan.length, pos = [], uv = []; let per = 0; const L = [0];
  for (let i = 0; i < n; i++) { const a = plan[i], b = plan[(i + 1) % n]; per += Math.hypot(b[0] - a[0], b[1] - a[1]); L.push(per); }
  const cx = plan.reduce((s, p) => s + p[0], 0) / n, cz = plan.reduce((s, p) => s + p[1], 0) / n;
  for (let i = 0; i < n; i++) {
    const a = plan[i], b = plan[(i + 1) % n], u0 = L[i] / per, u1 = L[i + 1] / per;
    const nx = b[1] - a[1], nz = -(b[0] - a[0]), out = nx * ((a[0] + b[0]) / 2 - cx) + nz * ((a[1] + b[1]) / 2 - cz) > 0;
    const A = [a[0], y0, a[1], u0, 0], B = [b[0], y0, b[1], u1, 0], C = [b[0], y1, b[1], u1, 1], D = [a[0], y1, a[1], u0, 1];
    for (const p of out ? [A, C, B, A, D, C] : [A, B, C, A, C, D]) { pos.push(p[0], p[1], p[2]); uv.push(p[3], p[4]); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
  return { g, per, L };
}

// ---------------- painted monastery (Voroneț) ----------------
function monastery(poi) {
  const k = new TK(11), B = 4.4, L = 12.4, yB = 0.55, H = 5.5;
  const zW = L / 2, zE = -L / 2 + B / 2, zA = -1.0, rA = 1.55;
  const plan = [[-B / 2, zW], [B / 2, zW], [B / 2, zA + rA]];
  arc(B / 2, zA, rA, Math.PI / 2, -Math.PI / 2, 5, plan); plan.push([B / 2, zA - rA], [B / 2, zE]);
  arc(0, zE, B / 2, 0, -Math.PI, 5, plan); plan.push([-B / 2, zE], [-B / 2, zA - rA]);
  arc(-B / 2, zA, rA, -Math.PI / 2, -3 * Math.PI / 2, 5, plan); plan.push([-B / 2, zA + rA]);
  // plinth + frescoed walls (separate textured mesh)
  k.t = T.stone; k.loft(at(offsetPoly(plan, 0.14), 0), at(offsetPoly(plan, 0.14), yB), STONE); k.cap(at(offsetPoly(plan, 0.14), yB), tint(STONE, 0.1));
  const { g: fg, per } = frescoBand(plan, yB, H);
  const fres = frescoMaterial(frescoTexture(B / per));
  const walls = new THREE.Mesh(fg, fres.m); walls.castShadow = walls.receiveShadow = true;
  // stepped buttresses at the west corners and along the sides
  k.t = T.lime;
  for (const s of [-1, 1]) {
    k.box(0.8, 3.6, 0.8, '#e9e1d0', s * (B / 2 + 0.1), 0, zW - 0.1, s * Math.PI / 4); k.box(0.6, 1.0, 0.6, '#e9e1d0', s * (B / 2 + 0.05), 3.6, zW - 0.05, s * Math.PI / 4);
    for (const z of [2.6]) { k.box(0.75, 3.0, 0.6, '#e9e1d0', s * (B / 2 + 0.33), 0, z); k.box(0.45, 0.9, 0.55, '#e9e1d0', s * (B / 2 + 0.2), 3.0, z); }
  }
  // south door (gothic, stone frame) with a small step, gothic windows on the apses
  k.t = T.stone; k.boxc(1.25, 2.3, 0.2, '#d6ccb6', B / 2 + 0.06, yB + 1.15, 4.2, 0, Math.PI / 2, 0); k.boxc(0.9, 0.9, 0.2, '#d6ccb6', B / 2 + 0.06, yB + 2.25, 4.2, 0, Math.PI / 2, Math.PI / 4);
  k.t = T.planks; k.boxc(0.85, 1.95, 0.24, '#4a3122', B / 2 + 0.07, yB + 0.98, 4.2, 0, Math.PI / 2, 0);
  k.t = T.stone; k.box(1.4, 0.25, 0.9, STONE, B / 2 + 0.5, 0, 4.2);
  for (const s of [-1, 1]) gothicWindow(k, s * (B / 2 + rA - 0.02), 3.0, zA, Math.PI / 2);
  gothicWindow(k, 0, 3.0, zE - B / 2 + 0.02, 0); gothicWindow(k, 1.5, 3.0, zE - 1.45, -Math.PI / 4); gothicWindow(k, -1.5, 3.0, zE - 1.45, Math.PI / 4);
  // the great Bucovina roof: deep flared eaves following the trefoil
  roof(k, plan, H, { eave: 1.75, flare: 0.55, rise: 4.6, axis: 'z', r0: zE, r1: zW - 2.4, color: SHINGLE, drop: 0.45 });
  // tower on a double star base above the naos
  const ty = H + 3.0;
  k.t = T.lime; k.loft(at(shift(star(1.95), 0, zA), ty), at(shift(star(1.95), 0, zA), ty + 1.9), '#5579a3'); k.cap(at(shift(star(1.95), 0, zA), ty + 1.9), '#5579a3');
  roof(k, shift(star(1.95), 0, zA), ty + 1.9, { eave: 0.45, flare: 0.2, rise: 0.25, axis: 'p', color: SHINGLE_D, drop: 0.12 });
  k.t = T.lime; k.loft(at(shift(star(1.5), 0, zA), ty + 2.0), at(shift(star(1.5), 0, zA), ty + 2.7), '#5579a3');
  const oct = shift(ngon(1.12, 8, Math.PI / 8), 0, zA);
  k.loft(at(oct, ty + 2.6), at(oct, ty + 4.9), '#e7dfcd');
  for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + (i + 0.5) / 8 * Math.PI * 2, r = 1.06; k.t = 0;
    if (i % 2 === 0) { k.boxc(0.2, 1.05, 0.2, '#211e1c', Math.cos(a) * r, ty + 3.75, zA + Math.sin(a) * r, 0, -a + Math.PI / 2, 0); k.boxc(0.15, 0.15, 0.2, '#211e1c', Math.cos(a) * r, ty + 4.28, zA + Math.sin(a) * r, 0, -a + Math.PI / 2, Math.PI / 4); }
    else { k.t = T.lime; k.boxc(0.36, 1.6, 0.08, '#d8cdb6', Math.cos(a) * (r + 0.02), ty + 3.75, zA + Math.sin(a) * (r + 0.02), 0, -a + Math.PI / 2, 0); } }
  const bell = [[1.65, ty + 4.7], [1.25, ty + 5.15], [0.85, ty + 5.9], [0.35, ty + 6.9], [0.0, ty + 7.3]];
  k.t = T.planks; k.loft(at(offsetPoly(oct, 0), ty + 4.85), at(ngon(bell[0][0], 8, Math.PI / 8).map(p => [p[0], p[1] + zA]), bell[0][1]), WOOD_D, 'down');
  k.t = T.shingle;
  for (let i = 0; i < bell.length - 1; i++) k.loft(at(shift(ngon(bell[i][0], 8, Math.PI / 8), 0, zA), bell[i][1]), at(shift(ngon(Math.max(0.001, bell[i + 1][0]), 8, Math.PI / 8), 0, zA), bell[i + 1][1]), SHINGLE);
  cross(k, 0, ty + 7.2, zA, 1.5);
  // enclosure wall with shingle coping and a bell/gate tower facing the village
  const EW = 9.6, EZ0 = -10.6, EZ1 = 11.2, GX = -5.2;
  const wall = (x0, z0, x1, z1) => { const len = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(-(z1 - z0), x1 - x0), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
    k.t = T.stone; k.box(len, 1.7, 0.6, '#d9d0bd', mx, 0, mz, a);
    k.t = T.shingle; k.gable(len + 0.1, 0.6, 0.35, SHINGLE_D, mx, 1.7, mz, a, 0.12); };
  wall(-EW, EZ0, EW, EZ0); wall(-EW, EZ0, -EW, EZ1); wall(EW, EZ0, EW, EZ1); wall(-EW, EZ1, GX - 1.6, EZ1); wall(GX + 1.6, EZ1, EW, EZ1);
  // gate tower
  const gt = [[GX - 1.6, EZ1 - 1.5], [GX + 1.6, EZ1 - 1.5], [GX + 1.6, EZ1 + 1.5], [GX - 1.6, EZ1 + 1.5]];
  k.t = T.stone; k.loft(at(gt, 0), at(gt, 3.2), '#d3c9b4'); k.t = T.lime; k.loft(at(gt, 3.2), at(gt, 5.8), '#e6dece');
  k.t = 0; for (const s of [-1, 1]) { k.boxc(1.7, 2.5, 0.3, '#2b2622', GX, 1.25, EZ1 + s * 1.45); k.boxc(1.2, 1.2, 0.3, '#2b2622', GX, 2.5, EZ1 + s * 1.45, 0, 0, Math.PI / 4); }
  for (const s of [-1, 1]) { k.boxc(1.4, 1.3, 0.3, '#1f1c1a', GX, 4.6, EZ1 + s * 1.45); k.boxc(0.3, 1.3, 1.4, '#1f1c1a', GX + s * 1.55, 4.6, EZ1); }
  roof(k, gt, 5.8, { eave: 0.6, flare: 0.3, rise: 2.4, axis: 'p', color: SHINGLE, drop: 0.25 });
  cross(k, GX, 8.15, EZ1, 1);
  // gravel path gate → door, two wooden benches
  k.t = T.stone; k.box(1.8, 0.08, 3.4, '#cbbb9b', GX, 0.02, EZ1 - 2.6); k.box(-GX + B / 2 + 2.6, 0.08, 1.6, '#cbbb9b', (GX + B / 2 + 2.6) / 2, 0.02, 8.0); k.box(1.6, 0.08, 4.0, '#cbbb9b', B / 2 + 1.8, 0.02, 6.0);
  k.t = T.planks; for (const x of [-6.0, 6.0]) { k.box(2.2, 0.12, 0.5, WOOD, x, 0.45, 2.0); for (const dx of [-0.9, 0.9]) k.box(0.12, 0.45, 0.4, WOOD_D, x + dx, 0, 2.0); }
  const obj = new THREE.Group(); obj.add(k.mesh(), walls);
  // bells in the gate tower (animated)
  const bells = [];
  for (const [x, z, s] of [[GX, EZ1 + 1.2, 1], [GX + 1.35, EZ1, 0.75]]) {
    const bk = new TK(90); bk.add(lathe([[0.02, -0.9], [0.55, -0.85], [0.45, -0.55], [0.33, -0.2], [0.26, 0], [0.02, 0]], 10), '#8a6a3a'); bk.boxc(0.08, 0.3, 0.08, INK, 0, -0.8, 0);
    const m = bk.mesh(); const pv = new THREE.Group(); pv.position.set(x, 5.05, z); pv.scale.setScalar(s); pv.add(m); obj.add(pv); bells.push(pv);
  }
  const fx = { boost: 0, reveal: -1 };
  let paint = 0;
  const update = (t, dt) => {
    const target = fx.reveal >= 0 ? Math.min(1, Math.max(0, (fx.reveal - 0.12) / 0.7)) : fx.found ? 1 : 0;
    paint = fx.reveal >= 0 ? target : paint + (target - paint) * Math.min(1, dt * 2);
    fres.u.uPaint.value = paint;
    const sw = fx.reveal >= 0 ? Math.sin(fx.reveal * 18) * 0.5 * Math.sin(Math.min(1, fx.reveal * 1.2) * Math.PI) : Math.sin(t * 0.6) * 0.02;
    bells[0].rotation.x = sw; bells[1].rotation.z = -sw * 0.8;
  };
  return { obj, top: 16.5, update, fx, size: 26, trigLocal: [GX * 0.4, EZ1 + 3.4] };
}

// ---------------- Bucovina wooden church ----------------
function woodenChurch(poi) {
  const k = new TK(12), w = '#8a6544';
  const B = 3.8, zW = 3.6, zA = -2.6;
  const plan = [[-B / 2, zW], [B / 2, zW], [B / 2, zA], [1.55, zA]]; arc(0, zA, 1.55, 0, -Math.PI, 4, plan); plan.push([-1.55, zA], [-B / 2, zA]);
  k.t = T.stone; k.loft(at(offsetPoly(plan, 0.12), 0), at(offsetPoly(plan, 0.12), 0.5), STONE); k.cap(at(offsetPoly(plan, 0.12), 0.5), STONE);
  wallsUp(k, plan, 0.5, 3.6, w, T.logs);
  // log ends sticking out at the corners (cheotori)
  k.t = T.flat; for (let y = 0.62; y < 3.6; y += 0.32) for (const [x, z] of [[-B / 2, zW], [B / 2, zW], [B / 2, zA], [-B / 2, zA]]) k.boxc(0.34, 0.26, 0.34, tint(w, 0.15), x, y, z);
  // lower skirt roof all around (the "double roof") + very tall steep upper roof
  roof(k, plan, 1.75, { eave: 0.95, flare: 0.22, rise: 0.12, axis: 'p', color: SHINGLE_D, drop: 0.25 });
  // re-wrap the logs above the skirt so the skirt reads as a separate eave
  roof(k, plan, 3.6, { eave: 0.5, flare: 0.45, rise: 5.6, axis: 'z', r0: zA, r1: zW - 1.2, color: SHINGLE, drop: 0.2 });
  // west porch (pridvor) with carved posts and its own roof
  k.t = T.planks; k.box(B, 0.3, 1.8, WOOD_L, 0, 0.2, zW + 0.9);
  for (const x of [-1.7, -0.6, 0.6, 1.7]) { k.box(0.2, 2.0, 0.2, OAK, x, 0.5, zW + 1.65); k.boxc(0.3, 0.16, 0.3, WOOD_D, x, 1.3, zW + 1.65); k.boxc(0.5, 0.12, 0.12, OAK, x, 2.35, zW + 1.65, 0, 0, 0); }
  k.t = T.shingle; k.gable(1.9, B + 0.2, 1.5, SHINGLE, 0, 2.45, zW + 0.95, Math.PI / 2, 0.35);
  k.t = T.planks; k.boxc(1.0, 1.85, 0.12, '#3c281a', 0, 1.45, zW + 0.04);
  for (const z of [-1.2, 1.4]) for (const s of [-1, 1]) { k.t = 0; k.boxc(0.08, 0.5, 0.36, '#1f1c1a', s * (B / 2 + 0.02), 2.55, z); }
  // small bell turret on the ridge (no bulb), open belfry, slender pyramid
  const tz = zW - 1.3, ty = 7.0;
  const sq = (r) => [[-r, tz - r], [r, tz - r], [r, tz + r], [-r, tz + r]];
  k.t = T.planks; k.loft(at(sq(0.75), ty - 2.0), at(sq(0.75), ty + 0.6), w);
  for (const [x, z] of [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]]) k.box(0.14, 1.2, 0.14, OAK, x, ty + 0.6, tz + z);
  k.t = 0; k.boxc(1.5, 0.12, 1.5, OAK, 0, ty + 1.86, tz);
  roof(k, sq(0.75), ty + 1.9, { eave: 0.4, flare: 0.3, rise: 3.6, axis: 'p', color: SHINGLE, drop: 0.12 });
  cross(k, 0, ty + 5.5, tz, 1.1, '#3a3330');
  // a few wooden grave crosses
  for (const [x, z, r] of [[3.6, -1.5, 0.2], [4.2, 0.6, -0.1], [3.9, 2.4, 0.15]]) { k.t = T.planks; k.box(0.14, 1.3, 0.1, OAK, x, 0, z, r); k.boxc(0.6, 0.1, 0.1, OAK, x, 0.95, z, 0, r, 0); k.boxc(0.7, 0.06, 0.4, SHINGLE_D, x, 1.38, z, 0.5, r, 0); }
  const obj = new THREE.Group(); obj.add(k.mesh());
  const bk = new TK(91); bk.add(lathe([[0.02, -0.55], [0.36, -0.5], [0.28, -0.3], [0.2, -0.08], [0.15, 0], [0.02, 0]], 9), '#7a5c32');
  const bell = new THREE.Group(); bell.position.set(0, ty + 1.75, tz); bell.add(bk.mesh()); obj.add(bell);
  const fx = { boost: 0, reveal: -1 };
  const update = (t) => { const r = fx.reveal; bell.rotation.x = r >= 0 ? Math.sin(r * 20) * 0.6 * Math.sin(Math.min(1, r * 1.1) * Math.PI) : 0; };
  return { obj, top: 13.5, update, fx, size: 19 };
}

// ---------------- peasant house ----------------
function house(poi, loom = false) {
  const k = new TK(loom ? 14 : 13), acc = loom ? '#8c2f39' : '#3a6aa6';
  const wallC = loom ? '#f1e8d6' : LIME;
  const W = 6.6, D = 4.4, yF = 0.45, Hh = 2.75, P = 1.7;
  // stone foundation + porch deck (prispă) along the front
  k.t = T.stone; k.box(W + 0.3, yF, D + 0.3, STONE, 0, 0, 0);
  k.t = T.planks; k.box(W + 0.3, 0.16, P, WOOD_L, 0, yF - 0.16, D / 2 + P / 2 + 0.1);
  k.t = T.stone; k.box(W + 0.3, yF - 0.16, P, tint(STONE, 0.1, '#000'), 0, 0, D / 2 + P / 2 + 0.1);
  // whitewashed walls with the Bucovina blue band at the base
  k.t = T.lime; k.box(W, Hh - 0.8, D, wallC, 0, yF + 0.8, 0); k.box(W + 0.02, 0.8, D + 0.02, acc, 0, yF, 0);
  k.t = 0; k.box(W + 0.04, 0.06, D + 0.04, tint(acc, 0.3, '#000'), 0, yF + 0.78, 0);
  // decorated windows: painted frame, carved pediment, white cross-bars
  const win = (x, y, z, ry) => {
    k.t = T.planks; k.boxc(0.92, 1.0, 0.08, acc, x, y, z, 0, ry, 0);
    k.t = 0; k.boxc(0.7, 0.8, 0.1, '#262a2d', x, y, z, 0, ry, 0); k.boxc(0.7, 0.05, 0.12, LINEN, x, y + 0.1, z, 0, ry, 0); k.boxc(0.05, 0.8, 0.12, LINEN, x, y, z, 0, ry, 0);
    const g = new THREE.CylinderGeometry(0.6, 0.6, 0.08, 3); g.rotateX(Math.PI / 2); g.rotateZ(Math.PI / 2); g.scale(1, 0.45, 1);
    k.t = T.planks; k.add(g, LINEN, x, y + 0.6, z, 0, ry, 0); k.t = 0;
    for (const s of [-1, 1]) k.boxc(0.06, 0.06, 0.13, RED, x + (ry ? 0 : s * 0.3), y + 0.62, z + (ry ? s * 0.3 : 0), 0, ry, Math.PI / 4);
  };
  for (const x of [-2.1, 2.1]) win(x, yF + 1.45, D / 2 + 0.03, 0);
  for (const z of [-0.8, 0.9]) win(-W / 2 - 0.03, yF + 1.45, z, Math.PI / 2);
  win(W / 2 + 0.03, yF + 1.45, 0, Math.PI / 2);
  k.t = T.planks; k.boxc(0.95, 1.9, 0.1, '#5a3a22', -0.3, yF + 0.95, D / 2 + 0.04); k.t = 0; k.boxc(1.1, 0.1, 0.12, acc, -0.3, yF + 1.95, D / 2 + 0.05);
  // carved porch posts with braces and a railing of shaped planks
  const pz = D / 2 + P - 0.05;
  for (let i = 0; i < 5; i++) {
    const x = -W / 2 + 0.15 + i * (W - 0.3) / 4;
    k.t = T.planks; k.box(0.2, Hh - 0.1, 0.2, OAK, x, yF, pz);
    k.t = 0; for (const y of [0.9, 1.5]) k.boxc(0.28, 0.1, 0.28, WOOD_D, x, yF + y, pz, 0, Math.PI / 4, 0);
    k.boxc(0.14, 0.24, 0.24, WOOD_D, x, yF + 1.2, pz, Math.PI / 4, 0, 0);
    for (const s of [-1, 1]) if ((s < 0 && i > 0) || (s > 0 && i < 4)) k.boxc(0.6, 0.1, 0.1, OAK, x + s * 0.26, yF + Hh - 0.35, pz, 0, 0, s * 0.7);
  }
  k.t = T.planks; k.boxc(W, 0.16, 0.2, OAK, 0, yF + Hh - 0.08, pz);
  for (const [x0, x1] of [[-W / 2 + 0.2, -0.95], [0.4, W / 2 - 0.2]]) { k.boxc(x1 - x0, 0.08, 0.1, OAK, (x0 + x1) / 2, yF + 0.75, pz);
    for (let x = x0 + 0.12; x < x1 - 0.05; x += 0.2) { k.t = 0; k.boxc(0.12, 0.55, 0.04, WOOD_L, x, yF + 0.42, pz); k.boxc(0.08, 0.08, 0.05, WOOD_L, x, yF + 0.7, pz, 0, 0, Math.PI / 4); k.t = T.planks; } }
  // high hipped shingle roof covering the porch
  const rp = [[-W / 2, -D / 2], [W / 2, -D / 2], [W / 2, D / 2 + P], [-W / 2, D / 2 + P]];
  roof(k, rp, yF + Hh, { eave: 0.75, flare: 0.45, rise: 3.3, axis: 'x', r0: -1.3, r1: 1.3, color: loom ? '#8e7a64' : SHINGLE, drop: 0.25 });
  k.t = T.lime; k.box(0.6, 2.2, 0.6, '#ece6da', 1.5, yF + Hh + 1.2, -0.5); k.t = 0; k.box(0.78, 0.12, 0.78, '#7d7064', 1.5, yF + Hh + 3.4, -0.5); k.box(0.3, 0.3, 0.3, '#7d7064', 1.5, yF + Hh + 3.5, -0.5);
  // geraniums along the porch
  for (const x of [-2.6, -1.8, 1.2, 2.0, 2.8]) { k.cyl(0.15, 0.11, 0.26, 6, '#a95a3c', x, yF + 0.02, D / 2 + 0.35); k.sphere(0.2, '#2f5a32', x, yF + 0.4, D / 2 + 0.35); for (let f = 0; f < 3; f++) k.sphere(0.08, f % 2 ? '#c62d2a' : '#e04a3a', x + (f - 1) * 0.12, yF + 0.55, D / 2 + 0.35 + (f % 2) * 0.08); }
  // stacked firewood under a lean-to on the west side
  k.t = 0; const fx0 = -W / 2 - 0.75;
  for (let r = 0; r < 5; r++) for (let i = 0; i < 9 - (r > 3 ? 1 : 0); i++) k.cylc(0.13, 0.13, 0.9, 6, i % 3 ? '#b08a5c' : '#9a7650', fx0, 0.14 + r * 0.25, -1.75 + i * 0.27 + (r % 2) * 0.12, Math.PI / 2, 0, 0);
  k.t = T.shingle; k.boxc(1.4, 0.08, 3.0, SHINGLE_D, fx0 - 0.05, 1.55, -0.65, 0, 0, 0.35);
  k.t = T.planks; for (const z of [-2.1, 0.8]) k.box(0.1, 1.5, 0.1, WOOD_D, fx0 - 0.6, 0, z);
  // picket fence (uluci) with a roofed gate across the front
  const fz = 6.6;
  for (const [a, b] of [[-5.2, -1.4], [1.4, 5.2]]) {
    k.t = T.planks; k.boxc(b - a, 0.08, 0.06, OAK, (a + b) / 2, 0.45, fz); k.boxc(b - a, 0.08, 0.06, OAK, (a + b) / 2, 1.05, fz);
    for (let x = a + 0.08; x < b; x += 0.24) { k.t = T.planks; k.box(0.17, 1.25, 0.04, WOOD_L, x, 0, fz + 0.05); k.t = 0; k.cone(0.09, 0.16, 4, WOOD_L, x, 1.25, fz + 0.05, Math.PI / 4); }
  }
  for (const x of [-1.4, 1.4]) { k.t = T.planks; k.box(0.26, 2.3, 0.26, OAK, x, 0, fz); }
  k.t = T.shingle; k.gable(3.4, 0.9, 0.55, SHINGLE_D, 0, 2.3, fz, 0, 0.15);
  k.t = T.planks; k.box(2.8, 0.14, 0.14, OAK, 0, 2.16, fz);
  const leaf = new THREE.BoxGeometry(1.25, 1.3, 0.06); leaf.translate(0.63, 0.75, 0); k.add(leaf, WOOD_L, -1.3, 0, fz, 0, -1.1, 0);
  // bench by the gate
  k.box(1.6, 0.1, 0.4, WOOD, 3.4, 0.45, fz - 0.5); for (const dx of [-0.6, 0.6]) k.box(0.12, 0.45, 0.35, WOOD_D, 3.4 + dx, 0, fz - 0.5);
  const obj = new THREE.Group(); obj.add(k.mesh());
  const fxs = { boost: 0, reveal: -1 };
  const sm = smoke(obj, 1.5, yF + Hh + 3.8, -0.5, 9, 1);
  let update = (t, dt) => sm(t, dt, fxs.reveal >= 0 ? 1 : 0);
  if (loom) {
    // open shed with a vertical loom, carpets (scoarțe) drying on a line
    const s = new TK(15), sx = -W / 2 - 3.0, sz = 1.2;
    s.t = T.planks; for (const [x, z] of [[-1.4, -1.5], [1.4, -1.5], [-1.4, 1.5], [1.4, 1.5]]) s.box(0.18, 2.4, 0.18, OAK, sx + x, 0, sz + z);
    s.box(3.1, 0.12, 3.4, WOOD_L, sx, 0.05, sz);
    roof(s, [[sx - 1.4, sz - 1.5], [sx + 1.4, sz - 1.5], [sx + 1.4, sz + 1.5], [sx - 1.4, sz + 1.5]], 2.4, { eave: 0.35, flare: 0.2, rise: 1.3, axis: 'z', r0: sz - 1.5, r1: sz + 1.5, color: '#8e7a64', drop: 0.1 });
    s.t = T.planks; for (const x of [-0.95, 0.95]) for (const z of [-0.5, 0.6]) s.box(0.12, 1.9, 0.12, WOOD_D, sx + x, 0.1, sz + z);
    s.boxc(2.0, 0.12, 0.12, WOOD_D, sx, 2.0, sz - 0.5); s.boxc(2.0, 0.12, 0.12, WOOD_D, sx, 2.0, sz + 0.6); s.boxc(2.0, 0.14, 0.14, WOOD_D, sx, 0.55, sz + 0.6);
    s.t = T.wool; s.boxc(1.6, 0.7, 0.03, '#ffffff', sx, 0.95, sz + 0.62);
    s.t = 0; for (let i = 0; i < 16; i++) s.boxc(0.02, 0.75, 0.02, i % 2 ? LINEN : '#d8cdb8', sx - 0.75 + i * 0.1, 1.68, sz + 0.62);
    s.cylc(0.1, 0.1, 1.9, 8, '#cdbd9e', sx, 0.6, sz + 0.75, 0, 0, Math.PI / 2);
    const lx = W / 2 + 1.7;
    s.t = T.planks; for (const z of [-2.6, 4.4]) s.box(0.12, 2.2, 0.12, WOOD_D, lx, 0, z);
    s.t = 0; s.boxc(0.03, 0.03, 7.0, '#d8d2c6', lx, 2.15, 0.9);
    for (let c = 0; c < 3; c++) { s.t = T.wool; s.add(new THREE.BoxGeometry(1.8, 1.45, 0.04), '#ffffff', lx, 1.4, -1.4 + c * 2.3, 0, Math.PI / 2, 0); }
    obj.add(s.mesh());
    const b = new TK(16); b.t = T.planks; b.boxc(1.85, 0.12, 0.12, WOOD_L, 0, 0, 0);
    const beater = b.mesh(); beater.position.set(sx, 1.35, sz + 0.5); obj.add(beater);
    const sh = new TK(17); sh.add(lathe([[0, -0.22], [0.05, -0.12], [0.06, 0.12], [0, 0.22]], 6), '#c9a46a', 0, 0, 0, 0, 0, Math.PI / 2);
    const shuttle = sh.mesh(); shuttle.position.set(sx, 1.32, sz + 0.62); obj.add(shuttle);
    const u0 = update;
    update = (t, dt) => { u0(t, dt); const sp = fxs.reveal >= 0 ? 3.2 : 1;
      beater.position.z = sz + 0.42 + Math.max(0, Math.sin(t * 2.6 * sp)) * 0.18;
      shuttle.position.x = sx + Math.sin(t * 1.3 * sp) * 0.75; shuttle.position.y = 1.3 + (fxs.reveal >= 0 ? Math.abs(Math.sin(t * 1.3 * sp)) * 0.08 : 0); };
  }
  return { obj, top: 9.5, update, fx: fxs, size: 18 };
}

// ---------------- well with cumpănă ----------------
function well(poi) {
  const k = new TK(17);
  // square log crib (ghizd)
  k.t = T.logs; for (let i = 0; i < 4; i++) { const y = i * 0.24; k.box(1.9, 0.24, 0.24, i % 2 ? WOOD : OAK, 0, y, 0.85); k.box(1.9, 0.24, 0.24, i % 2 ? WOOD : OAK, 0, y, -0.85); k.box(0.24, 0.24, 1.9, i % 2 ? OAK : WOOD, 0.85, y + 0.12, 0); k.box(0.24, 0.24, 1.9, i % 2 ? OAK : WOOD, -0.85, y + 0.12, 0); }
  k.t = 0; k.box(1.46, 0.05, 1.46, '#22394a', 0, 0.75, 0);
  // carved trough + bench
  k.t = T.logs; k.box(2.6, 0.45, 0.6, OAK, 2.4, 0.1, 0.9); k.t = 0; k.box(2.3, 0.06, 0.4, '#3d6a85', 2.4, 0.5, 0.9);
  for (const x of [1.4, 3.4]) k.box(0.3, 0.12, 0.6, WOOD_D, x, 0, 0.9);
  k.t = T.planks; k.box(1.5, 0.1, 0.42, WOOD, -1.8, 0.45, 1.6); for (const dx of [-0.55, 0.55]) k.box(0.12, 0.45, 0.36, WOOD_D, -1.8 + dx, 0, 1.6);
  k.t = 0; k.cyl(0.24, 0.2, 0.36, 7, '#6b4a30', -1.3, 0.55, 1.6);
  // forked post (furca)
  const px = -4.2, py = 3.9;
  k.t = T.planks; k.cyl(0.16, 0.24, py - 0.2, 6, OAK, px, 0, 0);
  k.boxc(0.12, 0.8, 0.16, OAK, px, py, -0.18, 0.22, 0, 0); k.boxc(0.12, 0.8, 0.16, OAK, px, py, 0.18, -0.22, 0, 0);
  k.t = 0; k.cylc(0.04, 0.04, 0.6, 5, INK, px, py, 0, Math.PI / 2, 0, 0);
  // little troiță-like protective cross on the post
  k.t = T.planks; k.boxc(0.06, 0.5, 0.06, OAK, px, py + 0.75, 0); k.boxc(0.3, 0.05, 0.06, OAK, px, py + 0.85, 0);
  const obj = new THREE.Group(); obj.add(k.mesh());
  const arm = new THREE.Group(); arm.position.set(px, py, 0); obj.add(arm);
  const a = new TK(18); a.t = T.planks;
  a.cylc(0.08, 0.13, 7.2, 6, WOOD, 1.2, 0, 0, 0, 0, Math.PI / 2);
  a.t = T.stone; a.sphere(0.42, '#8f897d', -2.15, -0.15, 0, 1, 0.8, 0.9); a.t = 0; a.cylc(0.03, 0.03, 0.7, 4, INK, -2.15, 0, 0, 0, 0, 0);
  arm.add(a.mesh());
  const pole = new THREE.Group(); pole.position.set(4.6, 0, 0); arm.add(pole);
  const p = new TK(19); p.t = T.planks; p.cylc(0.045, 0.045, 3.2, 5, WOOD_L, 0, -1.6, 0);
  p.t = T.planks; p.add(lathe([[0.2, -3.65], [0.24, -3.2], [0.0, -3.2]], 8), '#7a5a3a'); p.t = 0; p.cylc(0.245, 0.245, 0.04, 8, INK, 0, -3.3, 0); p.cylc(0.21, 0.21, 0.04, 8, INK, 0, -3.58, 0);
  pole.add(p.mesh());
  const fx = { boost: 0, reveal: -1 };
  const update = (t) => {
    let ang = 0.5 + Math.sin(t * 0.6) * 0.03;
    if (fx.reveal >= 0) { const r = fx.reveal, d = Math.sin(Math.min(1, Math.max(0, (r - 0.1) / 0.8)) * Math.PI); ang = 0.5 - d * 0.57 + Math.sin(t * 6) * 0.01 * d; }
    arm.rotation.z = ang; pole.rotation.z = -ang;
  };
  update(0);
  return { obj, top: 7.5, update, fx, size: 16 };
}

// ---------------- hora square ----------------
function figure(k, i) {
  const woman = i % 2 === 0;
  const fota = ['#2a2420', '#7a1f1a', '#2a2420', '#1f3150'][i % 4];
  if (woman) {
    k.cone(0.4, 0.95, 8, LINEN, 0, 0); // ie hem
    k.cyl(0.3, 0.42, 0.78, 8, fota, 0, 0.1, 0.02); // catrință (wrap skirt)
    for (let s = 0; s < 3; s++) k.cyl(0.31 + s * 0.04, 0.32 + s * 0.04, 0.05, 8, s === 1 ? '#c99a3e' : RED, 0, 0.18 + s * 0.24, 0.02);
  } else {
    for (const x of [-0.13, 0.13]) k.cyl(0.12, 0.12, 0.78, 6, LINEN, x, 0);
    k.box(0.14, 0.1, 0.34, '#3a2a1c', -0.13, 0, 0.04); k.box(0.14, 0.1, 0.34, '#3a2a1c', 0.13, 0, 0.04);
    k.cyl(0.33, 0.27, 0.38, 8, LINEN, 0, 0.65); // shirt skirt
  }
  const by = woman ? 0.92 : 0.95;
  k.cyl(0.22, 0.29, 0.62, 8, LINEN, 0, by);
  k.cyl(0.3, 0.3, 0.13, 8, RED, 0, by - 0.03); // brâu
  if (!woman) k.cyl(0.24, 0.3, 0.46, 8, '#2a2420', 0, by + 0.12); // bundiță
  k.boxc(0.36, 0.1, 0.08, RED, 0, by + 0.52, 0.2); // altiță across the shoulders
  k.sphere(0.18, SKIN, 0, by + 0.82, 0, 1, 1.1, 1);
  if (woman) { k.sphere(0.2, ['#2a2420', LINEN, RED][i % 3], 0, by + 0.89, -0.03, 1.05, 0.85, 1.05); k.boxc(0.2, 0.32, 0.05, ['#2a2420', LINEN, RED][i % 3], 0, by + 0.72, -0.17); }
  else { k.cyl(0.16, 0.19, 0.3, 7, '#2a2420', 0, by + 0.92); }
  // arms out to the neighbours, embroidered cuffs
  for (const s of [-1, 1]) { k.boxc(0.62, 0.11, 0.11, LINEN, s * 0.42, by + 0.42, 0.05, 0, 0, s * -0.25); k.boxc(0.08, 0.12, 0.12, RED, s * 0.6, by + 0.35, 0.05, 0, 0, s * -0.25); }
}
function hora(poi) {
  const k = new TK(20);
  k.t = T.stone; k.cyl(5.4, 5.6, 0.1, 22, '#c9b08a'); k.t = 0; k.cyl(4.1, 4.1, 0.12, 22, '#d5bf98');
  const posts = 8, rp = 6.0, pal = [RED, LINEN, '#2f5a8a', '#c99a3e'], pts = [];
  for (let i = 0; i < posts; i++) { const a = i / posts * Math.PI * 2, x = Math.cos(a) * rp, z = Math.sin(a) * rp; pts.push([x, z]); k.t = T.planks; k.cyl(0.09, 0.12, 3.3, 5, WOOD, x, 0, z); k.t = 0; k.cone(0.14, 0.25, 5, RED, x, 3.3, z); }
  for (let i = 0; i < posts; i++) {
    const [x0, z0] = pts[i], [x1, z1] = pts[(i + 1) % posts];
    for (let f = 1; f < 7; f++) { const t = f / 7, sag = Math.sin(t * Math.PI) * 0.5; const g = new THREE.ConeGeometry(0.14, 0.36, 3); g.rotateX(Math.PI);
      k.add(g, pal[(i + f) % 4], x0 + (x1 - x0) * t, 3.0 - sag - 0.2, z0 + (z1 - z0) * t, 0, Math.atan2(x1 - x0, z1 - z0) + Math.PI / 2, 0, 1, 1, 0.25); }
  }
  // musicians' bench with a țambal on the far side
  k.t = T.planks; k.box(2.6, 0.12, 0.5, WOOD, 0, 0.45, -6.9); for (const dx of [-1, 1]) k.box(0.12, 0.45, 0.45, WOOD_D, dx, 0, -6.9);
  k.box(1.3, 0.22, 0.6, OAK, 1.9, 0.8, -6.3); for (const [dx, dz] of [[-0.5, -0.2], [0.5, -0.2], [-0.5, 0.2], [0.5, 0.2]]) k.box(0.06, 0.8, 0.06, WOOD_D, 1.9 + dx, 0, -6.3 + dz);
  const obj = new THREE.Group(); obj.add(k.mesh());
  const ring = new THREE.Group(); obj.add(ring);
  const n = 12, rr = 2.9, dancers = [];
  const geos = [0, 1, 2, 3].map(i => { const fk = new TK(40 + i); figure(fk, i); return fk.geometry(); });
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(geos[i % 4], tmat()); m.castShadow = true;
    const a = i / n * Math.PI * 2, holder = new THREE.Group(); holder.position.set(Math.cos(a) * rr, 0.12, Math.sin(a) * rr); holder.lookAt(0, 0.12, 0);
    holder.add(m); ring.add(holder); dancers.push(m);
  }
  const fk = new TK(60); figure(fk, 1); fk.boxc(0.12, 0.1, 0.55, '#7a4a25', 0.25, 1.55, 0.2, 0.3, 0.3, 0); fk.boxc(0.02, 0.02, 0.6, '#ddd', 0.15, 1.7, 0.35, -0.4, 0, 0);
  const fiddler = fk.mesh(); fiddler.position.set(-1.2, 0, -6.4); obj.add(fiddler);
  const fx = { boost: 0, reveal: -1 };
  let ang = 0;
  const update = (t, dt, rm) => {
    const fast = fx.reveal >= 0 ? 1 + Math.sin(Math.min(1, fx.reveal) * Math.PI) * 1.8 : 1;
    ang += dt * (rm ? 0.12 : 0.35) * fast; ring.rotation.y = -ang;
    for (let i = 0; i < dancers.length; i++) { const ph = t * 6.5 * Math.min(fast, 1.8) + i * Math.PI; dancers[i].position.y = Math.max(0, Math.sin(ph)) * 0.16 * fast; dancers[i].rotation.z = Math.sin(ph * 0.5) * 0.06; }
    fiddler.rotation.y = Math.sin(t * 1.3) * 0.4;
  };
  return { obj, top: 6, update, fx, size: 18 };
}

// ---------------- troiță ----------------
function troita(poi) {
  const k = new TK(21), w = '#6a4a30';
  k.t = T.stone; k.box(1.8, 0.45, 1.8, STONE); k.box(1.2, 0.3, 1.2, tint(STONE, 0.15), 0, 0.45);
  k.t = T.planks; k.box(0.34, 5.4, 0.3, w, 0, 0.75);
  k.boxc(2.9, 0.3, 0.28, w, 0, 4.7, 0);
  // trefoil arm ends
  for (const x of [-1.5, 1.5]) for (const [dx, dy] of [[0, 0.18], [0, -0.18], [Math.sign(x) * 0.2, 0]]) k.cylc(0.13, 0.13, 0.28, 7, w, x + dx, 4.7 + dy, 0, Math.PI / 2, 0, 0);
  for (const [dx, dy] of [[0.18, 0], [-0.18, 0], [0, 0.2]]) k.cylc(0.13, 0.13, 0.28, 7, w, dx, 6.15 + dy, 0, Math.PI / 2, 0, 0);
  // painted blue cross board with the crucifix suggested in ochre and red
  k.t = T.lime; k.boxc(0.22, 3.2, 0.05, '#2f5a8a', 0, 4.4, 0.17); k.boxc(2.3, 0.2, 0.05, '#2f5a8a', 0, 4.7, 0.17);
  k.t = 0; k.boxc(0.1, 1.2, 0.06, '#d9b98f', 0, 4.25, 0.2); k.boxc(1.3, 0.08, 0.06, '#d9b98f', 0, 4.72, 0.2); k.sphere(0.1, '#d9b98f', 0, 4.95, 0.2); k.cylc(0.17, 0.17, 0.03, 10, GILT, 0, 4.97, 0.18, Math.PI / 2, 0, 0);
  k.boxc(0.14, 0.4, 0.06, RED, 0, 3.55, 0.2);
  for (let i = 0; i < 4; i++) k.boxc(0.08, 0.08, 0.06, i % 2 ? GILT : RED, 0, 2.6 + i * 0.22, 0.2, 0, 0, Math.PI / 4);
  // gabled little roof + skirt with carved boards
  k.t = T.shingle; k.boxc(1.25, 0.06, 1.1, SHINGLE_D, -0.42, 6.62, 0, 0, 0, 0.72); k.boxc(1.25, 0.06, 1.1, SHINGLE_D, 0.42, 6.62, 0, 0, 0, -0.72);
  k.boxc(3.4, 0.06, 1.0, SHINGLE, 0, 5.2, 0.32, 0.4, 0, 0); k.boxc(3.4, 0.06, 1.0, SHINGLE, 0, 5.2, -0.32, -0.4, 0, 0);
  k.t = 0; for (let i = 0; i < 11; i++) k.cone(0.07, 0.18, 4, WOOD_L, -1.55 + i * 0.31, 4.82, 0.78, Math.PI / 4);
  // ștergar (embroidered towel) hanging from the arm
  k.boxc(0.26, 1.7, 0.03, LINEN, 1.15, 3.8, 0.18); for (let i = 0; i < 4; i++) k.boxc(0.27, 0.07, 0.04, RED, 1.15, 3.1 + i * 0.12, 0.19);
  for (let i = 0; i < 3; i++) k.boxc(0.04, 0.12, 0.04, RED, 1.06 + i * 0.09, 2.9, 0.19);
  // candle, flowers, small bench
  k.cyl(0.07, 0.07, 0.3, 6, LINEN, 0.35, 0.75, 0.42);
  for (let i = 0; i < 6; i++) k.sphere(0.15, ['#c62d2a', '#e0b43a', LINEN][i % 3], -0.55 + i * 0.22, 0.85, 0.55);
  k.t = T.planks; k.box(1.4, 0.1, 0.4, WOOD, 0, 0.4, 2.0); for (const dx of [-0.5, 0.5]) k.box(0.12, 0.4, 0.35, WOOD_D, dx, 0, 2.0);
  const obj = new THREE.Group(); obj.add(k.mesh());
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.18, 5), new THREE.MeshBasicMaterial({ color: '#ffcf7a' }));
  flame.position.set(0.35, 1.15, 0.42); obj.add(flame);
  const fx = { boost: 0, reveal: -1 };
  const update = (t) => { const b = fx.reveal >= 0 ? 2.2 : 1; flame.scale.set(b, b * (1 + Math.sin(t * 13) * 0.15 + Math.sin(t * 7.3) * 0.1), b); };
  return { obj, top: 8, update, fx, size: 14 };
}

// ---------------- watermill (wheel on local +X, faces the river) ----------------
let WATER_MAT = null;
function watermill(poi) {
  const k = new TK(22);
  k.t = T.stone; k.box(4.8, 0.7, 4.6, STONE, 0, -0.4, 0);
  wallsUp(k, [[-2.1, -2.0], [2.1, -2.0], [2.1, 2.0], [-2.1, 2.0]], 0.3, 3.0, WOOD, T.planks);
  k.t = T.planks; k.gable(4.2, 4.0, 0.05, WOOD, 0, 3.0, 0, 0, 0); // gable fill below roof
  { const s = new THREE.Shape(); s.moveTo(-2.0, 0); s.lineTo(2.0, 0); s.lineTo(0, 2.2); s.lineTo(-2.0, 0); const g = new THREE.ExtrudeGeometry(s, { depth: 4.2, bevelEnabled: false }); g.translate(0, 0, -2.1); g.rotateY(Math.PI / 2); k.add(g, WOOD, 0, 3.0, 0); }
  roof(k, [[-2.1, -2.0], [2.1, -2.0], [2.1, 2.0], [-2.1, 2.0]], 3.0, { eave: 0.6, flare: 0.35, rise: 2.9, axis: 'x', r0: -2.1, r1: 2.1, color: SHINGLE, drop: 0.2 });
  k.t = T.planks; k.boxc(0.95, 1.8, 0.1, '#3c281a', -0.8, 1.2, 2.04); k.t = 0; k.boxc(0.6, 0.55, 0.08, '#24282b', 1.0, 2.0, 2.04); k.boxc(0.75, 0.7, 0.06, OAK, 1.0, 2.0, 2.02);
  // flume (jgheab) on trestles feeding the top of the wheel (overshot)
  k.t = T.planks; for (const z of [-3.4, -5.8]) { k.box(0.15, 4.3, 0.15, WOOD_D, 3.0, -0.5, z); k.box(0.15, 4.3, 0.15, WOOD_D, 3.6, -0.5, z); k.boxc(0.8, 0.12, 0.12, WOOD_D, 3.3, 3.3, z); }
  k.boxc(0.85, 0.32, 6.0, WOOD_L, 3.3, 3.95, -4.6, 0.04, 0, 0);
  k.t = 0; k.boxc(0.6, 0.04, 6.0, '#6fa3c0', 3.3, 4.12, -4.6, 0.04, 0, 0);
  // tail race (stone channel) under the wheel
  k.t = T.stone; for (const x of [2.55, 4.05]) k.box(0.3, 0.6, 5.0, STONE, x, -0.6, 0.6);
  // millstone + flour sacks
  k.t = T.stone; k.cylc(0.85, 0.85, 0.3, 12, '#a39d90', -2.2, 0.75, 2.9, 0.3, 0, Math.PI / 2 - 0.25);
  k.t = T.lime; for (let i = 0; i < 3; i++) k.sphere(0.38, '#ece3cc', -0.2 + i * 0.6, 0.35, 2.75, 1, 1.25, 0.9);
  const obj = new THREE.Group(); obj.add(k.mesh());
  const wheel = new THREE.Group(); wheel.position.set(3.3, 1.55, -0.2); obj.add(wheel);
  const w = new TK(23), R = 2.1; w.t = T.planks;
  w.cylc(0.2, 0.2, 1.4, 8, WOOD_D, 0, 0, 0, 0, 0, Math.PI / 2);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; for (const x of [-0.45, 0.45]) w.boxc(0.1, R * 2, 0.12, WOOD, x, 0, 0, a, 0, 0); }
  for (const x of [-0.5, 0.5]) { const ring = ngon(R, 16); w.loft(ring.map(p => [x - 0.05, p[0], p[1]]), ring.map(p => [x + 0.05, p[0], p[1]]), WOOD_D); }
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; w.boxc(1.0, 0.08, 0.7, WOOD_L, 0, Math.cos(a) * (R - 0.25), Math.sin(a) * (R - 0.25), a, 0, 0); }
  wheel.add(w.mesh());
  // falling water + tail race surface + spray (animated)
  WATER_MAT ||= new THREE.MeshStandardMaterial({ color: '#8fbfd6', roughness: 0.2, transparent: true, opacity: 0.75, flatShading: true });
  const fall = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.6, 0.25), WATER_MAT); fall.position.set(3.3, 3.2, -1.7); fall.rotation.x = -0.35; obj.add(fall);
  const race = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.05, 5.0), WATER_MAT); race.position.set(3.3, -0.25, 0.6); obj.add(race);
  const sprayN = 26, spray = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.09, 0), new THREE.MeshBasicMaterial({ color: '#eef6f8', transparent: true, opacity: 0.8 }), sprayN);
  spray.frustumCulled = false; obj.add(spray);
  const SR = rng(5), drops = Array.from({ length: sprayN }, () => ({ l: SR(), vx: (SR() - 0.5) * 1.6, vz: 1 + SR() * 2.2, vy: 1.5 + SR() * 2.5 }));
  const m4 = new THREE.Matrix4(), v = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
  const fx = { boost: 0, reveal: -1 };
  let sp = 0.9;
  const update = (t, dt) => {
    const b = fx.reveal >= 0 ? Math.sin(Math.min(1, fx.reveal) * Math.PI) : 0;
    sp += ((0.9 + b * 3.2) - sp) * Math.min(1, dt * 3); wheel.rotation.x -= dt * sp;
    fall.scale.set(1 + b * 0.6, 1, 1);
    const amt = 0.25 + b;
    for (let i = 0; i < sprayN; i++) {
      const d = drops[i]; d.l += dt * (0.9 + b); if (d.l > 1) d.l -= 1;
      const l = d.l, on = i / sprayN < amt;
      v.set(3.3 + d.vx * l, -0.1 + d.vy * l - 4.5 * l * l, -0.2 + d.vz * l * 0.9 - 1.2);
      sc.setScalar(on ? (1 - l) * (1 + b) : 0.0001); m4.compose(v, q, sc); spray.setMatrixAt(i, m4);
    }
    spray.instanceMatrix.needsUpdate = true;
  };
  return { obj, top: 8.5, update, fx, size: 18 };
}

// ---------------- carved gate ----------------
function gate(poi) {
  const k = new TK(24), w = '#7a5634', lw = '#a07a52';
  const pillar = (x, h, s) => {
    k.t = T.planks; k.box(s, h, s, w, x, 0, 0);
    k.t = 0; // twisted rope (funia) up the front
    for (let y = 0.4; y < h - 1.3; y += 0.22) k.boxc(s * 0.4, 0.17, 0.07, lw, x, y, s / 2 + 0.02, 0, 0, (Math.round(y / 0.22) % 2 ? 0.6 : -0.6));
    // sun rosette with rays
    k.cylc(s * 0.36, s * 0.36, 0.05, 12, lw, x, h - 0.75, s / 2 + 0.03, Math.PI / 2, 0, 0);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; k.boxc(0.04, s * 0.28, 0.07, w, x + Math.cos(a) * s * 0.18, h - 0.75 + Math.sin(a) * s * 0.18, s / 2 + 0.05, 0, 0, a - Math.PI / 2); }
    k.cylc(s * 0.08, s * 0.08, 0.09, 6, w, x, h - 0.75, s / 2 + 0.06, Math.PI / 2, 0, 0);
    // tree of life carved at the base
    k.boxc(0.05, 0.8, 0.06, lw, x, 0.9, s / 2 + 0.03); for (let j = 0; j < 3; j++) for (const sg of [-1, 1]) k.boxc(0.05, 0.3, 0.06, lw, x + sg * 0.09, 0.8 + j * 0.22, s / 2 + 0.03, 0, 0, sg * -0.7);
  };
  pillar(-2.6, 4.6, 0.75); pillar(1.8, 4.6, 0.75); pillar(3.9, 4.6, 0.6);
  k.t = T.planks; k.boxc(7.4, 0.5, 0.8, w, 0.6, 4.8, 0);
  k.t = 0; for (let i = 0; i < 18; i++) k.boxc(0.18, 0.18, 0.06, lw, -2.9 + i * 0.4, 4.8, 0.42, 0, 0, Math.PI / 4);
  for (let i = 0; i < 9; i++) { k.boxc(0.08, 0.9, 0.08, lw, -2.0 + i * 0.45, 4.1, 0); k.boxc(0.14, 0.14, 0.09, w, -2.0 + i * 0.45, 4.1, 0, 0, 0, Math.PI / 4); }
  k.t = T.planks; k.boxc(4.4, 0.12, 0.2, w, -0.4, 3.62, 0);
  k.t = T.shingle; k.gable(8.2, 1.6, 1.3, SHINGLE, 0.6, 5.05, 0, 0, 0.4);
  k.t = T.planks; k.boxc(1.3, 3.0, 0.1, tint(w, 0.15), 2.85, 1.6, 0);
  // wicker fence wings
  for (const [a, b] of [[-3.3, -6.0], [4.5, 7.2]]) { k.t = T.wicker; k.boxc(Math.abs(b - a), 1.1, 0.14, '#a8885e', (a + b) / 2, 0.6, 0); k.t = 0; for (let x = Math.min(a, b); x <= Math.max(a, b); x += 0.6) k.cyl(0.05, 0.06, 1.35, 4, WOOD_D, x, 0, 0); }
  const obj = new THREE.Group(); obj.add(k.mesh());
  const leaves = [];
  for (const [x, dir] of [[-2.2, 1], [1.4, -1]]) {
    const lk = new TK(30 + dir); lk.t = T.planks; lk.boxc(1.8, 3.2, 0.1, tint(w, 0.15), dir * 0.9, 1.7, 0);
    lk.t = 0; lk.boxc(1.6, 0.1, 0.12, lw, dir * 0.9, 1.0, 0, 0, 0, 0); lk.boxc(1.6, 0.1, 0.12, lw, dir * 0.9, 2.4, 0); lk.cylc(0.3, 0.3, 0.05, 10, lw, dir * 0.9, 1.7, 0.07, Math.PI / 2, 0, 0);
    const pv = new THREE.Group(); pv.position.set(x, 0, 0); pv.add(lk.mesh()); obj.add(pv); leaves.push([pv, dir]);
  }
  const fx = { boost: 0, reveal: -1 };
  let open = 0.35;
  const update = (t, dt) => { const target = fx.reveal >= 0 ? 0.35 + Math.sin(Math.min(1, fx.reveal) * Math.PI) * 1.0 : 0.35; open += (target - open) * Math.min(1, dt * 2.5); for (const [pv, dir] of leaves) pv.rotation.y = -dir * open; };
  update(0, 1);
  return { obj, top: 8, update, fx, size: 18 };
}

// ---------------- sheepfold (stână) ----------------
function sheepGeo(seed) {
  const k = new TK(seed); k.jitter = 0.05; k.t = T.wicker;
  k.sphere(0.55, '#f3eee2', 0, 0.78, 0, 1.25, 0.85, 0.9, 1);
  k.t = 0; k.sphere(0.22, '#2b2622', 0.72, 0.98, 0, 1.3, 1, 0.9);
  for (const [x, z] of [[-0.35, -0.22], [-0.35, 0.22], [0.35, -0.22], [0.35, 0.22]]) k.cyl(0.06, 0.06, 0.45, 4, '#2b2622', x, 0, z);
  k.sphere(0.08, '#2b2622', 0.66, 1.15, 0.18, 1.4, 0.6, 1); k.sphere(0.08, '#2b2622', 0.66, 1.15, -0.18, 1.4, 0.6, 1);
  return k.geometry();
}
function sheepfold(poi) {
  const k = new TK(25);
  const hx = -2.6, hz = -4.6;
  k.t = T.stone; k.box(3.9, 0.35, 3.1, STONE, hx, 0, hz);
  wallsUp(k, [[hx - 1.8, hz - 1.4], [hx + 1.8, hz - 1.4], [hx + 1.8, hz + 1.4], [hx - 1.8, hz + 1.4]], 0.35, 2.1, '#6e5038', T.logs);
  roof(k, [[hx - 1.8, hz - 1.4], [hx + 1.8, hz - 1.4], [hx + 1.8, hz + 1.4], [hx - 1.8, hz + 1.4]], 2.1, { eave: 0.6, flare: 0.3, rise: 2.4, axis: 'x', r0: hx - 0.6, r1: hx + 0.6, color: SHINGLE_D, drop: 0.2 });
  k.t = T.planks; k.boxc(0.8, 1.45, 0.08, '#2c1e14', hx + 0.6, 1.05, hz + 1.44);
  // cheese drying rack + milk pails
  k.box(1.6, 0.1, 0.6, WOOD_L, hx - 0.6, 0.9, hz + 1.9); for (const dx of [-0.7, 0.7]) k.box(0.1, 0.9, 0.5, WOOD_D, hx - 0.6 + dx, 0, hz + 1.9);
  k.t = 0; for (let i = 0; i < 3; i++) k.cyl(0.2, 0.22, 0.18, 8, '#efe6c8', hx - 1.1 + i * 0.5, 1.0, hz + 1.9);
  k.t = T.planks; for (let i = 0; i < 2; i++) k.cyl(0.22, 0.18, 0.45, 8, '#8a6a46', hx + 1.4 + i * 0.5, 0, hz + 1.9);
  // fire: ring of stones, tripod, cauldron (ceaun)
  const fxp = 1.8, fzp = -4.0;
  k.t = T.stone; for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; k.sphere(0.22, '#8f8a80', fxp + Math.cos(a) * 0.6, 0.1, fzp + Math.sin(a) * 0.6); }
  k.t = 0; for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; k.add(new THREE.CylinderGeometry(0.04, 0.04, 2.0, 4), WOOD_D, fxp + Math.cos(a) * 0.45, 0.95, fzp + Math.sin(a) * 0.45, Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3); }
  k.sphere(0.4, '#26221f', fxp, 0.85, fzp, 1, 0.8, 1);
  // shepherd in sheepskin cojoc with crook and căciulă
  const sx = 3.0, sz = -1.6;
  for (const x of [-0.12, 0.12]) k.cyl(0.11, 0.11, 0.8, 6, LINEN, sx + x, 0, sz);
  k.cyl(0.32, 0.42, 1.0, 8, '#e3d7bf', sx, 0.55, sz); k.cyl(0.43, 0.43, 0.08, 8, '#5a4030', sx, 0.55, sz);
  k.sphere(0.19, SKIN, sx, 1.78, sz); k.cyl(0.18, 0.21, 0.36, 7, '#2a2420', sx, 1.9, sz);
  k.cylc(0.035, 0.035, 2.1, 5, WOOD_D, sx + 0.45, 1.05, sz, 0, 0, 0.05); k.add(new THREE.TorusGeometry(0.14, 0.03, 4, 8, Math.PI), WOOD_D, sx + 0.33, 2.1, sz);
  // wattle fence ring, opening towards the village
  const r = 6.2, nseg = 28;
  for (let i = 0; i < nseg; i++) {
    const a0 = i / nseg * Math.PI * 2, a1 = (i + 1) / nseg * Math.PI * 2, am = (a0 + a1) / 2;
    if (am > 1.25 && am < 1.9) continue;
    const x0 = Math.cos(a0) * r, z0 = Math.sin(a0) * r, x1 = Math.cos(a1) * r, z1 = Math.sin(a1) * r;
    k.t = 0; k.cyl(0.06, 0.07, 1.35, 4, WOOD_D, x0, 0, z0);
    const len = Math.hypot(x1 - x0, z1 - z0), ang = Math.atan2(-(z1 - z0), x1 - x0);
    k.t = T.wicker; k.boxc(len + 0.05, 0.85, 0.12, '#a8885e', (x0 + x1) / 2, 0.6, (z0 + z1) / 2, 0, ang, 0);
  }
  const obj = new THREE.Group(); obj.add(k.mesh());
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.8, 5), new THREE.MeshBasicMaterial({ color: '#ffb35a' }));
  flame.position.set(fxp, 0.45, fzp); obj.add(flame);
  const sm = smoke(obj, fxp, 1.4, fzp, 7, 0.7);
  const R = rng(99), sheep = [], NS = 14;
  const flock = new THREE.InstancedMesh(sheepGeo(70), tmat(), NS); flock.castShadow = true; flock.frustumCulled = false; obj.add(flock);
  const home = () => { const a = R() * Math.PI * 2, rr = 0.8 + R() * 4.2; return [Math.cos(a) * rr + 0.6, Math.sin(a) * rr + 0.9]; };
  for (let i = 0; i < NS; i++) { const [x, z] = home(); sheep.push({ x, z, tx: x, tz: z, yaw: R() * 6.28, s: 0.8 + R() * 0.35, ph: R() * 10 }); }
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3();
  const fx = { boost: 0, reveal: -1 };
  let wasRev = false;
  const update = (t, dt) => {
    const rev = fx.reveal >= 0;
    flame.scale.set(1, 0.8 + Math.sin(t * 13) * 0.2 + Math.sin(t * 7.3) * 0.1, 1); sm(t, dt, rev ? 1 : 0);
    if (rev && !wasRev) for (const s of sheep) { const a = Math.atan2(s.z, s.x) + 1.2; s.tx = Math.cos(a) * 4.2; s.tz = Math.sin(a) * 4.2; } // flock circles round
    wasRev = rev;
    for (let i = 0; i < NS; i++) {
      const s = sheep[i], dx = s.tx - s.x, dz = s.tz - s.z, d = Math.hypot(dx, dz);
      if (d < 0.1) { if (Math.random() < dt * (rev ? 2 : 0.15)) { if (rev) { const a = Math.atan2(s.z, s.x) + 1.2; s.tx = Math.cos(a) * 4.2; s.tz = Math.sin(a) * 4.2; } else [s.tx, s.tz] = home(); } }
      else { const v = Math.min(d, dt * (rev ? 2.2 : 0.55)); s.x += dx / d * v; s.z += dz / d * v; s.yaw = Math.atan2(-dz, dx); }
      p.set(s.x, d > 0.1 ? Math.abs(Math.sin(t * (rev ? 14 : 9) + s.ph)) * (rev ? 0.12 : 0.05) : 0, s.z);
      q.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, s.yaw); sc.setScalar(s.s); m4.compose(p, q, sc); flock.setMatrixAt(i, m4);
    }
    flock.instanceMatrix.needsUpdate = true;
  };
  update(0, 0.01);
  return { obj, top: 6, update, fx, size: 20 };
}

const BUILDERS = { monastery, wooden_church: woodenChurch, house: p => house(p, false), loom_house: p => house(p, true), well, hora_square: hora, troita, watermill, gate, sheepfold };

// ground ring: a running stitch around the trigger circle; dwell stitches it red
function ringMaterial(base) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4,
    uniforms: { uFill: { value: 0 }, uOp: { value: 0.55 }, uBase: { value: new THREE.Color(base) }, uRed: { value: new THREE.Color(RED) }, uTime: { value: 0 } },
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 vP; uniform float uFill, uOp, uTime; uniform vec3 uBase, uRed;
      void main(){ float a = atan(vP.y, vP.x) / 6.2831853 + 0.5; float n = 64.0;
        float d = fract(a * n); float stitch = smoothstep(0.0, 0.08, d) * (1.0 - smoothstep(0.55, 0.63, d));
        float f = step(1.0 - a, uFill);
        vec3 c = mix(uBase, uRed, f);
        gl_FragColor = vec4(c, stitch * mix(uOp, 0.95, f));
        #include <colorspace_fragment>
      }`
  });
}

export function buildPOI(poi, H, riverPts) {
  const b = (BUILDERS[poi.kind] || BUILDERS.house)(poi);
  const [x, z] = poi.pos;
  const root = new THREE.Group();
  root.position.set(x, H(x, z), z);
  if (poi.kind === 'watermill' && riverPts) {
    let best = null, bd = 1e9; for (const p of riverPts) { const d = (p.x - x) ** 2 + (p.y - z) ** 2; if (d < bd) { bd = d; best = p; } }
    root.rotation.y = Math.atan2(-(best.y - z), best.x - x);
  } else root.rotation.y = Math.atan2(-x, -z);
  root.add(b.obj);
  // trigger point: buildings bigger than their ring (monastery enclosure) move it in front of the gate
  let cx = x, cz = z;
  if (b.trigLocal) {
    const v = new THREE.Vector3(b.trigLocal[0], 0, b.trigLocal[1]).applyAxisAngle(THREE.Object3D.DEFAULT_UP, root.rotation.y);
    cx = x + v.x; cz = z + v.z; poi.trig = [cx, cz];
  }
  const marker = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), new THREE.MeshStandardMaterial({ color: RED, roughness: 0.6, flatShading: true }));
  marker.position.set(x, root.position.y + b.top + 1.2, z); marker.scale.set(0.8, 1.5, 0.8); marker.castShadow = true;
  const ringR = (poi.radius || 6) + 1.5;
  const rm = ringMaterial('#fbf6ea');
  const ring = new THREE.Mesh(new THREE.RingGeometry(ringR - 0.16, ringR + 0.06, 128, 1), rm);
  ring.rotation.x = -Math.PI / 2; ring.position.set(cx, H(cx, cz) + 0.1, cz);
  // main.js writes ring.material.opacity on discovery; mirror it into the shader
  Object.defineProperty(rm, 'opacity', { get() { return rm.uniforms.uOp.value; }, set(v) { if (rm.uniforms) rm.uniforms.uOp.value = v > 0.2 ? 0.6 : 0.22; } });
  const fx = b.fx || { boost: 0, reveal: -1 };
  let fill = 0;
  const update = (t, dt, red) => {
    fx.found = !marker.visible;
    const dw = Math.min(1, (poi._dwell || 0) / 0.8);
    fill = dw > fill ? dw : fill + (dw - fill) * Math.min(1, dt * 4);
    rm.uniforms.uFill.value = fx.reveal >= 0 ? 1 : fill;
    b.update?.(t, dt, red);
  };
  return { root, marker, ring, top: b.top, update, fx, size: b.size || 18, center: new THREE.Vector3(x, root.position.y, z) };
}
