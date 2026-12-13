const { chromium } = require('playwright'); const fs = require('fs');
const code = fs.readFileSync(__dirname + '/.admin-code', 'utf8');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8787/gas'); await p.fill('#code', code); await p.click('button.b-pri'); await p.waitForSelector('.pc');
  // a department case with no op recorded
  const ids = await p.evaluate(() => __ENT.S.ward.patients.filter(x => !x.needsOp && !x.opDone && x.section === 'dept').map(x => x.id));
  await p.goto('http://localhost:8787/gas#p/' + ids[0]); await p.waitForSelector('#aDis'); await p.click('#aDis'); await p.waitForSelector('#d_hadop');
  await p.click('#d_save'); await p.waitForTimeout(300);
  const e1 = await p.isVisible('#d_hadop_e'); 
  await p.click('#d_hadop [data-v="y"]'); await p.waitForTimeout(200);
  const opShown = await p.isVisible('#dop'), bxHidden = !(await p.isVisible('#d_bxblk'));
  await p.screenshot({ path: __dirname + '/shots/m-discharge-askop.png', fullPage: false });
  await p.click('#d_hadop [data-v="n"]'); await p.waitForTimeout(200);
  const opHidden = !(await p.isVisible('#dop'));
  console.log(e1 && opShown && bxHidden && opHidden ? 'ASK-OP OK' : 'ASK-OP FAILED ' + [e1, opShown, bxHidden, opHidden]);
  await b.close(); console.log(errs.join('\n') || 'no page errors');
})().catch(e => { console.error('FAIL', e); process.exit(1); });
