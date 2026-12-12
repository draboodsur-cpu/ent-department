const { chromium } = require('playwright'); const fs = require('fs');
const code = fs.readFileSync(__dirname + '/.admin-code', 'utf8');
(async () => { const b = await chromium.launch();
  for (const [vp, tag] of [[{ width: 390, height: 844 }, 'm'], [{ width: 1440, height: 900 }, 'd']]) {
  const p = await (await b.newContext({ viewport: vp })).newPage();
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://localhost:8787/gas'); await p.click('[data-lang="en"]'); await p.waitForTimeout(800);
  await p.screenshot({ path: `/tmp/en-${tag}-login.png` });
  await p.fill('#code', code); await p.click('button.b-pri'); await p.waitForSelector('.pc'); await p.waitForTimeout(500);
  await p.screenshot({ path: `/tmp/en-${tag}-ward.png` });
  await p.click('.pc >> nth=2'); await p.waitForSelector('.phead'); await p.waitForTimeout(400); await p.screenshot({ path: `/tmp/en-${tag}-patient.png` });
  await p.click('#aDis'); await p.waitForSelector('#d_save'); await p.click('#d_save'); await p.waitForTimeout(400); await p.screenshot({ path: `/tmp/en-${tag}-dis.png` });
  await p.goto('http://localhost:8787/gas#admit'); await p.waitForSelector('#a_name'); await p.click('#a_next'); await p.waitForTimeout(300); await p.screenshot({ path: `/tmp/en-${tag}-admit.png` });
  await p.goto('http://localhost:8787/gas#meeting'); await p.waitForSelector('#mcard'); await p.waitForTimeout(400); await p.screenshot({ path: `/tmp/en-${tag}-meeting.png` });
  for (const v of ['ops', 'biopsy', 'db', 'more']) { await p.goto('http://localhost:8787/gas#' + v); await p.waitForTimeout(900); await p.screenshot({ path: `/tmp/en-${tag}-${v}.png` }); }
  // collect leftover Arabic UI text
  const left = new Set();
  for (const v of ['ward', 'ops', 'biopsy', 'db', 'more', 'tasks', 'admin', 'meeting', 'admit']) { await p.goto('http://localhost:8787/gas#' + v); await p.waitForTimeout(700);
    (await p.evaluate(() => { const o = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; while (n = w.nextNode()) { const t = n.nodeValue.trim(); if (/[؀-ۿ]/.test(t) && !['INPUT','TEXTAREA','OPTION'].includes(n.parentNode.nodeName)) o.push(t); } document.querySelectorAll('[placeholder]').forEach(e => /[؀-ۿ]/.test(e.placeholder) && o.push('PH:' + e.placeholder)); document.querySelectorAll('option').forEach(e => /[؀-ۿ]/.test(e.textContent) && o.push('OPT:' + e.textContent)); return o; })).forEach(x => left.add(x)); }
  if (tag === 'm') console.log([...left].join('\n'));
  }
  await b.close(); })();
