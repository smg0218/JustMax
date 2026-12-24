import { VERSION, REPO } from './version.js';
import { store } from './store.js';
import { Stage } from './core.js';
import { setMuted, beep } from './sound.js';
import ch1 from './stages/ch1.js';
import ch2 from './stages/ch2.js';
import ch3 from './stages/ch3.js';
import ch4 from './stages/ch4.js';
import ch5 from './stages/ch5.js';
import ch6 from './stages/ch6.js';
import ch7 from './stages/ch7.js';
import ch8 from './stages/ch8.js';
import ch9 from './stages/ch9.js';
import ch10 from './stages/ch10.js';
import { face, box, residents } from './pals.js';

const CHAPTERS = [
  ['기본은 했습니다', ch1], ['말을 안 듣습니다', ch2], ['안 보입니다', ch3], ['머리를 씁니다', ch4], ['진짜 최대', ch5],
  ['상식은 두고 오세요', ch6], ['화면도 믿지 마세요', ch7], ['살다 보면', ch8], ['이번엔 진짜 머리', ch9], ['최대의 최대', ch10],
];
const STAGES = CHAPTERS.flatMap(c => c[1]), HALF = 50, ALL = STAGES.length;
const QUIPS = ['끝까지 올렸습니다.', '더 올릴 데가 없습니다.', '꽉 찼습니다.', '이 이상은 없습니다.', '전부 최대입니다.'];
const app = document.getElementById('app');
let stage;
setMuted(store.muted);

// 큰 모니터(QHD, UHD 등)에서는 화면 전체를 비례해서 키운다
const fit = () => document.documentElement.style.setProperty('--u', Math.max(1, Math.min(innerWidth / 1280, innerHeight / 860)).toFixed(3));
fit(); addEventListener('resize', fit);

const go = h => { if (location.hash === h) route(); else location.hash = h; };
function show(name, ch, html) {
  stage?.destroy(); stage = null;
  document.body.dataset.screen = name; document.body.dataset.ch = ch;
  delete document.body.dataset.state;
  app.innerHTML = html;
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(document.body).getPropertyValue(name === 'list' ? '--list' : '--bg').trim() || '#fff';
  window.scrollTo(0, 0);
}

// 50번을 깨면 50에서 시작하는 두 번째 게이지가 생긴다. 그걸 끝까지 올리면 51~100이 열린다.
function home() {
  const two = store.isCleared(HALF);
  const face = `<h1><span>Just</span><span>Max</span></h1><div></div><div class="foot"><span>${two && !store.extra ? '게이지가 하나 더 생겼습니다' : '끝까지 올리면 시작'}</span><a href="${REPO}">v${VERSION}</a></div>`;
  show('home', 1, `<section class="home"><div class="layer">${face}</div>
    <div class="layer flood" aria-hidden="true" inert></div><div class="arena"></div></section>`);
  const el = app.firstElementChild, flood = el.querySelector('.flood');
  // 물이 차오른 쪽의 제목은 같은 글자를 다른 색으로 겹쳐 그린다
  flood.innerHTML = el.querySelector('.layer').innerHTML;
  const water = (g, ch) => { flood.dataset.ch = ch; el.style.setProperty('--p', g.p); };
  const s = stage = new Stage({
    root: el.querySelector('.arena'), counter: document.createElement('div'), sub: document.createElement('p'),
    def: { setup: s => {
      if (!two) { s.gauge({ y: 76, len: .8, size: 76, label: '시작 게이지', onChange: g => water(g, 1) }); return; }
      const size = Math.min(70, s.H * .12);
      const a = s.gauge({ y: 60, len: .8, size, max: HALF, goal: false, label: '1~50 시작 게이지', onChange: g => water(g, 1) });
      const b = s.gauge({ y: 77, len: .8, size, min: HALF, max: ALL, goal: false, label: '51~100 시작 게이지', cls: 'more', onChange: g => water(g, 6) });
      b.el.dataset.ch = 6; if (!store.extra) b.el.classList.add('warn');
      s.goal(() => a.full || b.full); s.part2 = () => b.full;
      // 제목과 첫 게이지 사이의 빈자리에 산다
      if (store.isCleared(ALL)) residents(s, () => [(el.querySelector('h1').getBoundingClientRect().bottom - el.getBoundingClientRect().top) / s.u, s.H * .6 - size / 2 - 4], el.querySelectorAll('.layer:first-child h1 span'));
    } },
  });
  s.counterEl.append(document.createElement('b'));
  s.start(() => { const more = s.part2?.(); if (more) store.extra = true; el.classList.add('go'); setTimeout(() => { if (stage === s) go(more ? '#stages-2' : '#stages'); }, 650); });
}

