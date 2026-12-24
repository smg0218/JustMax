import { VERSION, REPO } from './version.js';
import { store } from './store.js';
import { Stage } from './core.js';
import { setMuted, beep } from './sound.js';
import ch1 from './stages/ch1.js';
import ch2 from './stages/ch2.js';
import ch3 from './stages/ch3.js';
import ch4 from './stages/ch4.js';
import ch5 from './stages/ch5.js';

const CHAPTERS = [
  ['기본은 했습니다', ch1], ['말을 안 듣습니다', ch2], ['안 보입니다', ch3], ['머리를 씁니다', ch4], ['진짜 최대', ch5],
];
const STAGES = CHAPTERS.flatMap(c => c[1]);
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

function home() {
  const face = `<h1><span>Just</span><span>Max</span></h1><div></div><div class="foot"><span>끝까지 올리면 시작</span><a href="${REPO}">v${VERSION}</a></div>`;
  show('home', 1, `<section class="home"><div class="layer">${face}</div>
    <div class="layer flood" aria-hidden="true" inert></div><div class="arena"></div></section>`);
  const el = app.firstElementChild;
  // 물이 차오른 쪽의 제목은 같은 글자를 다른 색으로 겹쳐 그린다
  el.querySelector('.flood').innerHTML = el.querySelector('.layer').innerHTML;
  const s = stage = new Stage({
    root: el.querySelector('.arena'), counter: document.createElement('div'), sub: document.createElement('p'),
    def: { setup: s => s.gauge({ y: 76, len: .8, size: 76, label: '시작 게이지', onChange: g => el.style.setProperty('--p', g.p) }) },
  });
  s.counterEl.append(document.createElement('b'));
  s.start(() => { el.classList.add('go'); setTimeout(() => { if (stage === s) go('#stages'); }, 650); });
}

function list() {
  const n = store.cleared.length, next = STAGES.findIndex((_, i) => !store.isCleared(i + 1)) + 1;
  show('list', 0, `<header class="top"><div class="row"><h2>스테이지</h2><button id="home">처음 화면</button></div>
    <div class="total" style="--p:${n / 50}" role="img" aria-label="50개 중 ${n}개 클리어"><i></i><b>${n === 50 ? '50/50 MAX' : n + '/50'}</b></div></header>
    ${CHAPTERS.map(([name, st], c) => `<section class="band" data-ch="${c + 1}"><h3>${name}</h3><div class="tiles">${st.map((d, i) => {
      const k = c * 10 + i + 1, done = store.isCleared(k), open = store.isOpen(k);
      return `<button class="tile ${done ? 'done' : ''} ${k === next && open ? 'now' : ''}" data-n="${k}" ${open ? '' : 'disabled'} aria-label="스테이지 ${k}${done ? ' 클리어' : open ? '' : ' 잠김'}">${k}<small>${done ? 'MAX' : store.isSkipped(k) ? '건너뜀' : ''}</small></button>`;
    }).join('')}</div></section>`).join('')}
    <footer class="btm"><span>Just Max v${VERSION}</span><a href="${REPO}">GitHub</a><button id="wipe">기록 지우기</button></footer>`);
  app.querySelector('#home').onclick = () => go('#home');
  app.querySelectorAll('.tile').forEach(t => { t.onclick = () => go('#stage-' + t.dataset.n); });
  const w = app.querySelector('#wipe');
  w.onclick = () => { const now = performance.now(); if (w.dataset.sure) { if (now - w.dataset.sure > 500) { store.reset(); list(); } } else { w.dataset.sure = now; w.textContent = '정말 지우려면 한 번 더 누르세요'; } };
  app.querySelector('.now')?.scrollIntoView({ block: 'nearest' });
}

function play(n) {
  const def = STAGES[n - 1];
  show('play', Math.ceil(n / 10), `<section class="play"><nav class="hud"><button id="back">목록</button>
      <div class="count"><span>MAX <b>0/0</b></span></div>
      <button id="hint">힌트</button><button id="retry">다시</button><button id="mute"></button></nav>
    <div class="arena" id="arena"><div class="head"><h2>${n}. ${def.title}</h2><p>${def.sub || ''}</p></div></div></section>`);
  const $ = q => app.querySelector(q), root = $('.play');
  const s = stage = new Stage({ root: $('#arena'), title: $('h2'), sub: $('.head p'), counter: $('.count'), def });
  const mute = $('#mute'), label = () => { mute.textContent = '소리'; mute.classList.toggle('off', store.muted); mute.setAttribute('aria-pressed', !store.muted); };
  label();
  mute.onclick = () => { store.muted = !store.muted; setMuted(store.muted); label(); beep(660); };
  $('#back').onclick = () => go('#stages');
  $('#retry').onclick = () => play(n);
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
        <div class="btns"><button id="hx">닫기</button>${level < hints.length - 1 ? '<button id="hm">힌트 더 보기</button>' : n < 50 ? '<button id="hs">이 스테이지 건너뛰기</button>' : ''}</div>`;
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
      const all = store.cleared.length === 50, last = n === 50;
      const w = document.createElement('div'); w.className = 'win';
      w.innerHTML = `<h2>MAX</h2><p>${last ? '마지막 1%까지 올렸습니다. 플레이해 주셔서 감사합니다.' : def.win || QUIPS[n % QUIPS.length]}</p>
        <p>${all ? '50개 전부 최대. Just Max.' : `전체 ${store.cleared.length}/50`}</p>
        <div>${last ? '' : '<button class="big" id="next">다음</button>'}<button class="big alt" id="wlist">목록</button></div>`;
      root.append(w);
      w.querySelector('#next')?.addEventListener('click', () => go('#stage-' + (n + 1)));
      w.querySelector('#wlist').onclick = () => go('#stages');
      w.querySelector('button').focus({ preventScroll: true });
    }, 420);
  });
}

function route() {
  const m = /^#stage-(\d+)$/.exec(location.hash), n = m && +m[1];
  if (n >= 1 && n <= 50 && store.isOpen(n)) play(n);
  else if (m || location.hash === '#stages') list();
  else home();
}
// 사파리는 스타일시트가 오기 전에 모듈을 실행할 수 있다. 크기와 색을 읽어야 하니 기다렸다가 시작한다.
const css = document.querySelector('link[href="style.css"]');
let on = false;
const start = () => { if (on) return; on = true; fit(); addEventListener('hashchange', route); route(); };
if (!css || css.sheet) start();
else { css.addEventListener('load', start); css.addEventListener('error', start); setTimeout(start, 4000); }
// 아이폰: 화면 왼쪽 끝에 있는 손잡이를 끌 때 '뒤로 가기' 제스처가 먼저 잡지 않게 한다
document.addEventListener('touchstart', e => { if (e.cancelable && e.target.closest?.('.thumb')) e.preventDefault(); }, { passive: false });
