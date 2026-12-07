// Input (keyboard, gamepad, on-screen pad) + simulated car physics in real units (mm, mrad).
export class Input {
  constructor() {
    this.keys = new Set(); this.pen = false; this.hornEdge = false; this.vp = { thr: 0, brake: 0, steer: 0, hand: false, active: false };
    this.gp = null; this.gpPrev = {}; this.lastActive = 0; this.events = [];
    addEventListener('keydown', (e) => {
      if (e.target.closest?.('input, textarea, select')) return;
      const k = e.key.toLowerCase();
      if (['w', 's', 'a', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
        if (k === ' ' && e.target.closest?.('button')) return;
        e.preventDefault(); this.keys.add(k);
      }
      if (e.repeat) return;
      if (k === 'e') this.pen = !this.pen;
      if (k === 'h') this.hornEdge = true;
    });
    addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()));
    addEventListener('blur', () => this.keys.clear());
  }
  read() {
    const K = this.keys;
    let thr = (K.has('w') || K.has('arrowup')) ? 1 : 0;
    let brake = (K.has('s') || K.has('arrowdown')) ? 1 : 0;
    let steer = ((K.has('d') || K.has('arrowright')) ? 1 : 0) - ((K.has('a') || K.has('arrowleft')) ? 1 : 0);
    let hand = K.has(' ');
    let pen = this.pen;
    // gamepad (standard mapping): R2=7, L2=6, stick axes[0], square=2, cross=0, triangle=3, select=8, start=9
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    let gpActive = false;
    for (const gp of pads) {
      if (!gp || !gp.connected) continue;
      const b = (i) => gp.buttons[i] ? gp.buttons[i].value || (gp.buttons[i].pressed ? 1 : 0) : 0;
      const ax = Math.abs(gp.axes[0] || 0) > 0.12 ? gp.axes[0] : 0;
      const r2 = b(7), l2 = b(6);
      if (r2 > 0.05 || l2 > 0.05 || ax || b(2) || b(0)) gpActive = true;
      thr = Math.max(thr, r2); brake = Math.max(brake, l2); steer = Math.abs(ax) > Math.abs(steer) ? ax : steer;
      hand = hand || b(2) > 0.5; pen = pen || b(0) > 0.5;
      const edge = (i, name) => { const p = b(i) > 0.5; if (p && !this.gpPrev[i]) this.events.push(name); this.gpPrev[i] = p; };
      // toate butoanele dau evenimente ca `@B` de la UNO (controls.js decide ce fac în Condus / Meniu)
      edge(0, 'cross'); edge(1, 'circle'); edge(2, 'square'); edge(3, 'triangle'); edge(4, 'l1'); edge(5, 'r1');
      edge(8, 'select'); edge(9, 'start'); edge(10, 'l3'); edge(11, 'r3');
      // direcții: d-pad mereu, stick stânga doar în Meniu; cu repetare când sunt ținute
      const ly = gp.axes[1] || 0, lx = gp.axes[0] || 0, now = performance.now(), m = this.menu;
      const dirs = { up: b(12) > 0.5 || (m && ly < -0.55), down: b(13) > 0.5 || (m && ly > 0.55), left: b(14) > 0.5 || (m && lx < -0.55), right: b(15) > 0.5 || (m && lx > 0.55) };
      this.rep = this.rep || {};
      for (const k in dirs) {
        if (!dirs[k]) { this.rep[k] = 0; continue; }
        if (!this.rep[k]) { this.events.push(k); this.rep[k] = now + 420; } else if (now > this.rep[k]) { this.events.push(k); this.rep[k] = now + 160; }
      }
      this.gp = gp.id;
      break;
    }
    const v = this.vp;
    if (v.active) { thr = Math.max(thr, v.thr); brake = Math.max(brake, v.brake); if (Math.abs(v.steer) > Math.abs(steer)) steer = v.steer; hand = hand || v.hand; }
    pen = pen || v.pen;
    const horn = this.hornEdge || this.events.includes('triangle'); this.hornEdge = false;
    const active = thr > 0 || brake > 0 || steer !== 0 || hand || gpActive || v.active || pen;   // pixul jos ține $J viu
    if (active) this.lastActive = performance.now();
    const ev = this.events; this.events = [];
    return { thr, brake, steer: Math.max(-1, Math.min(1, steer)), hand, pen, horn, active, events: ev };
  }
}

export class Sim {
  constructor() { this.reset(); }
  reset() { this.x = 0; this.y = 0; this.th = 0; this.vx = 0; this.vy = 0; this.yawRate = 0; this.t0 = performance.now(); }
  step(dt, inp) {
    dt = Math.min(dt, 0.05);
    const VMAX = 720, VREV = 320, ACC = 950, BRK = 1700, DRAG = 0.9;
    const fx = -Math.sin(this.th), fy = Math.cos(this.th);
    let vf = this.vx * fx + this.vy * fy;
    const lx = this.vx - fx * vf, ly = this.vy - fy * vf;
    if (!inp.hand) {
      if (inp.thr > 0) vf += ACC * inp.thr * dt * (vf < 0 ? 2 : 1);
      if (inp.brake > 0) vf -= (vf > 20 ? BRK : ACC * 0.6) * inp.brake * dt;
      if (!inp.thr && !inp.brake) vf *= Math.exp(-DRAG * dt);
      vf = Math.max(-VREV, Math.min(VMAX * Math.max(0.35, inp.thr || 1), vf));
    } else vf *= Math.exp(-0.7 * dt);
    const grip = inp.hand ? 0.9 : 11;
    const k = Math.exp(-grip * dt);
    const nlx = lx * k, nly = ly * k;
    this.vx = fx * vf + nlx; this.vy = fy * vf + nly;
    const sp = Math.hypot(this.vx, this.vy);
    const rate = 2.3 * Math.min(1, Math.abs(vf) / 260 + (inp.hand ? sp / 300 : 0)) * (inp.hand ? 1.7 : 1);
    const targetYaw = -inp.steer * rate * (vf < -5 ? -1 : 1);
    this.yawRate += (targetYaw - this.yawRate) * Math.min(1, dt * 8);
    this.th += this.yawRate * dt;
    this.x += this.vx * dt; this.y += this.vy * dt;
    // keep inside the world (soft wall at ~3.3 m)
    const r = Math.hypot(this.x, this.y), lim = this.lim || 2000;
    if (r > lim) { this.x *= lim / r; this.y *= lim / r; this.vx *= 0.3; this.vy *= 0.3; }
    this.v = vf;
    return { ms: Math.round(performance.now() - this.t0), x: this.x, y: this.y, th: this.th * 1000, v: vf, drift: inp.hand && sp > 120 };
  }
}
