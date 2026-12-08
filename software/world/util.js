import * as THREE from 'three';

// ---------- deterministic random + value noise ----------
export function rng(seed = 1) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; };
}
function hash(x, y) {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
export function noise2(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 2 - 1;
}
export function fbm(x, y, oct = 4) {
  let s = 0, a = 0.5, f = 1;
  for (let i = 0; i < oct; i++) { s += a * noise2(x * f, y * f); f *= 2.03; a *= 0.5; }
  return s;
}
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export function angDiff(a, b) { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; }

// ---------- Kit: accumulate coloured primitives, emit one merged flat-shaded mesh ----------
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3();
const _c = new THREE.Color();

export class Kit {
  constructor(seed = 7) { this.parts = []; this.r = rng(seed); this.jitter = 0.05; }
  add(geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    _e.set(rx, ry, rz); _q.setFromEuler(_e); _p.set(x, y, z); _s.set(sx, sy, sz);
    _m.compose(_p, _q, _s); g.applyMatrix4(_m);
    const n = g.attributes.position.count, col = new Float32Array(n * 3);
    _c.set(color);
    for (let i = 0; i < n; i += 3) {
      const j = 1 + (this.r() - 0.5) * 2 * this.jitter;
      for (let k = 0; k < 3 && i + k < n; k++) { col[(i + k) * 3] = _c.r * j; col[(i + k) * 3 + 1] = _c.g * j; col[(i + k) * 3 + 2] = _c.b * j; }
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(k)) g.deleteAttribute(k);
    this.parts.push(g); geo !== g && 0; return this;
  }
  box(w, h, d, color, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) { return this.add(new THREE.BoxGeometry(w, h, d), color, x, y + h / 2, z, rx, ry, rz); }
  // box positioned by centre (no y offset)
  boxc(w, h, d, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { return this.add(new THREE.BoxGeometry(w, h, d), color, x, y, z, rx, ry, rz); }
  cyl(rt, rb, h, seg, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { return this.add(new THREE.CylinderGeometry(rt, rb, h, seg), color, x, y + h / 2, z, rx, ry, rz); }
  cylc(rt, rb, h, seg, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { return this.add(new THREE.CylinderGeometry(rt, rb, h, seg), color, x, y, z, rx, ry, rz); }
  cone(r, h, seg, color, x = 0, y = 0, z = 0, ry = 0) { return this.add(new THREE.ConeGeometry(r, h, seg), color, x, y + h / 2, z, 0, ry, 0); }
  sphere(r, color, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, detail = 0) { return this.add(new THREE.IcosahedronGeometry(r, detail), color, x, y, z, 0, 0, 0, sx, sy, sz); }
  // gable roof: ridge along X, width w (x), depth d (z), height h, base at y
  gable(w, d, h, color, x = 0, y = 0, z = 0, ry = 0, overhang = 0.3) {
    const W = w / 2 + overhang, D = d / 2 + overhang;
    const shape = new THREE.Shape(); shape.moveTo(-D, 0); shape.lineTo(D, 0); shape.lineTo(0, h); shape.lineTo(-D, 0);
    const g = new THREE.ExtrudeGeometry(shape, { depth: W * 2, bevelEnabled: false });
    g.translate(0, 0, -W); g.rotateY(Math.PI / 2);
    return this.add(g, color, x, y, z, 0, ry, 0);
  }
  // hip roof (4-sided pyramid stretched)
  hip(w, d, h, color, x = 0, y = 0, z = 0, ry = 0, overhang = 0.4) {
    const g = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1); g.rotateY(Math.PI / 4); g.translate(0, 0.5, 0);
    return this.add(g, color, x, y, z, 0, ry, 0, w + overhang * 2, h, d + overhang * 2);
  }
  geometry() {
    let count = 0; for (const g of this.parts) count += g.attributes.position.count;
    const pos = new Float32Array(count * 3), nor = new Float32Array(count * 3), col = new Float32Array(count * 3);
    let o = 0;
    for (const g of this.parts) {
      const n = g.attributes.position.count;
      pos.set(g.attributes.position.array, o * 3);
      if (g.attributes.normal) nor.set(g.attributes.normal.array, o * 3);
      col.set(g.attributes.color.array, o * 3);
      o += n; g.dispose();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.computeVertexNormals(); // non-indexed → flat normals
    geo.computeBoundingSphere();
    this.parts = [];
    return geo;
  }
  mesh(mat = Kit.mat()) {
    const m = new THREE.Mesh(this.geometry(), mat); m.castShadow = true; m.receiveShadow = true; return m;
  }
  static mat() {
    if (!Kit._mat) Kit._mat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.88, metalness: 0 });
    return Kit._mat;
  }
}

// cross-stitch rendering of a motif grid onto a 2D context
export function drawMotif(ctx, grid, color, x, y, size, opts = {}) {
  if (!grid || !grid.length) return;
  const rows = grid.length, cols = Math.max(...grid.map(r => r.length));
  const cell = size / Math.max(rows, cols);
  const ox = x + (size - cols * cell) / 2, oy = y + (size - rows * cell) / 2;
  ctx.save();
  ctx.lineCap = 'round';
  const lw = Math.max(1, cell * 0.2);
  for (let r = 0; r < rows; r++) for (let c = 0; c < grid[r].length; c++) {
    if (grid[r][c] !== 'X' && grid[r][c] !== 'x') continue;
    const cx = ox + c * cell, cy = oy + r * cell, p = cell * 0.18;
    if (!opts.flat) {
      ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = lw;
      ctx.beginPath(); ctx.moveTo(cx + p + 0.6, cy + p + 0.9); ctx.lineTo(cx + cell - p + 0.6, cy + cell - p + 0.9);
      ctx.moveTo(cx + cell - p + 0.6, cy + p + 0.9); ctx.lineTo(cx + p + 0.6, cy + cell - p + 0.9); ctx.stroke();
    }
    ctx.strokeStyle = opts.ghost ? 'rgba(120,100,80,0.22)' : color; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.moveTo(cx + p, cy + p); ctx.lineTo(cx + cell - p, cy + cell - p);
    ctx.moveTo(cx + cell - p, cy + p); ctx.lineTo(cx + p, cy + cell - p); ctx.stroke();
  }
  ctx.restore();
}
