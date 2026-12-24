// Playwright와 같은 모양으로 W3C WebDriver를 감싼 최소 어댑터. 풀이 테스트를 Firefox와 WebKit에서도 돌리기 위한 것.
// GECKODRIVER, FIREFOX, WEBKITDRIVER, MINIBROWSER 환경 변수로 실행 파일 위치를 준다. WebKit은 Xvfb 같은 DISPLAY가 필요하다.
import { spawn } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
const sleep = ms => new Promise(r => setTimeout(r, ms));
let nextPort = 4600 + Math.floor(Math.random() * 4000);
const EL = 'element-6066-11e4-a52e-4f735466cecf';
const KEYS = { ArrowLeft: '\uE012', ArrowUp: '\uE013', ArrowRight: '\uE014', ArrowDown: '\uE015', Enter: '\uE007', Escape: '\uE00C', Tab: '\uE004', ' ': ' ' };

export async function launch(engine) {
  const all = new Set();
  return {
    newContext: async ({ viewport }) => {
      const port = nextPort++, ff = engine === 'firefox', exe = ff ? process.env.GECKODRIVER || 'geckodriver' : process.env.WEBKITDRIVER || 'WebKitWebDriver';
      const env = { ...process.env, WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS: '1' };
      const proc = spawn(exe, ff ? ['--port', port, '--marionette-port', port + 5000] : [`--port=${port}`], { stdio: 'ignore', env }); all.add(proc);
      const base = `http://127.0.0.1:${port}`; let sid;
      const call = async (method, path, body) => {
        const r = await fetch(base + (sid ? `/session/${sid}` : '') + path, { method, headers: { 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }), j = await r.json();
        if (j.value?.error) throw Error(`${j.value.error}: ${j.value.message}`.slice(0, 200)); return j.value;
      };
      for (let i = 0; i < 60; i++) { try { await fetch(base + '/status'); break; } catch { await sleep(100); } }
      const caps = ff ? { browserName: 'firefox', 'moz:firefoxOptions': { ...(process.env.FIREFOX && { binary: process.env.FIREFOX }), args: ['-headless'], prefs: { 'layout.css.devPixelsPerPx': '1.0' } } }
        : { browserName: 'MiniBrowser', 'webkitgtk:browserOptions': { binary: process.env.MINIBROWSER || '/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser', args: ['--automation'] } };
      sid = (await call('POST', '/session', { capabilities: { alwaysMatch: caps } })).sessionId;
      const js = async (code, args = []) => call('POST', '/execute/async', { script: `const a=[...arguments],done=a.pop();Promise.resolve().then(()=>(${code})(...a)).then(v=>done({v}),e=>done({e:String(e)}))`, args }).then(r => { if (r?.e) throw Error(r.e); return r?.v; });
      await call('POST', '/timeouts', { script: 60000 });
      // 창 테두리만큼 보정해 안쪽 크기를 맞춘다
      for (let i = 0; i < 4; i++) { const [w, h] = await js('() => [innerWidth, innerHeight]'); if (w === viewport.width && h === viewport.height) break; const r = await call('GET', '/window/rect'); await call('POST', '/window/rect', { width: r.width + viewport.width - w, height: r.height + viewport.height - h }); await sleep(200); }
      viewport = await js('() => ({ width: innerWidth, height: innerHeight })'); // 창에는 최소 너비가 있어 요청보다 넓을 수 있다
      const inits = [];
      const act = (type, id, actions, extra) => call('POST', '/actions', { actions: [{ type, id, ...extra, actions }] });
      const touch = !!process.env.TOUCH, ptr = a => act('pointer', touch ? 'finger' : 'mouse', a, { parameters: { pointerType: touch ? 'touch' : 'mouse' } });
      let X = 0, Y = 0;
      const loc = (sel, idx = 0) => {
        let nth = idx; sel = sel.replace(/ >> nth=(\d+)$/, (_, n) => { nth = +n; return ''; });
        const run = (body, arg) => js(`async (s, n, arg) => { let e; for (let t = 0; t < 40; t++) { e = document.querySelectorAll(s)[n]; if (e) break; await new Promise(r => setTimeout(r, 50)); } if (!e) throw Error('없음: ' + s); ${body} }`, [sel, nth, arg ?? null]);
        const l = {
          nth: i => loc(sel, i), first: () => loc(sel, 0),
          boundingBox: () => run('const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height };'),
          evaluate: f => run(`return (${f})(e);`), textContent: () => run('return e.textContent;'), getAttribute: a => run('return e.getAttribute(arg);', a),
          allTextContents: () => js('s => [...document.querySelectorAll(s)].map(e => e.textContent)', [sel]), count: () => js('s => document.querySelectorAll(s).length', [sel]),
          dispatchEvent: t => run('e.dispatchEvent(new PointerEvent(arg, { bubbles: true, cancelable: true }));', t), focus: () => run('e.focus();'),
          click: async () => { const b = await l.boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); },
        };
        return l;
      };
      const page = {
        on() {}, setDefaultTimeout() {},
        mouse: {
          move: async (x, y, { steps = 1 } = {}) => { // WebDriver는 화면 밖 좌표를 거부한다
            x = Math.max(0, Math.min(viewport.width - 1, x)); y = Math.max(0, Math.min(viewport.height - 1, y)); const a = []; for (let i = 1; i <= steps; i++) a.push({ type: 'pointerMove', duration: 0, x: Math.round(X + (x - X) * i / steps), y: Math.round(Y + (y - Y) * i / steps) }); X = x; Y = y; await ptr(a); },
          down: () => ptr([{ type: 'pointerDown', button: 0 }]), up: () => ptr([{ type: 'pointerUp', button: 0 }]),
          click: async (x, y) => { X = x; Y = y; await ptr([{ type: 'pointerMove', duration: 0, x: Math.round(x), y: Math.round(y) }, { type: 'pointerDown', button: 0 }, { type: 'pointerUp', button: 0 }]); },
        },
        keyboard: { press: k => act('key', 'kb', [{ type: 'keyDown', value: KEYS[k] || k }, { type: 'keyUp', value: KEYS[k] || k }]) },
        evaluate: (f, arg) => js(String(f), arg === undefined ? [] : [arg]), locator: s => loc(s), textContent: s => loc(s).textContent(),
        waitForSelector: (s, { timeout = 15000 } = {}) => js('async (s, t) => { const e = performance.now() + t; while (!document.querySelector(s)) { if (performance.now() > e) throw Error("시간 초과: " + s); await new Promise(r => setTimeout(r, 30)); } }', [s, timeout]),
        waitForFunction: (f, arg, { timeout = 15000 } = {}) => js(`async (arg, t) => { const e = performance.now() + t; while (!(${f})(arg)) { if (performance.now() > e) throw Error('시간 초과'); await new Promise(requestAnimationFrame); } }`, [arg ?? null, timeout]),
        goto: async url => {
          if (inits.length) { await call('POST', '/url', { url: new URL('/style.css', url).href }); for (const f of inits.splice(0)) await js(String(f)); }
          await call('POST', '/url', { url });
          await js('() => { window.__errs = []; addEventListener("error", e => __errs.push(e.message)); addEventListener("unhandledrejection", e => __errs.push(String(e.reason))); }');
        },
        errors: () => js('() => window.__errs || []'),
        screenshot: async ({ path }) => { const b = Buffer.from(await call('GET', '/screenshot'), 'base64'); await writeFile(path, b); return b; },
      };
      return { route: async () => {}, addInitScript: async (f, a) => { inits.push(a === undefined ? f : `() => (${f})(${JSON.stringify(a)})`); }, newPage: async () => page, close: async () => { await call('DELETE', '').catch(() => {}); proc.kill(); all.delete(proc); } };
    },
    close: async () => { for (const p of all) p.kill(); },
  };
}
