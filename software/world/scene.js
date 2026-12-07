// Village terrain, roads, river, vegetation, sky. Everything procedural.
import * as THREE from 'three';
import { Kit, rng, fbm, noise2, smooth, clamp, lerp } from './util.js';

const SIZE = 340, N = 136, CELL = SIZE / N;
const uTime = { value: 0 };
// vertex sway for instanced foliage: amplitude grows with height above the trunk base
function swayMat(opts, amp = 0.05, base = 1.0) {
  const m = new THREE.MeshStandardMaterial(opts);
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = uTime;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      { vec3 ip = vec3(instanceMatrix[3][0], 0.0, instanceMatrix[3][2]);
        float h = max(transformed.y - ${base.toFixed(2)}, 0.0);
        float w = sin(uTime * 1.4 + ip.x * 0.21 + ip.z * 0.17) + 0.4 * sin(uTime * 2.7 + ip.x * 0.5);
        transformed.x += w * ${amp.toFixed(3)} * h; transformed.z += w * ${(amp * 0.6).toFixed(3)} * h; }`);
  };
  m.customProgramCacheKey = () => 'sway' + amp + base;
  return m;
}

function distToSegs(x, z, segs) {
  let best = 1e9, bi = -1;
  for (let i = 0; i < segs.length; i++) {
    const s = segs[i];
    const dx = s[2] - s[0], dz = s[3] - s[1];
    const L = dx * dx + dz * dz || 1;
    let t = ((x - s[0]) * dx + (z - s[1]) * dz) / L; t = t < 0 ? 0 : t > 1 ? 1 : t;
    const px = s[0] + dx * t - x, pz = s[1] + dz * t - z;
    const d = px * px + pz * pz;
    if (d < best) { best = d; bi = i; }
  }
  return [Math.sqrt(best), bi];
}

// spatial hash for segments → fast distance queries
class SegIndex {
  constructor(segs, cell = 8) {
    this.segs = segs; this.cell = cell; this.map = new Map();
    segs.forEach((s, i) => {
      const x0 = Math.floor(Math.min(s[0], s[2]) / cell) - 1, x1 = Math.floor(Math.max(s[0], s[2]) / cell) + 1;
      const z0 = Math.floor(Math.min(s[1], s[3]) / cell) - 1, z1 = Math.floor(Math.max(s[1], s[3]) / cell) + 1;
      for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
        const k = x * 4096 + z; if (!this.map.has(k)) this.map.set(k, []); this.map.get(k).push(s);
      }
    });
  }
  dist(x, z, max = 8) {
    const list = this.map.get(Math.floor(x / this.cell) * 4096 + Math.floor(z / this.cell));
    if (!list) return max;
    return Math.min(max, distToSegs(x, z, list)[0]);
  }
}

function polySegs(pts) { const s = []; for (let i = 1; i < pts.length; i++) s.push([pts[i - 1].x, pts[i - 1].y, pts[i].x, pts[i].y]); return s; }

export function buildWorld(POIS) {
  const R = rng(20261207);
  const scene = new THREE.Scene();
  const center = new THREE.Vector2(0, 0);

  // ---------------- river (passes beside the watermill, tangential to the village) ----------------
  const mill = POIS.find(p => p.kind === 'watermill');
  let anchor, uDir;
  if (mill) { anchor = new THREE.Vector2(mill.pos[0], mill.pos[1]); uDir = anchor.clone().normalize(); if (!isFinite(uDir.x)) uDir.set(1, 0); }
  else { anchor = new THREE.Vector2(50, 20); uDir = anchor.clone().normalize(); }
  const millOff = 6.2;
  const rAnchor = anchor.clone().addScaledVector(uDir, mill ? millOff : 0);
  const tDir = new THREE.Vector2(-uDir.y, uDir.x);
  const riverPts = [];
  for (let s = -190; s <= 190; s += 3) {
    const bend = Math.sin(s * 0.03) * 5 * smooth(0, 25, Math.abs(s)) + fbm(s * 0.02, 3.3) * 7 * smooth(10, 40, Math.abs(s));
    // bend outward away from village as we go far
    const away = smooth(20, 120, Math.abs(s)) * Math.abs(s) * 0.12;
    riverPts.push(rAnchor.clone().addScaledVector(tDir, s).addScaledVector(uDir, bend + away));
  }
  const riverSegs = polySegs(riverPts);
  const riverIdx = new SegIndex(riverSegs, 10);

  // ---------------- road network (Prim MST from origin) ----------------
  const nodes = [{ x: 0, z: 0, id: 'origin' }, ...POIS.map(p => ({ x: p.pos[0], z: p.pos[1], id: p.id }))];
  const inTree = [0], edges = [];
  const rest = new Set(nodes.map((_, i) => i).slice(1));
  while (rest.size) {
    let best = null;
    for (const i of inTree) for (const j of rest) {
      const d = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].z - nodes[j].z);
      if (!best || d < best.d) best = { i, j, d };
    }
    edges.push(best); inTree.push(best.j); rest.delete(best.j);
  }
  // one road leaving the village towards the hills (opposite the river)
  const exitDir = uDir.clone().negate().rotateAround(center, 0.5);
  const roads = [];
  const mkRoad = (a, b, wig = 1) => {
    const A = new THREE.Vector2(a.x, a.z), B = new THREE.Vector2(b.x, b.z);
    const d = A.distanceTo(B); const n = new THREE.Vector2(-(B.y - A.y), B.x - A.x).normalize();
    const mid1 = A.clone().lerp(B, 0.33).addScaledVector(n, (R() - 0.5) * d * 0.18 * wig);
    const mid2 = A.clone().lerp(B, 0.66).addScaledVector(n, (R() - 0.5) * d * 0.18 * wig);
    const curve = new THREE.SplineCurve([A, mid1, mid2, B]);
    return curve.getSpacedPoints(Math.max(4, Math.ceil(d / 1.4)));
  };
  for (const e of edges) roads.push(mkRoad(nodes[e.i], nodes[e.j]));
  roads.push(mkRoad({ x: 0, z: 0 }, { x: exitDir.x * 175, z: exitDir.y * 175 }, 0.6));
  const roadSegs = roads.flatMap(polySegs);
  const roadIdx = new SegIndex(roadSegs, 8);

  // ---------------- height function ----------------
  const poiFlat = POIS.map(p => {
    const x = p.pos[0], z = p.pos[1];
    return { x, z, r: Math.max(5, p.radius || 6), h: fbm(x * 0.02, z * 0.02) * 1.3 };
  });
  function baseH(x, z) {
    const r = Math.hypot(x, z);
    let h = fbm(x * 0.02, z * 0.02) * 1.3 + noise2(x * 0.08, z * 0.08) * 0.15;
    h += smooth(50, 125, r) * (12 + 12 * fbm(x * 0.012 + 7, z * 0.012 - 3, 3)) + smooth(110, 170, r) * 12;
    for (const p of poiFlat) {
      const d = Math.hypot(x - p.x, z - p.z);
      const w = 1 - smooth(p.r * 0.7, p.r * 1.5, d);
      if (w > 0) h = lerp(h, p.h, w);
    }
    const w0 = 1 - smooth(5, 14, r); h = lerp(h, fbm(0, 0) * 1.3, w0);
    return h;
  }
  function rawH(x, z) {
    let h = baseH(x, z);
    const d = riverIdx.dist(x, z, 12);
    h -= (1 - smooth(1.6, 5.2, d)) * 1.7;
    return h;
  }

  // heightfield grid
  const G = N + 1, hf = new Float32Array(G * G);
  for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) hf[j * G + i] = rawH(-SIZE / 2 + i * CELL, -SIZE / 2 + j * CELL);
  function H(x, z) {
    const gx = clamp((x + SIZE / 2) / CELL, 0, N - 0.0001), gz = clamp((z + SIZE / 2) / CELL, 0, N - 0.0001);
    const i = Math.floor(gx), j = Math.floor(gz), fx = gx - i, fz = gz - j;
    const a = hf[j * G + i], b = hf[j * G + i + 1], c = hf[(j + 1) * G + i], d = hf[(j + 1) * G + i + 1];
    return fx + fz < 1 ? a + (b - a) * fx + (c - a) * fz : d + (c - d) * (1 - fx) + (b - d) * (1 - fz);
  }

  // ---------------- terrain mesh ----------------
  {
    const triCount = N * N * 2;
    const pos = new Float32Array(triCount * 9), col = new Float32Array(triCount * 9);
    const C = (h) => new THREE.Color(h);
    const grassA = C('#8db150'), grassB = C('#a3bd5c'), grassC = C('#77a047'), forest = C('#4d7436'), dirt = C('#b0905f'), mud = C('#6f7a45');
    const fields = ['#d6bf72', '#8f6e4d', '#a9c565', '#c7ae6e', '#6e9a44', '#b9c97a', '#9c7b56'].map(C);
    const tmp = new THREE.Color();
    let o = 0;
    const put = (x, z, c) => { pos[o] = x; pos[o + 1] = hf[Math.round((z + SIZE / 2) / CELL) * G + Math.round((x + SIZE / 2) / CELL)]; pos[o + 2] = z; col[o] = c.r; col[o + 1] = c.g; col[o + 2] = c.b; o += 3; };
    const fa = 0.45, ca = Math.cos(fa), sa = Math.sin(fa);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x0 = -SIZE / 2 + i * CELL, z0 = -SIZE / 2 + j * CELL, x1 = x0 + CELL, z1 = z0 + CELL;
      for (let t = 0; t < 2; t++) {
        const cx = t ? x0 + CELL * 0.66 : x0 + CELL * 0.33, cz = t ? z0 + CELL * 0.66 : z0 + CELL * 0.33;
        const r = Math.hypot(cx, cz);
        const h = H(cx, cz);
        const slope = Math.abs(H(cx + 1, cz) - H(cx - 1, cz)) + Math.abs(H(cx, cz + 1) - H(cx, cz - 1));
        const n = fbm(cx * 0.05, cz * 0.05);
        tmp.copy(grassA).lerp(n > 0 ? grassB : grassC, Math.abs(n) * 1.6);
        // patchwork fields on the gentle outer ring
        const fx = cx * ca - cz * sa, fz = cx * sa + cz * ca;
        const pid = Math.floor(fx / 9) * 131 + Math.floor(fz / 22) * 71;
        const fieldZone = smooth(46, 60, r) * (1 - smooth(120, 135, r)) * (slope < 1.6 ? 1 : 0);
        if (fieldZone > 0.5 && (Math.abs(Math.sin(pid * 12.9898) * 43758.5) % 1) > 0.3) {
          const fc = fields[Math.floor(Math.abs(Math.sin(pid * 78.233) * 9631.7) % fields.length)];
          tmp.lerp(fc, 0.85);
        }
        tmp.lerp(forest, smooth(95, 150, r) * smooth(-0.1, 0.4, fbm(cx * 0.03 + 9, cz * 0.03)) * 0.9 + smooth(150, 175, r) * 0.6);
        const rd = roadIdx.dist(cx, cz, 6);
        if (rd < 2.6) tmp.lerp(dirt, (1 - smooth(1.2, 2.6, rd)) * 0.55);
        const wd = riverIdx.dist(cx, cz, 10);
        if (wd < 6) tmp.lerp(mud, (1 - smooth(2, 6, wd)) * 0.6);
        const j2 = 1 + (Math.sin((cx * 91.7 + cz * 47.3)) * 0.5) * 0.06;
        tmp.multiplyScalar(j2 * (0.97 + h * 0.003));
        if (t === 0) { put(x0, z0, tmp); put(x0, z1, tmp); put(x1, z0, tmp); }
        else { put(x1, z0, tmp); put(x0, z1, tmp); put(x1, z1, tmp); }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.95 });
    const terrain = new THREE.Mesh(geo, mat); terrain.receiveShadow = true; terrain.name = 'terrain';
    scene.add(terrain);
  }

  // ---------------- roads ----------------
  {
    const k = { pos: [], col: [] };
    const cMid = new THREE.Color('#c4a273'), cEdge = new THREE.Color('#a4865c');
    const W = [-1.25, -0.75, 0.75, 1.25];
    for (const pts of roads) {
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i];
        const dir = new THREE.Vector2(b.x - a.x, b.y - a.y).normalize();
        const na = i > 1 ? new THREE.Vector2(b.x - pts[i - 2].x, b.y - pts[i - 2].y).normalize() : dir;
        const nb = i < pts.length - 1 ? new THREE.Vector2(pts[i + 1].x - a.x, pts[i + 1].y - a.y).normalize() : dir;
        const pa = new THREE.Vector2(-na.y, na.x), pb = new THREE.Vector2(-nb.y, nb.x);
        for (let s = 0; s < 3; s++) {
          const w0 = W[s], w1 = W[s + 1];
          const c = s === 1 ? cMid : cEdge;
          const v = [
            [a.x + pa.x * w0, a.y + pa.y * w0], [a.x + pa.x * w1, a.y + pa.y * w1],
            [b.x + pb.x * w0, b.y + pb.y * w0], [b.x + pb.x * w1, b.y + pb.y * w1]
          ];
          const hy = (p) => Math.max(H(p[0], p[1]), baseH(p[0], p[1]) - 0.35) + 0.07;
          for (const idx of [0, 2, 1, 1, 2, 3]) { const p = v[idx]; k.pos.push(p[0], hy(p), p[1]); k.col.push(c.r, c.g, c.b); }
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(k.pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(k.col, 3));
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    m.receiveShadow = true; scene.add(m);
  }

  // ---------------- river water + bridges ----------------
  const flecks = [];
  {
    const pos = [], wuv = [];
    const halfW = 2.7; let sAcc = 0;
    for (let i = 1; i < riverPts.length; i++) {
      const a = riverPts[i - 1], b = riverPts[i];
      const d = new THREE.Vector2(b.x - a.x, b.y - a.y).normalize(); const p = new THREE.Vector2(-d.y, d.x);
      const pp = i > 1 ? (() => { const d2 = new THREE.Vector2(a.x - riverPts[i - 2].x, a.y - riverPts[i - 2].y).normalize(); return new THREE.Vector2(-d2.y, d2.x); })() : p;
      const wy = (x, z) => baseH(x, z) - 0.6;
      const v = [[a.x + pp.x * halfW, a.y + pp.y * halfW], [a.x - pp.x * halfW, a.y - pp.y * halfW], [b.x + p.x * halfW, b.y + p.y * halfW], [b.x - p.x * halfW, b.y - p.y * halfW]];
      const ya = wy(a.x, a.y), yb = wy(b.x, b.y), sl = Math.hypot(b.x - a.x, b.y - a.y);
      for (const idx of [0, 2, 1, 1, 2, 3]) { const q = v[idx]; pos.push(q[0], idx < 2 ? ya : yb, q[1]); wuv.push(sAcc + (idx < 2 ? 0 : sl), idx % 2); }
      sAcc += sl;
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('wuv', new THREE.Float32BufferAttribute(wuv, 2)); geo.computeVertexNormals();
    const wmat = new THREE.MeshStandardMaterial({ color: '#6a9ab4', roughness: 0.25, metalness: 0.0, transparent: true, opacity: 0.92 });
    wmat.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = uTime;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 wuv; varying vec2 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = wuv;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTime; varying vec2 vW;')
        .replace('#include <color_fragment>', `#include <color_fragment>
        { float e = abs(vW.y - 0.5) * 2.0; float s = vW.x * 0.35 - uTime * 0.9;
          float r = sin(s * 3.1 + sin(vW.y * 11.0 + vW.x * 0.2) * 2.0) * sin(s * 1.7 - vW.y * 5.0);
          float streak = smoothstep(0.55, 0.95, r) * (1.0 - e);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.30, 0.42, 0.36), smoothstep(0.55, 1.0, e) * 0.6);
          diffuseColor.rgb += vec3(0.85, 0.92, 0.95) * streak * 0.18; }`);
    };
    wmat.customProgramCacheKey = () => 'river';
    const water = new THREE.Mesh(geo, wmat);
    water.receiveShadow = true; scene.add(water);
    // foam flecks drifting downstream
    const fg = new THREE.PlaneGeometry(0.9, 0.18); fg.rotateX(-Math.PI / 2);
    const fm = new THREE.InstancedMesh(fg, new THREE.MeshBasicMaterial({ color: '#e9f3f6', transparent: true, opacity: 0.7, fog: true }), 90);
    for (let i = 0; i < 90; i++) flecks.push({ s: R() * (riverPts.length - 1), off: (R() - 0.5) * 3.6, sp: 2 + R() * 2 });
    fm.userData.update = (dt) => {
      const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3();
      flecks.forEach((f, i) => {
        f.s += dt * f.sp / 3; if (f.s >= riverPts.length - 1) f.s -= riverPts.length - 1;
        const k = Math.floor(f.s), t = f.s - k, a = riverPts[k], b = riverPts[k + 1];
        const dx = b.x - a.x, dz = b.y - a.y, L = Math.hypot(dx, dz);
        const x = a.x + dx * t - dz / L * f.off, z = a.y + dz * t + dx / L * f.off;
        p.set(x, baseH(x, z) - 0.55, z); q.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, Math.atan2(-dz, dx));
        m4.compose(p, q, sc); fm.setMatrixAt(i, m4);
      });
      fm.instanceMatrix.needsUpdate = true;
    };
    fm.frustumCulled = false;
    scene.add(fm); scene.userData.flecks = fm;

    // bridges where roads cross the river
    const bk = new Kit(5);
    for (const pts of roads) for (let i = 1; i < pts.length; i++) {
      const a = pts[i], d = riverIdx.dist(a.x, a.y, 10);
      if (d < 1.2) {
        const b = pts[i - 1]; const ang = Math.atan2(-(a.y - b.y), a.x - b.x);
        const y = baseH(a.x, a.y) - 0.15;
        const K = new Kit(i); K.jitter = 0.08;
        for (let s = -3; s <= 3; s++) K.boxc(0.55, 0.14, 3.0, s % 2 ? '#8a6b48' : '#7a5c3c', s * 0.6, 0, 0);
        for (const side of [-1.45, 1.45]) { K.boxc(4.4, 0.12, 0.14, '#6e5236', 0, 0.75, side); for (const px of [-2, 0, 2]) K.boxc(0.14, 0.8, 0.14, '#6e5236', px, 0.35, side); }
        const g = K.geometry(); g.rotateY(ang); g.translate(a.x, y, a.y); bk.parts.push(g);
        i += 6;
      }
    }
    if (bk.parts.length) scene.add(bk.mesh());
  }

  // ---------------- vegetation ----------------
  const blocked = (x, z, poiPad = 4) => {
    if (Math.hypot(x, z) < 9) return true;
    if (roadIdx.dist(x, z, 6) < 2.8) return true;
    if (riverIdx.dist(x, z, 8) < 4.5) return true;
    for (const p of POIS) if (Math.hypot(x - p.pos[0], z - p.pos[1]) < (p.radius || 6) + poiPad) return true;
    return false;
  };

  // spruce
  const spruceK = new Kit(3); spruceK.jitter = 0.06;
  spruceK.cyl(0.22, 0.3, 1.2, 5, '#5b3f2a');
  spruceK.cone(1.9, 2.6, 7, '#2f5a36', 0, 0.9); spruceK.cone(1.5, 2.3, 7, '#356640', 0, 2.2); spruceK.cone(1.05, 2.0, 7, '#3c7046', 0, 3.4); spruceK.cone(0.6, 1.5, 6, '#437a4c', 0, 4.5);
  const spruceGeo = spruceK.geometry();
  const fruitK = new Kit(4); fruitK.jitter = 0.07;
  fruitK.cyl(0.18, 0.26, 1.5, 5, '#6b4a30');
  fruitK.sphere(1.35, '#6f9e3e', 0, 2.3, 0, 1, 0.85, 1); fruitK.sphere(0.95, '#7fae48', 0.55, 2.9, 0.3, 1, 0.9, 1); fruitK.sphere(0.8, '#76a643', -0.6, 2.6, -0.4);
  for (let i = 0; i < 7; i++) { const a = i * 0.9; fruitK.sphere(0.13, i % 3 ? '#c8352b' : '#e0b43a', Math.cos(a) * 1.2, 2.0 + (i % 3) * 0.35, Math.sin(a) * 1.15); }
  const fruitGeo = fruitK.geometry();

  const spr = [], frt = [];
  for (let i = 0; i < 4200 && spr.length < 900; i++) {
    const a = R() * Math.PI * 2, r = 20 + Math.sqrt(R()) * 150;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    const dens = smooth(48, 110, r) * smooth(-0.25, 0.25, fbm(x * 0.025 + 9, z * 0.025)) + (r < 48 ? 0.06 : 0);
    if (R() > dens) continue;
    if (blocked(x, z)) continue;
    spr.push([x, z, 0.8 + R() * 0.9]);
  }
  for (const p of POIS) {
    if (!['house', 'loom_house', 'well', 'watermill', 'gate'].includes(p.kind)) continue;
    for (let k = 0; k < 4; k++) {
      const a = R() * Math.PI * 2, r = (p.radius || 6) + 5 + R() * 8;
      const x = p.pos[0] + Math.cos(a) * r, z = p.pos[1] + Math.sin(a) * r;
      if (!blocked(x, z, 2)) frt.push([x, z, 0.8 + R() * 0.45]);
    }
  }
  for (let i = 0; i < 400 && frt.length < 60; i++) {
    const a = R() * Math.PI * 2, r = 16 + R() * 40, x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (!blocked(x, z, 3) && R() < 0.4) frt.push([x, z, 0.75 + R() * 0.4]);
  }
  const placeInst = (geo, list, tint, mat = Kit.mat()) => {
    const im = new THREE.InstancedMesh(geo, mat, list.length);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
    list.forEach(([x, z, s], i) => {
      q.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, R() * 6.28);
      m4.compose(new THREE.Vector3(x, H(x, z) - 0.1, z), q, new THREE.Vector3(s, s * (0.9 + R() * 0.3), s));
      im.setMatrixAt(i, m4); c.setScalar(1).offsetHSL(0, 0, (R() - 0.5) * tint); im.setColorAt(i, c);
    });
    im.castShadow = true; im.receiveShadow = true; scene.add(im); return im;
  };
  placeInst(spruceGeo, spr, 0.12, swayMat({ vertexColors: true, flatShading: true, roughness: 0.9 }, 0.018, 1.2)); placeInst(fruitGeo, frt, 0.1, swayMat({ vertexColors: true, flatShading: true, roughness: 0.85 }, 0.03, 1.4));

  // grass tufts (one instanced draw, sway in the vertex shader)
  {
    const pos = [], col = [], cb = new THREE.Color('#6f8f3c'), ct = new THREE.Color('#c3cf78');
    for (let b = 0; b < 4; b++) {
      const a = b / 4 * Math.PI + 0.3, dx = Math.cos(a) * 0.07, dz = Math.sin(a) * 0.07, lean = (b - 1.5) * 0.1, h = 0.32 + (b % 2) * 0.14;
      pos.push(-dx, 0, -dz, dx, 0, dz, lean * 2, h, lean); col.push(cb.r, cb.g, cb.b, cb.r, cb.g, cb.b, ct.r, ct.g, ct.b);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    const list = [];
    for (let i = 0; i < 12000 && list.length < 2600; i++) {
      const a = R() * Math.PI * 2, r = 10 + Math.sqrt(R()) * 85, x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (fbm(x * 0.06 + 3, z * 0.06) < -0.05) continue;
      if (roadIdx.dist(x, z, 6) < 1.8 || riverIdx.dist(x, z, 8) < 3.2) continue;
      let near = false; for (const p of POIS) if (Math.hypot(x - p.pos[0], z - p.pos[1]) < (p.radius || 6) - 1) near = true;
      if (!near) list.push([x, z, 0.7 + R() * 0.7]);
    }
    const gm = swayMat({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }, 0.25, 0.0);
    const im = new THREE.InstancedMesh(g, gm, list.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
    list.forEach(([x, z, s], i) => { q.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, R() * 6.28); m4.compose(new THREE.Vector3(x, H(x, z) - 0.02, z), q, new THREE.Vector3(s, s, s)); im.setMatrixAt(i, m4); });
    im.receiveShadow = true; scene.add(im);
  }

  // haystacks
  {
    const k = new Kit(9); k.jitter = 0.05;
    k.cyl(0.05, 0.05, 4.2, 4, '#5e4630'); k.cyl(1.35, 1.5, 1.4, 9, '#c9a85b'); k.cone(1.36, 2.2, 9, '#d4b468', 0, 1.4); k.cone(0.4, 0.5, 6, '#a98a4a', 0, 3.3);
    const geo = k.geometry(); const list = [];
    for (let i = 0; i < 900 && list.length < 42; i++) {
      const a = R() * Math.PI * 2, r = 46 + R() * 60, x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (blocked(x, z, 4) || fbm(x * 0.04, z * 0.04) < 0.05) continue;
      list.push([x, z, 0.6 + R() * 0.3]);
    }
    placeInst(geo, list, 0.08);
  }

  // fences along village lanes (vertical-plank „uluci")
  {
    const k = new Kit(11); k.jitter = 0.1;
    const L = 1.6;
    k.boxc(0.16, 1.15, 0.16, '#6f5639', 0, 0.58, 0);
    k.boxc(L, 0.08, 0.06, '#7d6142', L / 2, 0.35, 0); k.boxc(L, 0.08, 0.06, '#7d6142', L / 2, 0.85, 0);
    for (let p = 0; p < 4; p++) { const px = 0.2 + p * 0.4; k.boxc(0.22, 1.0, 0.04, '#9a7d58', px, 0.5, 0.05); k.cone(0.11, 0.18, 4, '#9a7d58', px, 1.0, 0.05, Math.PI / 4); }
    const geo = k.geometry(); const tr = [];
    for (const pts of roads) {
      let run = 0, side = R() < 0.5 ? 1 : -1;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i];
        const r = Math.hypot(a.x, a.y); if (r > 58 || r < 10) { run = 0; continue; }
        if (run <= 0) { if (R() < 0.08) { run = 6 + Math.floor(R() * 10); side = R() < 0.5 ? 1 : -1; } else continue; }
        run--;
        const dx = b.x - a.x, dz = b.y - a.y, len = Math.hypot(dx, dz);
        const nx = -dz / len * 2.3 * side, nz = dx / len * 2.3 * side;
        const x = a.x + nx, z = a.y + nz;
        if (blocked(x, z, 1) && roadIdx.dist(x, z, 6) < 1.8) { run = 0; continue; }
        let near = false; for (const p of POIS) if (Math.hypot(x - p.pos[0], z - p.pos[1]) < (p.radius || 6) * 0.8) near = true;
        if (near) continue;
        tr.push([x, z, Math.atan2(-dz, dx), len / L]);
      }
    }
    const im = new THREE.InstancedMesh(geo, Kit.mat(), tr.length);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
    tr.forEach(([x, z, ang, s], i) => { q.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, ang); m4.compose(new THREE.Vector3(x, H(x, z), z), q, new THREE.Vector3(s, 1, 1)); im.setMatrixAt(i, m4); });
    im.castShadow = true; im.receiveShadow = true; scene.add(im);
  }

  // flowers + stones (tiny instanced bits of colour)
  {
    const fg = new THREE.IcosahedronGeometry(0.09, 0);
    const n = 260, im = new THREE.InstancedMesh(fg, new THREE.MeshStandardMaterial({ roughness: 0.8, flatShading: true }), n);
    const pal = ['#c8412f', '#e6c75a', '#f4efe2', '#f4efe2', '#f4efe2', '#9aa7cf'].map(c => new THREE.Color(c));
    const m4 = new THREE.Matrix4(); let i = 0;
    while (i < n) {
      // flowers cluster in little meadows around the houses
      const P = POIS[Math.floor(R() * POIS.length)], a = Math.floor(R() * 5) * 1.25 + R() * 0.35, r = (P.radius || 6) + 2.5 + R() * 5;
      const x = P.pos[0] + Math.cos(a) * r + (R() - 0.5) * 1.2, z = P.pos[1] + Math.sin(a) * r + (R() - 0.5) * 1.2;
      if (roadIdx.dist(x, z, 6) < 1.6 || riverIdx.dist(x, z, 8) < 3.5) continue;
      m4.makeScale(0.7, 0.7, 0.7).setPosition(x, H(x, z) + 0.35, z); im.setMatrixAt(i, m4); im.setColorAt(i, pal[Math.floor(R() * pal.length)]); i++;
    }
    scene.add(im);
    const sg = new THREE.DodecahedronGeometry(0.5, 0);
    const st = new THREE.InstancedMesh(sg, new THREE.MeshStandardMaterial({ color: '#9b978d', roughness: 1, flatShading: true }), 70);
    for (let j = 0; j < 70; j++) {
      const ri = Math.floor(R() * riverPts.length); const p = riverPts[ri];
      const x = p.x + (R() - 0.5) * 9, z = p.y + (R() - 0.5) * 9, s = 0.4 + R();
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(R() * 3, R() * 3, R() * 3));
      m4.compose(new THREE.Vector3(x, H(x, z), z), q, new THREE.Vector3(s, s * 0.6, s)); st.setMatrixAt(j, m4);
    }
    st.castShadow = true; scene.add(st);
  }

  // distant mountains ring
  {
    const segs = 96, pos = [];
    const ring = (a, r, h) => [Math.cos(a) * r, h, Math.sin(a) * r];
    for (let i = 0; i < segs; i++) {
      const a0 = i / segs * Math.PI * 2, a1 = (i + 1) / segs * Math.PI * 2;
      const pk = (a) => 38 + 34 * (fbm(Math.cos(a) * 3 + 11, Math.sin(a) * 3, 3) + 0.5) + 14 * Math.abs(noise2(a * 9, 2));
      const p0 = ring(a0, 300, -5), p1 = ring(a1, 300, -5), t0 = ring(a0, 260, pk(a0)), t1 = ring(a1, 260, pk(a1));
      pos.push(...p0, ...t0, ...p1, ...p1, ...t0, ...t1);
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#a9b6ae', side: THREE.DoubleSide, fog: false }));
    scene.add(m);
  }

  // ---------------- sky (gradient + drifting soft clouds, one draw) + golden-hour light ----------------
  const SUN = new THREE.Vector3(0.7, 0.4, 0.5).normalize();   // low, warm, from behind the default chase view
  const horizon = new THREE.Color('#ecd8b8');
  const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 24, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color('#6a93c2') }, mid: { value: new THREE.Color('#b9cfe0') }, bot: { value: horizon.clone() }, sunDir: { value: SUN }, uTime },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position.z = gl_Position.w * 0.99995; }',
    fragmentShader: `varying vec3 vP; uniform vec3 top, mid, bot, sunDir; uniform float uTime;
      float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hs(i), hs(i + vec2(1, 0)), f.x), mix(hs(i + vec2(0, 1)), hs(i + vec2(1, 1)), f.x), f.y); }
      float fb(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * vn(p); p = p * 2.03 + 7.1; a *= 0.5; } return s; }
      void main(){ vec3 d = normalize(vP); float h = d.y;
        vec3 c = mix(bot, mid, smoothstep(0.0, 0.1, h)); c = mix(c, top, smoothstep(0.12, 0.7, h));
        float s = max(dot(d, sunDir), 0.0);
        c += vec3(1.0, 0.78, 0.5) * (pow(s, 600.0) * 1.4 + pow(s, 10.0) * 0.22 + pow(s, 3.0) * 0.06);
        if (h > 0.0) {
          vec2 uv = d.xz / (h + 0.18) * 1.3 + vec2(uTime * 0.012, uTime * 0.004);
          float n = fb(uv); float cl = smoothstep(0.5, 0.76, n) * smoothstep(0.0, 0.07, h);
          float lit = fb(uv + sunDir.xz * 0.12);
          vec3 cc = mix(vec3(1.0, 0.95, 0.88), vec3(0.86, 0.80, 0.78), smoothstep(0.45, 0.8, lit));
          cc += vec3(1.0, 0.8, 0.55) * pow(s, 6.0) * 0.35;
          c = mix(c, cc, cl * 0.85);
        }
        if (h < 0.0) c = bot; gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`
  }));
  sky.renderOrder = -1; sky.frustumCulled = false; scene.add(sky);
  scene.fog = new THREE.Fog(horizon, 95, 330);
  scene.background = horizon;

  const hemi = new THREE.HemisphereLight('#c4d6ea', '#7f6a48', 1.0); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#ffd6a0', 3.0);
  const sunOffset = SUN.clone().multiplyScalar(90);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera; sc.left = -55; sc.right = 55; sc.top = 55; sc.bottom = -55; sc.near = 10; sc.far = 240;
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04;
  scene.add(sun, sun.target);

  // a few swallows circling over the village (one instanced draw, wings flap in the shader)
  const birds = (() => {
    const pos = [0, 0, 0.35, -0.9, 0.05, -0.05, 0, 0, -0.2, 0, 0, 0.35, 0, 0, -0.2, 0.9, 0.05, -0.05];
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
    const m = new THREE.MeshBasicMaterial({ color: '#4d433b', side: THREE.DoubleSide });
    m.onBeforeCompile = (sh) => { sh.uniforms.uTime = uTime;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y += abs(position.x) * sin(uTime * 9.0 + float(gl_InstanceID) * 1.7) * 0.8;'); };
    m.customProgramCacheKey = () => 'birds';
    const n = 11, im = new THREE.InstancedMesh(g, m, n); im.frustumCulled = false; scene.add(im);
    const list = Array.from({ length: n }, (_, i) => ({ r: 22 + R() * 40, h: 36 + R() * 10, w: (0.12 + R() * 0.12) * (i % 3 ? 1 : -1), p: R() * 6.28, cx: (R() - 0.5) * 30, cz: (R() - 0.5) * 30, s: 0.55 + R() * 0.3 }));
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3();
    return (t) => { list.forEach((b, i) => { const a = b.p + t * b.w; v.set(b.cx + Math.cos(a) * b.r, b.h + Math.sin(t * 0.5 + i) * 1.5, b.cz + Math.sin(a) * b.r);
      q.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, -a + (b.w > 0 ? Math.PI : 0)); sc.setScalar(b.s); m4.compose(v, q, sc); im.setMatrixAt(i, m4); }); im.instanceMatrix.needsUpdate = true; };
  })();

  function update(dt, t, focus) {
    uTime.value = t;
    // shadow camera follows focus, snapped to texels to avoid shimmering
    const snap = 110 / sun.shadow.mapSize.x;
    const fx = Math.round(focus.x / snap) * snap, fz = Math.round(focus.z / snap) * snap;
    sun.target.position.set(fx, 0, fz); sun.position.set(fx + sunOffset.x, sunOffset.y, fz + sunOffset.z);
    sky.position.set(focus.x, 0, focus.z);
    fmUpdate(dt); birds(t);
  }
  const fmUpdate = scene.userData.flecks.userData.update;

  return { scene, H, update, sun, roads, riverPts, roadSegs, horizon, setShadowSize(s) { sun.shadow.mapSize.set(s, s); } };
}
