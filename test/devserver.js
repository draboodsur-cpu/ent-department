// Serves web/ and routes POST /api to the mocked Apps Script (server/Code.gs).
const http = require('http'), fs = require('fs'), path = require('path');
const { makeContext } = require('./gas-mock');
const fixture = require('./fixture');
const now = process.env.NOW ? new Date(process.env.NOW) : new Date('2026-12-12T08:30:00Z');
const g = makeContext(fixture, { now });
g.code_ = name => fs.readFileSync(path.join(__dirname, '../dist', name), 'utf8');   // what Bootstrap.gs gives the server (old-browser app.js path)
const code = g.setup().split(': ')[1];
fs.writeFileSync(__dirname + '/.admin-code', code);
const root = path.join(__dirname, '../web');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json' };
http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/api') {
    let b = ''; req.on('data', c => b += c); req.on('end', () => {
      if (process.env.CLOCK) g.__setNow(new Date());
      const out = g.doPost({ postData: { contents: b } });
      res.writeHead(200, { 'content-type': 'application/json' }); res.end(out.text);
    }); return;
  }
  let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html';
  if (p === '/gas') {
    const shim = `<script>window.google={script:{run:(function mk(ok,fail){return {withSuccessHandler:f=>mk(f,fail),withFailureHandler:f=>mk(ok,f),rpc:b=>fetch('/api',{method:'POST',body:b}).then(r=>r.text()).then(ok,fail)};})(),url:{getLocation:cb=>setTimeout(()=>cb({parameter:Object.fromEntries(new URLSearchParams(location.search))}),0)},history:{replace:(st,p)=>history.replaceState(null,'','?'+new URLSearchParams(p||{})+location.hash)}}};</script>`;
    const html = fs.readFileSync(path.join(__dirname, '../dist/web.html'), 'utf8').replace('%%URL%%', 'http://localhost/gas').replace('<script>window.ENT_URL', shim + '<script>window.ENT_URL');
    res.writeHead(200, { 'content-type': 'text/html' }); return res.end(html);
  }
  if (p === '/config.js') { res.writeHead(200, { 'content-type': 'text/javascript' }); return res.end("window.ENT_API='/api';"); }
  const f = path.join(root, p);
  if (!f.startsWith(root) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
}).listen(process.env.PORT || 8787, () => console.log('dev on', process.env.PORT || 8787, 'code', code));
