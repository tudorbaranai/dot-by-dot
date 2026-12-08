// Comenzi: Meniu (SELECT / flag 32) cu navigare din controller, legenda controllerului,
// indicii contextuale, indicatorul de mod și de pix, secțiunea „Pix” din Setări.
// Tot ce ține de „ce apăs?” stă aici; main.js doar trimite butoanele și starea pe fiecare cadru.
import { $ } from './ui.js';
import { PEN_DOWN, penDownSetting } from './stitch.js';

const INK = '#8e1515';   // culoarea urmei pixului (trails.js)
const NAV_SEL = 'button, input[type=checkbox], input[type=radio], input[type=range]';

// ------------------------------------------------------------------ legenda: ce face fiecare buton
// b = id-urile din desen (SVG); k = tasta echivalentă în simulator
const LEGEND = {
  drive: {
    lead: 'Conduci mașina. Butoanele mișcă mașina reală (sau pe cea din sat, în simulator).',
    rows: [
      { b: ['r2'], g: 'R2', t: 'Accelerează — cu cât apeși mai tare, cu atât merge mai repede', k: 'W / ↑' },
      { b: ['l2'], g: 'L2', t: 'Frână; ținut după oprire = mers înapoi', k: 'S / ↓' },
      { b: ['ls'], g: 'Stick stânga', t: 'Virează (doar cât timp mașina merge)', k: 'A / D' },
      { b: ['rs'], g: 'Stick dreapta', t: 'Merge în lături, fără să se întoarcă', k: '—' },
      { b: ['cross'], g: '✕', t: 'Ține apăsat ca să desenezi: pixul coboară și lasă o linie roșie (pe hârtie și în sat)', k: 'E (pornit/oprit)' },
      { b: ['square'], g: '□', t: 'Frână de mână — derapaj', k: 'Spațiu' },
      { b: ['triangle'], g: '△', t: 'Claxon', k: 'H' },
      { b: ['circle'], g: '○', t: 'Închide fereastra locului · oprește cusutul', k: 'Esc' },
      { b: ['up'], g: 'Săgeată sus', t: 'Unde e următorul loc?', k: 'N' },
      { b: ['l1', 'r1'], g: 'L1 / R1', t: 'Schimbă camera', k: 'C' },
      { b: ['select'], g: 'SELECT', t: 'Oprește condusul → controllerul lucrează în aplicație (Meniu)', k: 'M' },
      { b: ['start'], g: 'START', t: 'La fel ca SELECT: oprește condusul → Meniu', k: '—' },
      { b: ['r3'], g: 'Apasă stick-ul drept', t: 'Poziția mașinii revine la 0 (reset)', k: 'buton ⊕' },
      { b: ['r2', 'l2'], g: 'R2 + L2', t: 'Pe loc: ține R2 și L2, apoi lasă L2 — pornire în forță', k: '—' },
    ],
  },
  menu: {
    lead: 'Meniu: mașina stă pe loc. Controllerul mută selecția (inelul albastru) prin aplicație.',
    rows: [
      { b: ['dpad', 'ls'], g: 'Săgeți / stick stânga', t: 'Mută selecția sus, jos, stânga, dreapta', k: 'Săgeți / WASD' },
      { b: ['cross'], g: '✕', t: 'Alege — apasă butonul selectat', k: 'Enter / Spațiu' },
      { b: ['circle'], g: '○', t: 'Înapoi: închide fereastra · oprește cusutul', k: 'Esc' },
      { b: ['triangle'], g: '△', t: 'Coase motivul locului deschis', k: '—' },
      { b: ['l1', 'r1'], g: 'L1 / R1', t: 'Schimbă panoul: Ia ta · Setări · închis', k: 'Q / E' },
      { b: ['square'], g: '□', t: 'Arată această fereastră cu comenzi', k: '?' },
      { b: ['select'], g: 'SELECT', t: 'Înapoi la condus', k: 'M' },
      { b: ['start'], g: 'START', t: 'Pornește condusul (la fel ca SELECT)', k: '—' },
      { b: ['r3'], g: 'Apasă stick-ul drept', t: 'Poziția mașinii revine la 0 (reset)', k: '—' },
    ],
    foot: 'În fereastra „Coase”: ◀ ▶ alege mărimea, ✕ începe, ○ oprește.',
  },
};

