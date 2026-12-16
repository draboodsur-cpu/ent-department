const { chromium } = require('playwright'); const fs = require('fs');
const code = fs.readFileSync(__dirname + '/.admin-code', 'utf8');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8787/gas'); await p.fill('#code', code); await p.click('button.b-pri'); await p.waitForSelector('.pc');
  await p.goto('http://localhost:8787/gas#db'); await p.waitForSelector('#db_q');
  // simulate a hand-pasted archive row: app id, no discharge date / outcome
  const row = await p.evaluate(() => { const S = window.__ENT.S; const r = S.db.rows[S.db.rows.length - 1]; r.c[28] = 'pmxtest00001'; r.c[23] = ''; r.c[26] = ''; S.dbq.q = ''; return r.row; });
  await p.evaluate(() => { location.hash = '#tasks'; }); await p.waitForTimeout(300); await p.evaluate(() => { location.hash = '#db'; }); await p.waitForSelector('#db_inc');
  await p.click('#db_inc'); await p.waitForTimeout(300);
  await p.click(`.dbrow[data-r="${row}"] .grow`); await p.waitForSelector('#dbx_save');
  await p.click('#dbx_save'); const err = await p.isVisible('#dbx_out_e');
  const td = await p.evaluate(() => window.__ENT.S.ward.today); const [dd, mm, yy] = td.split('/'); await p.fill('#dbx_d', `${yy}-${mm.padStart(2, '0')}-${dd.padStart(2, '0')}`); await p.click('[data-xo="Improved"]');
  await p.screenshot({ path: __dirname + '/shots/m-db-incomplete.png' });
  await p.click('#dbx_save'); await p.waitForTimeout(1500); console.log('toast:', await p.evaluate(() => [...document.querySelectorAll('.toast,.errt:not(.hide)')].map(x => x.textContent).join(' / ')));
  const done = await p.evaluate(r => { const x = window.__ENT.S.db.rows.find(y => y.row === r); return x.c[23] + '|' + x.c[26]; }, row);
  console.log(err && /\|Improved$/.test(done) && done.split('|')[0] ? 'DB INCOMPLETE OK' : 'FAILED ' + JSON.stringify({ err, done }));
  console.log(errs.join('\n') || 'no page errors'); await b.close();
})();
