const { chromium } = require('playwright'); const fs = require('fs');
const code = fs.readFileSync(__dirname + '/.admin-code', 'utf8');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8787/gas'); await p.fill('#code', code); await p.click('button.b-pri'); await p.waitForSelector('.pc');
  await p.goto('http://localhost:8787/gas#biopsy'); await p.waitForSelector('#bx_add'); await p.click('#bx_add'); await p.waitForSelector('#ba_n');
  await p.fill('#ba_n', 'مريض عيادة تجربة'); await p.fill('#ba_a', '55'); await p.fill('#ba_m', '0599888777'); await p.fill('#ba_dx', 'Neck mass'); await p.fill('#ba_p', 'FNA in clinic'); await p.fill('#ba_s', 'Lt neck node');
  await p.click('#ba_save'); await p.waitForTimeout(1500);
  const txt = await p.innerText('body');
  console.log(/مريض عيادة تجربة/.test(txt) ? 'CLINIC BIOPSY OK' : 'CLINIC BIOPSY FAILED');
  await b.close(); console.log(errs.join('\n') || 'no page errors');
})().catch(e => { console.error('FAIL', e); process.exit(1); });
