// Yüklü Chrome'u görünmeden açıp yöneten küçük yardımcı (ekran görüntüsü, görsel çevirme ve denemeler için)
const fs = require('fs'), os = require('os'), path = require('path'), { spawn } = require('child_process');
const BIN = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(fs.existsSync);
const wait = ms => new Promise(r => setTimeout(r, ms));

async function openChrome() {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'yuva-web-'));
  const proc = spawn(BIN, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profile, '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
  let port; for (let i = 0; i < 100 && !port; i++) { await wait(100); try { port = fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch { } }
  if (!port) throw Error('Chrome açılamadı');
  const target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t => t.type === 'page');
  const ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise(r => { ws.onopen = r; });
  let id = 0; const calls = new Map(), loads = [], errors = [];
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id) { const [ok, fail] = calls.get(m.id); calls.delete(m.id); m.error ? fail(Error(m.error.message)) : ok(m.result); }
    else if (m.method === 'Page.loadEventFired') loads.splice(0).forEach(r => r());
    else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') errors.push(m.params.entry.text + ' ' + (m.params.entry.url || ''));
  };
  const send = (method, params = {}) => new Promise((ok, fail) => { calls.set(++id, [ok, fail]); ws.send(JSON.stringify({ id, method, params })); });
  for (const d of ['Page', 'Runtime', 'Log']) await send(d + '.enable');
  const run = async expression => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  return {
    send, run, errors, wait,
    size: async (width, height, scale = 1, mobile = false) => { await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile }); await send('Emulation.setTouchEmulationEnabled', { enabled: mobile }); },
    go: async url => { errors.length = 0; const loaded = new Promise(r => loads.push(r)); await send('Page.navigate', { url }); await loaded; await run('document.fonts.ready.then(()=>1)'); await wait(250); },
    shot: async (file, full = false) => {
      const clip = full ? await run('({x:0,y:0,width:innerWidth,height:document.documentElement.scrollHeight,scale:1})') : undefined;
      const { data } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: !!full, clip }); fs.writeFileSync(file, Buffer.from(data, 'base64'));
    },
    close: async () => { try { await send('Browser.close'); } catch { } ws.close(); await wait(600); proc.kill(); try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 8, retryDelay: 300 }); } catch { /* geçici klasör hâlâ kullanımda; Windows sonra temizler */ } }
  };
}
module.exports = { openChrome };
