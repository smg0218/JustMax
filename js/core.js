// 게임 엔진: Stage(한 판의 무대)와 Gauge(슬라이더). 스테이지 파일은 Stage API만 쓴다.
import { tr } from './i18n.js';
import { sfx } from './sound.js';

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const RAD = Math.PI / 180;

export class Gauge {
  constructor(stage, o = {}) {
    this.stage = stage;
    this.o = o = { x: 50, y: 55, len: .7, angle: 0, min: 0, max: 100, value: o.min ?? 0, size: 54, goal: true, label: tr('게이지', 'Gauge'), ...o };
    this.min = o.min; this.max = o.max; this.v = o.value; this.angle = o.angle; this.scale = 1;
    this.dragging = false;
    // 좁은 화면에서 손잡이가 화면 밖으로 나가지 않게 한다
    if (o.x === 50 && Math.abs(Math.cos(o.angle * RAD)) > .7) o.size = Math.min(o.size, stage.W * (1 - o.len) * .94);
    const vertical = Math.abs(Math.sin(o.angle * RAD)) > .7;
    this.el = stage.el('div', 'g ' + (o.cls || ''), { x: o.x, y: o.y }, o.parent);
    this.el.style.setProperty('--len', `calc(var(--${vertical ? 'H' : 'W'}) * ${o.len})`);
    this.el.style.setProperty('--a', o.angle + 'deg');
    this.el.style.setProperty('--s', o.size + 'px');
    this.el.innerHTML = `<div class="track"><div class="fill"></div></div>
      <span class="end lo"></span><span class="end hi"></span>
      <div class="thumb" role="slider"><span></span></div>`;
    [this.track, this.lo, this.hi, this.thumb] = this.el.children;
    this.num = this.thumb.firstChild;
    this.fill = this.track.firstChild;
    this.thumb.setAttribute('aria-label', o.label);
    if (o.readonly) { this.el.classList.add('ro'); this.thumb.setAttribute('aria-disabled', 'true'); }
    else this.thumb.tabIndex = 0;
    if (o.handle === false) this.thumb.hidden = true;
    stage.on(this.thumb, 'pointerdown', e => { if (!o.readonly) this.grab(e); });
    stage.on(this.thumb, 'keydown', e => {
      const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
      if (!d || o.readonly) return;
      e.preventDefault();
      if (o.keys?.(this, e) === false) return;
      this.nudge(d * Math.max((this.max - this.min) * .02, o.step || 0));
      this.o.onRelease?.(this);
    });
    this.draw();
    if (o.goal) stage.goal(o.full ? () => o.full(this) : () => this.full);
  }
  get p() { return (this.v - this.min) / (this.max - this.min); }
  get full() { return this.o.maxAt != null ? !this.dragging && Math.round(this.v) === this.o.maxAt : this.v >= this.max; }
  // 손잡이를 잡는다. 다른 요소가 대신 넘겨줄 수도 있다(스크래치 등).
  grab(e) {
    if (this.dragging || this.stage.done || this.stage.paused || e.button > 0) return;
    if (this.o.canGrab?.(this) === false) return;
    e.preventDefault?.();
    this.dragging = true; this.raw = this.v;
    let last = { x: e.clientX, y: e.clientY };
    const id = e.pointerId, ac = new AbortController(), opt = { signal: ac.signal };
    this.el.classList.add('drag');
    this.thumb.focus({ preventScroll: true });
    this.drop = () => {
      if (!this.dragging) return;
      this.dragging = false; ac.abort(); this.drop = () => {};
      this.el.classList.remove('drag');
      if (!this.stage.done) this.o.onRelease?.(this);
    };
    this.stage.signal.addEventListener('abort', () => ac.abort(), { once: true });
    window.addEventListener('pointermove', ev => {
      if (ev.pointerId !== id || !this.track.offsetWidth) return;
      const a = this.angle * RAD;
      const px = (ev.clientX - last.x) * Math.cos(a) + (ev.clientY - last.y) * Math.sin(a);
      last = { x: ev.clientX, y: ev.clientY };
      this.nudge(px / (this.track.offsetWidth * this.scale * this.stage.u) * (this.max - this.min));
    }, opt);
    window.addEventListener('pointerup', ev => { if (ev.pointerId === id) this.drop(); }, opt);
    window.addEventListener('pointercancel', ev => { if (ev.pointerId === id) this.drop(); }, opt);
    window.addEventListener('blur', () => this.drop(), opt);
    this.o.onGrab?.(this);
  }
  drop() {}
  nudge(d) {
    if (this.stage.done || this.stage.paused) return;
    if (this.o.filter) { this.set(this.o.filter(this.v + d, d, this)); return; }
    const raw = (this.dragging ? this.raw : this.v) + d;
    this.set(raw);
    this.raw = raw;
  }
  set(v) {
    const r = this.max - this.min, was = this.full, old = this.v;
    v = clamp(v, this.min, this.max);
    if (v > old && this.max - v < r * .005) v = this.max; // 올라갈 때만 끝에 붙인다
    this.v = this.raw = v;
    if (v === old) return;
    if (Math.floor(this.p * 20) !== Math.floor((old - this.min) / r * 20)) sfx.tick(this.p);
    if (this.full && !was) sfx.max();
    this.draw();
    this.o.onChange?.(this);
  }
  draw() {
    const f = this.o.format || (v => Math.floor(v + 1e-6)), t = String(f(this.v));
    this.el.style.setProperty('--p', this.p);
    this.num.textContent = t;
    this.thumb.setAttribute('aria-valuemin', this.min);
    this.thumb.setAttribute('aria-valuemax', this.max);
    this.thumb.setAttribute('aria-valuenow', Math.floor(this.v));
    this.thumb.setAttribute('aria-valuetext', t);
    const l = this.o.ends || [f(this.min), f(this.max)];
    this.lo.textContent = l[0]; this.hi.textContent = l[1];
    this.el.classList.toggle('full', this.full);
  }
  move(x, y, angle) {
    this.o.x = x; this.o.y = y;
    this.el.style.left = x + '%'; this.el.style.top = y + '%';
    if (angle != null) { this.angle = angle; this.el.style.setProperty('--a', angle + 'deg'); }
  }
  zoom(k) { this.scale = k; this.el.style.setProperty('--k', k); }
  shake() { this.el.classList.remove('shake'); void this.el.offsetWidth; this.el.classList.add('shake'); }
}

