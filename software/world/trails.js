// Ink (pen) ribbons, tyre skid marks and dust particles.
import * as THREE from 'three';

class Ribbon {
  constructor(scene, max, width, color, opacity = 1, minStep = 0.18) {
    this.max = max; this.w = width / 2; this.minStep = minStep; this.n = 0; this.last = null; this.lastL = null; this.lastR = null;
    this.pos = new Float32Array(max * 18);
    const g = new THREE.BufferGeometry();
    this.attr = new THREE.BufferAttribute(this.pos, 3); this.attr.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', this.attr);
    g.setDrawRange(0, 0);
    const m = new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity >= 1, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6, fog: true });
    this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 2;
    scene.add(this.mesh);
  }
  break() { this.last = null; }
  clear() { this.n = 0; this.last = null; this.mesh.geometry.setDrawRange(0, 0); }
  add(x, y, z) {
    if (!this.last) { this.last = [x, y, z]; this.lastL = this.lastR = null; return; }
    const dx = x - this.last[0], dz = z - this.last[2], d = Math.hypot(dx, dz);
    if (d < this.minStep) return;
    if (d > 6) { this.last = [x, y, z]; this.lastL = this.lastR = null; return; } // teleport → new strand
    const px = -dz / d * this.w, pz = dx / d * this.w;
    const L0 = this.lastL || [this.last[0] + px, this.last[1], this.last[2] + pz];
    const R0 = this.lastR || [this.last[0] - px, this.last[1], this.last[2] - pz];
    const L1 = [x + px, y, z + pz], R1 = [x - px, y, z - pz];
    const i = (this.n % this.max) * 18, p = this.pos;
    p.set(L0, i); p.set(R0, i + 3); p.set(L1, i + 6); p.set(L1, i + 9); p.set(R0, i + 12); p.set(R1, i + 15);
    this.attr.addUpdateRange(i, 18); this.attr.needsUpdate = true;
    this.n++; this.last = [x, y, z]; this.lastL = L1; this.lastR = R1;
    this.mesh.geometry.setDrawRange(0, Math.min(this.n, this.max) * 6);
  }
  endFrame() { this.attr.clearUpdateRanges?.(); }
}

function dotTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

export class Trails {
  constructor(scene) {
    this.ink = new Ribbon(scene, 24000, 0.34, '#8e1515', 1, 0.15);
    this.skids = [0, 1, 2, 3].map(() => new Ribbon(scene, 6000, 0.42, '#3b3127', 0.5, 0.25));
    // dust pool
    this.N = 260; this.pi = 0;
    this.p = new Float32Array(this.N * 3); this.life = new Float32Array(this.N); this.vel = new Float32Array(this.N * 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3));
    g.setAttribute('life', new THREE.BufferAttribute(this.life, 1));
    this.points = new THREE.Points(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { map: { value: dotTexture() }, color: { value: new THREE.Color('#cdb48c') }, scale: { value: 300 } },
      vertexShader: 'attribute float life; varying float vL; uniform float scale; void main(){ vL = life; vec4 mv = modelViewMatrix*vec4(position,1.0); gl_PointSize = scale * (0.6 + (1.0-life)*1.6) / -mv.z; gl_Position = projectionMatrix*mv; }',
      fragmentShader: 'uniform sampler2D map; uniform vec3 color; varying float vL; void main(){ if (vL <= 0.0) discard; vec4 t = texture2D(map, gl_PointCoord); gl_FragColor = vec4(color, t.a * vL * 0.55); }'
    }));
    this.points.frustumCulled = false; scene.add(this.points);
  }
  setPixelScale(h) { this.points.material.uniforms.scale.value = h * 0.45; }
  clear() { this.ink.clear(); this.skids.forEach(s => s.clear()); }
  puff(x, y, z, strength = 1) {
    const i = this.pi = (this.pi + 1) % this.N;
    this.p[i * 3] = x + (Math.random() - 0.5) * 0.4; this.p[i * 3 + 1] = y + 0.2; this.p[i * 3 + 2] = z + (Math.random() - 0.5) * 0.4;
    this.vel[i * 3] = (Math.random() - 0.5) * 1.2; this.vel[i * 3 + 1] = 0.6 + Math.random() * 0.9; this.vel[i * 3 + 2] = (Math.random() - 0.5) * 1.2;
    this.life[i] = Math.min(1, 0.6 + 0.4 * strength);
  }
  update(dt) {
    for (let i = 0; i < this.N; i++) {
      if (this.life[i] <= 0) continue;
      this.life[i] -= dt * 0.9;
      this.p[i * 3] += this.vel[i * 3] * dt; this.p[i * 3 + 1] += this.vel[i * 3 + 1] * dt; this.p[i * 3 + 2] += this.vel[i * 3 + 2] * dt;
      this.vel[i * 3 + 1] *= 0.97;
    }
    const g = this.points.geometry; g.attributes.position.needsUpdate = true; g.attributes.life.needsUpdate = true;
  }
  endFrame() { this.ink.endFrame(); this.skids.forEach(s => s.endFrame()); }
}
