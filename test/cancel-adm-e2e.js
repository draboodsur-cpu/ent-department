const { chromium } = require('playwright'); const fs = require('fs');
const code = fs.readFileSync(__dirname + '/.admin-code', 'utf8');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8787/gas'); await p.fill('#code', code); await p.click('button.b-pri'); await p.waitForSelector('.pc');
  const pt = await p.evaluate(() => window.__ENT.S.ward.patients.find(x => ['ops', 'wafd'].includes(x.section) && !x.opDone));
  if (!pt) { console.log('FAILED: no scheduled surgery case in dev data'); await b.close(); return; }
  await p.goto('http://localhost:8787/gas#p/' + pt.id); await p.waitForSelector('#aDis'); await p.click('#aDis');
  await p.waitForSelector('#d_cancadm'); await p.click('#d_cancadm'); await p.waitForSelector('#c_save');
  await p.click('#c_save');
  const err = await p.isVisible('#c_rs_e');
  await p.click('[data-cr="المريض ما إجا"]'); await p.click('[data-w="date"]');
  const d = new Date(Date.now() + 5 * 864e5).toISOString().slice(0, 10); await p.fill('#c_nd', d);
  await p.screenshot({ path: __dirname + '/shots/m-cancel-adm.png' });
  await p.click('#c_save'); await p.waitForTimeout(2500);
  const gone = await p.evaluate(id => !window.__ENT.S.ward.patients.some(x => x.id === id), pt.id);
  console.log(err && gone ? 'CANCEL ADMISSION OK (' + pt.cells[0] + ')' : 'FAILED ' + JSON.stringify({ err, gone }));
  console.log(errs.join('\n') || 'no page errors'); await b.close();
})();