// DualShock 2, desenat simplu (viewBox 400×250)
const PAD_SVG = `
<svg class="ds2" viewBox="0 0 400 250" role="img" aria-label="Desenul controllerului PS2 cu butoanele folosite evidențiate">
  <g class="b" data-b="l2"><rect x="72" y="18" width="64" height="16" rx="6"/><text x="104" y="30">L2</text></g>
  <g class="b" data-b="l1"><rect x="70" y="36" width="68" height="15" rx="6"/><text x="104" y="47.5">L1</text></g>
  <g class="b" data-b="r2"><rect x="264" y="18" width="64" height="16" rx="6"/><text x="296" y="30">R2</text></g>
  <g class="b" data-b="r1"><rect x="262" y="36" width="68" height="15" rx="6"/><text x="296" y="47.5">R1</text></g>
  <path class="body" d="M120 50 C150 43 250 43 280 50 C330 49 362 70 372 110 C386 160 392 205 362 222 C338 234 318 214 300 188 C290 172 270 166 250 166 L150 166 C130 166 110 172 100 188 C82 214 62 234 38 222 C8 205 14 160 28 110 C38 70 70 49 120 50 Z"/>
  <g class="b" data-b="dpad">
    <g data-b="up" class="b sub"><path d="M93 82 h14 v17 l-7 6 l-7 -6 z"/></g>
    <g data-b="down" class="b sub"><path d="M93 128 h-0 v-17 l7 -6 l7 6 v17 z"/></g>
    <g data-b="left" class="b sub"><path d="M77 98 v14 h17 l6 -7 l-6 -7 z"/></g>
    <g data-b="right" class="b sub"><path d="M123 98 v14 h-17 l-6 -7 l6 -7 z"/></g>
  </g>
  <g class="b" data-b="select"><rect x="162" y="100" width="22" height="9" rx="4.5"/><text class="sm" x="173" y="122">SELECT</text></g>
  <g class="b" data-b="start"><path d="M218 99 l14 6 l-14 6 z"/><text class="sm" x="226" y="122">START</text></g>
  <g class="b face" data-b="triangle"><circle cx="300" cy="80" r="12"/><path class="sym" d="M300 73 l6.5 11 h-13 z" stroke="#3fae73"/></g>
  <g class="b face" data-b="circle"><circle cx="325" cy="105" r="12"/><circle class="sym" cx="325" cy="105" r="6" stroke="#e0524a"/></g>
  <g class="b face" data-b="cross"><circle cx="300" cy="130" r="12"/><path class="sym" d="M295 125 l10 10 M305 125 l-10 10" stroke="#4f7fd9"/></g>
  <g class="b face" data-b="square"><circle cx="275" cy="105" r="12"/><rect class="sym" x="269.5" y="99.5" width="11" height="11" stroke="#d36fb0"/></g>
  <g class="b stick" data-b="ls"><circle cx="152" cy="150" r="22"/><circle class="cap" cx="152" cy="150" r="14"/></g>
  <g class="b stick" data-b="rs"><g data-b="r3" class="b sub"><circle cx="248" cy="150" r="22"/><circle class="cap" cx="248" cy="150" r="14"/></g></g>
  <text class="sm lbl" x="152" y="186">stick stânga</text>
  <text class="sm lbl" x="248" y="186">stick dreapta</text>
</svg>`;

const PEN_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.2-4.6L15.8 4.8a2 2 0 0 1 2.8 0l.6.6a2 2 0 0 1 0 2.8L8.6 18.8z"/><path d="M13.5 7l3.5 3.5"/></svg>';

export class Controls {
  /** deps: { S, store, speaker, link, input, stitch, POIS, pose, toast, started(), start(), hideCard(), telFlags(), real() } */
  constructor(deps) {
    this.d = deps;
    this.localMenu = false;          // Meniu pornit din browser (simulator: SELECT pe gamepad / M)
    this.carMenu = false;            // flag 32 de la mașină
    this.carPending = null;          // { val, until } — răspuns imediat la `@B select` până vine telemetria
    this.device = matchMedia('(pointer: coarse)').matches ? 'touch' : 'key';   // ultimul dispozitiv folosit: pad | key | touch
    this.hintsOn = deps.store.get('hints', true);
    this.legendTab = 'drive';
    this.wasMenu = false; this.hintT = 0; this.lastMode = ''; this.lastPen = -1; this.legendAuto = false; this.flags = 0;
    this.build();
    this.bindKeys();
    this.bindPen();
  }

