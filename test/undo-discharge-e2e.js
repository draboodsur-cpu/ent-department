const { chromium } = require('playwright'); const fs = require('fs');
const code = fs.readFileSync(__dirname + '/.admin-code', 'utf8');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8787/gas'); await p.fill('#code', code); await p.click('button.b-pri'); await p.waitForSelector('.pc');
  // discharge a department patient "by mistake"
  const pt = await p.evaluate(async () => {
    const S = window.__ENT.S, x = S.ward.patients.find(q => q.section === 'dept' || q.section === 'new');
    await window.__ENT.api('discharge', { id: x.id, date: S.ward.today, outcome: 'Transferred', referredTo: 'Maxillofacial department', biopsy: false, hadOp: false });
    return { id: x.id, name: x.cells[0] };
  });
  await p.goto('http://localhost:8787/gas#db'); await p.waitForSelector('#db_q');
  await p.fill('#db_q', pt.name); await p.waitForTimeout(500);
  await p.click('.dbrow .grow'); await p.waitForSelector('#db_undo');
  await p.click('#db_undo'); await p.waitForSelector('#ud_s');
  await p.click('#ud_s'); const err = await p.isVisible('.errt:not(.hide)');
  await p.fill('#ud_r', 'انعمله تحويل بالغلط، المريض لسا عنا'); await p.screenshot({ path: __dirname + '/shots/m-undo-discharge.png' });
  await p.click('#ud_s'); await p.waitForFunction(id => location.hash === '#p/' + id, pt.id, { timeout: 15000 });
  const back = await p.evaluate(id => { const x = window.__ENT.S.ward.patients.find(q => q.id === id); return x && x.section; }, pt.id);
  console.log(err && back === 'dept' ? 'UNDO DISCHARGE OK' : 'FAILED ' + JSON.stringify({ err, back }));
  console.log(errs.join('\n') || 'no page errors'); await b.close();
})();
