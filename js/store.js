const KEY = 'justmax.v1';
const fresh = () => ({ cleared: [], skipped: [], extra: false, muted: false, lang: 'ko' });
const nums = a => Array.isArray(a) ? [...new Set(a.filter(n => Number.isInteger(n) && n >= 1 && n <= 100))] : [];
function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (d && typeof d === 'object') return { cleared: nums(d.cleared), skipped: nums(d.skipped), extra: !!d.extra, muted: !!d.muted, lang: d.lang === 'en' ? 'en' : 'ko' };
  } catch { /* 저장소가 막혀 있거나 깨졌으면 지금 값을 쓴다 */ }
}
let data = load() || fresh();
// 다른 탭에서 저장한 기록을 덮어쓰지 않도록, 고치기 직전에 다시 읽는다
function change(fn) {
  data = load() || data; fn(data);
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* 무시 */ }
}
export const store = {
  get cleared() { return data.cleared; },
  isCleared: n => data.cleared.includes(n),
  isSkipped: n => data.skipped.includes(n),
  // 앞 스테이지를 깨거나 건너뛰면 다음이 열린다
  isOpen: n => (n <= 50 || data.extra) && (n === 1 || n === 51 || data.cleared.includes(n - 1) || data.skipped.includes(n - 1) || data.cleared.includes(n)),
  clear(n) { change(d => { if (!d.cleared.includes(n)) d.cleared.push(n); d.skipped = d.skipped.filter(x => x !== n); }); },
  skip(n) { change(d => { if (!d.cleared.includes(n) && !d.skipped.includes(n)) d.skipped.push(n); }); },
  // 51~100을 열었는지
  get extra() { return data.extra; },
  set extra(v) { change(d => { d.extra = v; }); },
  get muted() { return data.muted; },
  set muted(m) { change(d => { d.muted = m; }); },
  get lang() { return data.lang; },
  set lang(l) { change(d => { d.lang = l; }); },
  kept: l => load()?.lang === l, // 정말 저장됐는지
  reset() { change(d => { d.cleared = []; d.skipped = []; d.extra = false; }); },
};
