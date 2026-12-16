const { chromium } = require('playwright'); const fs = require('fs');
const code = fs.readFileSync(__dirname + '/.admin-code', 'utf8');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8787/gas'); await p.fill('#code', code); await p.click('button.b-pri'); await p.waitForSelector('.pc');
  const pt = await p.evaluate(() => window.__ENT.S.ward.patients.find(x => x.section === 'wafd' && !x.opDone));
  if (!pt) { console.log('SKIP: no open wafd case'); await b.close(); return; }
  await p.goto('http://localhost:8787/gas#p/' + pt.id); await p.waitForSelector('#aOp'); await p.click('#aOp'); await p.waitForSelector('#o_sur_s');
  const sur = await p.inputValue('#o_sur');
  await p.selectOption('#o_as_s', { index: 1 }); await p.selectOption('#o_as2_s', { index: 2 });
  await p.locator('#o_list [data-proc]').first().click(); await p.locator('#o_bx [data-v="n"]').click();
  await p.screenshot({ path: __dirname + '/shots/m-wafd-surgeon.png' });
  await p.click('#o_save'); await p.waitForTimeout(2000);
  const op = await p.evaluate(id => { const x = window.__ENT.S.ward.patients.find(q => q.id === id); return x && x.meta.ops && x.meta.ops[0]; }, pt.id);
  console.log(sur === 'Dr. Shihab' && op && /, /.test(op.assistant) ? 'WAFD SURGEON OK ' + op.surgeon + ' / ' + op.assistant : 'FAILED ' + JSON.stringify({ sur, op }));
  console.log(errs.join('\n') || 'no page errors'); await b.close();
})();
