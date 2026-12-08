// WebSocket link to the ESP32 bridge (CONTRACT in PLAN.md).
export class Link {
  constructor(handlers) {
    this.h = handlers; this.ws = null; this.open = false; this.retry = 1000; this.timer = null; this.lastMsg = 0;
    const q = new URLSearchParams(location.search);
    this.disabled = q.has('sim') && q.get('sim') !== '0';
    this.override = q.get('ws') || localStorage.getItem('ia.ws') || '';
  }
  url() {
    let host = this.override || location.hostname;
    if (!host) return null;
    if (/^wss?:\/\//.test(host)) return host;
    return /^[^:]+:\d+$/.test(host) ? `ws://${host}/` : `ws://${host}:81/`;
  }
  setOverride(v) { this.override = v.trim(); try { v ? localStorage.setItem('ia.ws', this.override) : localStorage.removeItem('ia.ws'); } catch {} this.reconnect(); }
  reconnect() { this.disabled = false; clearTimeout(this.timer); if (this.ws) { this.ws.onclose = null; try { this.ws.close(); } catch {} } this.ws = null; this.open = false; this.retry = 1000; this.connect(); }
  connect() {
    const u = this.url();
    if (this.disabled || !u) { this.h.status('sim'); return; }
    this.h.status('connecting');
    let ws;
    try { ws = new WebSocket(u); } catch { this.schedule(); return; }
    this.ws = ws;
    const giveUp = setTimeout(() => { if (!this.open) try { ws.close(); } catch {} }, 4000);
    ws.onopen = () => { clearTimeout(giveUp); this.open = true; this.retry = 1000; this.h.status('open'); };
    ws.onmessage = (e) => {
      this.lastMsg = performance.now();
      for (const line of String(e.data).split('\n')) {
        const l = line.trim(); if (!l) continue;
        const p = l.split(/\s+/);
        if (p[0] === '@T' && p.length >= 7) this.h.telemetry(+p[1], +p[2], +p[3], +p[4], +p[5], +p[6]);
        else if (p[0] === '@B') this.h.button(p[1]);
        else if (p[0] === '@I') this.h.info(p[1], p[2]);
        else this.h.other?.(l);
      }
    };
    ws.onclose = () => { clearTimeout(giveUp); const was = this.open; this.open = false; this.ws = null; this.h.status(was ? 'lost' : 'sim'); this.schedule(); };
    ws.onerror = () => {};
  }
  schedule() { clearTimeout(this.timer); this.timer = setTimeout(() => this.connect(), this.retry); this.retry = Math.min(this.retry * 1.6, 6000); }
  send(s) { if (this.open && this.ws?.readyState === 1) { this.ws.send(s); return true; } return false; }
}
