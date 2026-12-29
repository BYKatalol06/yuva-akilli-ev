// Geliştirme sunucusu: npm run dev → http://localhost:4820. Kaynak değişince siteyi yeniden kurar.
const http = require('http'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const HOME = path.join(__dirname, '..'), ROOT = path.join(HOME, 'public');
const TYPES = { html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8', svg: 'image/svg+xml', webp: 'image/webp', png: 'image/png', woff2: 'font/woff2', xml: 'application/xml', txt: 'text/plain; charset=utf-8' };
const build = () => { try { execFileSync(process.execPath, ['build.js'], { cwd: HOME, stdio: 'inherit' }); } catch { } };
build();
let timer; fs.watch(path.join(HOME, 'src'), { recursive: true }, () => { clearTimeout(timer); timer = setTimeout(build, 150); });
http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  let file = path.join(ROOT, path.normalize(p)), status = 200;
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { file = path.join(ROOT, p.startsWith('/en/') ? 'en/404.html' : '404.html'); status = 404; }
  fs.readFile(file, (err, data) => { res.writeHead(err ? 503 : status, { 'content-type': TYPES[path.extname(file).slice(1)] || 'application/octet-stream', 'cache-control': 'no-store' }); res.end(data); });
}).listen(4820, '127.0.0.1', () => console.log('http://localhost:4820'));