export class Stage {
  constructor({ root, title, sub, counter, def }) {
    Object.assign(this, { root, title, subEl: sub, counterEl: counter, def });
    this.ac = new AbortController(); this.signal = this.ac.signal;
    this.goals = []; this.ticks = []; this.timers = []; this.done = false;
    this.measure();
    this.ro = new ResizeObserver(() => this.measure()); this.ro.observe(root);
  }
  measure() {
    this.u = this.root.getBoundingClientRect().width / this.root.offsetWidth || 1; // 큰 화면에서 확대된 배율
    this.W = this.root.clientWidth; this.H = this.root.clientHeight;
    const css = (this.root.closest('.play') || this.root).style; // 힌트 창 안의 게이지도 같은 크기를 쓴다
    css.setProperty('--W', this.W + 'px');
    css.setProperty('--H', this.H + 'px');
    css.setProperty('--top', this.root.offsetTop + 'px'); // 무대 위 버튼 줄의 높이
    this.resized?.();
  }
  start(onWin) {
    this.onWin = onWin;
    this.def.setup(this);
    let last = performance.now();
    const loop = now => {
      if (this.signal.aborted) return;
      const real = Math.min(250, now - last), dt = Math.min(.05, real / 1000); last = now;
      if (!this.done && !this.paused) this.runTimers(real);
      if (!this.done && !this.paused) { for (const f of this.ticks) f(dt, now); this.check(); }
      this.raf = requestAnimationFrame(loop);
    };
    this.check();
    this.raf = requestAnimationFrame(loop);
  }
  check() {
    if (this.done || !this.goals.length) return;
    const n = this.goals.filter(f => f()).length, t = `${n}/${this.goals.length}`;
    if (t !== this.shown) {
      this.counterEl.querySelector('b').textContent = this.shown = t;
      this.counterEl.setAttribute('aria-label', tr(`최대가 된 것 ${this.goals.length}개 중 ${n}개`, `${n} of ${this.goals.length} at max`));
    }
    if (n === this.goals.length) { this.done = true; sfx.win(); this.onWin(); }
  }
  destroy() {
    this.ac.abort(); this.ro.disconnect(); cancelAnimationFrame(this.raf);
    this.timers = [];
  }
  // ---- 스테이지가 쓰는 도구 ----
  goal(fn) { this.goals.push(fn); }
  tick(fn) { this.ticks.push(fn); }
  // 끝났거나 멈춘 동안의 입력은 무시한다
  on(t, type, fn, opt = {}) {
    t.addEventListener(type, e => {
      if (this.done || this.paused) return;
      // 상단 버튼을 누르거나 옮겨 다니는 키는 버튼의 것이다. 방향키는 게임이 받는다.
      if (t === window && type === 'keydown' && [' ', 'Enter', 'Tab'].includes(e.key) && e.target.closest?.('.hud, .sheet')) return;
      fn(e);
    }, { ...opt, signal: this.signal });
  }
  pause(on) {
    if (on && !this.paused) window.dispatchEvent(new Event('blur')); // 잡고 있던 것을 놓게 한다
    if (on && !this.paused) this.focused = this.root.contains(document.activeElement) ? document.activeElement : null;
    const back = !on && this.paused && this.focused;
    this.paused = on; this.root.inert = on;
    if (back) back.focus({ preventScroll: true });
  }
  // 힌트를 열어 둔 동안에는 예약한 일도 같이 멈춘다
  after(ms, fn) { this.timers.push({ ms, fn }); }
  runTimers(ms) {
    for (const t of this.timers) t.ms -= ms;
    const due = this.timers.filter(t => t.ms <= 0).sort((a, b) => a.ms - b.ms);
    this.timers = this.timers.filter(t => t.ms > 0);
    for (const t of due) if (!this.done && !this.signal.aborted) t.fn();
  }
  el(tag, cls = '', { x, y, html, text } = {}, parent = this.root) {
    const e = document.createElement(tag);
    if (tag === 'button') e.type = 'button';
    e.className = cls;
    if (x != null) { e.classList.add('at'); e.style.left = x + '%'; e.style.top = y + '%'; }
    if (html != null) e.innerHTML = html;
    if (text != null) e.textContent = text;
    parent.append(e);
    return e;
  }
  gauge(o) { return new Gauge(this, o); }
  say(t) { this.subEl.textContent = t; }
  toast(t) {
    this.toastEl?.remove();
    const e = this.toastEl = this.el('div', 'toast', { text: t });
    e.setAttribute('role', 'status');
    this.after(1800, () => e.remove());
  }
  pos(e) { const r = this.root.getBoundingClientRect(); return { x: (e.clientX - r.left) / this.u, y: (e.clientY - r.top) / this.u }; }
  // 요소 드래그. start가 false를 돌려주면 무시한다. 위치는 무대 기준 px.
  drag(el, { start, move, end }) {
    el.classList.add('dragme');
    let busy = false;
    this.on(el, 'pointerdown', e => {
      if (busy || e.button > 0) return;
      let last = this.pos(e);
      if (start?.(last, e) === false) return;
      e.preventDefault(); busy = true;
      const ac = new AbortController(), opt = { signal: ac.signal };
      this.signal.addEventListener('abort', () => ac.abort(), { once: true });
      const fin = ev => { if (ev.pointerId !== undefined && ev.pointerId !== e.pointerId) return; ac.abort(); busy = false; if (!this.done) end?.(last, ev); };
      window.addEventListener('pointermove', ev => {
        if (ev.pointerId !== e.pointerId || this.done) return;
        const p = this.pos(ev);
        const r = move?.(p, { x: p.x - last.x, y: p.y - last.y }); last = p;
        if (r === false) fin(ev);
      }, opt);
      window.addEventListener('pointerup', fin, opt);
      window.addEventListener('pointercancel', fin, opt);
      window.addEventListener('blur', fin, opt);
    });
  }
  // 아무 요소나 게이지로 만든다(제목, 글자, 배경 등).
  scrub(el, { max = 100, px = 200, axis = 'x', value = 0, label = '?', draw, goal = true, filter, onChange }) {
    const g = {
      v: value, get full() { return g.v >= max; }, get p() { return g.v / max; },
      set: v => {
        const old = g.v;
        v = clamp(v, 0, max);
        if (v > old && max - v < max * .005) v = max;
        g.v = v;
        if (v === old) return;
        if (Math.floor(v / max * 20) !== Math.floor(old / max * 20)) sfx.tick(v / max);
        if (v === max) sfx.max();
        show(); onChange?.(g);
      },
    };
    const show = () => {
      el.style.setProperty('--p', g.v / max); draw?.(g);
      el.setAttribute('aria-valuenow', Math.floor(g.v));
    };
    el.classList.add('scrub');
    if (axis === 'y') el.classList.add('ns');
    el.tabIndex = 0;
    for (const [k, v] of Object.entries({ role: 'slider', 'aria-label': label, 'aria-valuemin': 0, 'aria-valuemax': max })) el.setAttribute(k, v);
    let raw = 0;
    const push = d => { raw += d; g.set(filter ? filter(raw, g) : raw); };
    this.drag(el, {
      start: () => { raw = g.v; if (!g.full && !matchMedia('(prefers-reduced-motion:reduce)').matches) el.animate({ transform: ['none', 'translate(5px,-3px)', 'translate(-3px,2px)', 'none'] }, 180); }, // 잡혔다는 작은 반응
      move: (_, d) => push((axis === 'x' ? d.x : axis === 'y' ? -d.y : d.x - d.y) / (typeof px === 'function' ? px() : px) * max),
    });
    this.on(el, 'keydown', e => {
      const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
      if (d && !this.done) { e.preventDefault(); raw = g.v; push(d * max * .02); }
    });
    show();
    if (goal) this.goal(() => g.full);
    return g;
  }
  // 요소 중심을 기준으로 돌린 각도(도)를 넘겨준다.
  spin(el, cb, end) {
    let a;
    const ang = p => { const r = el.getBoundingClientRect(), o = this.root.getBoundingClientRect(); return Math.atan2(p.y - (r.top - o.top + r.height / 2) / this.u, p.x - (r.left - o.left + r.width / 2) / this.u) / RAD; };
    this.drag(el, {
      start: p => { a = ang(p); this.spinning = true; },
      move: p => { const b = ang(p); let d = b - a; if (d > 180) d -= 360; if (d < -180) d += 360; a = b; cb(d); },
      end: () => { this.spinning = false; end?.(); },
    });
  }
}
