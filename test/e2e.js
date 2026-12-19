const { chromium } = require('playwright');
const fs = require('fs');
const code = fs.readFileSync(__dirname + '/.admin-code', 'utf8');
const BASE = 'http://localhost:8787/';
(async () => {
  const b = await chromium.launch();
  const errors = [];
  const run = async (vp, tag) => {
    const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: +(process.env.DSF || 1) });
    const p = await ctx.newPage();
    p.on('pageerror', e => errors.push(tag + ' pageerror: ' + e.message));
    p.on('console', m => { if (m.type() === 'error') errors.push(tag + ' console: ' + m.text()); });
    const shot = async n => { await p.waitForTimeout(400); await p.evaluate(() => document.querySelectorAll('.toast').forEach(t => t.remove())); await p.screenshot({ path: `shots/${tag}-${n}.png`, fullPage: false }); };
    await p.goto(BASE);
    await shot('login');
    await p.fill('#code', code); await p.click('button.b-pri');
    await p.waitForSelector('.pc');
    await shot('ward');
    // patient
    await p.click('.pc >> nth=2'); await p.waitForSelector('.phead'); await shot('patient');
    await p.click('[data-t="all"]'); await p.waitForSelector('.fieldtbl'); await shot('patient-all');
    // note
    await p.click('#aNote'); await p.waitForSelector('#n_text'); await shot('note');
    await p.fill('#n_text', (await p.inputValue('#n_text')) + 'Afebrile, improving.'); await p.click('#n_save'); await p.waitForSelector('.toast');
    // discharge (should require outcome + biopsy)
    await p.click('#aDis'); await p.waitForSelector('#d_next'); await p.click('#d_next'); await p.waitForTimeout(300); await shot('discharge-errors');
    await p.keyboard.press('Escape'); await p.evaluate(() => document.getElementById('ov').remove());
    // admission
    await p.goto(BASE + '#admit'); await p.waitForSelector('#a_name');
    await p.fill('#a_name', tag === 'm' ? 'مريض تجربة' : 'مريضة تجربة تانية'); await p.click('#a_next'); await p.waitForTimeout(300); await shot('admit-missing');
    await p.fill('#a_age', '30'); await p.fill('#a_ward', 'جراحة رجال'); await p.fill('#a_nid', tag === 'm' ? '400123456' : '400123457'); await p.fill('#a_mobile', '0599123456'); await p.click('#a_next'); await p.waitForSelector('#a_dx_q'); await shot('admit-2');
    await p.fill('#a_dx_q', 'epistax'); await p.click('.dxopt >> nth=0'); await p.selectOption('[data-side="0"]', 'Rt'); await shot('admit-dx'); await p.fill('#a_hx', '30 y/o M, Rt epistaxis since morning.'); await p.fill('#a_exam', 'O/E: Rt anterior bleeding, vitally stable.'); await p.fill('#a_labs', 'Hb 12'); await p.click('#a_next'); await p.waitForSelector('#a_meds'); await shot('admit-mgmt'); await p.fill('#a_meds', 'Tranexamic acid'); await p.fill('#a_plan', 'Nasal packing'); await p.click('#a_next'); await p.waitForSelector('.fieldtbl'); await shot('admit-3');
    await p.click('#a_next'); await p.waitForSelector('.phead'); await shot('admit-saved');
    // surgery case discharge -> needs operation
    await p.goto(BASE + '#ward'); await p.waitForSelector('.pc');
    const id = await p.evaluate(() => { const el = [...document.querySelectorAll('.pc')].find(e => e.textContent.includes('رنا يوسف')); return el && el.dataset.p; });
    await p.goto(BASE + '#p/' + id); await p.waitForSelector('#aDis'); await p.click('#aDis'); await p.waitForSelector('#d_next'); await shot('discharge-needs-op');
    await p.evaluate(() => document.getElementById('ov').remove());
    // meeting
    await p.goto(BASE + '#meeting'); await p.waitForSelector('#mcard'); await p.waitForSelector('#att_skip', { timeout: 5000 }).then(() => p.click('#att_skip')).catch(() => {}); await shot('meeting');
    await p.click('#m_next'); await p.waitForTimeout(200); await p.click('#m_next'); await shot('meeting-3');
    // ops
    await p.goto(BASE + '#ops'); await p.waitForSelector('.seg'); await shot('ops');
    await p.click('[data-ot="later"]'); await p.waitForTimeout(400); await shot('ops-later');
    // op sheet
    const opBtn = await p.$('[data-opdone]'); if (opBtn) { await opBtn.click(); await p.waitForSelector('#o_save'); await shot('op-sheet'); await p.evaluate(() => document.getElementById('ov').remove()); }
    // biopsy
    await p.goto(BASE + '#biopsy'); await p.waitForSelector('.seg'); await shot('biopsy');
    if (await p.$('[data-bx]')) { await p.click('[data-bx]'); await p.waitForSelector('#br_s'); await p.fill('#br_t', 'Chronic tonsillitis, no malignancy'); await p.click('#br_s'); await p.waitForSelector('[data-bt="results"].on'); await shot('biopsy-results'); }
    // db
    await p.goto(BASE + '#db'); await p.waitForSelector('.dbrow'); await shot('db');
    await p.fill('#db_q', 'CRSwNP'); await p.waitForTimeout(600); await p.click('[data-sel] >> nth=0'); await p.click('[data-sel] >> nth=1'); await shot('db-search');
    await p.click('#db_tolist'); await p.fill('#ls_n', 'CRS study'); await p.click('#ls_s'); await p.waitForTimeout(500); await shot('db-list');
    await p.click('.dbrow >> nth=0'); await p.waitForSelector('#dbsave'); await shot('db-detail'); await p.evaluate(() => document.getElementById('ov').remove());
    // admin
    await p.goto(BASE + '#admin'); await p.waitForSelector('#u_new'); await p.click('#u_new'); await p.fill('#un', 'د. محمد'); await p.click('#us'); await p.waitForSelector('.code-show'); await shot('admin-code');
    await p.click('#okc'); await p.waitForTimeout(500); await shot('admin');
    await p.goto(BASE + '#tasks'); await p.waitForTimeout(800); await shot('tasks');
    await p.goto(BASE + '#more'); await p.waitForTimeout(300); await shot('more');
    await ctx.close();
  };
  await run({ width: 390, height: 844 }, 'm');
  await run({ width: 1440, height: 900 }, 'd');
  console.log(errors.length ? errors.join('\n') : 'NO ERRORS');
  await b.close();
})().catch(e => { console.error('FAIL', e); process.exit(1); });
