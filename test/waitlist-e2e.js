const { chromium } = require('playwright'); const fs = require('fs');
const code = fs.readFileSync(__dirname + '/.admin-code', 'utf8');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8787/gas'); await p.fill('#code', code); await p.click('button.b-pri'); await p.waitForSelector('.pc');
  await p.goto('http://localhost:8787/gas#ops'); await p.waitForSelector('[data-ot="wl"]'); await p.click('[data-ot="wl"]'); await p.waitForSelector('#wl_new');
  await p.screenshot({ path: __dirname + '/shots/m-waitlist.png' });
  // book
  await p.click('#wl_new'); await p.waitForSelector('#wb_n');
  await p.fill('#wb_n', 'حجز تجربة'); await p.fill('#wb_m', '0599777888'); await p.fill('#wb_dx', 'DNS'); await p.fill('#wb_s', 'Septoplasty');
  await p.fill('#wb_d', '2026-12-20'); await p.click('#wb_save'); await p.waitForTimeout(1500);
  await p.fill('#wl_q2', 'حجز تجربة'); await p.waitForTimeout(1500);
  const booked = await p.locator('.pc', { hasText: 'حجز تجربة' }).count();
  // reschedule
  await p.locator('[data-wlact="reschedule"]').first().click(); await p.waitForSelector('#wa_d'); await p.fill('#wa_d', '2026-12-22'); await p.click('#wa_save'); await p.waitForTimeout(1500);
  const moved = await p.locator('.pc', { hasText: '22/12/2026' }).count();
  // cancel appointment
  await p.locator('[data-wlact="unschedule"]').first().click(); await p.waitForSelector('#wa_r'); await p.fill('#wa_r', 'no beds'); await p.click('#wa_save'); await p.waitForTimeout(1500);
  const noDate = await p.locator('.pc', { hasText: 'بدون موعد' }).count();
  await p.screenshot({ path: __dirname + '/shots/m-waitlist-after.png' });
  // remove
  await p.locator('[data-wlact="remove"]').first().click(); await p.waitForSelector('[data-rs]'); await p.locator('[data-rs]').first().click(); await p.click('#wa_save'); await p.waitForTimeout(1500);
  const gone = await p.locator('.pc', { hasText: 'حجز تجربة' }).count();
  console.log(booked && moved && noDate && !gone ? 'WAITLIST OK' : 'WAITLIST FAILED ' + [booked, moved, noDate, gone]);
  await b.close(); console.log(errs.join('\n') || 'no page errors');
})().catch(e => { console.error('FAIL', e); process.exit(1); });
