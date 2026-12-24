// 51번부터 쓰는 공용 도구
import { tr } from '../i18n.js';
import { clamp } from '../core.js';

export const css = (e, t) => { e.style.cssText += ';' + t; return e; };
export const label = (s, x, y, html, c = '', parent) => css(s.el('b', '', { x, y, html }, parent), 'text-align:center;line-height:1.35;pointer-events:none;' + c);
export const btn = (s, x, y, html, fn, c = '', parent) => { const b = css(s.el('button', 'pbtn', { x: x ?? undefined, y, html }, parent), c); s.on(b, 'click', () => fn(b)); return b; };
// 손댈 수 없는 진행 막대
export const bar = (s, o) => s.gauge({ readonly: true, ends: ['', ''], size: 40, len: .76, y: 94, label: tr('진행', 'Progress'), ...o });
export const pick = a => a[Math.random() * a.length | 0];
export const dist = (s, a, b) => Math.hypot((a.x - b.x) / 100 * s.W, (a.y - b.y) / 100 * s.H);
// 자유롭게 끌고 다니는 물건. 좌표는 무대 기준 %.
export function mover(s, el, o) {
  const m = { el, on: false, moved: 0, put(x, y) { m.x = x; m.y = y; el.style.left = x + '%'; el.style.top = y + '%'; } };
  m.put(o.x, o.y);
  s.drag(el, {
    start: () => { if (o.can?.(m) === false) return false; m.on = true; m.moved = 0; el.style.zIndex = 9; o.start?.(m); },
    move: (_, d) => { m.moved += Math.abs(d.x) + Math.abs(d.y); m.put(clamp(m.x + d.x / s.W * 100, 5, 95), clamp(m.y + d.y / s.H * 100, o.top ?? 24, 96)); return o.move?.(m); },
    end: () => { m.on = false; el.style.zIndex = ''; o.end?.(m); },
  });
  return m;
}
// 네 방향 조작: 방향키, WASD, 밀기, 판의 가장자리 쪽 누르기
export function steer(s, el, go) {
  const K = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0] };
  s.on(window, 'keydown', e => { const d = !e.ctrlKey && !e.metaKey && !e.altKey && (K[e.code] || K[e.key]); if (d) { e.preventDefault(); go(...d); } });
  const way = (x, y) => Math.abs(x) > Math.abs(y) ? go(Math.sign(x), 0) : go(0, Math.sign(y));
  let o, done;
  s.drag(s.root, {
    start: (p, e) => { if (e.target.closest('button')) return false; o = p; done = false; },
    move: p => { if (!done && Math.hypot(p.x - o.x, p.y - o.y) > 26) { done = true; way(p.x - o.x, p.y - o.y); } },
    end: (p, e) => {
      if (done || e.type !== 'pointerup') return;
      const b = el.getBoundingClientRect(), r = s.root.getBoundingClientRect(), x = o.x - (b.left - r.left + b.width / 2) / s.u, y = o.y - (b.top - r.top + b.height / 2) / s.u;
      if (Math.max(Math.abs(x), Math.abs(y)) > 12) way(x, y);
    },
  });
}
