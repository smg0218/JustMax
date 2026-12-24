// 91~100: 최대의 최대
import { clamp, shuffle } from '../core.js';
import { sfx } from '../sound.js';
import { css, label, btn, bar, pick, mover, dist, steer } from './lib.js';
import { board } from './ch9.js';
import { beyond, gravity, halves, zero } from './ch6.js';

export default [
  { title: '비밀번호', sub: '보안 등급을 최대로 올리세요.', win: '아무도 못 뚫습니다. 본인도 못 외웁니다.',
    hints: ['조건을 하나 맞추면 다음 조건이 나옵니다. 앞의 조건도 계속 지켜야 합니다.', '최A3737! 이 답입니다.'],
    setup(s) {
      let p = []; const sum = t => t.reduce((a, c) => a + (+c || 0), 0), R = [['5글자 이상', t => t.length >= 5], ['대문자 A 포함', t => t.includes('A')], ['숫자를 모두 더하면 20', t => sum(t) === 20, () => ` (지금 ${sum(p)})`], ['느낌표로 끝나기', t => t[t.length - 1] === '!'], ['7글자 이하', t => t.length <= 7], ['같은 글자가 붙어 있으면 안 됨', t => t.every((c, i) => c !== t[i + 1])], ['“최”로 시작', t => t[0] === '최']];
      let shown = 1; const ok = i => i < shown && R[i][1](p); R.forEach((_, i) => s.goal(() => ok(i)));
      const box = label(s, 50, 32, '', 'font:clamp(26px,var(--vw)*9,42px)/1 var(--display);background:var(--track);color:var(--tink);width:92%;max-width:520px;height:58px;border-radius:14px;display:grid;place-content:center;letter-spacing:.06em;white-space:nowrap'), list = css(s.el('div', 'at', { x: 50, y: 53 }), 'width:92%;max-width:520px;height:31%;font:600 clamp(14px,var(--H)*.029,18px)/1.45 var(--text);pointer-events:none');
      const draw = () => { while (shown < 7 && [...Array(shown).keys()].every(ok)) { shown++; sfx.pop(); } box.textContent = p.join('') || '비밀번호'; box.style.opacity = p.length ? 1 : .6; list.innerHTML = R.slice(0, shown).map((r, i) => `<div style="opacity:${ok(i) ? .55 : 1}">${ok(i) ? '●' : '○'} ${r[0]}${r[2]?.() || ''}</div>`).reverse().join(''); };
      const pad = css(s.el('div', 'at', { x: 50, y: 84 }), 'width:min(92%,460px);height:24%;display:grid;grid-template-columns:repeat(4,1fr);gap:8px');
      ['A', '최', '3', '7', '1', '!', '지움', '전부 지움'].forEach(k => btn(s, null, null, k, () => { if (k === '지움') p.pop(); else if (k === '전부 지움') p = []; else if (p.length < 9) p.push(k); sfx.tick(p.length / 9); draw(); }, `padding:0;min-height:0;font-size:${k.length > 1 ? 16 : 28}px`, pad)); draw();
    } },

  { title: '거짓말쟁이', sub: '진짜는 하나뿐이고 참말만 합니다. 가짜 둘은 거짓말만 합니다.', win: '거짓말을 꿰뚫어 보셨습니다.',
    setup(s) {
      const N = ['1번', '2번', '3번']; let r = 0, real, st, busy = false; [0, 1, 2].forEach(i => s.goal(() => r > i));
      const isTrue = ([k, j], t) => (k ? j === t : j !== t);
      const gs = [0, 1, 2].map(i => s.gauge({ x: 55, y: 42 + i * 21, len: .66, size: 50, goal: false, ends: ['', ''], canGrab: () => !busy, keys: () => !busy, onChange: g => {
        if (!g.full || busy) return; busy = true; g.drop(); if (i === real) { r++; sfx.max(); if (r === 3) return; s.toast('맞습니다. 다음 판.'); } else { r = 0; sfx.bad(); s.toast('가짜였습니다. 처음부터.'); } s.hints = [s.hints[0], '다음 판을 준비하고 있습니다. 힌트를 닫았다가 다시 열어 주세요.']; s.after(500, deal); } }));
      const t = [0, 1, 2].map(i => { label(s, 9, 42 + i * 21, i + 1, 'font:34px/1 var(--display)'); return label(s, 55, 34 + i * 21, '', 'font-size:18px;white-space:nowrap'); });
      const deal = () => {
        // 진짜라고 가정했을 때 그 게이지의 말만 참이 되는 경우가 딱 하나인 판만 쓴다
        const old = String(st); let sol; do { st = [0, 1, 2].map(i => [Math.random() < .45, Math.random() * 3 | 0]); sol = [0, 1, 2].filter(t => st.every((x, i) => isTrue(x, t) === (i === t))); } while (sol.length !== 1 || String(st) === old || new Set(st.map(String)).size < 3);
        real = sol[0]; busy = false; gs.forEach(g => g.set(0)); t.forEach((e, i) => { const [k, j] = st[i]; e.textContent = `“${i === j ? '내가' : N[j] + (k ? '이' : '은')} ${k ? '진짜야.' : '가짜야.'}”`; });
        s.hints = ['하나씩 진짜라고 가정해 보세요. 그 게이지의 말은 참, 나머지 둘의 말은 거짓이어야 합니다. 세 번 연속 맞혀야 합니다.', `지금 판의 진짜는 ${N[real]}입니다. 그러면 ${N[real]}의 말만 참이고 나머지 둘의 말은 거짓이 됩니다.`];
      }; deal();
    } },

  { title: '블랙박스', sub: '끝까지 올리는 게 답이 아닙니다. 맨 위를 최대로.', win: '감각만으로 찾으셨네요.',
    hints: ['아래 손잡이 하나만 천천히 움직여 보세요. 위 게이지가 제일 높아지는 자리가 있습니다.', '첫 손잡이를 위 게이지가 가장 높은 자리에 두고, 둘째, 셋째도 똑같이 하세요. 세 개가 다 맞으면 100입니다.'],
    setup(s) {
      const A = [0, 1, 2].map(() => 18 + Math.random() * 64), g = bar(s, { y: 36, size: 60, ends: ['0', '100'] });
      const k = [0, 1, 2].map(i => s.gauge({ y: 56 + i * 16, len: .74, size: 48, goal: false, ends: ['', ''], format: () => '?', onChange: () => calc() }));
      const calc = () => { const e = k.map((x, i) => Math.max(0, Math.abs(x.v - A[i]) - 3.5)); g.set(e.every(x => !x) ? 100 : Math.min(98, 98 - e.reduce((a, b) => a + b, 0) * .5)); }; calc();
    } },

  { title: '배관', sub: '파이프를 눌러 돌려서 왼쪽 위의 물을 100까지 보내세요.', win: '한 방울도 새지 않았습니다.',
    hints: ['색이 찬 파이프까지는 물이 온 것입니다. 물이 멈춘 곳의 다음 파이프를 돌리세요.', '모든 파이프를 쓸 필요는 없습니다. 오른쪽 아래에서 거꾸로 길을 찾아도 됩니다.'],
    setup(s) {
      const N = 5, D = [[0, -1], [1, 0], [0, 1], [-1, 0]]; let path; // 방향: 0 위, 1 오른쪽, 2 아래, 3 왼쪽
      const walk = () => { const p = [0], seen = new Set(p); while (p[p.length - 1] !== N * N - 1) { const c = p[p.length - 1], o = D.map(([x, y]) => [c % N + x, (c / N | 0) + y]).filter(([x, y]) => x >= 0 && y >= 0 && x < N && y < N && !seen.has(y * N + x)); if (!o.length) return null; const [x, y] = pick(o); p.push(y * N + x); seen.add(y * N + x); } return p; };
      do path = walk(); while (!path || path.length < 13 || path.length > 19);
      const to = (a, b) => D.findIndex(([x, y]) => b - a === x + y * N), kind = Array(N * N).fill(-1);
      path.forEach((c, i) => { const a = i ? to(c, path[i - 1]) : 3, b = i < path.length - 1 ? to(c, path[i + 1]) : 1; kind[c] = (a + 2) % 4 === b ? 0 : 1; }); for (let i = 0; i < N * N; i++) if (kind[i] < 0) kind[i] = Math.random() * 2 | 0;
      const base = [[1, 3], [0, 1]], rot = kind.map(() => Math.random() * 4 | 0), open = i => base[kind[i]].map(d => (d + rot[i]) % 4);
      const box = css(s.el('div', 'at', { x: 50, y: 60 }), 'width:min(86%,var(--H)*.68,460px);aspect-ratio:1;display:grid;grid-template-columns:repeat(5,1fr);gap:4px'); label(s, 50, 97, '100은 오른쪽 아래 끝에서 나갑니다.', 'font-size:14px;white-space:nowrap');
      let wet = new Set(), done = false; s.goal(() => done);
      const flow = () => { wet = new Set(); done = false; let c = 0, from = 3; for (;;) { const o = open(c); if (wet.has(c) || !o.includes(from)) return; wet.add(c); const out = o.find(d => d !== from), x = c % N + D[out][0], y = (c / N | 0) + D[out][1]; if (c === N * N - 1 && out === 1) { done = true; return; } if (x < 0 || y < 0 || x >= N || y >= N) return; c = y * N + x; from = (out + 2) % 4; } };
      const cs = kind.map((k, i) => { const b = css(s.el('button', 'cell', {}, box), 'position:static;min-height:0;aspect-ratio:1;border-radius:8px;overflow:hidden'); b.innerHTML = `<svg viewBox="0 0 40 40" width="100%" style="display:block;transition:transform .12s"><path d="${k ? 'M20 0v20h20' : 'M0 20h40'}" fill="none" stroke-width="13" stroke-linejoin="round"/></svg>`; b.dataset.t = k; b.setAttribute('aria-label', `파이프 ${i + 1}`); let turn = rot[i]; s.on(b, 'click', () => { turn++; rot[i] = turn % 4; b.t = turn; sfx.tick(.5); flow(); draw(); if (done) sfx.max(); }); b.t = turn; return b; });
      const draw = () => cs.forEach((b, i) => { b.firstChild.style.transform = `rotate(${b.t * 90}deg)`; b.dataset.r = rot[i]; b.querySelector('path').setAttribute('stroke', wet.has(i) ? 'var(--fill)' : 'var(--pipe)'); });
      flow(); while (done) { rot[path[5]]++; rot[path[5]] %= 4; cs[path[5]].t = rot[path[5]]; flow(); } draw();
      css(s.el('div', '', {}, box), 'position:absolute;left:-14px;top:0;width:12px;height:20%;background:var(--fill);border-radius:6px'); css(s.el('div', '', {}, box), 'position:absolute;right:-14px;bottom:0;width:12px;height:20%;background:var(--ink);border-radius:6px');
    } },

  { title: '합체', sub: '공을 합쳐 100을 세 개 만드세요. 넘치면 터집니다.', win: '남김없이 딱 떨어졌습니다.',
    hints: ['전부 더하면 딱 300입니다. 남는 공이 없어야 합니다.', '80과 20, 70과 30, 그리고 50과 40과 10입니다.'],
    setup(s) {
      let bs = [], n = 0; [0, 1, 2].forEach(i => s.goal(() => n > i)); const P = [[20, 38], [50, 36], [80, 38], [34, 58], [66, 58], [20, 80], [54, 82]];
      const boom = t => { sfx.bad(); s.toast(t); bs.forEach(b => b.m.el.remove()); bs = []; n = 0; make(); };
      const make = () => shuffle([10, 20, 30, 40, 50, 70, 80]).forEach((v, i) => {
        const e = css(s.el('div', 'thumb', { x: P[i][0], y: P[i][1], html: `<span>${v}</span>` }), 'margin:0'), b = { v }, size = () => e.style.setProperty('--s', 46 + b.v * .34 + 'px'); size(); bs.push(b);
        b.m = mover(s, e, { x: P[i][0], y: P[i][1], top: 30, can: () => b.v < 100, end: m => {
          const o = bs.filter(q => q !== b && q.v < 100).sort((p, q) => dist(s, p.m, m) - dist(s, q.m, m))[0]; if (!o || dist(s, o.m, m) > 58) return;
          if (o.v + b.v > 100) { boom(`${o.v + b.v}. 펑! 처음부터.`); return; }
          b.v += o.v; o.m.el.remove(); bs = bs.filter(q => q !== o); size(); e.firstChild.textContent = b.v; sfx.pop();
          if (b.v === 100) { n++; sfx.max(); css(e, 'background:var(--fill);color:var(--on);cursor:default'); }
          const left = bs.filter(q => q.v < 100); if (left.length && left.length < 3 && left.reduce((a, q) => a + q.v, 0) !== 100 * (3 - n)) boom('더는 100을 만들 수 없습니다.'); else if (left.length === 1) boom('짝이 없습니다. 처음부터.');
        } });
      }); make();
    } },

  { title: '쌍둥이', sub: '“가”를 움직이면 “나”는 좌우 반대로 움직입니다.', win: '둘이 동시에 도착했습니다.',
    hints: ['벽에 막힌 쪽은 제자리에 섭니다. 벽을 이용해 둘의 위치를 어긋나게 하세요.', '오른쪽 4번, 아래 4번, 왼쪽 2번, 위 1번, 왼쪽 3번, 아래 4번.'],
    setup(s) {
      const M = ['#######', '#A   B#', '#  #  #', '#  ####', '# #   #', '#a  #b#', '#######'], G = M.join(''), { b, W, at, piece } = board(s, M, 60, .66); let p = [G.indexOf('A'), G.indexOf('B')]; const T = [G.indexOf('a'), G.indexOf('b')];
      T.forEach((i, k) => piece(i, `border-radius:50%;box-shadow:inset 0 0 0 5px var(--${k ? 'ink' : 'fill'})`, k ? '나' : '가')); const e = p.map((i, k) => piece(i, `border-radius:50%;z-index:2;background:var(--${k ? 'ink' : 'fill'});color:var(--${k ? 'bg' : 'on'})`, k ? '나' : '가'));
      T.forEach((t, k) => s.goal(() => p[k] === t));
      steer(s, b, (x, y) => { p = p.map((q, k) => { const n = q + (k ? -x : x) + y * W; return G[n] === '#' ? q : n; }); e.forEach((el, k) => at(el, p[k])); sfx.tick(.4); });
    } },

  { title: '대장 놀이', sub: '“대장 말씀”이 붙은 말만 따르세요. 여덟 번 연속입니다.', win: '훌륭한 부하입니다.',
    hints: ['“대장 말씀”이 없으면 아무것도 건드리지 말고 기다리세요.', '여덟 번 맞히면 됩니다. 손잡이 명령은 시간이 끝나기 전에 끝까지 옮기면 됩니다.'],
    setup(s) {
      let n = 0, cmd = null, left = 0, max = 1, gap = 1.2, acted = false, seq = []; const g = bar(s, { max: 8, y: 95, size: 36 }), t = label(s, 50, 36, '준비하세요.', 'font:clamp(22px,var(--vw)*6.6,34px)/1.3 var(--display);width:94%'), time = css(s.el('div', 'at', { x: 50, y: 48 }), 'height:10px;border-radius:9px;background:var(--fill);pointer-events:none');
      const h = s.gauge({ y: 60, len: .7, size: 54, goal: false, label: '명령 손잡이', onChange: g => { if (!cmd) return; if (cmd.boss && cmd.k === 'up' && g.full || cmd.boss && cmd.k === 'down' && g.v <= 0) end(true); else if (!cmd.boss || cmd.k === 'press') { if (Math.abs(g.v - cmd.v) > 4) end(false); } } });
      btn(s, 50, 79, '버튼', () => { if (cmd) end(cmd.boss && cmd.k === 'press'); }, 'width:50%;height:60px;font-size:26px');
      const end = ok => { h.drop(); cmd = null; gap = .9; if (ok) { g.set(++n); sfx.pop(); t.textContent = pick(['좋습니다.', '훌륭합니다.', '충성!']); } else { n = 0; g.set(0); seq = []; sfx.bad(); t.textContent = '대장이 화났습니다. 처음부터.'; gap = 1.6; } };
      s.tick(dt => {
        if (n >= 8) return; if (!cmd) { time.style.width = 0; if ((gap -= dt) > 0) return; if (!seq.length) seq = shuffle([1, 1, 0, 1, 0]); const k = pick([h.v < 50 ? 'up' : 'down', 'press', h.v < 50 ? 'up' : 'down']), boss = !!seq.pop(); cmd = { k, boss, v: h.v }; t.textContent = (boss ? '대장 말씀. ' : pick(['', '빨리! ', '부탁인데 '])) + { up: '손잡이를 100으로 올리세요.', down: '손잡이를 0으로 내리세요.', press: '버튼을 누르세요.' }[k]; left = max = boss ? (n || acted ? 4 : 7) : 2.6; acted = true; return; }
        left -= dt; time.style.width = 70 * left / max + '%'; if (left <= 0) end(!cmd.boss);
      });
    } },

  { title: '엔딩 크레딧', sub: '플레이해 주셔서 감사합니다. 정말 끝난 것 같죠?', win: '진짜 엔딩은 두 판 뒤에 있습니다.',
    hints: ['올라가는 이름 중에 이상한 줄이 섞여 있습니다. 숫자가 붙은 줄이요.', '“당신의” 로 시작하는 줄의 0%를 잡아 오른쪽으로 끄세요. 네 개입니다. 잡고 있으면 화면이 멈춥니다.'],
    setup(s) {
      const T = [['기획', '끝까지 가는 사람'], ['당신의 인내심', 0], ['그림', '동그라미와 막대'], ['고양이', '본인'], ['당신의 의심', 0], ['코끼리', '아직 냉장고 근처'], ['당신의 손가락', 0], ['보스', '회복 중'], ['술래', '무궁화'], ['당신의 활약', 0], ['특별 출연', '숫자 100'], ['제작', 'Just Max']];
      const v = css(s.el('div'), 'position:absolute;inset:24% -100vw 0;overflow:hidden'), w = css(s.el('div', '', {}, v), 'position:absolute;left:0;right:0;top:0;text-align:center'); let y = 0, held = false; w.style.pointerEvents = 'none';
      T.forEach(([a, b]) => { const d = css(s.el('div', '', { html: `<div style="font:600 16px/1.4 var(--text)">${a}</div><b style="display:inline-block;font:32px/1.2 var(--display);padding:6px 16px"></b>` }, w), 'height:104px'), e = d.lastChild; if (b) { e.textContent = b; return; } e.style.pointerEvents = 'auto'; s.scrub(e, { px: 150, axis: 'xy', label: a, draw: g => { e.textContent = Math.floor(g.v) + '%'; e.style.color = g.full ? 'var(--fill)' : ''; } }); s.on(e, 'pointerdown', () => { held = true; if (!e.told) { e.told = 1; s.toast('어? 이건 오른쪽으로 올라가네요.'); } }); });
      for (const t of ['pointerup', 'pointercancel', 'blur']) s.on(window, t, () => { held = false; });
      s.tick(dt => { if (!held && !w.contains(document.activeElement?.matches?.(':focus-visible') ? document.activeElement : null)) y += 62 * dt; const H = v.clientHeight; if (y > T.length * 104) y = -H * .9; w.style.transform = `translateY(${-y}px)`; }); y = -160;
    } },

  { title: '게이지 속 게이지', sub: '하나를 채우면 더 큰 게이지가 나타납니다.', win: '이 우주도 누군가의 손잡이일지 모릅니다.',
    hints: ['방금 채운 게이지가 다음 게이지의 손잡이가 됩니다. 다섯 번 반복하세요.', '방향이 매번 다릅니다. 0과 100이 어디에 적혀 있는지 보세요. 네 번째는 여러 번 나눠 끌어야 합니다.'],
    setup(s) {
      const L = [{ y: 58, len: .6, size: 40 }, { y: 58, len: .7, size: 60, angle: 180 }, { y: 60, len: .5, size: 76, angle: -90 }, { y: 60, len: .7, size: 86, filter: (v, d, g) => g.v + d * .4 }, { y: 60, len: .56, size: 104, angle: 90 }]; let k = 0; L.forEach((_, i) => s.goal(() => k > i));
      const mini = i => `<svg viewBox="0 0 60 60" width="74%" style="display:block;margin:auto">${Array.from({ length: i }, (_, j) => { const r = 26 * .56 ** (i - 1 - j); return `<g transform="translate(30 30) rotate(${j * 90}) scale(${r / 26})"><rect x="-26" y="-6" width="52" height="12" rx="6" fill="var(--fill)"/><circle cx="17" cy="0" r="10" fill="currentColor" stroke="var(--fill)" stroke-width="2"/></g>`; }).join('')}</svg>`;
      const next = () => { const o = L[k], g = s.gauge({ ...o, x: 50, goal: false, format: v => Math.floor(v), onChange: g => { if (!g.full || g.gone) return; g.gone = true; g.drop(); g.o.readonly = true; k++; if (k < 5) s.toast(['그게 손잡이였습니다.', '그것도 손잡이였습니다.', '다음 건 많이 무겁습니다. 여러 번 당기세요.', '이제 마지막입니다.'][k - 1]); if (k === 5) return; const a = g.el.animate({ opacity: [1, 0], scale: [1, .15] }, 420); a.onfinish = () => { g.el.remove(); }; s.after(430, () => { g.el.remove(); next(); }); } });
        if (k) { css(g.num, 'display:none'); const m = css(s.el('div', '', { html: mini(k) }, g.thumb), 'width:100%;pointer-events:none'); m.style.rotate = 'calc(var(--a)*-1)'; } g.el.animate({ opacity: [0, 1], scale: [.7, 1] }, 300); }; next();
    } },

  { title: '전부', sub: '여기까지 온 사람에게는 설명이 필요 없습니다.', win: '전부 최대입니다.',
    hints: ['네 단계입니다. 51번, 59번, 52번, 60번에서 배운 것을 차례로 쓰세요.', '100을 넘겨 당기고, 100을 끌어오고, 거꾸로 돌리고, 마지막에는 제목 “100”의 끝 0을 손잡이로 쓰세요.'],
    setup(s) {
      const g = bar(s, { y: 95, size: 42, goal: false }), P = [[beyond, 50, '100은 너무 작습니다.'], [halves, 56, '가까이 오지 않는다면.'], [gravity, 58, '또 떨어집니다.'], [zero, 58, '마지막 손잡이는 처음부터 보였습니다.']]; let i = 0, off;
      s.title.innerHTML = '10<i style="font-style:normal">0</i>. 전부'; s.goal(() => i === 4);
      const run = () => { const [f, y, t] = P[i]; s.say(t); let once = false; off = f(s, y, () => { if (once) return; once = true; i++; g.set(i * 25); sfx.max(); if (i === 4) return; s.toast(`${i * 25}까지 왔습니다.`); s.after(700, () => { off(); run(); }); }); };
      run();
    } },
];
