// 해상도별로 100개 스테이지·홈·목록의 잘림과 겹침을 좌표로 검사한다. 사용법: node tests/layout.mjs
// SHOT=폴더 를 주면 스크린샷도 저장한다.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { serve } from './server.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
export const SIZES = {
  '아이폰 SE': [320, 568], '갤럭시 소형': [360, 640], '아이폰 SE3 사파리': [375, 553], '아이폰 15 사파리': [393, 659], '아이폰 프로맥스 사파리': [430, 739], '픽셀 크롬': [412, 785], '폴드 접힘': [344, 748], '폴드 펼침': [690, 800],
  '아이패드 세로': [768, 954], '아이패드 가로': [1180, 746], '저가 노트북 크롬': [1366, 633], '맥북 에어 13': [1440, 789], '맥북 프로 14': [1512, 857], '맥북 프로 16': [1728, 999],
  'FHD 125%': [1536, 730], FHD: [1920, 945], '울트라와이드': [3440, 1305], QHD: [2560, 1305], 'UHD 150%': [2560, 1305], 'UHD 100%': [3840, 2025],
};
const srv = await serve(fileURLToPath(new URL('..', import.meta.url))), browser = await chromium.launch();
const only = process.env.ONLY?.split(','), jobs = Object.entries(SIZES).filter(([k]) => !only || only.includes(k)); let bad = 0;
const check = () => {
  const out = [], W = innerWidth, H = innerHeight, head = document.querySelector('.head p');
  if (document.documentElement.scrollWidth > W) out.push('가로 스크롤');
  const vis = e => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); return s.visibility !== 'hidden' && s.display !== 'none' && r.width > 0; };
  const sel = '.hud button, .hud .count, .thumb, .end, .pbtn, .cell, .card, .play h2, .home h1, .home .foot > *, .tile, .top h2';
  for (const e of document.querySelectorAll(sel)) {
    if (!vis(e) || e.closest('.flood')) continue; const r = e.getBoundingClientRect(), n = (e.className || e.tagName) + ':' + e.textContent.slice(0, 8), T = 3;
    if (r.left < -T || r.right > W + T || (document.body.dataset.screen !== 'list' && (r.top < -T || r.bottom > H + T))) out.push(`잘림 ${n} [${[r.left, r.top, r.right, r.bottom].map(Math.round)}]`);
  }
  // 글자가 단추나 카드 밖으로 넘치는지, 글이 화면 밖으로 나가는지 (언어마다 길이가 다르다)
  for (const e of document.querySelectorAll('.pbtn, .card, .cell, .big, #arena b.at, .hud button, #arena [role=status], .home .lang')) {
    if (!vis(e) || !e.textContent.trim() || e.closest('.flood')) continue; const g = document.createRange(); g.selectNodeContents(e); const t = g.getBoundingClientRect(), r = e.getBoundingClientRect(), n = e.textContent.trim().slice(0, 14);
    if (document.body.dataset.ch !== '7' || !e.closest('[style*=translateX]')) if (t.left < -2 || t.right > W + 2) out.push(`글 잘림 ${n}`);
    if (e.matches('.pbtn, .card, .cell, .big, .hud button, [role=status]') && (t.width > r.width + 1 && t.height < r.height * 3 || t.height > r.height + 6)) out.push(`글 넘침 ${n} ${Math.round(t.width)}x${Math.round(t.height)}>${Math.round(r.width)}x${Math.round(r.height)}`);
  }
  if (head) {
    const g = document.createRange(); g.selectNodeContents(head);
    for (const h of g.getClientRects()) for (const e of document.querySelectorAll('.arena .thumb, .arena .pbtn, .arena .cell, .arena .card, .arena canvas, .arena button.at')) {
      if (!vis(e)) continue; const r = e.getBoundingClientRect();
      if (r.left < h.right && r.right > h.left && r.top < h.bottom - 2 && r.bottom > h.top) out.push(`설명 가림 ${e.className || e.tagName}`);
    }
  }
  return [...new Set(out)];
};
await Promise.all([0, 1, 2, 3].map(async () => {
  while (jobs.length) {
    const [name, [w, h]] = jobs.shift(), ctx = await browser.newContext({ viewport: { width: w, height: h } }), res = {};
    await ctx.addInitScript(LANG => { localStorage['justmax.v1'] = JSON.stringify({ cleared: [50, 100], skipped: [...Array(100)].map((_, i) => i + 1), extra: true, muted: true, lang: LANG }); }, process.env.GLANG);
    const p = await ctx.newPage();
    for (const s of ['home', 'stages', 'stages-2', ...[...Array(100)].map((_, i) => 'stage-' + (i + 1))]) {
      await p.goto(srv.url + '#' + s); if (s === 'home') await p.evaluate(() => document.fonts.ready);
      await p.waitForTimeout(90); const r = await p.evaluate(check); if (r.length) res[s] = r;
      if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/L-${w}x${h}-${s}.png` });
    }
    const n = Object.keys(res).length; bad += n; console.log(`${n ? '✗' : '✓'} ${name} ${w}x${h}`); for (const [s, r] of Object.entries(res)) console.log('   ', s, r.slice(0, 4).join(' / '));
    await ctx.close();
  }
}));
await browser.close(); srv.close(); process.exit(bad ? 1 : 0);
