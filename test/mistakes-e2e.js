// Admin records a resident's recording mistake, sees it per resident, deletes it.
const { chromium } = require('playwright'); const fs = require('fs');
const code = fs.readFileSync(__dirname + '/.admin-code', 'utf8');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 420, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8787/gas'); await p.fill('#code', code); await p.click('button.b-pri'); await p.waitForSelector('.pc');
  await p.evaluate(() => location.hash = '#more'); await p.waitForSelector('a[href="#mistakes"]'); await p.click('a[href="#mistakes"]');
  await p.waitForSelector('#mi_save');
  const opt = await p.$$eval('#mi_res option', o => o.map(x => x.value).filter(Boolean)); if (!opt.length) throw new Error('no residents');
  await p.selectOption('#mi_res', opt[0]); await p.selectOption('#mi_type', 'نوع دخول غلط'); await p.fill('#mi_pt', 'مريض تجربة'); await p.fill('#mi_det', 'Tracheostomy case admitted as new');
  await p.click('#mi_save'); await p.waitForSelector('[data-mdel]');
  const t = await p.textContent('.atttbl'); if (!t.includes(opt[0]) || !t.includes('نوع دخول غلط')) throw new Error('table missing: ' + t);
  await p.screenshot({ path: __dirname + '/shots/mistakes.png', fullPage: true });
  await p.click('[data-mdel]'); await p.click('[data-mdel]'); await p.waitForSelector('.empty');
  console.log('MISTAKES OK'); console.log(errs.join('\n') || 'no page errors'); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
