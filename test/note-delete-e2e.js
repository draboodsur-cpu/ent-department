const { chromium } = require('playwright'); const fs = require('fs');
const code = fs.readFileSync(__dirname + '/.admin-code', 'utf8');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8787/gas'); await p.fill('#code', code); await p.click('button.b-pri'); await p.waitForSelector('.pc');
  const pt = await p.evaluate(() => window.__ENT.S.ward.patients.find(q => (q.cells[10] || '').split(/\n\s*\n/).length >= 2));
  await p.goto('http://localhost:8787/gas#p/' + pt.id + '/notes'); await p.waitForSelector('[data-editnote="1"]');
  const before = await p.$$eval('[data-editnote]', x => x.length);
  await p.click('[data-editnote="1"]'); await p.waitForSelector('#ne_del'); await p.click('#ne_del'); await p.waitForSelector('#ne_delok');
  await p.screenshot({ path: __dirname + '/shots/m-note-delete.png' });
  await p.click('#ne_delok'); await p.waitForTimeout(2500);
  await p.goto('http://localhost:8787/gas#p/' + pt.id + '/notes'); await p.waitForTimeout(1500);
  const after = await p.$$eval('[data-editnote]', x => x.length);
  console.log(after === before - 1 ? 'NOTE DELETE OK' : 'FAILED ' + before + '->' + after);
  console.log(errs.join('\n') || 'no page errors'); await b.close();
})();
