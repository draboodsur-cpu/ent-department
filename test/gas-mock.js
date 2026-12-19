// Minimal in-memory mock of the Apps Script services used by server/Code.gs.
const crypto = require('crypto');
const fs = require('fs');
const vm = require('vm');

function fmtDate(d, tz, pat) {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false })
    .formatToParts(d).reduce((o, p) => (o[p.type] = p.value, o), {});
  if (pat === 'u') { const w = new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'short' }).format(d); return String(['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].indexOf(w) + 1); }
  return pat.replace('dd', parts.day).replace('MM', parts.month).replace('yyyy', parts.year).replace('HH', parts.hour === '24' ? '00' : parts.hour).replace('mm', parts.minute);
}

class Sheet {
  constructor(name, rows, cols) { this.name = name; this.data = rows || []; this.cols = cols || 26; this.rich = {}; this.hidden = false; this.colRules = {}; this.noRule = {}; }
  _ensure(r, c) { while (this.data.length < r) this.data.push([]); if (c > this.cols) this.cols = c; }
  getName() { return this.name; }
  getLastRow() { for (let i = this.data.length - 1; i >= 0; i--) if ((this.data[i] || []).some(v => v !== '' && v != null)) return i + 1; return 0; }
  getMaxColumns() { return this.cols; }
  getMaxRows() { return Math.max(this.data.length, 1000); }
  getRange(r, c, nr, nc) { return new Range(this, r, c, nr || 1, nc || 1); }
  getDataRange() { return new Range(this, 1, 1, Math.max(this.getLastRow(), 1), this.cols); }
  appendRow(vals) { const r = this.getLastRow() + 1; this._ensure(r, vals.length); this.data[r - 1] = vals.map(v => typeof v === 'string' && v === 'true' ? true : v); return this; }
  insertRowAfter(r) { this.data.splice(r, 0, []); this._shiftRich(r + 1, 1); return this; }
  insertRowsAfter(r, n) { for (let i = 0; i < n; i++) this.insertRowAfter(r); return this; }
  deleteRow(r) { this.data.splice(r - 1, 1); this._shiftRich(r, -1); return this; }
  _shiftRich(from, by) { const nr = {}; for (const k in this.rich) { const [r, c] = k.split(',').map(Number); if (by < 0 && r === from) continue; nr[(r >= from ? r + by : r) + ',' + c] = this.rich[k]; } this.rich = nr; }
  insertColumnsAfter(c, n) { this.cols += n; return this; }
  hideColumns() { return this; } hideSheet() { this.hidden = true; return this; } setFrozenRows() { return this; }
}

class Range {
  constructor(sh, r, c, nr, nc) { Object.assign(this, { sh, r, c, nr, nc }); }
  _get(raw) {
    const out = [];
    for (let i = 0; i < this.nr; i++) {
      const row = [];
      for (let j = 0; j < this.nc; j++) {
        let v = (this.sh.data[this.r - 1 + i] || [])[this.c - 1 + j];
        if (v === undefined || v === null) v = '';
        row.push(raw ? v : (v === true ? 'TRUE' : v === false ? 'FALSE' : String(v)));
      }
      out.push(row);
    }
    return out;
  }
  getValues() { return this._get(true); }
  getDisplayValues() { return this._get(false); }
  getValue() { return this._get(true)[0][0]; }
  getDisplayValue() { return this._get(false)[0][0]; }
  _rule(r, c) { const l = this.sh.colRules[c]; return l && r > 1 && !this.sh.noRule[r + ',' + c] ? l : null; }
  getDataValidations() {
    const out = [];
    for (let i = 0; i < this.nr; i++) { const row = []; for (let j = 0; j < this.nc; j++) { const l = this._rule(this.r + i, this.c + j); row.push(l ? { getCriteriaType: () => 'VALUE_IN_LIST', getCriteriaValues: () => [l, true] } : null); } out.push(row); }
    return out;
  }
  clearDataValidations() { for (let i = 0; i < this.nr; i++) for (let j = 0; j < this.nc; j++) this.sh.noRule[(this.r + i) + ',' + (this.c + j)] = 1; return this; }
  clearContent() { for (let i = 0; i < this.nr; i++) { const t = this.sh.data[this.r - 1 + i]; if (t) for (let j = 0; j < this.nc; j++) t[this.c - 1 + j] = ''; } return this; }
  setValues(v) {
    v.forEach((row, i) => row.forEach((x, j) => { const l = this._rule(this.r + i, this.c + j); if (l && x !== '' && l.indexOf(String(x)) < 0) throw new Error('The data you entered in cell violates the data validation rules set on this cell.'); }));
    this.sh._ensure(this.r + v.length - 1, this.c + v[0].length - 1);
    v.forEach((row, i) => { const t = this.sh.data[this.r - 1 + i]; row.forEach((x, j) => { t[this.c - 1 + j] = x; delete this.sh.rich[(this.r + i) + ',' + (this.c + j)]; }); });
    return this;
  }
  setValue(x) { return this.setValues([[x]]); }
  setFormula(f) { this.sh.formulas = this.sh.formulas || {}; this.sh.formulas[String.fromCharCode(64 + this.c) + this.r] = f; return this; }
  setRichTextValue(rt) { this.setValue(rt.text); this.sh.rich[this.r + ',' + this.c] = rt; return this; }
  getRichTextValue() { return this.sh.rich[this.r + ',' + this.c] || { text: this.getDisplayValue(), styles: [] }; }
  copyTo(dest) {
    const v = this.getValues();
    dest.setValues(v);
    for (let j = 0; j < this.nc; j++) { const k = this.r + ',' + (this.c + j); if (this.sh.rich[k]) dest.sh.rich[dest.r + ',' + (dest.c + j)] = this.sh.rich[k]; }
  }
}
['setNumberFormat', 'setFontWeight', 'setBackground', 'setFontColor', 'setFontSize', 'setVerticalAlignment', 'setWrap', 'setBorder']
  .forEach(m => Range.prototype[m] = function () { return this; });

function richBuilder() {
  const st = { text: '', styles: [] };
  const b = {
    setText(t) { st.text = t; return b; },
    setTextStyle(s, e, style) { if (s < 0 || e > st.text.length || s > e) throw new Error(`bad style range ${s}-${e} of ${st.text.length}`); st.styles.push([s, e, style]); return b; },
    build() { return { text: st.text, styles: st.styles }; }
  };
  return b;
}
function textStyle() { const s = {}; const b = { setBold(v) { s.bold = v; return b; }, setForegroundColor(v) { s.color = v; return b; }, setFontSize(v) { s.size = v; return b; }, build() { return s; } }; return b; }

function makeContext(fixture, opts = {}) {
  const books = {};
  for (const id in fixture) {
    books[id] = { sheets: {} };
    for (const name in fixture[id]) books[id].sheets[name] = new Sheet(name, JSON.parse(JSON.stringify(fixture[id][name])), 30);
  }
  const props = {}, cache = {}, files = {}, logs = [];
  let clock = opts.now || new Date();
  const ctx = {
    console,
    Logger: { log: (...a) => logs.push(a.join(' ')) },
    SpreadsheetApp: {
      openById(id) {
        const b = books[id]; if (!b) throw new Error('no book ' + id);
        return {
          getSheetByName: n => b.sheets[n] || null,
          insertSheet: n => (b.sheets[n] = new Sheet(n, [], 10)),
        };
      },
      newRichTextValue: richBuilder, DataValidationCriteria: { VALUE_IN_LIST: 'VALUE_IN_LIST' }, newTextStyle: textStyle, BorderStyle: { SOLID: 'solid' }, flush() {}
    },
    Utilities: {
      formatDate: (d, tz, p) => fmtDate(d, tz, p),
      base64Encode: b => Buffer.from(b).toString('base64'),
      base64EncodeWebSafe: b => Buffer.from(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_'),
      base64Decode: s => [...Buffer.from(s, 'base64')],
      computeDigest: (alg, s) => [...crypto.createHash('sha256').update(s).digest()],
      computeHmacSha256Signature: (s, k) => [...crypto.createHmac('sha256', k).update(s).digest()],
      DigestAlgorithm: { SHA_256: 'sha256' },
      getUuid: () => crypto.randomUUID(), sleep() {},
      newBlob: (bytes, mime, name) => ({ bytes, mime, name, getBytes: () => bytes, getContentType: () => mime, getDataAsString: () => Buffer.from(bytes).toString('utf8') }),
      ungzip: blob => { const out = [...require('zlib').gunzipSync(Buffer.from(blob.getBytes()))]; return { getBytes: () => out, getDataAsString: () => Buffer.from(out).toString('utf8') }; }
    },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => props[k] ?? null, setProperty: (k, v) => { props[k] = String(v); } }) },
    CacheService: { getScriptCache: () => ({ get: k => cache[k] ?? null, put: (k, v) => { cache[k] = v; }, remove: k => { delete cache[k]; }, getAll: ks => Object.fromEntries(ks.filter(k => k in cache).map(k => [k, cache[k]])), putAll: o => { Object.assign(cache, o); } }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, tryLock() { return true; }, releaseLock() {} }) },
    ContentService: { createTextOutput: t => ({ text: t, setMimeType() { return this; } }), MimeType: { JSON: 'json' } },
    DriveApp: {
      createFolder: () => ({ getId: () => 'folder1', createFile: blob => { const id = 'f' + Object.keys(files).length; files[id] = blob; return { getId: () => id }; } }),
      getFolderById: () => ctx.DriveApp.createFolder(),
      getFileById: id => ({ getBlob: () => files[id], setTrashed() { delete files[id]; } })
    },
    ScriptApp: { EventType: { CLOCK: 'CLOCK' }, getProjectTriggers: () => [], deleteTrigger() {}, newTrigger: () => { const t = { timeBased: () => t, atHour: () => t, nearMinute: () => t, everyDays: () => t, everyMinutes: () => t, inTimezone: () => t, create: () => t, getUniqueId: () => 'trg1', getHandlerFunction: () => 'rollover', getEventType: () => 'CLOCK' }; return t; } },
  };
  // patch Date so "now" can be controlled
  const RealDate = Date;
  class FakeDate extends RealDate { constructor(...a) { if (a.length) super(...a); else super(clock.getTime()); } static now() { return clock.getTime(); } }
  ctx.Date = FakeDate;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(__dirname + '/../server/Code.gs', 'utf8'), ctx);
  ctx.__books = books; ctx.__props = props; ctx.__logs = logs; ctx.__files = files;
  ctx.__setNow = d => { clock = d; };
  ctx.call = (action, data, token) => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify({ action, data, token, code: data && data.code }) } }).text);
  return ctx;
}

module.exports = { makeContext };
