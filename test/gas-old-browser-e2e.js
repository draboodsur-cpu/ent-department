const { chromium } = require('playwright'); const fs = require('fs');
const code = fs.readFileSync(__dirname + '/.admin-code', 'utf8');
(async () => {
  const b = await chromium.launch(); const errs = [];
  const p = await b.newPage({ viewport: { width: 390, height: 844 } }); await p.addInitScript(() => { delete window.DecompressionStream; });
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8787/gas'); await p.fill('#code', code); await p.click('button.b-pri'); await p.waitForSelector('.pc');
  await p.click('.pc'); await p.waitForSelector('.phead');
  await p.goto('http://localhost:8787/gas#meeting'); await p.waitForSelector('#mcard');
  await p.screenshot({ path: 'shots/gas-meeting.png' });
  console.log(errs.length ? errs.join('\n') : 'GAS MODE OK'); await b.close();
})();
