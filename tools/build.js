// Builds dist/server.js (server code wrapped in a namespace) and dist/web.html (one-file page)
// for the Apps Script bootstrap, which loads both from a private Drive folder.
const fs = require('fs'), path = require('path');
const R = p => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
const code = R('server/Code.gs');
const server = `var ENT = (function () {\n${code}\nreturn { setup: setup, doGet: doGet, doPost: doPost, rpc: rpc, rollover: rollover };\n})();\n`;
const css = R('web/app.css').replace(/@font-face\{[^}]*\}\n?/g, '');
const js = R('web/app.js');
const html = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="robots" content="noindex,nofollow">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>${css}</style></head><body><div id="app"></div>
<script>window.ENT_URL='%%URL%%';</script>
<script>${js.replace(/<\/script/gi, '<\\/script')}</script></body></html>`;
fs.mkdirSync(path.join(__dirname, '../dist'), { recursive: true });
fs.writeFileSync(path.join(__dirname, '../dist/server.js'), server);
fs.writeFileSync(path.join(__dirname, '../dist/web.html'), html);
console.log('server.js', server.length, 'web.html', html.length);