  // ================================================================ DOM
  build() {
    const S = this.d.S;
    // pastile de stare: mod + pix
    const status = $('status');
    status.insertAdjacentHTML('afterend', `
      <div class="glass pill mode-pill" id="modePill" role="status" aria-live="polite" aria-label="Mod: Condus"><span class="mdot" aria-hidden="true"></span><span id="modeText">Condus</span></div>
      <div class="glass pill pen-pill" id="penPill" role="status" aria-live="polite" aria-label="Pix sus — nu desenează">${PEN_SVG}<span class="pen-ink" style="background:${INK}" aria-hidden="true"></span><span id="penText">Pix sus</span></div>`);
    // butonul „Comenzi”
    $('btnSettings').insertAdjacentHTML('afterend', `
      <button class="glass icon-btn" id="btnHelp" aria-label="Comenzi — ce face fiecare buton al controllerului" title="Comenzi (?)">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 9h11c2.2 0 3.5 1.6 3.9 4l.6 3.6c.3 1.9-1.9 3-3.2 1.6L16 15H8l-2.8 3.2c-1.3 1.4-3.5.3-3.2-1.6L2.6 13C3 10.6 4.3 9 6.5 9z"/><path d="M7.5 11.2v3M6 12.7h3"/><circle cx="16.5" cy="11.8" r=".9" class="fill"/><circle cx="18" cy="13.6" r=".9" class="fill"/></svg>
      </button>`);
    // bannerul de Meniu, indiciile, legenda
    document.body.insertAdjacentHTML('beforeend', `
      <div class="menu-banner" id="menuBanner" role="status" aria-live="polite" hidden>
        <b>Meniu</b><span class="mb-sep" aria-hidden="true">—</span><span>mașina e oprită</span><span class="mb-sep" aria-hidden="true">·</span><span id="menuBannerKey">START sau SELECT pentru a conduce</span>
      </div>
      <div class="hint-bar" id="hintBar" aria-hidden="true" hidden><span class="hint glass" id="hintText"></span></div>
      <section class="glass legend" id="legend" role="dialog" aria-modal="true" aria-labelledby="legendTitle" hidden>
        <div class="sheet-head">
          <div><h2 id="legendTitle">Comenzi</h2><div class="sheet-sub">Controllerul PS2 · tasta din simulator în dreapta</div></div>
          <button class="icon-close" id="legendClose" aria-label="Închide comenzile">×</button>
        </div>
        <div class="lg-tabs" role="tablist" aria-label="Modul controllerului">
          <button role="tab" id="lgTabDrive" aria-selected="true" aria-controls="lgPanel">Condus</button>
          <button role="tab" id="lgTabMenu" aria-selected="false" aria-controls="lgPanel" tabindex="-1">Meniu</button>
        </div>
        <div id="lgPanel" role="tabpanel" aria-labelledby="lgTabDrive">
          <p class="lg-lead" id="lgLead"></p>
          <div class="lg-body">
            <div class="lg-pad">${PAD_SVG}</div>
            <ul class="lg-list" id="lgList"></ul>
          </div>
          <p class="lg-foot" id="lgFoot"></p>
        </div>
        <div class="card-actions"><button class="btn primary" id="legendOk">Am înțeles</button><span class="lg-switch" id="lgSwitch">START sau SELECT schimbă între Condus și Meniu</span></div>
      </section>`);
    // pe ecranul de start
    $('startBunici').insertAdjacentHTML('afterend', '<button class="chip" id="startHelp">Comenzi</button>');
    // setare: indicii pe ecran
    $('optPad').closest('label').insertAdjacentHTML('afterend', `
      <label class="row"><span><b>Indicii pe ecran</b><small>Ce să apeși, jos pe ecran</small></span><input type="checkbox" role="switch" id="optHints"${this.hintsOn ? ' checked' : ''}></label>`);
    $('optHints').addEventListener('change', (e) => { this.hintsOn = e.target.checked; this.d.store.set('hints', this.hintsOn); });

    $('btnHelp').addEventListener('click', () => this.toggleLegend());
    $('startHelp').addEventListener('click', () => this.openLegend());
    $('legendClose').addEventListener('click', () => this.closeLegend());
    $('legendOk').addEventListener('click', () => this.closeLegend());
    $('lgTabDrive').addEventListener('click', () => this.setLegendTab('drive'));
    $('lgTabMenu').addEventListener('click', () => this.setLegendTab('menu'));
    $('legend').addEventListener('keydown', (e) => this.legendKeys(e));
    // evidențiere în desen la trecerea peste un rând
    $('lgList').addEventListener('pointerover', (e) => this.hiPad(e.target.closest('li')?.dataset.b));
    $('lgList').addEventListener('pointerleave', () => this.hiPad(''));
    $('lgList').addEventListener('focusin', (e) => this.hiPad(e.target.closest('li')?.dataset.b));
    this.renderLegend();

    // pixul de pe ecranul tactil devine un comutator clar
    const vp = $('vpPen');
    if (vp) vp.addEventListener('click', () => vp.classList.toggle('on', vp.getAttribute('aria-pressed') === 'true'));

    // inelul de focus urmează focusul (și când vine din Tab / mouse)
    document.addEventListener('focusin', (e) => this.ring(e.target));
    document.addEventListener('focusout', () => setTimeout(() => { if (!document.activeElement || document.activeElement === document.body) this.ring(null); }, 0));
    // ultimul dispozitiv folosit (pentru textul indiciilor)
    addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') this.device = 'touch'; }, true);
    addEventListener('gamepadconnected', () => { this.device = 'pad'; });
    void S;
  }

  // ================================================================ stare
  get menu() {
    const p = this.carPending;
    const car = p && performance.now() < p.until ? p.val : this.carMenu;
    return this.localMenu || car;
  }
  get legendOpen() { return !$('legend').hidden; }

  setLocalMenu(v) {
    this.localMenu = v;
    if (!v && this.carMenu && !this.d.real()) this.carMenu = false;
  }
  toggleMenu(src) {
    if (src === 'car') {
      // mașina comută singură (flag 32); arătăm imediat schimbarea, telemetria confirmă
      this.carPending = { val: !this.menu, until: performance.now() + 900 };
      if (this.localMenu && !this.carPending.val) this.localMenu = false;
    } else this.setLocalMenu(!this.menu);
    this.applyMenu();
  }

  applyMenu() {
    const m = this.menu;
    if (m === this.wasMenu) return;
    this.wasMenu = m;
    document.body.classList.toggle('menu-mode', m);
    $('menuBanner').hidden = !m;
    this.d.input.keys.clear(); this.d.input.menu = m;
    if (m) {
      this.say('Meniu. Mașina e oprită. Săgețile mută selecția, X alege, cerc înapoi. START sau SELECT pentru a conduce.');
      this.focus(this.defaultTarget());
    } else {
      this.ring(null);
      const a = document.activeElement;
      if (a && a !== document.body && !a.closest('.sheet, #legend, #stitchSheet')) a.blur();
      $('scene').focus?.();
      this.say('Condus.');
    }
  }

