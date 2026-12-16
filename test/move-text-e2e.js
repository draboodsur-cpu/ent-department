const { chromium } = require('playwright'); const fs = require('fs');
const code = fs.readFileSync(__dirname + '/.admin-code', 'utf8');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8787/gas'); await p.fill('#code', code); await p.click('button.b-pri'); await p.waitForSelector('.pc');
  const pid = await p.evaluate(() => __ENT.S.ward.patients.find(x => String(x.cells[10]).trim()).id); await p.goto('http://localhost:8787/gas#p/' + pid); await p.waitForSelector('[data-editnote="0"]');
  // write a note that mixes labs and CT into progress
  await p.click('[data-editnote="0"]'); await p.waitForSelector('#ne_text');
  const old = await p.inputValue('#ne_text');
  const date = (old.match(/^\d{1,2}\/\d{1,2}\/\d{4}/) || [''])[0];
  await p.fill('#ne_text', date + '  Patient stable, no bleeding. Labs: WBC 11, Hb 12.5, CRP 30. CT sinus: bilateral pansinusitis.'); await p.click('#ne_save');
  await p.waitForTimeout(1200);
  await p.click('[data-movenote="0"]'); await p.waitForSelector('[data-mvto]');
  const guesses = await p.$$eval('[data-mvto]', s => s.map(x => x.value));
  await p.screenshot({ path: __dirname + '/shots/m-move-text.png' });
  await p.click('#mv_save'); await p.waitForTimeout(1500);
  const r = await p.evaluate(id => { const x = __ENT.S.ward.patients.find(q => q.id === id); return { prog: x.cells[10], labs: x.cells[15], img: x.cells[16] }; }, pid);
  const ok = guesses.join(',') === ',labs,imaging' && /WBC 11/.test(r.labs) && /pansinusitis/.test(r.img) && !/WBC 11|pansinusitis/.test(r.prog.split(/\n\s*\n/)[0]);
  console.log(ok ? 'MOVE TEXT OK' : 'MOVE TEXT FAILED ' + JSON.stringify({ guesses, r }).slice(0, 400));
  await b.close(); console.log(errs.join('\n') || 'no page errors');
})().catch(e => { console.error('FAIL', e); process.exit(1); });
