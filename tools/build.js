// Builds dist/server.js (server code wrapped in a namespace) and dist/web.html (one-file page)
// for the Apps Script bootstrap, which loads both from a private Drive folder.
const fs = require('fs'), path = require('path');
const R = p => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
// whole-line comments are dropped so server.js stays under the bootstrap's 90 KB cache limit
const code = R('server/Code.gs').replace(/^[ \t]*\/\*[\s\S]*?\*\/[ \t]*\n/gm, '').replace(/^[ \t]*\/\/.*\n/gm, '');
const zlib = require('zlib');
// Older iPhones (Safari before 16.4) refuse the whole app over one regex lookbehind (19/12: "boot" error). Block it here.
for (const f of ['web/i18n.js', 'web/icd.js', 'web/app.js']) if (/\(\?<[=!]/.test(R(f))) throw new Error(f + ': regex lookbehind (?<= / (?<! breaks Safari < 16.4');
const server = `var ENT = (function () {\n${code}\nreturn { setup: setup, doGet: doGet, doPost: doPost, rpc: rpc, rollover: rollover };\n})();\n`;
const css = R('web/app.css').replace(/@font-face\{[^}]*\}\n?/g, '');
const js = R('web/i18n.js') + "\n" + R('web/icd.js') + "\n" + R('web/app.js');
const html = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="robots" content="noindex,nofollow">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>${css}</style></head><body><div id="app"><div id="boot" style="padding:40px 20px;text-align:center;font:15px sans-serif;color:#334">جاري التحميل…</div></div>
<script>window.ENT_URL='%%URL%%';
window.onerror=function(m,src,l,c,e){try{var d=document.createElement('div');d.style.cssText='position:fixed;left:8px;right:8px;bottom:8px;z-index:99999;background:#7f1d1d;color:#fff;padding:12px;border-radius:10px;font:13px/1.5 monospace;direction:ltr;white-space:pre-wrap;max-height:45vh;overflow:auto';d.textContent='App error (send a screenshot):\\n'+m+' @'+l+':'+c+(e&&e.stack?'\\n'+e.stack:'');document.body.appendChild(d);}catch(x){}};
setTimeout(function(){var b=document.getElementById('boot');if(b)b.textContent='الكود ما اشتغل (boot). صوّر الشاشة وابعتها.';},6000);</script>
<script>(function(){var b=atob('${zlib.gzipSync(Buffer.from(js + '\n//# sourceURL=app.js', 'utf8'), { level: 9 }).toString('base64')}');var u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
function go(t){try{(0,eval)(t);}catch(e){var b=document.getElementById('boot');if(b)b.textContent='الكود ما اشتغل على هالمتصفح: '+(e&&e.message)+' — صوّر الشاشة وابعتها.';}}
if(window.DecompressionStream){new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text().then(go);}
else if(window.google&&google.script&&google.script.run){google.script.run.withSuccessHandler(function(r){go(JSON.parse(r).data);}).rpc(JSON.stringify({action:'__js'}));}
else{document.getElementById('boot').textContent='المتصفح قديم، حدّثه.';}})();</script></body></html>`;
fs.mkdirSync(path.join(__dirname, '../dist'), { recursive: true });
// The bootstrap caches server.js only under 90 000 characters; past that every request re-reads it from Drive and
// the app gets slow enough to show the "boot" error (19/12). So ship it gzip+base64 with a tiny loader (~35 KB).
const packed = zlib.gzipSync(Buffer.from(server, 'utf8'), { level: 9 }).toString('base64');
const loader = `(0, eval)(Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode('${packed}'), 'application/x-gzip')).getDataAsString());\n`;
if (loader.length >= 90000) throw new Error('server.js too big even gzipped: ' + loader.length);
fs.writeFileSync(path.join(__dirname, '../dist/server.js'), loader);
fs.writeFileSync(path.join(__dirname, '../dist/server.plain.js'), server);
fs.writeFileSync(path.join(__dirname, '../dist/web.html'), html);
fs.writeFileSync(path.join(__dirname, '../dist/app.js'), js + '\n//# sourceURL=app.js');
console.log('server.js', loader.length, '(plain ' + server.length + ')', 'web.html', html.length);
