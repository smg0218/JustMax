const KEY = 'justmax.v1';
const fresh = () => ({ cleared: [], skipped: [], muted: false });
let data = fresh();
try {
  const d = JSON.parse(localStorage.getItem(KEY));
  const nums = a => Array.isArray(a) ? [...new Set(a.filter(n => Number.isInteger(n) && n >= 1 && n <= 50))] : [];
  if (d && typeof d === 'object') data = { cleared: nums(d.cleared), skipped: nums(d.skipped), muted: !!d.muted };
} catch { /* 저장소가 막혀 있거나 깨졌으면 새로 시작 */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* 무시 */ } };
export const store = {
  get cleared() { return data.cleared; },
  isCleared: n => data.cleared.includes(n),
  isSkipped: n => data.skipped.includes(n),
  // 앞 스테이지를 깨거나 건너뛰면 다음이 열린다
  isOpen: n => n === 1 || data.cleared.includes(n - 1) || data.skipped.includes(n - 1) || data.cleared.includes(n),
  clear(n) { if (!data.cleared.includes(n)) data.cleared.push(n); data.skipped = data.skipped.filter(x => x !== n); save(); },
  skip(n) { if (!data.cleared.includes(n) && !data.skipped.includes(n)) data.skipped.push(n); save(); },
  get muted() { return data.muted; },
  set muted(m) { data.muted = m; save(); },
  reset() { data = { ...fresh(), muted: data.muted }; save(); },
};
