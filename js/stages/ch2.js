// 11~20: 말을 안 듣습니다
import { tr } from '../i18n.js';
import { clamp } from '../core.js';
import { sfx } from '../sound.js';

export default [
  { title: tr('반항기', 'Rebellious phase'), sub: tr('시키는 대로 하지 않습니다.', 'They won’t do as they’re told.'),
    hints: [tr('당겼을 때 무엇이 움직이는지 보세요.', 'Watch what moves when you pull.'), tr('맨 위는 반대로 당기고, 아래 둘은 서로의 손잡이를 바꿔 달고 있습니다.', 'Pull the top one backwards. The lower two have swapped handles.')],
    setup(s) {
      s.gauge({ y: 38, value: 40, filter: (v, d, g) => g.v - d });
      const b = s.gauge({ y: 62, filter: (v, d, g) => { c.set(c.v + d); return g.v; } });
      const c = s.gauge({ y: 85, filter: (v, d, g) => { b.set(b.v + d); return g.v; } });
    } },

  { title: tr('술래잡기', 'Tag'), sub: tr('게이지가 낯을 가립니다.', 'This gauge is shy around strangers.'),
    hints: [tr('계속 쫓아가 보세요. 체력에는 한계가 있습니다.', 'Keep chasing. Its stamina has a limit.'), tr('여섯 번 도망가면 지쳐서 멈춥니다. 그때 잡으세요.', 'After six escapes it gets tired and stops. Catch it then.')],
    setup(s) {
      const spots = [[68, 84], [34, 32], [66, 50], [32, 70], [68, 34], [36, 88]];
      let n = 0, wait = 0;
      const g = s.gauge({ x: 40, y: 55, len: .42, filter: v => (n < spots.length ? g.v : v),
        keys: (_, e) => { if (n < spots.length && !e.repeat) flee(); } });
      g.el.style.transition = 'left .18s,top .18s';
      s.tick(dt => { wait -= dt; });
      const run = e => {
        if (n >= spots.length || wait > 0) return n < spots.length;
        const r = g.thumb.getBoundingClientRect();
        if (Math.hypot(e.clientX - r.x - r.width / 2, e.clientY - r.y - r.height / 2) > 75 * s.u) return false;
        flee();
        return true;
      };
      const flee = () => {
        if (wait > 0) return;
        g.move(...spots[n++]); wait = .25; sfx.pop();
        s.say([tr('저리 가세요.', 'Go away.'), tr('왜 이러세요.', 'What do you want?'), tr('아는 사이인가요?', 'Do I know you?'), tr('헉, 헉.', 'Huff, puff.'), tr('잠깐만요...', 'Hold on...'), tr('지쳤습니다. 마음대로 하세요.', 'I’m exhausted. Do what you want.')][n - 1]);
      };
      s.on(s.root, 'pointermove', run);
      s.on(s.root, 'pointerdown', e => { if (run(e)) { e.stopPropagation(); e.preventDefault(); } }, { capture: true });
    } },

  { title: tr('다이얼', 'Dial'), sub: tr('한쪽으로만 돌리면 재미없잖아요.', 'Turning only one way would be boring.'),
    hints: [tr('시계 방향으로 돌리다 막히면 고장이 아닙니다. 다르게 돌려 보세요.', 'If it jams while turning clockwise, it isn’t broken. Turn it differently.'), tr('100마다 방향이 바뀝니다. 시계 방향 한 바퀴, 반대로 한 바퀴를 번갈아 다섯 바퀴 돌리세요.', 'The direction flips every 100. Alternate one full turn clockwise and one counterclockwise, five turns in all.')],
    setup(s) {
      const g = s.gauge({ y: 90, max: 500, readonly: true });
      const d = s.el('div', 'at', { x: 50, y: 53, html: '<i style="position:absolute;left:50%;top:8%;width:34px;height:34px;margin-left:-17px;border-radius:50%;background:var(--fill)"></i>' });
      d.style.cssText += ';width:min(var(--vw)*62,var(--vh)*40,300px);aspect-ratio:1;border-radius:50%;background:var(--knob);cursor:grab';
      d.setAttribute('aria-label', tr('다이얼', 'Dial'));
      let turn = 0;
      // 100마다 도는 방향이 뒤집힌다. 한 번 넘은 100 아래로는 내려가지 않는다.
      s.spin(d, a => {
        const k = Math.min(4, Math.floor(g.v / 100)), v = clamp(g.v + a / 3.6 * (k % 2 ? -1 : 1), k * 100, k * 100 + 100);
        turn += (v - g.v) * 3.6 * (k % 2 ? -1 : 1); d.style.rotate = turn + 'deg';
        if (v === k * 100 + 100 && v < 500) { sfx.bad(); s.toast(tr('딸깍.', 'Click.')); }
        g.set(v);
      });
    } },

  { title: tr('시소', 'Seesaw'), sub: tr('자물쇠는 하나뿐입니다.', 'There is only one lock.'),
    hints: [tr('하나를 올리면 다른 하나가 내려갑니다. 잠그면 안 움직입니다.', 'Raise one and the other drops. A locked one won’t move.'), tr('위를 100으로 올리고 위를 잠근 다음, 아래를 올리세요.', 'Raise the top one to 100, lock it, then raise the bottom one.')],
    setup(s) {
      let lock = -1;
      const gs = [0, 1].map(i => s.gauge({ y: 42 + i * 32, x: 42, len: .6, value: 50, filter(v, d, g) {
        if (lock === i) { g.shake(); g.drop(); return g.v; }
        const o = gs[1 - i];
        if (lock !== 1 - i) o.set(100 - clamp(v, 0, 100));
        return v;
      } }));
      const bs = gs.map((_, i) => {
        const b = s.el('button', 'pbtn', { x: 87, y: 42 + i * 32 });
        s.on(b, 'click', () => { lock = lock === i ? -1 : i; sfx.pop(); draw(); });
        return b;
      });
      const draw = () => bs.forEach((b, i) => { b.textContent = lock === i ? tr('잠김', 'Locked') : tr('잠그기', 'Lock'); b.style.background = lock === i ? 'var(--fill)' : ''; b.style.color = lock === i ? 'var(--on)' : ''; b.setAttribute('aria-pressed', lock === i); });
      draw();
    } },

  { title: tr('스무 개', 'Twenty'), sub: tr('네, 스무 개입니다.', 'Yes, twenty of them.'),
    hints: [tr('특별한 비밀은 없습니다.', 'There is no secret here.'), tr('정말로 스무 개를 다 올리면 됩니다. 몇 개는 반대 방향입니다.', 'You really do raise all twenty. Some of them are reversed.')],
    setup(s) {
      for (let i = 0; i < 20; i++) s.gauge({ x: i % 2 ? 75 : 25, y: 23 + (i >> 1) * 8, len: .36, size: 38, angle: [3, 6, 12, 17].includes(i) ? 180 : 0, ends: ['', ''] });
    } },

  { title: tr('풍선', 'Balloon'), sub: tr('터질 때까지 부세요.', 'Blow until it pops.'), win: tr('펑.', 'Pop.'),
    hints: [tr('쉬면 바람이 빠집니다.', 'Take a break and it deflates.'), tr('풍선이나 버튼을 빠르게 연타하세요. 100이 되면 터집니다.', 'Tap the balloon or the button fast. It pops at 100.')],
    setup(s) {
      const g = s.gauge({ y: 78, readonly: true });
      const b = s.el('button', 'at', { x: 50, y: 47 });
      b.style.cssText += ';width:90px;height:108px;border-radius:50% 50% 48% 48%;background:var(--fill);color:var(--on);font:24px var(--display);z-index:2';
      b.textContent = tr('후', 'Puff');
      const p = s.el('button', 'pbtn', { x: 50, y: 92, text: tr('바람 넣기', 'Blow') });
      const blow = e => { e.preventDefault(); g.set(g.v + 7); sfx.pop(); };
      for (const t of [b, p]) { s.on(t, 'pointerdown', blow); s.on(t, 'keydown', e => { if (!e.repeat && (e.key === 'Enter' || e.key === ' ')) blow(e); }); }
      s.tick(dt => { if (!g.full) g.set(g.v - 15 * dt); b.style.scale = .7 + g.p * 1.3; });
    } },

  { title: tr('스톱', 'Stop'), sub: tr('알아서 오르내립니다. 꼭대기에서 세우세요.', 'They move on their own. Stop them at the top.'),
    hints: [tr('94 이상에서 세우면 최대로 쳐 드립니다.', 'Stopping at 94 or higher counts as max.'), tr('꼭대기에 닿기 직전에 누르세요. 끝에서는 잠깐 느려집니다.', 'Press just before the top. They slow down a little at the ends.')],
    setup(s) {
      [[36, 2.8], [57, 2.2], [78, 1.7]].forEach(([y, T], i) => {
        let t = i * .6, rest = 0, ok = false;
        const g = s.gauge({ x: 40, y, len: .6, readonly: true, full: () => ok });
        const b = s.el('button', 'pbtn', { x: 88, y, text: tr('정지', 'Stop') });
        const hit = e => {
          e.preventDefault();
          if (ok || rest > 0) return;
          if (g.v >= 94) { ok = true; g.set(100); b.disabled = true; b.textContent = 'MAX'; }
          else { rest = .9; sfx.bad(); g.shake(); s.toast(tr(`${Math.floor(g.v)}. 아깝네요.`, `${Math.floor(g.v)}. So close.`)); }
        };
        s.on(b, 'pointerdown', hit);
        s.on(b, 'keydown', e => { if (e.key === 'Enter' || e.key === ' ') hit(e); });
        s.tick(dt => { if (ok) return; if (rest > 0) { rest -= dt; return; } t += dt; g.v = 50 - 50 * Math.cos(t / T * 2 * Math.PI); g.draw(); });
      });
    } },

  { title: tr('손잡이 분실', 'Lost handle'), sub: tr('바닥에 떨어뜨렸는데, 바닥이 좀 지저분합니다.', 'It fell on the floor. The floor is a bit of a mess.'),
    hints: [tr('다른 스테이지의 손잡이에는 처음에 뭐라고 적혀 있었나요?', 'What do the handles in other stages say at the start?'), tr('숫자 0이 적힌 동그라미를 찾으세요. 왼쪽 아래의 8 밑에 깔려 있습니다. 막대 위로 끌어다 놓으면 됩니다.', 'Find the circle with the number 0. It is under the 8 at the lower left. Drop it on the bar.')],
    setup(s) {
      const g = s.gauge({ y: 45, len: .7, size: 60, handle: false });
      const junk = [['0', 26, 88], ['8', 24, 86], ['O', 82, 90], [tr('ㅇ', 'o'), 60, 82], ['6', 42, 92], ['Q', 72, 78], ['9', 88, 76], ['@', 12, 76], ['C', 52, 72], [tr('ㅎ', 'G'), 36, 76], ['3', 10, 92], ['°', 68, 93]];
      const what = { 8: tr('눈사람입니다.', 'That’s a snowman.'), O: tr('알파벳입니다.', 'That’s a letter.'), [tr('ㅇ', 'o')]: tr('한글입니다.', 'That’s a small letter.'), 6: tr('뒤집힌 9입니다.', 'That’s an upside-down 9.'), Q: tr('꼬리가 있네요.', 'It has a tail.'), 9: tr('뒤집힌 6입니다.', 'That’s an upside-down 6.'), '@': tr('골뱅이입니다.', 'That’s for emails.'), C: tr('누가 한 입 먹었습니다.', 'Someone took a bite out of it.'), [tr('ㅎ', 'G')]: tr('모자를 썼네요.', 'That one got distracted halfway.'), 3: tr('반쪽입니다.', 'That’s only half.'), '°': tr('너무 작습니다.', 'Way too small.') };
      for (const [c, x0, y0] of junk) {
        const t = s.el('div', 'thumb', { x: x0, y: y0, html: `<span>${c}</span>` });
        t.style.cssText += `;--s:60px;margin:0;rotate:${x0 * 7 % 50 - 25}deg;z-index:2;box-shadow:0 0 0 3px var(--bg)`;
        s.drag(t, {
          start: () => { t.style.rotate = '0deg'; t.style.zIndex = 3; },
          move: p => { t.style.left = clamp(p.x / s.W * 100, 4, 96) + '%'; t.style.top = clamp(p.y / s.H * 100, 22, 95) + '%'; },
          end: () => {
            t.style.zIndex = 2;
            const x = parseFloat(t.style.left), y = parseFloat(t.style.top);
            if (Math.abs(y - 45) / 100 * s.H > 50 || x < 5 || x > 95) return;
            if (c === '0') { t.remove(); g.thumb.hidden = false; sfx.pop(); s.say(tr('찾으셨군요. 이제 올리세요.', 'You found it. Now take it to 100.')); return; }
            sfx.bad(); s.toast(what[c]); t.style.left = x0 + '%'; t.style.top = y0 + '%';
          },
        });
      }
    } },

  { title: tr('자물쇠', 'Padlock'), sub: tr('999로 맞추세요.', 'Set it to 999.'),
    hints: [tr('버튼 하나가 숫자 두 개를 돌리기도 합니다. 9 다음은 0입니다.', 'One button may turn two digits. After 9 comes 0.'), tr('왼쪽 버튼부터 차례로 9를 맞추세요. 왼쪽 5번, 가운데 7번이면 됩니다.', 'Set the 9s one at a time from the left. Press the left button 5 times, then the middle one 7 times.')],
    setup(s) {
      const w = [4, 7, 2];
      const cells = w.map((_, i) => { const e = s.el('div', 'at', { x: 25 + i * 25, y: 45 }); e.style.cssText += ';width:22%;aspect-ratio:3/4;max-height:34%;border-radius:18px;display:grid;place-items:center;font:min(var(--vw)*20,110px)/1 var(--display)'; s.goal(() => w[i] === 9); return e; });
      const draw = () => cells.forEach((e, i) => { e.textContent = w[i]; e.style.background = w[i] === 9 ? 'var(--fill)' : 'var(--track)'; e.style.color = w[i] === 9 ? 'var(--on)' : '#fff'; });
      [[0, 1], [1, 2], [2]].forEach((t, i) => {
        const b = s.el('button', 'pbtn', { x: 25 + i * 25, y: 74, text: '+1' }); b.style.width = '22%'; b.setAttribute('aria-label', tr(`${i + 1}번째 버튼`, `Button ${i + 1}`));
        s.on(b, 'click', () => { t.forEach(k => { w[k] = (w[k] + 1) % 10; }); sfx.pop(); draw(); });
      });
      draw();
    } },

  { title: tr('결사반대', 'Over our dead bodies'), sub: tr('최대화 반대 시위가 열렸습니다.', 'A protest against maxing out has begun.'),
    hints: [tr('시위대가 밀고 있으면 못 이깁니다.', 'You can’t win while the protesters are pushing.'), tr('한 명씩 눌러서 날려 버리고, 돌아오기 전에 끝까지 당기세요.', 'Tap them one by one to send them flying, then pull to the end before they come back.')],
    setup(s) {
      const g = s.gauge({ y: 62, len: .74, size: 64, filter: (v, d, g) => g.v + (d > 0 ? d * Math.max(0, 1 - up() * .3) : d) });
      const guys = [0, 1, 2, 3, 4].map(i => {
        const e = s.el('div', 'guy'); let t = 0;
        e.setAttribute('role', 'button'); e.setAttribute('aria-label', tr('시위대', 'Protester'));
        s.on(e, 'pointerdown', ev => { ev.preventDefault(); if (t > 0) return; t = 7; s.say(tr('시위대는 금방 돌아옵니다.', 'The protesters come back quickly.')); e.classList.add('ko'); sfx.pop(); });
        s.tick(dt => {
          if (t > 0 && (t -= dt) <= 0) e.classList.remove('ko');
          e.style.left = Math.min(s.W - 20 - (4 - i) * 6, s.W * (.13 + .74 * g.p) + 48 + i * 34) + 'px';
          e.style.top = s.H * .62 - 4 + Math.sin(performance.now() / 90 + i) * 3 - (i % 2) * 6 + 'px';
        });
        return { get up() { return t <= 0; } };
      });
      const up = () => guys.filter(x => x.up).length;
      s.tick(dt => { const n = up(); if (n) g.set(g.v - n * 5 * dt); });
    } },
];