  // ================================================================ butoane (`@B` de la mașină, gamepad, tastatură)
  /** @returns true dacă butonul a fost folosit aici (main.js nu-l mai tratează) */
  button(name, src = 'car') {
    if (src !== 'key') this.device = 'pad';
    const d = this.d;
    if (!d.started()) {
      if (name === 'select') { this.toggleMenu(src); return true; }
      if (this.legendOpen) return this.navButton(name);
      if (this.menu) return this.navButton(name);
      if (name === 'cross' || name === 'start') { d.start(); return true; }
      return false;
    }
    if (name === 'select') { this.toggleMenu(src); return true; }
    if (name === 'start') return false;                       // START = condus pornit/oprit, pe mașină
    if (this.legendOpen) {
      if (['circle', 'l1', 'r1', 'up', 'down', 'left', 'right', 'square'].includes(name) || (this.menu && name === 'cross')) return this.navButton(name);
      return false;                                           // în Condus X/□/△ rămân la volan
    }
    if (this.menu) return this.navButton(name);
    // Condus: doar ○ are un rol în interfață (nu se bate cu butoanele de condus)
    if (name === 'circle') {
      if (d.stitch.active) { d.stitch.stop(); return true; }
      if (!$('stitchSheet').hidden) { d.stitch.close(); return true; }
      if (!$('card').hidden) { d.hideCard(); return true; }
    }
    return false;
  }

  navButton(name) {
    const d = this.d;
    switch (name) {
      case 'up': case 'down': case 'left': case 'right': this.move(name); return true;
      case 'cross': this.activate(); return true;
      case 'circle': this.back(); return true;
      case 'square': this.toggleLegend(); return true;
      case 'triangle': this.sew(); return true;
      case 'l1': case 'r1':
        if (this.legendOpen) { this.setLegendTab(this.legendTab === 'drive' ? 'menu' : 'drive', true); return true; }
        if (d.started()) this.cyclePanel(name === 'r1' ? 1 : -1);
        return true;
      case 'r3': case 'l3': return false;                      // R3 = reset poziție (main.js)
      default: return true;
    }
  }

  back() {
    const d = this.d;
    if (this.legendOpen) return this.closeLegend();
    if (d.stitch.active) return d.stitch.stop();
    if (!$('stitchSheet').hidden) { d.stitch.close(); return this.focusSoon(); }
    for (const id of ['settings', 'iaPanel']) if (!$(id).hidden) { $(id).hidden = true; return this.focusSoon(); }
    if (!$('card').hidden) { d.hideCard(); return this.focusSoon(); }
    this.say('Nimic de închis. START sau SELECT pentru a conduce.');
  }

  sew() {
    if (!$('card').hidden && !$('cardSew').hidden) { $('cardSew').click(); return; }
    if (!$('iaPanel').hidden) {
      const li = document.activeElement?.closest?.('#motifList li');
      const b = li?.querySelector('.sew') || $('motifList').querySelector('.sew');
      if (b) { b.click(); return; }
    }
    this.d.toast('Deschide un loc descoperit ca să-i coși motivul');
    this.say('Deschide un loc descoperit ca să-i coși motivul.');
  }

  cyclePanel(dir) {
    const order = ['', 'iaPanel', 'settings'];
    const cur = !$('iaPanel').hidden ? 1 : !$('settings').hidden ? 2 : 0;
    const next = order[(cur + dir + 3) % 3];
    $('iaPanel').hidden = $('settings').hidden = true;
    if (next === 'iaPanel') $('btnIa').click();
    else if (next === 'settings') $('btnSettings').click();
    this.say(next === 'iaPanel' ? 'Panoul Ia ta' : next === 'settings' ? 'Setări' : 'Panouri închise');
    this.focusSoon();
  }

  // ================================================================ navigare spațială
  scope() {
    if (this.legendOpen) return $('legend');
    if (!this.d.started() && !$('start').hidden) return $('start');
    if (!$('stitchSheet').hidden) return $('stitchSheet');
    if (!$('settings').hidden) return $('settings');
    if (!$('iaPanel').hidden) return $('iaPanel');
    if (!$('card').hidden) return $('card');
    return null;   // HUD
  }
  candidates() {
    const root = this.scope();
    const els = root ? [...root.querySelectorAll(NAV_SEL)] : [...document.querySelectorAll('.hud button')];
    return els.filter(el => {
      if (el.disabled || el.closest('[hidden], #vpad')) return false;
      if (el.getAttribute('tabindex') === '-1' && el.getAttribute('role') !== 'tab') return false;
      const r = this.box(el).getBoundingClientRect();
      return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
    });
  }
  box(el) { return el?.closest?.('label.row, .seg label, .stitch-choice') || el; }
  current() {
    const a = document.activeElement;
    return a && a !== document.body && this.candidates().includes(a) ? a : null;
  }
  defaultTarget() {
    const c = this.candidates(); if (!c.length) return null;
    const pick = (...ids) => { for (const id of ids) { const e = $(id); if (e && c.includes(e)) return e; } return null; };
    return pick('legendOk', 'btnStart', 'stitchStop', 'stitchDone', 'stitchGo', 'cardSew', 'cardListen', 'btnIa') || c.find(e => e.classList.contains('sew')) || c[0];
  }
  focusSoon() { setTimeout(() => { if (this.menu || this.legendOpen) this.focus(this.current() || this.defaultTarget()); }, 60); }

