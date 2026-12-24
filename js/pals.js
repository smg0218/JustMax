// 마스코트(얼굴 달린 손잡이)와 고양이. 72번, 100번, 엔딩, 처음 화면이 같이 쓴다.
import { tr } from './i18n.js';
import { sfx } from './sound.js';

const MOUTH = { flat: 'M18 40h16', sad: 'M17 43q9-9 18 0', smile: 'M16 37q10 11 20 0', open: 'M20 38h12v8H20z' };
export const face = m => `<svg viewBox="0 0 52 60" width="62%" style="display:block;margin:auto"><circle cx="17" cy="24" r="5" fill="currentColor"/><circle cx="35" cy="24" r="5" fill="currentColor"/><path d="${MOUTH[m]}" stroke="currentColor" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const cat = '<path d="M14 80c-8-26 2-44 14-48L30 8l18 16h24L90 8l2 24c12 4 22 22 14 48z" fill="var(--ink)"/><circle cx="44" cy="44" r="6" fill="var(--bg)"/><circle cx="76" cy="44" r="6" fill="var(--bg)"/><path d="M52 58q8 8 16 0" stroke="var(--bg)" stroke-width="4" fill="none" stroke-linecap="round"/>';
export const CAT = `<svg viewBox="0 0 120 84" width="100%" style="display:block">${cat}</svg>`;
// 종이 상자. 고양이는 상자 앞면 뒤에 그려서 안에 앉은 것처럼 보인다.
export const box = full => `<svg viewBox="0 0 160 120" style="display:block;width:100%;height:100%;overflow:visible"><path d="M24 58h112v26H24z" fill="#6f4622"/>${full ? `<g class="in" transform="translate(20 2)">${cat}<path d="M34 74c-10 0-12 16 0 16s10-16 0-16zM86 74c-10 0-12 16 0 16s10-16 0-16z" fill="var(--ink)" transform="translate(0 -8)"/></g>` : ''}<path d="M20 66h120l-6 52H26z" fill="#cf965a"/><path d="M20 66 4 84l16 8 12-26zM140 66l16 18-16 8-12-26z" fill="#b87c43"/><path d="M71 66h18v18H71z" fill="#ecd0a4"/>${full ? '<path d="M44 64h18v7a9 9 0 0 1-18 0zM98 64h18v7a9 9 0 0 1-18 0z" fill="var(--ink)" stroke="#cf965a" stroke-width="2"/>' : ''}</svg>`;

// 공식 이름. 고양이는 미니, 동그라미는 맥스(성은 저스트).
// 맥스의 이름은 화면에 글로 적지 않는다. 처음 화면의 제목이 이름표다.
const CAT_NAME = tr('미니', 'Mini');
const SAY = {
  face: {
    name: tr('마스코트', 'Mascot'), tap: [tr('또 왔네요!', 'You’re back!'), tr('오늘은 뭘 올릴까요?', 'What are we raising today?'), tr(`${CAT_NAME}는 상자를 무척 좋아해요.`, `${CAT_NAME} really loves boxes.`), tr('저 말고 아래 걸 끌어 주세요.', 'Drag the one below, not me.'), tr('99에서 놓아준 거, 아직 기억해요.', 'I still remember you letting go at 99.'), tr('최대가 아니어도 괜찮아요. 농담이에요.', 'Not at max? That’s fine. Kidding.'), tr('간지러워요. 77번 친구한테 하세요.', 'That tickles. Try stage 77 instead.')],
    pull: [tr('어어, 저는 이제 은퇴했어요.', 'Whoa, I’m retired now.'), tr('여기가 제 100이에요.', 'This spot is my 100.'), tr('끌려다니는 건 이제 당신 차례예요.', 'Being dragged around is your job now.'), tr('아무리 끌어도 더 갈 데가 없어요.', 'Pull all you like. I’m already there.')],
    called: [tr('네?', 'Yes?'), tr('저 부르셨어요?', 'You called?'), tr('네, 듣고 있어요.', 'Yes, I’m listening.'), tr('이름이 너무 크게 적혀 있긴 해요.', 'They did write my name rather large.')], surname: [tr('그건 제 성이에요.', 'That’s only half of me.'), tr('성만 부르면 서운해요.', 'Just... what?')],
  },
  cat: {
    name: tr('상자 속 고양이', 'Cat in a box'), tap: [tr('야옹.', 'Meow.'), tr('(골골골골)', '(purrrrrr)'), tr('야옹? (생선은 어디 있냐는 뜻)', 'Meow? (Where is the fish?)'), tr('(상자가 아주 마음에 든다)', '(Very pleased with the box)'), tr('(못 들은 척한다)', '(Pretends not to hear)')],
    pull: [tr('(상자가 꿈쩍도 하지 않는다)', '(The box does not budge)'), tr('야옹! (남의 집을 왜 끌어)', 'Meow! (Hands off my house)'), tr('(앞발로 바닥을 붙잡았다)', '(Grips the floor with both paws)'), tr('하악. (이사 안 갑니다)', 'Hiss. (Not moving out)')],
  },
};
// 100번을 깬 사람의 처음 화면에 사는 둘. 누르면 말하고, 끌면 버틴다.
export function residents(s, room, title) {
  const bubble = s.el('b', 'talk'); bubble.setAttribute('role', 'status'); let quiet = 0, size = 60, left = 0, who = null;
  const aim = () => { const isCat = who === c; bubble.classList.toggle('r', isCat); bubble.style.left = isCat ? 'auto' : left + 'px'; bubble.style.right = isCat ? s.W * .07 + size * 1.44 + 10 + 'px' : 'auto'; };
  const talk = (e, t) => { who = e; bubble.textContent = t; aim(); bubble.classList.add('on'); quiet = 2.8; e.getAnimations().forEach(a => a.cancel()); };
  const make = (k, html) => {
    const e = s.el('button', 'pal ' + k, { html }), n = { tap: 0, pull: 0, called: 0, surname: 0 }; let x = 0, y = 0, far = false;
    e.setAttribute('aria-label', SAY[k].name);
    const say = how => { const a = SAY[k][how]; talk(e, a[n[how]++ % a.length]); };
    const tap = (how = 'tap') => { say(how); sfx.pop(); e.animate({ transform: ['none', 'translateY(-14px) scale(1.04)', 'none', 'scale(1.08,.9)', 'none'] }, 420); };
    s.drag(e, {
      start: () => { x = y = 0; far = false; },
      // 고무줄처럼 조금만 딸려 오다가 멈춘다
      move: (_, d) => { x += d.x; y += d.y; const r = Math.hypot(x, y), m = 12 * (1 - Math.exp(-r / 40)); if (r > 0) e.style.transform = `translate(${x / r * m}px,${y / r * m}px)`; if (r > 22 && !far) { far = true; say('pull'); sfx.bad(); } },
      end: (_, ev) => { const t = e.style.transform; e.style.transform = ''; if (far) e.animate({ transform: [t, 'translate(-4px,0)', 'translate(3px,0)', 'none'] }, 300); else if (ev.type === 'pointerup') tap(); },
    });
    s.on(e, 'click', ev => { if (!ev.detail) tap(); }); // 키보드
    e.answer = tap; return e;
  };
  const f = make('face', face('smile')), c = make('cat', box(true));
  title.forEach((t, i) => s.on(t, 'click', () => f.answer(i ? 'called' : 'surname')));
  // 동그라미, 말풍선, 고양이 순서로 놓고 말풍선 꼬리는 말하는 쪽을 가리킨다
  const place = () => {
    const [top, bottom] = room(), y = (top + bottom) / 2, side = s.W * .07; size = Math.max(34, Math.min(84, (bottom - top) * .86, s.W * .17));
    const gap = Math.min(300, s.W - side * 2 - size * 2.44), right = s.W - side; s.root.style.setProperty('--pal', size + 'px');
    c.style.left = right - size * .72 + 'px'; f.style.left = right - size * 1.94 - gap + 'px'; left = right - size * 1.44 - gap + 12;
    for (const e of [f, c, bubble]) e.style.top = y + 'px';
    bubble.style.maxWidth = gap - 22 + 'px'; aim();
  };
  for (const e of [f, c]) e.classList.add('at'); s.resized = place; place(); document.fonts?.ready.then(() => { if (!s.signal.aborted) place(); });
  s.tick(dt => { if (quiet > 0 && (quiet -= dt) <= 0) bubble.classList.remove('on'); });
}
