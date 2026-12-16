// His 16/12 story as a resident: daily note with new CT + drug changes, an op written only in a note, missing-day duty.
const { chromium } = require('playwright'); const fs = require('fs');
const code = fs.readFileSync(__dirname + '/.admin-code', 'utf8');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8787/gas'); await p.fill('#code', code); await p.click('button.b-pri'); await p.waitForSelector('.pc');
  const fail = []; const ok = (c, m) => { if (!c) fail.push(m); };
  // a dept patient with meds
  const pid = await p.evaluate(() => { const x = __ENT.S.ward.patients.find(q => q.section === 'dept' && String(q.cells[12]).trim()); return x && x.id; });
  ok(pid, 'no dept patient with meds');
  await p.goto('http://localhost:8787/gas#p/' + pid); await p.waitForSelector('#aNote');
  await p.click('#aNote'); await p.waitForSelector('#n_text');
  const nMeds = await p.$$eval('[data-medact]', x => x.length); ok(nMeds > 0, 'meds list not shown in note');
  await p.fill('#n_text', (await p.inputValue('#n_text')) + 'Improving, afebrile.');
  await p.fill('#n_img', 'CT neck: 2 cm Lt parapharyngeal collection');
  await p.fill('#n_madd', 'Decort 8 mg IV q8h');
  await p.click('[data-medact="0"] [data-v="chg"]'); await p.fill('[data-medto="0"]', 'Meronem 1 g IV q8h');
  await p.screenshot({ path: '/tmp/sc-note.png', fullPage: false });
  await p.click('#n_save'); await p.waitForTimeout(1800);
  const r = await p.evaluate(id => { const x = __ENT.S.ward.patients.find(q => q.id === id); return { meds: x.cells[12], img: x.cells[16], prog: x.cells[10] }; }, pid);
  ok(/Decort 8 mg IV q8h \(from/.test(r.meds), 'Decort not added: ' + r.meds);
  ok(/changed to Meronem/.test(r.meds) && /Meronem 1 g IV q8h \(from/.test(r.meds), 'switch not recorded');
  ok(/CT neck: 2 cm/.test(r.img), 'CT not in imaging');
  ok(/Medications: .*started Decort/.test(r.prog), 'meds summary not in note');
  // op written only in a note -> app asks to record it
  await p.click('#aNote'); await p.waitForSelector('#n_text');
  await p.fill('#n_text', 'Underwent incision and drainage under GA today, 10 cc pus.');
  await p.click('#n_save'); await p.waitForSelector('#qo_yes', { timeout: 8000 }).catch(() => {});
  const asked = await p.$('#qo_yes'); ok(asked, 'op mention not detected');
  await p.screenshot({ path: '/tmp/sc-askop.png' });
  if (asked) { await p.click('#qo_yes'); await p.waitForSelector('#o_save'); ok(await p.$('.banner.amb'), 'op form banner missing'); await p.screenshot({ path: '/tmp/sc-opform.png' }); }
  await p.evaluate(() => { const o = document.getElementById('ov'); if (o) o.remove(); });
  // missing day duties exist on the ward screen
  await p.goto('http://localhost:8787/gas#ward'); await p.waitForSelector('.pc');
  const duties = await p.$$eval('.duty', x => x.map(e => e.innerText).join(' | '));
  await p.screenshot({ path: '/tmp/sc-ward.png', fullPage: true });
  console.log('DUTIES:', duties.slice(0, 400));
  console.log(fail.length ? 'SCENARIO FAILED: ' + fail.join('; ') : 'SCENARIO OK');
  await b.close(); console.log(errs.join('\n') || 'no page errors');
})().catch(e => { console.error('FAIL', e); process.exit(1); });
