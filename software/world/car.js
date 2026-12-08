// Low-poly model of the real mecanum robot + pose interpolation.
import * as THREE from 'three';
import { Kit } from './util.js';

const BLACK = '#1c1c1e', ORANGE = '#e8742a', ALU = '#b9bcc0';
export const WHEEL_R = 0.62, TRACK = 3.7, WHEEL_Z = 1.35;

function catFaceTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 160;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 256, 160);
  g.lineCap = 'round'; g.lineJoin = 'round';
  // eyes
  for (const x of [84, 172]) {
    g.fillStyle = '#ffd24a'; g.beginPath(); g.ellipse(x, 70, 24, 26, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#111'; g.beginPath(); g.ellipse(x, 72, 8, 20, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 8, 62, 5, 0, Math.PI * 2); g.fill();
  }
  // nose + mouth
  g.fillStyle = '#ff8fa3'; g.beginPath(); g.moveTo(118, 100); g.lineTo(138, 100); g.lineTo(128, 112); g.closePath(); g.fill();
  g.strokeStyle = '#f2f2f2'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(128, 112); g.lineTo(128, 120); g.quadraticCurveTo(118, 132, 106, 124); g.moveTo(128, 120); g.quadraticCurveTo(138, 132, 150, 124); g.stroke();
  // whiskers
  g.lineWidth = 3;
  for (const s of [-1, 1]) for (const k of [-1, 0, 1]) { g.beginPath(); g.moveTo(128 + s * 40, 110 + k * 6); g.lineTo(128 + s * 118, 104 + k * 16); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

function wheel(seed) {
  const g = new THREE.Group();
  const k = new Kit(seed); k.jitter = 0.03;
  k.cylc(0.42, 0.42, 0.5, 10, ALU, 0, 0, 0, 0, 0, Math.PI / 2);
  k.cylc(0.2, 0.2, 0.56, 8, '#3a3a3c', 0, 0, 0, 0, 0, Math.PI / 2);
  for (const x of [-0.27, 0.27]) k.cylc(0.56, 0.56, 0.05, 10, '#8e9194', x, 0, 0, 0, 0, Math.PI / 2);
  // angled rollers (45°)
  const n = 10;
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2;
    const geo = new THREE.CylinderGeometry(0.13, 0.13, 0.6, 6);
    geo.rotateZ(Math.PI / 2); geo.rotateY(Math.PI / 4 * (seed % 2 ? 1 : -1));
    geo.translate(0, Math.cos(a) * (WHEEL_R - 0.13), Math.sin(a) * (WHEEL_R - 0.13));
    k.add(geo, '#2b2b2d');
  }
  const m = k.mesh(); g.add(m);
  return g;
}

export function buildCar() {
  const root = new THREE.Group();      // positioned/yawed in world
  const body = new THREE.Group();      // tilt
  root.add(body);
  const k = new Kit(77); k.jitter = 0.03;
  // chassis plates
  k.boxc(2.9, 0.1, 4.0, BLACK, 0, 0.72, 0);
  k.boxc(2.7, 0.08, 3.5, BLACK, 0, 1.58, 0.1);
  // orange aluminium beams
  for (const x of [-1.2, 1.2]) k.boxc(0.24, 0.24, 4.3, ORANGE, x, 0.9, 0);
  for (const z of [-1.95, 1.95]) k.boxc(2.64, 0.24, 0.24, ORANGE, 0, 0.9, z);
  k.boxc(2.64, 0.2, 0.2, ORANGE, 0, 0.9, 0);
  for (const [x, z] of [[-1.1, -1.4], [1.1, -1.4], [-1.1, 1.5], [1.1, 1.5]]) k.cylc(0.07, 0.07, 0.75, 6, ORANGE, x, 1.17, z);
  // motors (yellow TT-style gearboxes) along each wheel
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { k.boxc(0.55, 0.38, 0.7, '#f1c232', sx * 1.35, 0.62, sz * WHEEL_Z); k.cylc(0.17, 0.17, 0.5, 8, ALU, sx * 1.35, 0.62, sz * WHEEL_Z - sz * 0.5, Math.PI / 2, 0, 0); }
  // boards on top: UNO (blue), PCA board, ESP32, battery
  k.boxc(1.3, 0.06, 0.95, '#1f6fb2', -0.45, 1.66, 0.75);
  k.boxc(0.35, 0.18, 0.4, '#bfbfbf', -0.95, 1.75, 0.45);
  k.boxc(0.8, 0.06, 0.5, '#1d3f8a', 0.55, 1.66, 0.9);
  for (let i = 0; i < 6; i++) k.boxc(0.06, 0.12, 0.06, '#111', 0.3 + i * 0.1, 1.74, 0.75);
  k.boxc(0.55, 0.05, 0.35, '#141414', 0.7, 1.66, -0.6);
  k.boxc(1.6, 0.42, 0.62, '#2b2b2d', -0.2, 0.42, -0.05); k.boxc(0.25, 0.1, 0.25, '#c0392b', 0.45, 0.68, -0.05);
  // wires
  k.boxc(0.05, 0.05, 1.2, '#c0392b', 0.2, 1.67, 0.1); k.boxc(0.05, 0.05, 1.0, '#222', 0.28, 1.67, 0.0);
  // pen holder (servo) in the centre
  k.boxc(0.5, 0.35, 0.3, '#2f6fd1', 0.42, 1.8, -0.05);
  // cat-face front plate (+ears)
  k.boxc(2.5, 1.25, 0.1, BLACK, 0, 1.25, -2.12);
  for (const s of [-1, 1]) { const g = new THREE.ConeGeometry(0.36, 0.6, 3); g.scale(1, 1, 0.25); k.add(g, BLACK, s * 0.82, 2.12, -2.12, 0, 0, s * 0.18); }
  for (const s of [-1, 1]) { const g = new THREE.ConeGeometry(0.2, 0.32, 3); g.scale(1, 1, 0.25); k.add(g, ORANGE, s * 0.8, 2.05, -2.15, 0, 0, s * 0.18); }
  const chassis = k.mesh(); body.add(chassis);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.15), new THREE.MeshStandardMaterial({ map: catFaceTexture(), transparent: true, roughness: 0.6, emissive: '#ffffff', emissiveIntensity: 0.06 }));
  face.position.set(0, 1.25, -2.18); face.rotation.y = Math.PI; body.add(face);
  // pen (moves down when pen flag set)
  const pk = new Kit(78);
  pk.cylc(0.11, 0.11, 1.5, 8, '#f4f4f4', 0, 0, 0); pk.cylc(0.12, 0.12, 0.35, 8, '#b3261e', 0, 0.7, 0); pk.cylc(0.04, 0.09, 0.2, 8, '#b3261e', 0, -0.85, 0);
  const pen = pk.mesh(); pen.position.set(0, 1.4, 0); body.add(pen);
  // wheels
  const wheels = [];
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz], i) => {
    const w = wheel(i + (sx * sz > 0 ? 1 : 0)); w.position.set(sx * (TRACK / 2), WHEEL_R, sz * WHEEL_Z); body.add(w); wheels.push({ g: w, side: sx });
  });
  root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  root.scale.setScalar(0.72);

  let penY = 1.4;
  return {
    root, wheels,
    wheelWorld(i, out) { return wheels[i].g.getWorldPosition(out); },
    update(dt, pose, H, flags) {
      root.position.set(pose.x, 0, pose.z);
      root.rotation.y = pose.yaw;
      // tilt to terrain
      const fx = -Math.sin(pose.yaw), fz = -Math.cos(pose.yaw), rx = Math.cos(pose.yaw), rz = -Math.sin(pose.yaw);
      const hc = H(pose.x, pose.z);
      const hf = H(pose.x + fx * 1.6, pose.z + fz * 1.6), hb = H(pose.x - fx * 1.6, pose.z - fz * 1.6);
      const hr = H(pose.x + rx * 1.4, pose.z + rz * 1.4), hl = H(pose.x - rx * 1.4, pose.z - rz * 1.4);
      root.position.y = Math.max(hc, (hf + hb) / 2) - 0.02;
      body.rotation.x = Math.atan2(hf - hb, 3.2); body.rotation.z = Math.atan2(hl - hr, 2.8);
      // wheel spin: left/right speeds from forward speed + yaw rate
      const om = pose.yawRate || 0;
      for (const w of wheels) {
        const v = pose.speed + (w.side < 0 ? -1 : 1) * om * TRACK / 2;
        w.g.rotation.x -= v / (WHEEL_R * 0.72) * dt;
      }
      const target = flags & 1 ? 1.05 : 1.45; penY += (target - penY) * Math.min(1, dt * 12); pen.position.y = penY;
    }
  };
}