  move(dir) {
    const cur = this.current();
    if (!cur) return this.focus(this.defaultTarget());
    // fereastra „Coase”: ◀ ▶ schimbă mărimea pătrățelului oriunde ai fi
    if ((dir === 'left' || dir === 'right') && !$('stitchConfirm').hidden && !$('stitchSheet').hidden && cur.name !== 'stitchCell') {
      return this.stepRadio('stitchCell', dir === 'right' ? 1 : -1);
    }
    if ((dir === 'left' || dir === 'right') && cur.type === 'range') {
      const st = +cur.step || 1; cur.value = Math.min(+cur.max, Math.max(+cur.min, +cur.value + (dir === 'right' ? st : -st)));
      cur.dispatchEvent(new Event('input', { bubbles: true })); cur.dispatchEvent(new Event('change', { bubbles: true }));
      return this.say(this.nameOf(cur));
    }
    if ((dir === 'left' || dir === 'right') && cur.getAttribute('role') === 'tab') return this.setLegendTab(this.legendTab === 'drive' ? 'menu' : 'drive', true);
    const a = this.box(cur).getBoundingClientRect();
    const ax = a.left + a.width / 2, ay = a.top + a.height / 2;
    let best = null, bs = Infinity;
    for (const el of this.candidates()) {
      if (el === cur || this.box(el) === this.box(cur)) continue;
      const r = this.box(el).getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      let main, gap, off;
      if (dir === 'down') { main = cy - ay; gap = Math.max(0, r.left - a.right, a.left - r.right); off = Math.abs(cx - ax); }
      else if (dir === 'up') { main = ay - cy; gap = Math.max(0, r.left - a.right, a.left - r.right); off = Math.abs(cx - ax); }
      else if (dir === 'right') { main = cx - ax; gap = Math.max(0, r.top - a.bottom, a.top - r.bottom); off = Math.abs(cy - ay); }
      else { main = ax - cx; gap = Math.max(0, r.top - a.bottom, a.top - r.bottom); off = Math.abs(cy - ay); }
      if (main < 4) continue;
      const s = main + gap * 3 + off * 0.3;
      if (s < bs) { bs = s; best = el; }
    }
    if (!best) { this.bump(cur); return; }
    // între butoanele radio ale aceluiași grup, mutarea și alege (ca săgețile native)
    if (best.type === 'radio' && cur.type === 'radio' && best.name === cur.name) { best.checked = true; best.dispatchEvent(new Event('change', { bubbles: true })); }
    this.focus(best);
  }
  stepRadio(name, dir) {
    const rs = [...document.querySelectorAll(`input[name=${name}]`)].filter(r => !r.closest('[hidden]'));
    const i = rs.findIndex(r => r.checked), n = rs[Math.min(rs.length - 1, Math.max(0, i + dir))];
    if (!n) return;
    n.checked = true; n.dispatchEvent(new Event('change', { bubbles: true }));
    this.flash(this.box(n));
    this.say(`Mărime ${n.value} milimetri`);
  }
  activate() {
    const el = this.current();
    if (!el) return this.focus(this.defaultTarget());
    if (el.type === 'radio') { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); this.say(this.nameOf(el)); return; }
    if (el.type === 'range') return;
    this.flash(this.box(el));
    el.click();
    if (el.type === 'checkbox') this.say(this.nameOf(el));
    this.focusSoon();
  }
  focus(el) {
    if (!el) return;
    el.focus({ preventScroll: true });
    this.box(el).scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    this.ring(el);
    this.say(this.nameOf(el));
  }
  ring(el) {
    for (const o of document.querySelectorAll('.pad-focus')) o.classList.remove('pad-focus');
    if (el && (this.menu || this.legendOpen) && el.matches?.(NAV_SEL)) this.box(el).classList.add('pad-focus');
  }
  bump(el) { const b = this.box(el); b.classList.remove('nav-bump'); void b.offsetWidth; b.classList.add('nav-bump'); }
  flash(b) { b.classList.remove('nav-press'); void b.offsetWidth; b.classList.add('nav-press'); }

  nameOf(el) {
    if (!el) return '';
    if (el.matches('input')) {
      const lab = el.closest('label');
      let t = (lab?.querySelector('b')?.textContent || lab?.textContent || el.getAttribute('aria-label') || '').trim();
      if (el.type === 'checkbox') t += el.checked ? ' — pornit' : ' — oprit';
      else if (el.type === 'radio') t += el.checked ? ' — ales' : '';
      else if (el.type === 'range') t += `: ${el.value}`;
      return t;
    }
    const txt = el.textContent.trim().replace(/\s+/g, ' ');
    return el.getAttribute('aria-label') || (txt.length > 1 ? txt : '') || el.title || txt;
  }
  shortName(el) {
    if (!el) return '';
    if (el.matches('input')) return this.nameOf(el);
    const txt = el.textContent.trim().replace(/\s+/g, ' ').replace(/\d+\/\d+$/, '').trim();
    return (txt.length > 1 && txt.length < 30 ? txt : '') || (el.title || el.getAttribute('aria-label') || txt).replace(/\s*\(.*\)$/, '').split(' — ')[0];
  }
  // anunț pentru cititoare de ecran; în modul nevăzători și rostit
  say(t) {
    if (!t) return;
    if (this.d.S.blind) this.d.speaker.say(t, { force: true, interrupt: true, remember: false });
    else { const l = $('live'); l.textContent = ''; setTimeout(() => { l.textContent = t; }, 30); }
  }

  // ================================================================ legenda
  renderLegend() {
    const L = LEGEND[this.legendTab];
    $('lgLead').textContent = L.lead;
    $('lgFoot').textContent = L.foot || 'Când condusul e oprit, controllerul lucrează în aplicație. START sau SELECT pornește condusul.';
    const ul = $('lgList'); ul.innerHTML = '';
    const used = new Set();
    for (const r of L.rows) {
      r.b.forEach(b => used.add(b));
      const li = document.createElement('li'); li.dataset.b = r.b.join(' ');
      li.innerHTML = `<span class="lg-g"></span><span class="lg-t"></span><span class="lg-k" title="Tasta în simulator"></span>`;
      li.children[0].textContent = r.g; li.children[1].textContent = r.t; li.children[2].textContent = r.k;
      if (r.k === '—') li.children[2].classList.add('none');
      li.children[2].setAttribute('aria-label', r.k === '—' ? 'fără tastă' : `tastă: ${r.k}`);
      ul.append(li);
    }
    if (used.has('dpad')) ['up', 'down', 'left', 'right'].forEach(b => used.add(b));
    if (used.has('up')) used.add('dpad');
    if (used.has('r3')) used.add('rs');
    for (const g of document.querySelectorAll('.ds2 .b')) g.classList.toggle('on', used.has(g.dataset.b));
    const tab = this.legendTab === 'drive' ? 'lgTabDrive' : 'lgTabMenu', other = this.legendTab === 'drive' ? 'lgTabMenu' : 'lgTabDrive';
    $(tab).setAttribute('aria-selected', 'true'); $(tab).tabIndex = 0;
    $(other).setAttribute('aria-selected', 'false'); $(other).tabIndex = -1;
    $('lgPanel').setAttribute('aria-labelledby', tab);
  }
  hiPad(b) {
    const set = new Set((b || '').split(' ').filter(Boolean));
    if (set.has('dpad')) ['up', 'down', 'left', 'right'].forEach(x => set.add(x));
    for (const g of document.querySelectorAll('.ds2 .b')) g.classList.toggle('hi', set.has(g.dataset.b));
  }
  setLegendTab(t, focusTab = false) {
    this.legendTab = t; this.renderLegend();
    if (focusTab) this.focus($(t === 'drive' ? 'lgTabDrive' : 'lgTabMenu'));
    this.say(`${t === 'drive' ? 'Condus' : 'Meniu'}. ${LEGEND[t].lead}`);
  }
  openLegend(tab) {
    this.legendTab = tab || (this.menu ? 'menu' : 'drive'); this.renderLegend();
    this.prevFocus = document.activeElement;
    $('legend').hidden = false; document.body.classList.add('legend-open');
    this.focus($('legendOk'));
    $('legend').scrollTop = 0;   // desenul controllerului primul (pe telefon butonul e jos)
  }
  closeLegend() {
    $('legend').hidden = true; document.body.classList.remove('legend-open'); this.d.store.set('legendSeen', true);
    this.ring(null);
    const p = this.prevFocus; this.prevFocus = null;
    if (this.menu) this.focusSoon();
    else if (p && p !== document.body && p.isConnected && !p.closest('[hidden]')) p.focus(); else $('scene').focus?.();
  }
  toggleLegend() { this.legendOpen ? this.closeLegend() : this.openLegend(); }
  legendKeys(e) {
    if (e.key === 'Tab') {   // focusul rămâne în dialog
      const f = [...$('legend').querySelectorAll('button:not([tabindex="-1"])')];
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    } else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && e.target.getAttribute('role') === 'tab') {
      e.preventDefault(); e.stopPropagation(); this.setLegendTab(this.legendTab === 'drive' ? 'menu' : 'drive', true);
    }
  }

  // ================================================================ tastatură
  bindKeys() {
    const DIR = { arrowup: 'up', arrowdown: 'down', arrowleft: 'left', arrowright: 'right', w: 'up', s: 'down', a: 'left', d: 'right' };
    addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase(), typing = e.target.closest?.('input[type=text], textarea, select');
      this.device = 'key';
      const stop = () => { e.preventDefault(); e.stopImmediatePropagation(); };
      if (typing && k !== 'escape') return;
      if (e.key === '?' || k === 'f1') { stop(); if (!e.repeat) this.toggleLegend(); return; }
      if (k === 'm' && !e.metaKey && !e.ctrlKey) { stop(); if (!e.repeat) this.button('select', 'key'); return; }
      if (this.legendOpen) {
        if (k === 'escape') { stop(); this.closeLegend(); return; }
        if (!this.menu) return;   // Tab / Enter native în dialog
      }
      if (!this.menu) {
        if (k === 'escape' && this.d.started() && this.d.stitch.active) { stop(); this.d.stitch.stop(); }
        return;
      }
      // ---- Meniu
      if (DIR[k]) { stop(); this.button(DIR[k], 'key'); return; }
      if (k === 'enter' || k === ' ') { stop(); if (!e.repeat) this.button('cross', 'key'); return; }
      if (k === 'escape' || k === 'backspace') { stop(); this.button('circle', 'key'); return; }
      if (k === 'q') { stop(); this.button('l1', 'key'); return; }
      if (k === 'e') { stop(); this.button('r1', 'key'); return; }
    }, true);
  }

  // ================================================================ Setări → Pix
  bindPen() {
    const sl = $('optPenDown'); if (!sl) return;
    const d = this.d;
    sl.value = penDownSetting();
    const val = () => $('penAngleVal').textContent = `${sl.value}° (implicit ${PEN_DOWN}°) · trage ca să vezi pixul`;
    const can = () => {
      if (!d.link.open) { $('penNote').textContent = 'Conectează mașina ca să miști pixul.'; return false; }
      if (d.stitch.active) { $('penNote').textContent = 'Nu în timpul cusutului.'; return false; }
      return true;
    };
    let last = 0, timer = 0;
    const send = () => { if (can()) { d.link.send(`$A ${sl.value}`); $('penNote').textContent = `Pixul e la ${sl.value}°.`; } };
    val();
    sl.addEventListener('input', () => {
      val();
      const now = performance.now();
      clearTimeout(timer);
      if (now - last > 70) { last = now; send(); } else timer = setTimeout(() => { last = performance.now(); send(); }, 80);
    });
    sl.addEventListener('change', () => { clearTimeout(timer); send(); });
    // pas de 1° (fereastra utilă e îngustă: câteva grade între „nu atinge” și „apasă prea tare”)
    const nudge = (dv) => { sl.value = Math.min(+sl.max, Math.max(+sl.min, +sl.value + dv)); val(); send(); };
    $('btnPenMinus').addEventListener('click', () => nudge(-1));
    $('btnPenPlus').addEventListener('click', () => nudge(1));
    $('btnPenUp').addEventListener('click', () => { if (can()) { d.link.send('$A 90'); $('penNote').textContent = 'Pixul e sus (90°).'; } });
    $('btnPenSave').addEventListener('click', () => {
      const a = Math.round(+sl.value);
      d.store.set('penDownV', a);   // cheie nouă: valorile vechi (pix înclinat) nu mai contează
      if (can()) { d.link.send(`$S 90 ${a}`); $('penNote').textContent = `Salvat: pix jos ${a}°, pix sus 90° (pe mașină și pentru „Coase”).`; }
      else $('penNote').textContent = `Salvat în aplicație: ${a}° (pentru „Coase”). Mașina nu a primit-o.`;
      d.toast(`Unghi pix jos: ${a}°`);
    });
  }

  // ================================================================ pe fiecare cadru
  frame(dt, flags, real) {
    const d = this.d, now = performance.now();
    this.flags = flags;
    if (real) { const tf = d.telFlags(); this.carMenu = !!(tf & 32) || ((tf & 4) && !(tf & 8)); }   // condus oprit + pad conectat = meniu (merge și cu firmware-ul vechi)
    else if (!d.link.open) this.carMenu = false;
    if (this.carPending && now > this.carPending.until) this.carPending = null;
    this.applyMenu();
    if (!this.legendAuto && d.started()) {
      this.legendAuto = true;
      if (!d.store.get('legendSeen', false) && !d.S.blind) setTimeout(() => { if (!this.legendOpen) this.openLegend('drive'); }, 1200);
    }
    this.hintT -= dt; if (this.hintT > 0) return; this.hintT = 0.15;
    // Meniu: dacă selecția a dispărut (fereastră închisă, card nou apărut), o mutăm pe ținta firească
    if ((this.menu || this.legendOpen) && !document.activeElement?.closest?.('input[type=text], textarea, select')) {
      if (!this.current()) { const t = this.defaultTarget(); if (t && t !== document.activeElement) this.focus(t); }
    }

    // ---- pastila de mod
    const tf = d.telFlags();
    const mode = d.stitch.active ? 'sew' : this.menu ? 'menu' : real && !(tf & 8) ? 'off' : 'drive';
    const modeKey = mode + ((tf & 64) ? 'g' : '');
    if (real) { const ph = $('optPhysical'); if (ph && document.activeElement !== ph) ph.checked = !(tf & 64); }
    if (modeKey !== this.lastMode) {
      this.lastMode = modeKey;
      let txt = { sew: 'Coase', menu: 'Meniu', off: 'Oprit', drive: 'Condus' }[mode];
      if (real && (tf & 64) && mode !== 'sew') txt += ' · doar web';
      $('modeText').textContent = txt; $('modePill').dataset.mode = mode;
      $('modePill').setAttribute('aria-label', `Mod: ${txt}`);
      $('modePill').title = { sew: 'Mașina coase un motiv', menu: 'Controllerul lucrează în aplicație; mașina e oprită', off: 'Condusul e oprit — START pornește', drive: 'Controllerul conduce mașina' }[mode];
    }
    // ---- pixul
    const pen = flags & 1 ? 1 : 0;
    if (pen !== this.lastPen) {
      this.lastPen = pen;
      $('penPill').classList.toggle('down', !!pen);
      $('penText').textContent = pen ? 'Pix jos · desenezi' : 'Pix sus';
      $('penPill').setAttribute('aria-label', pen ? 'Pix jos — desenezi cu roșu' : 'Pix sus — nu desenează');
    }
    // ---- bannerul
    $('menuBannerKey').textContent = this.device === 'key' && !real ? 'M sau SELECT pentru a conduce' : 'START sau SELECT pentru a conduce';
    // ---- indiciul
    const t = this.hintText(real, tf, flags);
    const bar = $('hintBar');
    const show = !!t && (this.hintsOn || this.menu) && d.started();
    if (show) {
      if ($('hintText').textContent !== t) $('hintText').textContent = t;
      // deasupra a ce e lipit jos (card, manete, panou pe telefon) și acoperă mijlocul ecranului
      const cx = innerWidth / 2; let top = innerHeight;
      for (const el of [$('card'), $('vpad'), ...document.querySelectorAll('.sheet')]) {
        if (!el || el.hidden) continue;
        const r = el.getBoundingClientRect();
        if (r.bottom > innerHeight - 60 && r.left < cx + 120 && r.right > cx - 120 && r.top > innerHeight * 0.25) top = Math.min(top, r.top);
      }
      bar.style.bottom = `${Math.round(innerHeight - top + (top < innerHeight ? 10 : 0))}px`;
    }
    bar.hidden = !show;
    bar.classList.toggle('sel', show && t.startsWith('Selectat'));
  }

  hintText(real, tf, flags) {
    const d = this.d;
    const dev = real || this.device === 'pad' ? 'pad' : this.device === 'touch' || (d.S.pad && this.device !== 'key') ? 'touch' : 'key';
    const P = dev === 'pad', K = dev === 'key';
    const a = document.activeElement;
    const uiFocus = a && a !== document.body && a.matches?.(NAV_SEL) && !a.closest('#vpad');
    if (this.legendOpen) return P ? 'L1/R1 schimbă Condus/Meniu · ○ închide' : 'Esc închide · ←/→ Condus/Meniu';
    if (this.menu) {
      const nm = uiFocus ? this.shortName(a) : '';
      const how = P ? '✕ alege · ○ înapoi · L1/R1 panouri' : 'Enter alege · Esc înapoi · Q/E panouri';
      return nm ? `Selectat: ${nm} · ${how}` : `Săgeți ${P ? 'sau stick' : ''} mută selecția · ${how}`.replace('  ', ' ');
    }
    if (uiFocus && a.matches(':focus-visible')) return `Selectat: ${this.shortName(a)} · Enter alege`;
    if (d.stitch.active) return P ? 'Mașina coase — ○ oprește' : dev === 'touch' ? 'Mașina coase — „Oprește” o oprește' : 'Mașina coase — Esc oprește';
    if (real && !(tf & 4)) return 'Controllerul PS2 nu e conectat la mașină — pornește-l';
    if (real && !(tf & 8) && !(tf & 32)) return 'Condusul e oprit — START pornește';
    if (flags & 1) return P ? 'Desenezi — eliberează ✕ ca să ridici pixul' : dev === 'touch' ? 'Desenezi — apasă „Desenează” ca să ridici pixul' : 'Desenezi — apasă E ca să ridici pixul';
    if (!$('card').hidden) return P ? 'SELECT ca să alegi Coase / Închide · ○ închide' : dev === 'touch' ? 'Atinge Coase sau Închide' : 'M ca să alegi Coase / Închide · Esc închide';
    if (this.insideRing()) return 'Oprește în cerc ca să descoperi';
    if (Math.abs(d.pose.speed) < 0.4) {
      if (P) return 'R2 accelerează · stick stânga virează · ține ✕ ca să desenezi · SELECT meniu';
      if (dev === 'touch') return 'Gaz accelerează · trage volanul · „Desenează” lasă urmă';
      return 'W accelerează · A/D virează · E desenează · M meniu · ? comenzi';
    }
    return '';
  }
  insideRing() {
    const { POIS, pose } = this.d;
    for (const p of POIS) {
      const tp = p.trig || p.pos, r = (p.radius || 6) + 1.5;
      if (!p._shown && Math.hypot(tp[0] - pose.x, tp[1] - pose.z) < r) return true;
    }
    return false;
  }

  /** intrarea pentru condus: în Meniu (sau cu legenda deschisă în simulator) mașina frânează până la oprire */
  driveInput(inp, sim, NO) {
    const now = performance.now(), dt = Math.min(0.1, (now - (this.lastDrive || now)) / 1000); this.lastDrive = now;
    if (!this.menu) return inp;
    // mașina din simulator frânează lin până la oprire (cea reală o oprește UNO-ul, flag 32)
    if (sim && !this.d.real()) { const k = Math.exp(-7 * dt); sim.vx *= k; sim.vy *= k; sim.yawRate *= k; }
    return { ...NO, events: inp.events };
  }
}
