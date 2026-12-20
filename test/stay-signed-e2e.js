const { chromium } = require('playwright'); const fs = require('fs');
const code = fs.readFileSync(__dirname + '/.admin-code', 'utf8');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8787/gas'); await p.fill('#code', code); await p.click('button.b-pri'); await p.waitForSelector('.pc');
  const url = p.url();
  // iPhone case: storage wiped, page opened again from the saved address
  await p.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
  await p.goto(url.split('#')[0]); await p.waitForTimeout(2500);
  const ok = await p.isVisible('.pc'), login = await p.isVisible('#code');
  // logout removes it from the address
  await p.evaluate(() => { location.hash = '#logout'; }); await p.waitForSelector('#code'); const after = p.url();
  console.log(/[?&]t=/.test(url) && ok && !login && !/[?&]t=/.test(after) ? 'STAY SIGNED OK' : 'FAILED ' + JSON.stringify({ url, ok, login, after }));
  console.log(errs.join('\n') || 'no page errors'); await b.close();
})();
