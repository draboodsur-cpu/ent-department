const { chromium } = require('playwright'); const fs = require('fs');
const code = fs.readFileSync(__dirname + '/.admin-code', 'utf8');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8787/gas'); await p.fill('#code', code); await p.click('button.b-pri'); await p.waitForSelector('.pc');
  const pid = await p.evaluate(() => __ENT.S.ward.patients.find(x => String(x.cells[10]).trim()).id); await p.goto('http://localhost:8787/gas#p/' + pid); await p.waitForSelector('[data-editnote="0"]');
  await p.click('[data-editnote="0"]'); await p.waitForSelector('#ne_text');
  const old = await p.inputValue('#ne_text');
  await p.fill('#ne_text', old + ' Edited in test.'); await p.click('#ne_save');
  await p.waitForTimeout(1500);
  const txt = await p.locator('.note').first().innerText();
  console.log(/Edited in test\./.test(txt) ? 'NOTE EDIT OK' : 'NOTE EDIT FAILED: ' + txt.slice(0, 120));
  await p.screenshot({ path: __dirname + '/shots/m-note-edit.png' });
  await b.close(); console.log(errs.join('\n') || 'no page errors');
})().catch(e => { console.error('FAIL', e); process.exit(1); });
