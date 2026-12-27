/*!
 * Liquid Tab Bar v1.0.0
 * A zero-dependency liquid-glass bottom navigation bar Web Component.
 *
 * Features
 *  - SVG backdrop-filter refraction + chromatic dispersion
 *  - Spring lens with velocity stretch and spring settle
 *  - Press and drag immediately to scrub across tabs, release to select
 *  - Tap, mouse, touch and keyboard (ArrowLeft / ArrowRight / Home / End)
 *  - Shadow DOM, self-contained styles, accent + CSS variables theming
 *
 * MIT License · https://github.com/Aries-by/liquid-tab-bar
 */
(function () {
  'use strict';

  if (typeof customElements === 'undefined') return;

  let seq = 0;

  function svgIcon(paths) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + '</svg>';
  }

  const ICONS = {
    home: svgIcon('<path d="M4.2 10.7 12 4.3l7.8 6.4V19a1.5 1.5 0 0 1-1.5 1.5h-4.2v-5.3H9.9v5.3H5.7A1.5 1.5 0 0 1 4.2 19v-8.3Z"/>'),
    car: svgIcon('<path d="M6.5 10.4 7.8 7a2.3 2.3 0 0 1 2.2-1.4h4a2.3 2.3 0 0 1 2.2 1.4l1.3 3.4"/><rect x="3.4" y="10.3" width="17.2" height="6.9" rx="2.5"/><circle cx="7.2" cy="17.2" r="1.55"/><circle cx="16.8" cy="17.2" r="1.55"/><path d="M6.3 13.6h2.1M15.6 13.6h2.1"/>'),
    status: svgIcon('<rect x="3" y="5" width="18" height="13.5" rx="3"/><path d="M6.5 12h3l1.6-3.2 2.5 6.2 1.6-3h2.3"/>'),
    route: svgIcon('<circle cx="5" cy="18" r="2.2"/><circle cx="19" cy="6" r="2.2"/><path d="M7.2 18H13a4 4 0 0 0 0-8h-2a4 4 0 0 1 0-4h5.8"/>'),
    user: svgIcon('<circle cx="12" cy="8.2" r="3.8"/><path d="M4.8 20c.7-3.8 3.5-5.7 7.2-5.7s6.5 1.9 7.2 5.7"/>'),
    compass: svgIcon('<circle cx="12" cy="12" r="8.7"/><path d="m15.4 8.6-1.9 4.9-4.9 1.9 1.9-4.9 4.9-1.9Z"/>'),
    message: svgIcon('<path d="M5 5.5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8.2L6 20.2v-2.7H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z"/>'),
    bell: svgIcon('<path d="M6 16.5V11a6 6 0 1 1 12 0v5.5l1.5 2H4.5l1.5-2Z"/><path d="M10 20a2.2 2.2 0 0 0 4 0"/>'),
    dot: svgIcon('<circle cx="12" cy="12" r="5.5"/>')
  };

  const CSS = `
:host{
  --ltb-accent:#0b80f1;
  --ltb-text:#3d5068;
  --ltb-height:68px;
  --ltb-lens-h:54px;
  --ltb-radius:30px;
  --ltb-side:16px;
  --ltb-bottom:22px;
  --ltb-cols:4;

  position:absolute;
  left:var(--ltb-side);
  right:var(--ltb-side);
  bottom:var(--ltb-bottom);
  height:var(--ltb-height);
  z-index:40;
  display:block;
  touch-action:none;
  -webkit-user-select:none;
  user-select:none;
  -webkit-touch-callout:none;
  -webkit-tap-highlight-color:transparent;
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","PingFang SC","HarmonyOS Sans SC","MiSans","Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;
}
:host([hidden]){display:none}
*{box-sizing:border-box}

.bar{
  position:absolute;
  inset:0;
  display:grid;
  grid-template-columns:repeat(var(--ltb-cols),minmax(0,1fr));
  align-items:center;
  padding:6px;
  border-radius:var(--ltb-radius);
  background:transparent;
  box-shadow:none;
  border:0;
  touch-action:none;
}
.bar.scrubbing{cursor:grabbing}
.bar.scrubbing .tab{cursor:grabbing}

/* outer hairline + drop shadow; never put backdrop-filter on .bar */
.bar::before{
  content:"";
  position:absolute;
  inset:0;
  border-radius:var(--ltb-radius);
  z-index:3;
  pointer-events:none;
  border:1px solid rgba(255,255,255,.82);
  box-shadow:0 0 0 .5px rgba(128,164,204,.36),0 18px 38px rgba(42,78,120,.22),0 4px 10px rgba(42,78,120,.09);
}

/* glass bar background. JS cuts a pill-shaped hole at the lens position. */
.bg{
  position:absolute;
  inset:0;
  border-radius:var(--ltb-radius);
  z-index:0;
  pointer-events:none;
  background:linear-gradient(180deg,rgba(255,255,255,.62) 0%,rgba(240,247,255,.44) 54%,rgba(229,240,252,.54) 100%);
  border:1px solid rgba(255,255,255,.88);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.98),inset 0 -1px 1px rgba(255,255,255,.55),inset 0 0 18px rgba(255,255,255,.4);
  -webkit-backdrop-filter:blur(16px) saturate(160%);
  backdrop-filter:blur(16px) saturate(160%);
  -webkit-backdrop-filter:url(#__BAR__);
  backdrop-filter:url(#__BAR__);
}

/* moving refractive lens */
.lens{
  position:absolute;
  left:0;
  top:calc((var(--ltb-height) - var(--ltb-lens-h)) / 2);
  height:var(--ltb-lens-h);
  width:88px;
  border-radius:calc(var(--ltb-lens-h) / 2);
  z-index:1;
  pointer-events:none;
  background:linear-gradient(180deg,rgba(255,255,255,.5) 0%,rgba(255,255,255,.34) 48%,rgba(255,255,255,.42) 100%);
  -webkit-backdrop-filter:blur(1.6px) saturate(180%) brightness(1.06);
  backdrop-filter:blur(1.6px) saturate(180%) brightness(1.06);
  -webkit-backdrop-filter:url(#__LENS__);
  backdrop-filter:url(#__LENS__);
  box-shadow:
    inset 0 1.5px 1.2px rgba(255,255,255,.98),
    inset 0 -1.5px 2.5px rgba(255,255,255,.58),
    inset 1px 0 2px rgba(255,255,255,.5),
    inset 0 0 0 1px rgba(255,255,255,.85),
    0 0 0 .75px rgba(96,138,186,.22),
    0 8px 16px rgba(24,68,124,.2),0 1px 2px rgba(24,68,124,.14);
  will-change:transform;
  transform:translate3d(0,0,0);
  transform-origin:50% 50%;
  transition:box-shadow .22s;
}
.bar.scrubbing .lens{
  box-shadow:
    inset 0 1.5px 1.2px rgba(255,255,255,.99),
    inset 0 -1.5px 2.5px rgba(255,255,255,.6),
    inset 1px 0 2px rgba(255,255,255,.55),
    inset 0 0 0 1px rgba(255,255,255,.92),
    0 0 0 1px rgba(96,138,186,.3),
    0 12px 24px rgba(24,68,124,.26),0 2px 4px rgba(24,68,124,.16);
}
.lens::after{
  content:"";
  position:absolute;
  left:9%;
  right:9%;
  top:2px;
  height:44%;
  border-radius:999px;
  pointer-events:none;
  background:linear-gradient(180deg,rgba(255,255,255,.6) 0%,rgba(255,255,255,.16) 55%,rgba(255,255,255,0) 100%);
  opacity:.72;
}

.tab{
  position:relative;
  z-index:2;
  height:calc(var(--ltb-height) - 12px);
  min-width:0;
  margin:0;
  padding:0;
  border:0;
  border-radius:calc(var(--ltb-radius) - 6px);
  background:transparent;
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  gap:2px;
  color:var(--ltb-text);
  font:600 10.5px/1.2 inherit;
  letter-spacing:.01em;
  cursor:pointer;
  touch-action:none;
  outline:none;
  transition:color .24s;
  -webkit-appearance:none;
  appearance:none;
}
.tab:focus-visible{outline:2px solid var(--ltb-accent);outline-offset:-4px}
.tab .ic{
  width:22px;
  height:22px;
  display:flex;
  align-items:center;
  justify-content:center;
  pointer-events:none;
  transition:transform .32s cubic-bezier(.2,.9,.28,1.3);
}
.tab .ic svg{display:block;width:100%;height:100%;stroke-width:1.85}
.tab .lb{
  max-width:100%;
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
  pointer-events:none;
}
.tab.active{color:var(--ltb-accent)}
.tab.active .ic{transform:translateY(-.5px) scale(1.04)}
.tab.active .ic svg{stroke-width:2.1}

.defs{position:absolute;width:0;height:0;overflow:hidden;pointer-events:none}

@media (max-width:520px){
  :host{
    --ltb-side:10px;
    --ltb-bottom:calc(12px + env(safe-area-inset-bottom, 0px));
  }
}
`;

  function buildMarkup(uid) {
    const lensId = 'ltbLens-' + uid;
    const barId = 'ltbBar-' + uid;
    const css = CSS.replace(/__LENS__/g, lensId).replace(/__BAR__/g, barId);
    return `
<style>${css}</style>
<svg class="defs" width="0" height="0" aria-hidden="true" focusable="false">
  <defs>
    <filter id="${lensId}" x="-20%" y="-35%" width="140%" height="170%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.014 0.07" numOctaves="2" seed="9" result="noise"/>
      <feGaussianBlur in="noise" stdDeviation="1.1" result="softNoise"/>
      <feDisplacementMap in="SourceGraphic" in2="softNoise" scale="22" xChannelSelector="R" yChannelSelector="G" result="warp"/>
      <feGaussianBlur in="warp" stdDeviation="1.4" result="soft"/>
      <feColorMatrix in="soft" type="saturate" values="1.3" result="sat"/>
      <feComponentTransfer in="sat" result="lit">
        <feFuncR type="linear" slope="1.03" intercept="0.016"/>
        <feFuncG type="linear" slope="1.03" intercept="0.016"/>
        <feFuncB type="linear" slope="1.03" intercept="0.016"/>
      </feComponentTransfer>
      <feColorMatrix in="lit" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="rc"/>
      <feOffset in="rc" dx="0.75" dy="0" result="ro"/>
      <feColorMatrix in="lit" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="gc"/>
      <feColorMatrix in="lit" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="bc"/>
      <feOffset in="bc" dx="-0.75" dy="0" result="bo"/>
      <feBlend in="ro" in2="gc" mode="screen" result="rg"/>
      <feBlend in="rg" in2="bo" mode="screen" result="rgb"/>
      <feComposite in="rgb" in2="lit" operator="in"/>
    </filter>
    <filter id="${barId}" x="-8%" y="-40%" width="116%" height="180%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.006 0.035" numOctaves="2" seed="5" result="barNoise"/>
      <feGaussianBlur in="barNoise" stdDeviation="2" result="barSoft"/>
      <feDisplacementMap in="SourceGraphic" in2="barSoft" scale="10" xChannelSelector="R" yChannelSelector="G" result="barWarp"/>
      <feGaussianBlur in="barWarp" stdDeviation="8" result="barBlur"/>
      <feColorMatrix in="barBlur" type="saturate" values="1.55" result="barSat"/>
      <feComponentTransfer in="barSat">
        <feFuncR type="linear" slope="1.04" intercept="0.018"/>
        <feFuncG type="linear" slope="1.04" intercept="0.018"/>
        <feFuncB type="linear" slope="1.04" intercept="0.018"/>
      </feComponentTransfer>
    </filter>
  </defs>
</svg>
<nav class="bar" role="tablist" aria-label="主导航">
  <span class="bg" aria-hidden="true"></span>
  <span class="lens" aria-hidden="true"></span>
</nav>`;
  }

  function roundedRectPath(x, y, w, h, r) {
    r = Math.max(0, Math.min(r, Math.min(w, h) / 2));
    return 'M' + (x + r) + ' ' + y +
      'H' + (x + w - r) +
      'A' + r + ' ' + r + ' 0 0 1 ' + (x + w) + ' ' + (y + r) +
      'V' + (y + h - r) +
      'A' + r + ' ' + r + ' 0 0 1 ' + (x + w - r) + ' ' + (y + h) +
      'H' + (x + r) +
      'A' + r + ' ' + r + ' 0 0 1 ' + x + ' ' + (y + h - r) +
      'V' + (y + r) +
      'A' + r + ' ' + r + ' 0 0 1 ' + (x + r) + ' ' + y + 'Z';
  }

  class LiquidTabBar extends HTMLElement {
    static get observedAttributes() { return ['active', 'accent']; }

    constructor() {
      super();
      const uid = ++seq;
      this.attachShadow({ mode: 'open' });
      this.shadowRoot.innerHTML = buildMarkup(uid);

      this._bar = this.shadowRoot.querySelector('.bar');
      this._bg = this.shadowRoot.querySelector('.bg');
      this._lensEl = this.shadowRoot.querySelector('.lens');

      this._items = [];
      this._active = this.getAttribute('active') || '';
      this._tabs = [];
      this._barLeft = 0;
      this._baseCenter = 0;
      this._minTarget = 0;
      this._maxTarget = 0;
      this._scrubbing = false;
      this._candidate = null;
      this._pointerId = null;
      this._startX = 0;
      this._blockClick = false;
      this._blockTimer = 0;
      this._resizeObserver = null;

      this._lens = { x: 0, v: 0, target: 0, raf: 0, last: 0, ready: false, w: 88, scrub: false, lift: 0 };

      this._onTick = this._tick.bind(this);
      this._onPointerDown = this._onPointerDown.bind(this);
      this._onPointerMove = this._onPointerMove.bind(this);
      this._onPointerUp = this._onPointerUp.bind(this);
      this._onPointerCancel = this._onPointerCancel.bind(this);
      this._onWindowBlur = this._onWindowBlur.bind(this);
      this._onResize = this._onResize.bind(this);
      this._onClickCapture = this._onClickCapture.bind(this);
      this._onClick = this._onClick.bind(this);
      this._onKeyDown = this._onKeyDown.bind(this);

      this._bar.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      this._bar.addEventListener('pointerdown', this._onPointerDown);
      this._bar.addEventListener('click', this._onClickCapture, true);
      this._bar.addEventListener('click', this._onClick);
      this._bar.addEventListener('keydown', this._onKeyDown);
    }

    /* ---------- public API ---------- */

    get items() { return this._items; }

    set items(list) {
      this._items = Array.isArray(list) ? list.filter(function (it) { return it && it.id !== undefined; }).map(function (it) {
        return {
          id: String(it.id),
          label: it.label === undefined ? '' : String(it.label),
          icon: it.icon || ICONS.dot,
          ariaLabel: it.ariaLabel || undefined
        };
      }) : [];
      this._scrubbing = false;
      this._candidate = null;
      this._bar.classList.remove('scrubbing');
      this._renderTabs();
      if (!this._items.some((it) => it.id === this._active)) {
        this._active = this._items.length ? this._items[0].id : '';
      }
      this._syncTabs();
      if (this._active && this.getAttribute('active') !== this._active) {
        this.setAttribute('active', this._active);
      }
      requestAnimationFrame(() => this._updateLens(true));
    }

    get active() { return this._active; }

    set active(id) {
      if (id === null || id === undefined) return;
      this._select(String(id), { emit: false, instant: false });
    }

    get accent() { return this.getAttribute('accent') || ''; }

    set accent(value) {
      if (value === null || value === undefined || value === '') this.removeAttribute('accent');
      else this.setAttribute('accent', String(value));
    }

    /** Select a tab programmatically. */
    select(id, options) {
      const opts = options || {};
      return this._select(String(id), { emit: opts.emit !== false, instant: opts.instant === true });
    }

    /* ---------- lifecycle ---------- */

    connectedCallback() {
      this._applyAccent();

      if (typeof ResizeObserver !== 'undefined') {
        this._resizeObserver = new ResizeObserver(this._onResize);
        this._resizeObserver.observe(this);
      }
      window.addEventListener('resize', this._onResize);
      window.addEventListener('pointermove', this._onPointerMove, { passive: false });
      window.addEventListener('pointerup', this._onPointerUp);
      window.addEventListener('pointercancel', this._onPointerCancel);
      window.addEventListener('blur', this._onWindowBlur);

      if (!this._bar.querySelector('.tab') && this._items.length) this._renderTabs();
      this._syncTabs();
      requestAnimationFrame(() => this._updateLens(true));
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => this._updateLens(true)).catch(function () {});
      }
    }

    disconnectedCallback() {
      if (this._resizeObserver) {
        this._resizeObserver.disconnect();
        this._resizeObserver = null;
      }
      window.removeEventListener('resize', this._onResize);
      window.removeEventListener('pointermove', this._onPointerMove);
      window.removeEventListener('pointerup', this._onPointerUp);
      window.removeEventListener('pointercancel', this._onPointerCancel);
      window.removeEventListener('blur', this._onWindowBlur);
      if (this._lens.raf) {
        cancelAnimationFrame(this._lens.raf);
        this._lens.raf = 0;
      }
      clearTimeout(this._blockTimer);
    }

    attributeChangedCallback(name, oldValue, newValue) {
      if (oldValue === newValue) return;
      if (name === 'accent') {
        this._applyAccent();
        return;
      }
      if (name === 'active') {
        if (newValue === null) return;
        if (String(this._active) !== String(newValue)) {
          this._select(String(newValue), { emit: false, instant: false });
        }
      }
    }

    /* ---------- rendering ---------- */

    _applyAccent() {
      const accent = this.getAttribute('accent');
      if (accent) this.style.setProperty('--ltb-accent', accent);
      else this.style.removeProperty('--ltb-accent');
    }

    _tabEls() {
      return Array.prototype.slice.call(this._bar.querySelectorAll('.tab'));
    }

    _renderTabs() {
      this._tabEls().forEach(function (el) { el.remove(); });
      const count = Math.max(1, this._items.length);
      this._bar.style.setProperty('--ltb-cols', String(count));
      this._lensEl.style.display = this._items.length ? '' : 'none';

      this._items.forEach((item) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tab';
        btn.dataset.id = item.id;
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', 'false');
        btn.setAttribute('aria-label', item.ariaLabel || item.label || item.id);
        btn.tabIndex = -1;

        const ic = document.createElement('span');
        ic.className = 'ic';
        ic.innerHTML = item.icon;

        const lb = document.createElement('span');
        lb.className = 'lb';
        lb.textContent = item.label;

        btn.appendChild(ic);
        btn.appendChild(lb);
        this._bar.appendChild(btn);
      });
    }

    _syncTabs() {
      const tabs = this._tabEls();
      if (!tabs.length) return;
      if (!this._items.some((it) => it.id === this._active)) {
        this._active = this._items[0].id;
      }
      tabs.forEach(function (el) {
        const on = el.dataset.id === this._active;
        el.classList.toggle('active', on);
        el.setAttribute('aria-selected', on ? 'true' : 'false');
        el.tabIndex = on ? 0 : -1;
      }, this);
    }

    _preview(id) {
      if (this._candidate === id) return;
      this._candidate = id;
      this._tabEls().forEach((el) => {
        const on = el.dataset.id === id;
        el.classList.toggle('active', on);
        el.setAttribute('aria-selected', on ? 'true' : 'false');
      });
    }

    _select(id, opts) {
      const options = opts || {};
      id = String(id);
      const idx = this._items.findIndex(function (it) { return it.id === id; });
      if (idx < 0) return false;
      if (this._active === id) {
        this._syncTabs();
        return false;
      }
      const previousId = this._active;
      this._active = id;
      this._syncTabs();
      if (this.getAttribute('active') !== id) this.setAttribute('active', id);
      this._updateLens(!!options.instant);
      if (options.emit !== false) {
        this.dispatchEvent(new CustomEvent('change', {
          detail: { id: id, index: idx, item: this._items[idx], previousId: previousId },
          bubbles: true,
          composed: true
        }));
      }
      return true;
    }

    /* ---------- lens physics ---------- */

    _cutout(sx, sy) {
      const bg = this._bg;
      const lens = this._lensEl;
      if (!bg || !lens) return;
      const W = bg.offsetWidth;
      const H = bg.offsetHeight;
      if (!W || !H) {
        bg.style.clipPath = '';
        bg.style.webkitClipPath = '';
        return;
      }
      const w = this._lens.w;
      const h = lens.offsetHeight || 54;
      const top = lens.offsetTop || ((H - h) / 2);
      const hw = w * sx;
      const hh = h * sy;
      const hx = this._lens.x + (w - hw) / 2;
      const hy = top + (h - hh) / 2;
      const radius = Math.max(0, Math.min(parseFloat(getComputedStyle(bg).borderTopLeftRadius) || 30, H / 2, W / 2));
      const outer = roundedRectPath(0, 0, W, H, radius);
      const hole = roundedRectPath(hx, hy, hw, hh, hh / 2);
      const clip = 'path(evenodd, "' + outer + ' ' + hole + '")';
      bg.style.clipPath = clip;
      bg.style.webkitClipPath = clip;
    }

    _renderLens(stretch, lift) {
      const lens = this._lensEl;
      if (!lens) return;
      const st = stretch || 0;
      const lf = lift || 0;
      const sx = 1 + st + lf;
      const sy = 1 - st * 0.3 + lf * 0.55;
      lens.style.transform = 'translate3d(' + this._lens.x.toFixed(2) + 'px,0,0) scale(' + sx.toFixed(4) + ',' + sy.toFixed(4) + ')';
      this._cutout(sx, sy);
    }

    _tick(ts) {
      const lens = this._lensEl;
      if (!lens) {
        this._lens.raf = 0;
        return;
      }
      const L = this._lens;
      if (!L.last) L.last = ts;
      const dt = Math.min(0.034, Math.max(0.001, (ts - L.last) / 1000));
      L.last = ts;

      const scrubbing = L.scrub;
      const K = scrubbing ? 760 : 180;
      const C = scrubbing ? 48 : 17;
      const steps = Math.max(1, Math.ceil(dt / 0.008));
      const h = dt / steps;
      for (let i = 0; i < steps; i++) {
        const a = -K * (L.x - L.target) - C * L.v;
        L.v += a * h;
        L.x += L.v * h;
      }

      const liftTarget = scrubbing ? 0.036 : 0;
      L.lift += (liftTarget - L.lift) * Math.min(1, dt * 16);
      const stretch = Math.min(scrubbing ? 0.1 : 0.14, Math.abs(L.v) * 0.00022);
      this._renderLens(stretch, L.lift);

      if (scrubbing) {
        L.raf = requestAnimationFrame(this._onTick);
        return;
      }
      if (Math.abs(L.v) > 0.6 || Math.abs(L.x - L.target) > 0.08 || L.lift > 0.001) {
        L.raf = requestAnimationFrame(this._onTick);
      } else {
        L.x = L.target;
        L.v = 0;
        L.raf = 0;
        L.last = 0;
        L.lift = 0;
        this._renderLens(0, 0);
      }
    }

    _updateLens(instant) {
      const active = this._bar.querySelector('.tab.active') || this._bar.querySelector('.tab');
      if (!active) return;
      const barRect = this._bar.getBoundingClientRect();
      if (!barRect.width) return;
      const tabRect = active.getBoundingClientRect();
      const w = Math.max(40, tabRect.width - 8);
      const target = (tabRect.left - barRect.left) + (tabRect.width - w) / 2;
      this._lens.w = w;
      this._lensEl.style.width = w + 'px';

      if (instant || !this._lens.ready) {
        if (this._lens.raf) {
          cancelAnimationFrame(this._lens.raf);
          this._lens.raf = 0;
        }
        this._lens.ready = true;
        this._lens.x = target;
        this._lens.v = 0;
        this._lens.target = target;
        this._lens.last = 0;
        this._lens.lift = 0;
        this._lens.scrub = false;
        this._renderLens(0, 0);
        return;
      }
      this._lens.target = target;
      if (!this._lens.raf) {
        this._lens.last = 0;
        this._lens.raf = requestAnimationFrame(this._onTick);
      }
    }

    /* ---------- press & drag scrubbing ---------- */

    _startScrub(pressedId) {
      const bar = this._bar;
      const bRect = bar.getBoundingClientRect();
      const tabs = this._tabEls().map(function (el) {
        const r = el.getBoundingClientRect();
        return {
          el: el,
          id: el.dataset.id,
          left: r.left - bRect.left,
          width: r.width,
          center: r.left - bRect.left + r.width / 2
        };
      });
      if (!tabs.length) return;

      this._tabs = tabs;
      this._barLeft = bRect.left;
      this._scrubbing = true;
      this._candidate = null;
      bar.classList.add('scrubbing');

      const base = tabs.find(function (t) { return t.id === pressedId; }) || tabs[0];
      const lensW = this._lens.w;
      this._baseCenter = base.center;
      this._minTarget = tabs[0].left + (tabs[0].width - lensW) / 2;
      this._maxTarget = tabs[tabs.length - 1].left + (tabs[tabs.length - 1].width - lensW) / 2;

      if (this._lens.raf) {
        cancelAnimationFrame(this._lens.raf);
        this._lens.raf = 0;
      }
      const L = this._lens;
      L.scrub = true;
      L.v = 0;
      L.last = 0;
      L.target = base.center - lensW / 2;
      this._preview(base.id);
      L.raf = requestAnimationFrame(this._onTick);
    }

    _moveScrub(clientX) {
      if (!this._scrubbing || !this._tabs || !this._tabs.length) return;
      const relCenter = this._baseCenter + (clientX - this._startX);
      let tx = relCenter - this._lens.w / 2;
      if (tx < this._minTarget) tx = this._minTarget;
      else if (tx > this._maxTarget) tx = this._maxTarget;
      this._lens.target = tx;

      let nearest = this._tabs[0];
      let best = Infinity;
      for (let i = 0; i < this._tabs.length; i++) {
        const t = this._tabs[i];
        const d = Math.abs(relCenter - t.center);
        if (d < best) {
          best = d;
          nearest = t;
        }
      }
      this._preview(nearest.id);
    }

    _endScrub(commit) {
      const chosen = commit ? this._candidate : null;
      this._scrubbing = false;
      this._lens.scrub = false;
      this._bar.classList.remove('scrubbing');
      if (chosen && chosen !== this._active) {
        this._select(chosen, { emit: true, instant: false });
      } else {
        this._syncTabs();
        this._updateLens(false);
      }
    }

    _armClickBlock() {
      this._blockClick = true;
      clearTimeout(this._blockTimer);
      this._blockTimer = setTimeout(() => { this._blockClick = false; }, 430);
    }

    /* ---------- pointer / click / keyboard ---------- */

    _onPointerDown(e) {
      if (this._scrubbing || !this._items.length) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;

      let tab = e.target && e.target.closest ? e.target.closest('.tab') : null;
      if (!tab) {
        // Pressed the bar edge or a gap: snap to the nearest tab so the whole bar is draggable.
        let best = null;
        let bestD = Infinity;
        this._tabEls().forEach(function (el) {
          const r = el.getBoundingClientRect();
          const d = Math.abs(e.clientX - (r.left + r.width / 2));
          if (d < bestD) {
            bestD = d;
            best = el;
          }
        });
        tab = best;
      }
      if (!tab) return;

      clearTimeout(this._blockTimer);
      this._blockClick = false;
      this._pointerId = e.pointerId;
      this._startX = e.clientX;
      this._startScrub(tab.dataset.id);
    }

    _onPointerMove(e) {
      if (this._pointerId === null || e.pointerId !== this._pointerId || !this._scrubbing) return;
      e.preventDefault();
      this._moveScrub(e.clientX);
    }

    _onPointerUp(e) {
      if (this._pointerId === null || e.pointerId !== this._pointerId) return;
      this._pointerId = null;
      if (!this._scrubbing) return;
      this._endScrub(true);
      this._armClickBlock();
    }

    _onPointerCancel(e) {
      if (this._pointerId === null || e.pointerId !== this._pointerId) return;
      this._pointerId = null;
      if (this._scrubbing) {
        this._endScrub(false);
        this._armClickBlock();
      }
    }

    _onWindowBlur() {
      if (this._scrubbing) this._endScrub(false);
      this._pointerId = null;
    }

    _onClickCapture(e) {
      if (!this._blockClick) return;
      e.preventDefault();
      e.stopPropagation();
      this._blockClick = false;
      clearTimeout(this._blockTimer);
    }

    _onClick(e) {
      const tab = e.target && e.target.closest ? e.target.closest('.tab') : null;
      if (!tab) return;
      this._select(tab.dataset.id, { emit: true, instant: false });
    }

    _onKeyDown(e) {
      if (e.key === 'Enter' || e.key === ' ') {
        this._blockClick = false;
        clearTimeout(this._blockTimer);
      }
      if (!this._items.length) return;
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'Home' && e.key !== 'End') return;
      e.preventDefault();
      const current = this._items.findIndex((it) => it.id === this._active);
      let next = 0;
      if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = this._items.length - 1;
      else if (e.key === 'ArrowLeft') next = current <= 0 ? this._items.length - 1 : current - 1;
      else next = current >= this._items.length - 1 ? 0 : current + 1;
      const id = this._items[next].id;
      this._select(id, { emit: true, instant: false });
      const tab = this._tabEls()[next];
      if (tab) tab.focus();
    }

    _onResize() {
      this._updateLens(true);
    }
  }

  LiquidTabBar.icons = ICONS;

  if (!customElements.get('liquid-tab-bar')) {
    customElements.define('liquid-tab-bar', LiquidTabBar);
  }
  globalThis.LiquidTabBar = LiquidTabBar;
})();