function list(part = 1) {
  const from = part === 2 ? HALF : 0, n = store.cleared.filter(k => k > from && k <= from + HALF).length, end = from + HALF, total = part === 2 ? store.cleared.length : n;
  const next = STAGES.findIndex((_, i) => i >= from && !store.isCleared(i + 1)) + 1;
  show('list', 0, `<header class="top"><div class="row"><h2>스테이지</h2><div class="nav">${store.extra ? `<button id="part">${part === 2 ? '1~50' : '51~100'}</button>` : ''}<button id="home">처음 화면</button></div></div>
    <div class="total" style="--p:${total / end}" role="img" aria-label="${from + 1}번부터 ${end}번까지 ${n}개 클리어"><i></i><b>${total}/${end}${total === end ? ' MAX' : ''}</b></div></header>
    ${CHAPTERS.slice(from / 10, end / 10).map(([name, st], c) => `<section class="band" data-ch="${from / 10 + c + 1}"><h3>${name}</h3><div class="tiles">${st.map((d, i) => {
      const k = from + c * 10 + i + 1, done = store.isCleared(k), open = store.isOpen(k);
      return `<button class="tile ${done ? 'done' : ''} ${k === next && open ? 'now' : ''}" data-n="${k}" ${open ? '' : 'disabled'} aria-label="스테이지 ${k}${done ? ' 클리어' : open ? '' : ' 잠김'}">${k}<small>${done ? 'MAX' : store.isSkipped(k) ? '건너뜀' : ''}</small></button>`;
    }).join('')}</div></section>`).join('')}
    <footer class="btm"><span>Just Max v${VERSION}</span><a href="${REPO}">GitHub</a><button id="wipe">기록 지우기</button></footer>`);
  app.querySelector('#home').onclick = () => go('#home');
  app.querySelector('#part')?.addEventListener('click', () => go(part === 2 ? '#stages' : '#stages-2'));
  app.querySelectorAll('.tile').forEach(t => { t.onclick = () => go('#stage-' + t.dataset.n); });
  const w = app.querySelector('#wipe');
  w.onclick = () => { const now = performance.now(); if (w.dataset.sure) { if (now - w.dataset.sure > 500) { store.reset(); go('#stages'); } } else { w.dataset.sure = now; w.textContent = '정말 지우려면 한 번 더 누르세요'; } };
  app.querySelector('.now')?.scrollIntoView({ block: 'nearest' });
}

