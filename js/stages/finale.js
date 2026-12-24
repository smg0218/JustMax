// 100번. 99판 동안 끌려다닌 게이지가 마지막 상대다.
// 1막 거부 → 2막 역할 바꾸기 → 3막 1~99번 다시 켜기 → 4막 마지막 1
import { tr } from '../i18n.js';
import { clamp } from '../core.js';
import { sfx } from '../sound.js';
import { css, label, btn } from './lib.js';
import { face, CAT, box as carton } from '../pals.js';

const alive = (g, m) => { g.num.style.width = '100%'; g.mood = m => { g.num.innerHTML = face(m); }; g.mood(m); g.draw = () => { g.el.style.setProperty('--p', g.p); g.thumb.setAttribute('aria-valuenow', Math.floor(g.v)); g.el.classList.toggle('full', g.full); }; };

export default { title: tr('전부', 'Everything'), sub: tr('마지막입니다. 끝까지 올리세요.', 'This is the last one. Take it all the way.'), win: tr('전부 최대입니다.', 'Everything is at max.'),
  hints: [tr('게이지가 끌고 갈 때는 고리 안에 손가락을 두고 따라가세요. 타일이 안 켜지면 그 번호의 스테이지에서 무슨 일이 있었는지 떠올리세요.', 'When the gauge drags you, keep your finger inside the ring and follow. If a tile won’t light, remember what happened in that stage.'),
    tr('45번을 켜면 양옆이 꺼지고, 6번은 켜도 곧 꺼집니다. 62번은 다섯 번 누르세요. 고양이는 빈 상자로 보내세요. 100번은 맨 마지막입니다. 그리고 99에서는 손을 놓아 주세요.', 'Lighting 45 turns off its neighbors, and 6 goes out soon after. Press 62 five times. Send the cat to the empty box. 100 comes very last. And at 99, please let go.')],
  setup(s) {
    let act = 1, over = false; const lit = Array(100).fill(false);
    for (let n = 1; n < 100; n++) s.goal(() => lit[n]);
    s.goal(() => over);
    const talk = label(s, 50, 31, '', 'font:clamp(20px,var(--vw)*5.6,30px)/1.35 var(--display);width:92%;z-index:6');
    const lines = (a, then) => { const [t, ms] = a[0]; talk.textContent = t; s.after(ms, () => (a.length > 1 ? lines(a.slice(1), then) : then())); };

    // ---- 1막 ----
    const one = () => {
      const g = s.gauge({ y: 60, len: .72, size: 72, goal: false, label: tr('마지막 게이지', 'Last gauge'), canGrab: () => act === 1, keys: () => act === 1, filter: v => Math.min(v, 99), onChange: g => {
        if (act !== 1) return; g.mood(g.v > 60 ? 'sad' : 'flat'); if (g.v < 99) return;
        act = 1.5; g.drop(); g.mood('open'); g.shake(); sfx.bad();
        lines([[tr('잠깐만요.', 'Wait a second.'), 1300], [tr('100이 되면 이 게임이 끝나잖아요.', 'If I reach 100, this game is over.'), 2000]], () => {
          g.mood('sad'); lines([[tr('싫은데요.', 'I don’t want that.'), 1300]], () => { sfx.pop(); g.el.animate({ transform: [getComputedStyle(g.el).transform, 'translateY(120vh) rotate(50deg)'] }, { duration: 700, easing: 'ease-in', fill: 'forwards' }); s.after(750, () => { g.el.remove(); two(); }); });
        });
      } }); alive(g, 'flat');
    };

    // ---- 2막: 이번에는 게이지가 끌고, 사람이 손잡이가 된다 ----
    const two = () => {
      act = 2; talk.textContent = tr('규칙을 바꾸죠. 이번엔 당신이 손잡이입니다.', 'Let’s change the rules. You are the handle now.'); s.say(tr('고리에 손을 대고, 끌려가세요. 놓치면 안 됩니다.', 'Put your finger on the ring and be dragged. Don’t let go.'));
      const P = [[18, 47], [82, 47], [82, 66], [30, 66], [30, 88], [66, 88], [66, 76], [84, 76]], px = i => ({ x: P[i][0] / 100 * s.W, y: P[i][1] / 100 * s.H });
      const v = s.el('div', 'svgfull', { html: '<svg class="svgfull"><polyline fill="none" stroke="var(--track)" stroke-width="26" stroke-linejoin="round" stroke-linecap="round"/><polyline fill="none" stroke="var(--fill)" stroke-width="26" stroke-linejoin="round" stroke-linecap="round"/></svg>' }), [back, line] = v.firstChild.children;
      const ring = css(s.el('div', 'at'), 'width:104px;height:104px;border-radius:50%;border:9px solid var(--ink);background:var(--knob);color:var(--knobink);display:grid;place-content:center;text-align:center;font:19px/1.2 var(--display);cursor:grab;touch-action:none;z-index:5');
      let i = 0, k = 0, wait = 0, held = false, p = null, c = px(0), lost = 0;
      const LOST = [tr('놓치셨네요. 저는 99판 동안 한 번도 안 놓쳤는데요.', 'You let go. I never did, not once in 99 stages.'), tr('또 놓치셨네요. 끌려다니는 게 쉽지 않죠?', 'You let go again. Being dragged isn’t easy, is it?'), tr('손에 힘을 빼고 따라오세요.', 'Relax your hand and follow me.')];
      const at = () => { const a = px(i), b = px(Math.min(i + 1, P.length - 1)); c = { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }; ring.style.left = c.x + 'px'; ring.style.top = c.y + 'px'; line.setAttribute('points', [...P.slice(0, i + 1).map((_, j) => px(j)), c].map(q => `${q.x},${q.y}`).join(' ')); ring.innerHTML = tr(`당신<br>${Math.floor((i + k) / (P.length - 1) * 100)}`, `YOU<br>${Math.floor((i + k) / (P.length - 1) * 100)}`); };
      const draw = () => { if (act !== 2) return; back.setAttribute('points', P.map((_, j) => px(j)).map(q => `${q.x},${q.y}`).join(' ')); at(); }; s.resized = draw; draw();
      const miss = () => { if (!held) return; held = false; k = 0; wait = 0; at(); sfx.bad(); talk.textContent = LOST[Math.min(lost++, 2)]; };
      s.drag(ring, { start: q => { held = true; p = q; talk.textContent = tr('좋아요. 손을 떼지 말고 따라오세요.', 'Good. Don’t lift your finger, just follow.'); }, move: q => { p = q; return held; }, end: miss });
      s.tick(dt => {
        if (act !== 2 || !held) return; if (Math.hypot(p.x - c.x, p.y - c.y) > 74) return miss();
        if ((wait -= dt) > 0) return;
        const a = px(i), b = px(i + 1); k += dt * Math.min(s.W, 620) * [.34, .4, .46, .4, .55, .4, .3][i] / Math.hypot(b.x - a.x, b.y - a.y);
        if (k < 1) return at(); k = 0; i++; sfx.tick(i / P.length);
        if (i === 2) talk.textContent = tr('남이 끄는 대로 가는 기분, 어때요?', 'How does it feel to be dragged around?'); if (i === 4) { wait = 1; talk.textContent = tr('(잠깐 숨 좀 돌리고)', '(let me catch my breath)'); } if (i === 5) talk.textContent = tr('거의 다 왔어요.', 'Almost there.');
        if (i < P.length - 1) return at();
        act = 2.5; held = false; at(); sfx.max(); lines([[tr('당신도 최대가 됐네요.', 'You are at max now, too.'), 1500], [tr('좋아요. 그럼 정말 다 깼는지 볼까요?', 'Good. Let’s see if you really cleared them all.'), 1700]], () => { v.remove(); ring.remove(); three(); });
      });
    };

    // ---- 3막: 1~99번을 문질러 다시 켠다. 몇 개는 그 스테이지에서 하던 짓을 그대로 한다 ----
    const three = () => {
      act = 3; talk.textContent = ''; s.say(tr('지금까지 깬 스테이지입니다. 문질러서 전부 켜세요.', 'These are the stages you cleared. Rub to light them all up.'));
      const box = css(s.el('div', 'at', { x: 50, y: 58 }), '--c:min(var(--W)*.094,var(--H)*.063);width:calc(var(--c)*10);height:calc(var(--c)*10);touch-action:none;cursor:crosshair');
      const T = lit.concat(false).map((_, n) => { if (!n) return null; const e = css(s.el('div', '', { text: n }, box), `position:absolute;left:calc(var(--c)*${(n - 1) % 10});top:calc(var(--c)*${(n - 1) / 10 | 0});width:calc(var(--c) - 3px);height:calc(var(--c) - 3px);border-radius:6px;display:grid;place-items:center;font:calc(var(--c)*.4)/1 var(--display);background:var(--bg);color:var(--ink);transition:opacity .15s,scale .15s;pointer-events:none`); if (n < 100) e.dataset.ch = Math.ceil(n / 10); else css(e, 'background:var(--ink);color:var(--bg)'); return e; });
      let boxed = false, retry = 0, leak = 0, ready = false; const said = {}, once = (k, t) => { if (!said[k]) { said[k] = 1; s.toast(t); } };
      const paint = n => { T[n].style.opacity = lit[n] ? 1 : n === 62 ? .22 + retry * .13 : .22; T[n].style.scale = lit[n] ? 1 : .86; }; for (let n = 1; n < 100; n++) paint(n); T[100].style.opacity = .4;
      const cat = css(s.el('div', '', { html: CAT }, box), 'position:absolute;left:0;top:calc(var(--c)*7);width:calc(var(--c)*2);pointer-events:none;z-index:3;transition:left .4s,top .4s;filter:drop-shadow(0 0 2px var(--bg)) drop-shadow(0 0 2px var(--bg))'), under = [71, 72, 81, 82];
      const b = btn(s, 50, 95.5, tr('빈 상자', 'Empty box'), () => invite(), 'height:44px;min-height:0;padding:0 26px;font-size:17px;z-index:5'), invite = () => { if (boxed) return; b.style.translate = ''; boxed = true; sfx.pop(); s.toast(tr('역시 상자였습니다.', 'It was the box all along.')); cat.remove(); b.innerHTML = carton(true); css(b, 'height:min(calc(var(--H)*.105),76px);width:auto;aspect-ratio:4/3;background:none;padding:0;top:94.6%'); b.setAttribute('aria-label', tr('상자에 들어간 고양이', 'Cat in a box')); b.animate({ transform: ['translateY(-10px) scale(.9,1.1)', 'scale(1.1,.88)', 'none'] }, 350); };
      let bx = 0, by = 0; s.drag(b, { move: (_, d) => { if (boxed) return; bx += d.x; by += d.y; b.style.translate = `calc(-50% + ${bx}px) calc(-50% + ${by}px)`; }, end: () => invite() }); // 끌어다 주어도 된다
      let drag = null, from = null;
      const on = (n, first) => {
        if (ready) { if (n === 100) four(box, b); return; }
        if (n === 100) { if (first) { sfx.bad(); s.toast(tr('100번은 아직 안 깨셨잖아요.', 'You haven’t cleared 100 yet.')); } return; }
        if (lit[n]) return;
        if (!boxed && under.includes(n)) { if (first) said.cat = 0; once('cat', tr('야옹. (72번에서 온 고양이가 비키지 않음)', 'Meow. (The cat from 72 won’t move)')); return; }
        if (n === 62) { if (!first) { once('r', tr('62번은 문질러서는 안 켜집니다.', '62 won’t light up by rubbing.')); return; } retry++; sfx.tick(retry / 5); paint(62); if (retry < 5) return; }
        lit[n] = true; paint(n); sfx.tick(lit.filter(Boolean).length / 99);
        if (n === 6) leak = 6;
        if (n === 45) for (const o of [44, 46]) if (lit[o]) { lit[o] = false; paint(o); once('n', tr('45번이 양옆을 밀어냈습니다.', '45 pushed its neighbors out.')); }
        if (lit.filter(Boolean).length === 99) { ready = true; sfx.max(); s.say(tr('MAX 99/100. 하나 남았습니다.', 'MAX 99/100. One to go.')); css(T[100], 'opacity:1;z-index:4;outline:4px solid var(--bg)'); if (!matchMedia('(prefers-reduced-motion:reduce)').matches) T[100].animate({ scale: [1, 1.5, 1] }, { duration: 900, iterations: Infinity }); drag = null; }
      };
      const hit = (q, first) => { const r = box.getBoundingClientRect(), o = s.root.getBoundingClientRect(), c = r.width / 10 / s.u, x = Math.floor((q.x - (r.left - o.left) / s.u) / c), y = Math.floor((q.y - (r.top - o.top) / s.u) / c); if (x >= 0 && y >= 0 && x < 10 && y < 10) on(y * 10 + x + 1, first); };
      s.drag(box, { start: q => { from = q; drag = true; hit(q, true); }, move: q => { if (!drag || act !== 3) return false; const N = Math.ceil(Math.hypot(q.x - from.x, q.y - from.y) / 8), a = from; from = q; for (let i = 1; i <= N && drag; i++) hit({ x: a.x + (q.x - a.x) * i / N, y: a.y + (q.y - a.y) * i / N }, false); }, end: () => { drag = null; } });
      s.tick(dt => { if (act !== 3 || ready || !lit[6]) return; leak -= dt; T[6].style.opacity = .22 + .78 * clamp(leak / 6, 0, 1); if (leak <= 0) { lit[6] = false; paint(6); sfx.bad(); once('l', tr('6번이 또 샙니다.', '6 is leaking again.')); } });
    };

    // ---- 4막: 마지막 1은 당기는 게 아니다 ----
    const four = (box, b) => {
      act = 4; b.remove(); sfx.pop(); box.animate({ scale: [1, 2.2], opacity: [1, 0] }, { duration: 500, fill: 'forwards' }); s.after(450, () => { box.remove(); last(); });
    };
    const last = () => {
      s.say(tr('100번, 전부.', 'Stage 100. Everything.')); talk.style.left = '32%'; talk.style.top = '56%'; talk.style.width = '56%'; talk.textContent = tr('...정말 끝낼 거예요?', '...Do you really want to end it?');
      const sky = css(s.el('div'), 'position:absolute;left:-100vw;right:-100vw;bottom:0;height:0;overflow:hidden;pointer-events:none'); s.root.prepend(sky);
      const bands = css(s.el('div', '', { html: [10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map(c => `<i data-ch="${c}" style="flex:1;background:var(--bg)"></i>`).join('') }, sky), 'position:absolute;left:0;right:0;bottom:0;height:calc(var(--H) + var(--top));display:flex;flex-direction:column');
      bands.lastChild.style.flex = 1;
      css(talk, 'background:var(--ink);color:var(--bg);border-radius:18px;padding:12px 14px;box-shadow:0 0 0 5px var(--bg)');
      const SAY = [[12, tr('1번 기억나요? 그냥 올리면 됐잖아요.', 'Remember stage 1? You just pulled.')], [28, tr('숨기도 하고, 도망도 다니고.', 'I hid from you. I ran from you.')], [44, tr('50번에서 끝난 줄 알았죠?', 'You thought it ended at 50, right?')], [60, tr('고양이는 상자에서 잘 지낸대요.', 'I hear the cat is happy in its box.')], [76, tr('저, 100판 동안 꽤 즐거웠어요.', 'I had a good time, all 100 stages.')], [90, tr('이제 진짜 조금 남았네요.', 'Only a little left now.')]];
      let end = false, hold = 0, n = 0, want = 0; // 작별 인사를 읽을 수 있게 손잡이가 천천히 따라온다
      const g = s.gauge({ x: 80, y: 61, angle: -90, len: .56, size: 78, goal: false, label: tr('마지막 게이지', 'Last gauge'), canGrab: () => !end, keys: () => !end, onGrab: g => { want = g.v; }, filter: (v, d, g) => { if (!g.dragging) return Math.min(v, 99); want = clamp(want + d, 0, 99); return Math.min(g.v, want); }, onChange: g => {
        sky.style.height = end ? `calc((100% + var(--top))*${g.p})` : g.p * 82 + '%'; if (end) return; while (n < SAY.length && g.v >= SAY[n][0]) talk.textContent = SAY[n++][1]; g.mood(g.v > 70 ? 'smile' : g.v > 25 ? 'flat' : 'sad'); if (g.v >= 99 && !hold) { hold = .01; talk.textContent = tr('99. 이 마지막 1은 끌어서는 안 올라가요.', '99. You can’t drag me over this last 1.'); sfx.pop(); }
      }, onRelease: g => {
        if (end || g.v < 99) return; end = true; g.o.readonly = true; talk.textContent = tr('...놓아주는 거예요?', '...You’re letting me go?'); g.mood('open');
        s.after(1700, () => { g.mood('smile'); talk.textContent = tr('고마워요. 마지막은 제가 갈게요.', 'Thank you. I’ll do the last one myself.'); s.after(1500, () => { go = true; }); });
      } }); alive(g, 'sad'); let go = false;
      s.tick(dt => {
        if (go) { g.set(g.v + dt * .55); if (g.v >= 99.5) { g.set(100); if (!over) { over = true; } } return; }
        if (!end && g.dragging && want > g.v) g.set(Math.min(want, g.v + 15 * dt));
        if (hold && !end && g.dragging) { hold += dt; if (hold > 3.5) { hold = .01; g.shake(); talk.textContent = talk.textContent.startsWith(tr('꽉', 'You’re holding')) ? tr('100판 동안 잡고만 계셨잖아요. 한 번쯤은...', 'You’ve held on for 100 stages. Maybe just once...') : tr('꽉 잡고 계시네요. 그럼 저도 못 가요.', 'You’re holding on tight. Then I can’t go, either.'); } }
      });
    };
    one();
  } };
