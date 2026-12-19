const { chromium } = require('playwright'); const fs = require('fs');
const code = fs.readFileSync(__dirname + '/.admin-code', 'utf8');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8787/gas'); await p.fill('#code', code); await p.click('button.b-pri'); await p.waitForSelector('.pc');
  await p.goto('http://localhost:8787/gas#meeting'); await p.waitForSelector('#att_save', { timeout: 15000 });
  await p.click('[data-ai="0"][data-as="absent"]'); await p.fill('#att_new', 'طالب زائر'); await p.click('#att_add');
  await p.screenshot({ path: __dirname + '/shots/m-attend.png' });
  await p.click('#att_save'); await p.waitForTimeout(1500);
  const stillMeet = await p.isVisible('#meet');
  await p.click('#m_att'); await p.waitForSelector('#att_save'); const rec = await p.textContent('#ov .mut');
  await p.click('#att_save'); await p.waitForTimeout(1000);
  await p.goto('http://localhost:8787/gas#attend'); await p.waitForSelector('.atttbl'); await p.waitForTimeout(500);
  await p.screenshot({ path: __dirname + '/shots/m-attend-report.png', fullPage: true });
  const rows = await p.$$eval('.atttbl tr', x => x.length);
  console.log(stillMeet && /سجّله/.test(rec) && rows > 2 ? 'ATTEND OK' : 'FAILED ' + JSON.stringify({ stillMeet, rec, rows }));
  console.log(errs.join('\n') || 'no page errors'); await b.close();
})();
