const { chromium } = require('playwright'); const fs = require('fs');
const code = fs.readFileSync(__dirname + '/.admin-code', 'utf8');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8787/gas'); await p.fill('#code', code); await p.click('button.b-pri'); await p.waitForSelector('.pc');
  await p.goto('http://localhost:8787/gas#ops'); await p.waitForSelector('[data-ot]');
  for (const t of ['today', 'tomorrow', 'later']) { await p.click(`[data-ot="${t}"]`); await p.waitForTimeout(500); if (await p.$('[data-opdone]')) break; }
  await p.click('[data-opdone]'); await p.waitForSelector('#o_sur_s');
  const opts = await p.locator('#o_sur_s option').allInnerTexts();
  await p.locator('#o_list [data-proc]').first().click();
  await p.selectOption('#o_sur_s', '__other'); await p.fill('#o_sur_o', 'Dr. New Visitor');
  await p.selectOption('#o_as_s', { index: 1 });
  await p.screenshot({ path: __dirname + '/shots/m-doctor-picker.png' });
  const sur = await p.inputValue('#o_sur'), as = await p.inputValue('#o_as');
  await p.locator('#o_bx [data-v="n"]').click().catch(() => {});
  await p.click('#o_save'); await p.waitForTimeout(1500);
  const w = await p.evaluate(() => fetch ? null : null);
  console.log(opts.length > 3 && sur === 'Dr. New Visitor' && as ? 'DOCTOR PICKER OK (' + opts.length + ' options)' : 'FAILED ' + JSON.stringify({ opts, sur, as }));
  await b.close(); console.log(errs.join('\n') || 'no page errors');
})().catch(e => { console.error('FAIL', e); process.exit(1); });