// ---------------- telemetry interpolation ----------------
export class PoseBuffer {
  constructor() { this.buf = []; this.off = null; this.delay = 110; }
  clear() { this.buf = []; this.off = null; }
  push(ms, x, z, yaw, v, flags, now) {
    const last = this.buf[this.buf.length - 1];
    if (last && ms < last.ms - 500) this.clear();   // UNO rebooted
    if (last && ms <= last.ms) return;
    const off = now - ms;
    if (this.off === null || off < this.off) this.off = off; else this.off += (off - this.off) * 0.02;
    this.buf.push({ ms, x, z, yaw, v, flags });
    if (this.buf.length > 60) this.buf.shift();
  }
  sample(now, out) {
    const b = this.buf; if (!b.length) return false;
    const t = now - this.off - this.delay;
    let i = b.length - 1;
    while (i > 0 && b[i - 1].ms > t) i--;
    const a = b[Math.max(0, i - 1)], c = b[i];
    if (t >= c.ms || a === c) {
      // brief extrapolation along velocity, then hold
      const e = Math.min(Math.max(t - c.ms, 0), 120) / 1000;
      out.x = c.x; out.z = c.z; out.yaw = c.yaw;
      if (b.length > 1 && e > 0) { const p = b[b.length - 2], dtm = (c.ms - p.ms) / 1000 || 1; out.x += (c.x - p.x) / dtm * e; out.z += (c.z - p.z) / dtm * e; out.yaw += (c.yaw - p.yaw) / dtm * e; }
      out.flags = c.flags;
    } else {
      const k = (t - a.ms) / (c.ms - a.ms || 1);
      out.x = a.x + (c.x - a.x) * k; out.z = a.z + (c.z - a.z) * k; out.yaw = a.yaw + (c.yaw - a.yaw) * k;  // th is continuous
      out.flags = k < 0.5 ? a.flags : c.flags;
    }
    // speed + yaw rate from neighbouring samples
    if (b.length > 1) { const p = b[Math.max(0, i - 1)], q = b[i]; const d = (q.ms - p.ms) / 1000; if (d > 0 && d < 1) { out.yawRate = (q.yaw - p.yaw) / d; } else out.yawRate = 0; }
    return true;
  }
}
