let ctx, muted = false;
export const isMuted = () => muted;
export const setMuted = m => { muted = m; };
function open() {
  ctx ??= new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state !== 'running') ctx.resume()?.catch?.(() => {});
  return ctx.state === 'running';
}
// iOS는 끄는 도중이 아니라 손을 뗄 때만 소리를 켤 수 있다. 백그라운드에 다녀온 뒤에도 다시 켠다.
for (const t of ['pointerup', 'touchend', 'click', 'keydown']) window.addEventListener(t, () => { if (!muted) try { open(); } catch { /* 무시 */ } }, { capture: true, passive: true });
export function beep(freq = 440, dur = .06, type = 'square', vol = .04, delay = 0) {
  if (muted) return;
  try {
    if (!open()) return;
    const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(ctx.destination);
    o.start(t); o.stop(t + dur);
  } catch { /* 소리가 없어도 게임은 된다 */ }
}
export const sfx = {
  tick: p => beep(180 + p * 620, .035, 'square', .018),
  max: () => { beep(784, .09); beep(1175, .16, 'square', .04, .07); },
  bad: () => { beep(170, .16, 'sawtooth', .04); beep(110, .22, 'sawtooth', .04, .09); },
  pop: () => beep(520, .05, 'triangle', .08),
  win: () => [523, 659, 784, 1047].forEach((f, i) => beep(f, .16, 'square', .04, i * .08)),
};
