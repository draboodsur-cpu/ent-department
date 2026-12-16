// Runs the Bootstrap.gs + dist/server.js path (what is deployed) on the mock.
const assert = require('assert'), fs = require('fs'), vm = require('vm');
const fixture = require('./fixture');
const { makeContext } = require('./gas-mock');
const base = makeContext(fixture, { now: new Date('2026-12-12T07:00:00Z') }); // reuse mocked services
const ctx = { console };
for (const k of ['SpreadsheetApp', 'Utilities', 'PropertiesService', 'CacheService', 'LockService', 'ContentService', 'ScriptApp', 'Logger', 'Date']) ctx[k] = base[k];
const files = { 'server.js': fs.readFileSync('dist/server.js', 'utf8'), 'web.html': fs.readFileSync('dist/web.html', 'utf8'), 'app.js': fs.readFileSync('dist/app.js', 'utf8') };
ctx.DriveApp = Object.assign({}, base.DriveApp, { getFolderById: id => ({ getFilesByName: n => { let done = false; return { hasNext: () => !done, next: () => { done = true; return { getLastUpdated: () => new Date(), getBlob: () => ({ getDataAsString: () => files[n] }) }; } }; }, createFile: base.DriveApp.createFolder().createFile }) });
ctx.ScriptApp = Object.assign({}, base.ScriptApp, { getService: () => ({ getUrl: () => 'https://script.google.com/macros/s/X/exec' }) });
let served = null;
ctx.HtmlService = { createHtmlOutput: h => { served = h; const o = { setTitle: () => o, addMetaTag: () => o, setXFrameOptionsMode: () => o }; return o; }, XFrameOptionsMode: { DEFAULT: 1 } };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync('server/Bootstrap.gs', 'utf8'), ctx);
const code = ctx.setup().split(': ')[1];
assert(/^[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(code));
const L = JSON.parse(ctx.rpc(JSON.stringify({ action: 'login', code })));
assert(L.ok);
const W = JSON.parse(ctx.rpc(JSON.stringify({ action: 'ward', token: L.token })));
assert(W.ok && W.data.patients.length > 5);
ctx.doGet({ parameter: {} });
assert(served.includes('window.ENT_URL=\'https://script.google.com/macros/s/X/exec\''));
assert(served.length > 50000);
const first = served; files['web.html'] = 'CHANGED'; ctx.doGet({ parameter: {} });
assert.equal(served, first, 'second open comes from the cache');
const J = JSON.parse(ctx.rpc(JSON.stringify({ action: '__js' })));
assert(J.ok && J.data.includes('function route'), 'raw js fallback');
console.log('bootstrap ok:', W.data.patients.length, 'patients, page', served.length, 'chars');
