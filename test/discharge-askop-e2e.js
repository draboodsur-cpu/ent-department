const { chromium } = require('playwright'); const fs = require('fs');
const code = fs.readFileSync(__dirname + '/.admin-code', 'utf8');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8787/gas'); await p.fill('#code', code); await p.click('button.b-pri'); await p.waitForSelector('.pc');
  // a department case with no op recorded
  const ids = await p.evaluate(() => __ENT.S.ward.patients.filter(x => !x.needsOp && !x.opDone && x.section === 'dept').map(x => x.id));
  await p.goto('http://localhost:8787/gas#p/' + ids[0]); await p.waitForSelector('#aDis'); await p.click('#aDis'); await p.waitForSelector('#d_hadop');
  await p.click('#d_next'); await p.waitForTimeout(300);
  const e1 = await p.isVisible('#d_hadop_e'); 
  await p.click('#d_hadop [data-v="y"]'); await p.waitForTimeout(200);
  const opShown = await p.isVisible('#dop'), bxHidden = !(await p.isVisible('#d_bxblk'));
  await p.screenshot({ path: __dirname + '/shots/m-discharge-askop.png', fullPage: false });
  await p.click('#d_hadop [data-v="n"]'); await p.waitForTimeout(200);
  const opHidden = !(await p.isVisible('#dop'));
  console.log(e1 && opShown && bxHidden && opHidden ? 'ASK-OP OK' : 'ASK-OP FAILED ' + [e1, opShown, bxHidden, opHidden]);
  // walk the steps to the end and discharge
  await p.click('#d_next'); await p.waitForSelector('#d_dd', { state: 'visible' });
  if (await p.isVisible('#d_dx_q')) { await p.fill('#d_dx_q', 'polyp'); await p.click('#ov .dxopt >> nth=0'); }
  await p.click('#d_next'); await p.waitForSelector('[data-o="Improved"]', { state: 'visible' });
  await p.click('#d_next'); const outErr = await p.isVisible('#d_out_e');
  await p.click('[data-o="Improved"]'); await p.click('#d_next'); await p.waitForSelector('#d_save', { state: 'visible' });
  await p.screenshot({ path: __dirname + '/shots/m-discharge-steps.png' });
  await p.click('#d_bx2 [data-v="n"]'); await p.click('#d_save'); await p.waitForTimeout(2500);
  const gone = await p.evaluate(id => !__ENT.S.ward.patients.some(x => x.id === id), ids[0]);
  console.log(outErr && gone ? 'DISCHARGE STEPS OK' : 'DISCHARGE STEPS FAILED ' + [outErr, gone]);
  await b.close(); console.log(errs.join('\n') || 'no page errors');
})().catch(e => { console.error('FAIL', e); process.exit(1); });