function play(n, retries = 0) {
  const def = STAGES[n - 1], back = n > HALF ? '#stages-2' : '#stages', last = n === HALF || n === ALL;
  show('play', Math.ceil(n / 10), `<section class="play"><nav class="hud"><button id="back">목록</button>
      <div class="count"><span>MAX <b>0/0</b></span></div>
      <button id="hint">힌트</button><button id="retry">다시</button><button id="mute"></button></nav>
    <div class="arena" id="arena"><div class="head"><h2>${n}. ${def.title}</h2><p>${def.sub || ''}</p></div></div></section>`);
  const $ = q => app.querySelector(q), root = $('.play');
  const s = stage = new Stage({ root: $('#arena'), title: $('h2'), sub: $('.head p'), counter: $('.count'), def });
  s.retries = retries;
  const mute = $('#mute'), label = () => { mute.textContent = '소리'; mute.classList.toggle('off', store.muted); mute.setAttribute('aria-pressed', !store.muted); };
  label();
  mute.onclick = () => { store.muted = !store.muted; setMuted(store.muted); label(); beep(660); };
  $('#back').onclick = () => go(back);
  $('#retry').onclick = e => { play(n, retries + 1); if (!e.detail) app.querySelector('#retry').focus({ preventScroll: true }); }; // 키보드로 눌렀으면 계속 누를 수 있게
  let sheet, level = 0;
  const low = matchMedia('(max-height:430px)'), sync = () => s.pause(low.matches || (!!sheet && !s.hintSlot));
  low.addEventListener('change', sync, { signal: s.signal });
  const close = () => { const was = sheet; if (was) dispatchEvent(new Event('blur')); was?.remove(); sheet = null; sync(); if (was && !s.done && document.activeElement === document.body) $('#hint').focus({ preventScroll: true }); };
  $('#hint').onclick = () => {
    if (s.done) return;
    if (sheet) return close();
    sheet = document.createElement('div'); sheet.className = 'sheet';
    const hints = s.hints || def.hints; // 배치가 매번 바뀌는 스테이지는 힌트도 그때 만든다
    const draw = () => {
      sheet.innerHTML = `<h3>힌트</h3>${hints.slice(0, level + 1).map(h => `<p>${h}</p>`).join('')}<div class="slot" hidden></div>
        <div class="btns"><button id="hx">닫기</button>${level < hints.length - 1 ? '<button id="hm">힌트 더 보기</button>' : !last ? '<button id="hs">이 스테이지 건너뛰기</button>' : ''}</div>`;
      sheet.querySelector('#hx').onclick = close;
      sheet.querySelector('#hm')?.addEventListener('click', () => { level++; draw(); });
      const hs = sheet.querySelector('#hs'), born = performance.now();
      let sure = 0;
      // 연타로 넘어가지 않도록 잠깐 기다렸다가, 한 번 더 확인한다
      hs?.addEventListener('click', () => {
        const now = performance.now();
        if (now - born < 600) return;
        if (!sure) { sure = now; hs.textContent = '정말 건너뛰기'; return; }
        if (now - sure > 400) { store.skip(n); go('#stage-' + (n + 1)); }
      });
      if (s.hintSlot) { sheet.querySelector('.slot').hidden = false; sheet.querySelector('.slot').append(s.hintSlot); }
    };
    draw(); root.append(sheet); sync(); sheet.querySelector('#hx').focus({ preventScroll: true });
  };
  addEventListener('keydown', e => { if (e.key === 'Escape' && sheet) { e.stopImmediatePropagation(); close(); } }, { signal: s.signal });
  sync();
  s.start(() => {
    store.clear(n); document.body.dataset.state = 'cleared';
    setTimeout(() => {
      if (stage !== s) return;
      close();
      const from = n > HALF ? HALF : 0, c = from ? store.cleared.length : store.cleared.filter(k => k <= HALF).length;
      const w = document.createElement('div'); w.className = n === ALL ? 'win fin' : 'win';
      w.innerHTML = `<h2>MAX</h2>${n === ALL ? `<div class="pals" aria-hidden="true"><span>또 올리러 와요.</span><i class="th">${face('smile')}</i><i class="ct">${box(true)}</i></div><div class="end100" aria-hidden="true">${CHAPTERS.map((_, c) => `<i data-ch="${c + 1}" ><b style="width:${[...Array(10)].filter((_, i) => store.isCleared(c * 10 + i + 1)).length * 10}%"></b></i>`).join('')}</div>` : ''}<p>${n === HALF ? '마지막 1%까지 올렸습니다. 그런데 처음 화면에 뭔가 생긴 것 같습니다.' : n === ALL ? (store.cleared.length === ALL ? '이제 정말로 더 올릴 것이 없습니다. 플레이해 주셔서 감사합니다.' : '끝까지 오셨습니다. 이제 건너뛴 스테이지만 남았습니다.') : def.win || QUIPS[n % QUIPS.length]}</p>
        <p>${store.cleared.length === ALL ? '100개 전부 최대. Just Max.' : `전체 ${c}/${from + HALF}`}</p>
        <div>${last ? '<button class="big" id="whome">처음 화면</button>' : '<button class="big" id="next">다음</button>'}<button class="big alt" id="wlist">목록</button></div>`;
      root.append(w);
      w.querySelector('#next')?.addEventListener('click', () => go('#stage-' + (n + 1)));
      w.querySelector('#whome')?.addEventListener('click', () => go('#home'));
      w.querySelector('#wlist').onclick = () => go(back);
      w.querySelector('button').focus({ preventScroll: true });
    }, 420);
  });
}

function route() {
  const m = /^#stage-(\d+)$/.exec(location.hash), n = m && +m[1];
  if (n >= 1 && n <= ALL && store.isOpen(n)) play(n);
  else if (store.extra && (n > HALF || location.hash === '#stages-2')) list(2);
  else if (m || location.hash.startsWith('#stages')) list();
  else home();
}
// 사파리는 스타일시트가 오기 전에 모듈을 실행할 수 있다. 크기와 색을 읽어야 하니 기다렸다가 시작한다.
const css = document.querySelector('link[href="style.css"]');
let on = false;
const start = () => { if (on) return; on = true; fit(); addEventListener('hashchange', route); route(); };
if (!css || css.sheet) start();
else { css.addEventListener('load', start); css.addEventListener('error', start); setTimeout(start, 4000); }
// 아이폰: 화면 왼쪽 끝에 있는 손잡이를 끌 때 '뒤로 가기' 제스처가 먼저 잡지 않게 한다.
// 안드로이드: 물건을 튕기듯 놓은 직후에 누른 버튼이 무시되지 않게 한다.
document.addEventListener('touchstart', e => { if (e.cancelable && e.target.closest?.('.thumb, .card') && !e.target.closest('button')) e.preventDefault(); }, { passive: false });
