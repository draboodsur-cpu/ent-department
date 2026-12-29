/**
 * ENT Department app — server (Google Apps Script web app).
 * The ENT DEPARTMENT Google Sheet stays the database. This script reads and
 * writes it for the web app, with personal login codes and an audit log.
 *
 * Setup (once): paste this file in a new Apps Script project, run setup(),
 * then Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
 */

var CFG = {
  SHEET_ID: '1JDBEK-KFGjJabPP5Y7uaOzqPgYiFzhzZWOVhC7GB-jc',
  WAITLIST_ID: '1corSLoDreNjQKyKrK0ofG5DxmvOtdPFL8gl-Rvl9xuc',
  // Dr. Zaqout's read-only sheet: the source of truth for وفد (visiting team) dates and operated cases
  WAFD_ID: '1qyRXYDBbUGDb0pNK8HuHfV-LFnTEM7O65Id8wVgUk2A', WAFD_TAB: 'حالات الوفد', WAFD_DONE_TAB: 'الحالات المنجزة', WAFD_SURGEON: 'Dr. Shihab',
  TZ: 'Asia/Hebron',
  MEETING_END: '09:30',
  // Days with a morning meeting (1 = Monday ... 7 = Sunday). Every day, Friday included.
  MEETING_DAYS: [1, 2, 3, 4, 5, 6, 7],
  IMAGE_FOLDER: 'ENT Department app - images',
  IN: 'INPATIENT', DB: 'ENT DATABASE', BX: 'PENDING BIOPSY',
  USERS: 'APP_USERS', LOG: 'APP_LOG', IMAGES: 'APP_IMAGES', LISTS: 'APP_LISTS',
  TASKS: 'APP_TASKS', META: 'APP_META'
};

// INPATIENT columns (1-based)
var C = { NAME:1, MOBILE:2, DOB:3, AGE:4, GENDER:5, WARD:6, DOA:7, ID:8, DX:9, HX:10, PROGRESS:11, PLAN:12,
  MEDS:13, ADMBY:14, SURG:15, LABS:16, IMAGING:17, BIOPSY:18, RESULT:19, CULTURE:20, OTHER:21, DISTO:22,
  DISDATE:23, LP:24, NOTES:25, APPID:26 };
var IN_COLS = 26;
// ENT DATABASE columns (1-based). A..Z exist; AA..AD added by setup().
var D = { NAME:1, MOBILE:2, DOB:3, AGE:4, GENDER:5, WARD:6, DOA:7, ID:8, FILE:9, HX:10, EXAM:11, LABS:12,
  IMAGING:13, DX:14, ADMBY:15, SURG:16, BIOPSY:17, RESULT:18, CULTURE:19, OTHER:20, PROGRESS:21, PLAN:22,
  DISTO:23, DISDATE:24, DISBY:25, NOTES:26, OUTCOME:27, CATEGORY:28, APPID:29, BXDONE:30 };
var DB_COLS = 30;
// PENDING BIOPSY columns
var B = { NAME:1, AGE:2, ID:3, MOBILE:4, DX:5, PROC:6, SPEC:7, SENT:8, STATUS:9, RESULT:10, RDATE:11, NOTES:12, IMAGE:13, APPID:14 };
var BX_COLS = 14;

var SECTIONS = [
  { key: 'new',   title: 'دخول جديد',  empty: 'لا يوجد دخول جديد' },
  { key: 'dept',  title: 'حالات القسم' },
  { key: 'ops',   title: 'حالات العمليات', empty: 'لا يوجد حالات عمليات' },
  { key: 'wafd',  title: 'عمليات الوفد' },
  { key: 'trach', title: 'Tracheostomy cases' },
  // shared cases (other departments' patients we follow) sit right after حالات القسم; trach cases stay last (Dr. Abood 16/12)
  { key: 'shared', title: 'حالات مشتركة', empty: 'لا يوجد حالات مشتركة' }
];
var SHEET_ORDER_ = ['new', 'dept', 'shared', 'ops', 'wafd', 'trach'];

var APP_TABS = {
  APP_USERS: ['id', 'name', 'role', 'codeHash', 'active', 'created', 'lastSeen'],
  APP_LOG: ['time', 'user', 'action', 'patient', 'details'],
  APP_IMAGES: ['id', 'patient', 'fileId', 'caption', 'date', 'by', 'kind'],
  APP_LISTS: ['list', 'patient', 'name', 'note', 'by', 'date'],
  APP_TASKS: ['id', 'patient', 'name', 'text', 'assignee', 'status', 'by', 'created', 'doneBy', 'doneAt'],
  APP_META: ['patient', 'json', 'updated'],
  APP_BACKUP: ['time', 'patient', 'name', 'dbRow', 'json'],
  APP_ATTEND: ['date', 'name', 'status', 'by', 'at'],
  APP_MEETDAY: ['date', 'activities', 'by', 'at'],
  APP_MISTAKES: ['id', 'date', 'resident', 'patient', 'type', 'details', 'by', 'at']
};

/* ------------------------------------------------------------------ setup */

function setup() {
  var ss = ss_();
  Object.keys(APP_TABS).forEach(function (t) {
    var sh = ss.getSheetByName(t);
    if (!sh) {
      sh = ss.insertSheet(t);
      sh.getRange(1, 1, 1, APP_TABS[t].length).setValues([APP_TABS[t]]).setFontWeight('bold');
      sh.setFrozenRows(1);
      sh.hideSheet();
    }
  });
  var inS = ss.getSheetByName(CFG.IN);
  if (!inS.getRange(1, C.APPID).getValue()) inS.getRange(1, C.APPID).setValue('APP ID');
  inS.hideColumns(C.APPID);
  var db = ss.getSheetByName(CFG.DB);
  var extra = [['OUTCOME', 'CATEGORY', 'APP ID', 'BIOPSY DONE']];
  if (db.getMaxColumns() < DB_COLS) db.insertColumnsAfter(db.getMaxColumns(), DB_COLS - db.getMaxColumns());
  if (!db.getRange(1, D.OUTCOME).getValue()) db.getRange(1, D.OUTCOME, 1, 4).setValues(extra).setFontWeight('bold');
  var bx = ss.getSheetByName(CFG.BX);
  if (bx.getMaxColumns() < BX_COLS) bx.insertColumnsAfter(bx.getMaxColumns(), BX_COLS - bx.getMaxColumns());
  if (!bx.getRange(1, B.IMAGE).getValue()) bx.getRange(1, B.IMAGE, 1, 2).setValues([['RESULT IMAGE', 'APP ID']]).setFontWeight('bold');
  bx.hideColumns(B.APPID);

  var p = PropertiesService.getScriptProperties();
  if (!p.getProperty('SECRET')) p.setProperty('SECRET', Utilities.getUuid() + Utilities.getUuid());
  folder_();

  ScriptApp.getProjectTriggers().forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('rollover').timeBased().atHour(9).nearMinute(35).everyDays(1).inTimezone(CFG.TZ).create();

  var users = rows_(CFG.USERS);
  if (!users.some(function (u) { return u.role === 'admin' && String(u.active) === 'true'; })) {
    var code = addUser_('د. عبد الهادي صيام', 'admin');
    Logger.log('ADMIN LOGIN CODE: ' + code);
    return 'Admin login code: ' + code;
  }
  return 'Setup done';
}

/* ---------------------------------------------------------------- routing */

function doGet(e) {
  if (typeof WEB_HTML_ !== 'undefined' && !(e && e.parameter && e.parameter.ping)) {
    return HtmlService.createHtmlOutput(pageHtml_()).setTitle('قسم الأنف والأذن والحنجرة')
      .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DEFAULT);
  }
  return json_({ ok: true, app: 'ENT department', time: now_() });
}

/** The page, kept in the script cache in 90 KB pieces for 10 minutes so most opens skip reading Drive. */
function pageHtml_() {
  var c = CacheService.getScriptCache(), n = Number(c.get('pg_n') || 0);
  if (n) {
    var parts = c.getAll(Array.apply(null, Array(n)).map(function (_, i) { return 'pg_' + i; })), out = '';
    for (var i = 0; i < n; i++) { if (parts['pg_' + i] == null) { out = null; break; } out += parts['pg_' + i]; }
    if (out) return out;
  }
  var h = WEB_HTML_(), put = {}, k = 0;
  for (var j = 0; j < h.length; j += 90000) put['pg_' + (k++)] = h.slice(j, j + 90000);
  try { c.putAll(put, 600); c.put('pg_n', String(k), 600); } catch (e) {}
  return h;
}

function doPost(e) { return json_(handle_(e.postData.contents)); }

/** Called by the page through google.script.run (same logic as doPost). */
function rpc(body) { return JSON.stringify(handle_(body)); }

function handle_(body) {
  var req;
  try { req = JSON.parse(body); } catch (err) { return { ok: false, error: 'bad request' }; }
  try {
    if (req.action === 'login') return login_(req.code);
    if (req.action === '__js') { return { ok: true, data: typeof code_ === 'function' ? code_('app.js') : '' }; }
    var user = auth_(req.token);
    if (!user) return { ok: false, error: 'auth' };
    var fn = API[req.action];
    if (!fn) return { ok: false, error: 'unknown action' };
    // the same save sent twice within 2 minutes (double tap, retry after a slow network) is done only once
    var dk = null, cache = null;
    if (!/^(ward|database|biopsies|waitlist|image|images|lists|tasks|users|log|me|setup|syncWafd|rollover|attendGet|attendReport|mistakes)$/.test(req.action)) {
      try {
        cache = CacheService.getScriptCache();
        dk = 'rq_' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, user.id + '|' + req.action + '|' + JSON.stringify(req.data || {}))).slice(0, 40);
        var prev = cache.get(dk);
        if (prev) return JSON.parse(prev);
      } catch (e) { dk = null; }
    }
    var out = fn(req.data || {}, user);
    var res = { ok: true, data: out, me: { id: user.id, name: user.name, role: user.role } };
    if (dk) { try { var js = JSON.stringify(res); if (js.length < 90000) cache.put(dk, js, 120); } catch (e) {} }
    return res;
  } catch (err) {
    var raw = String(err && err.message || err);
    if (raw !== 'NEEDS_OPERATION' && !/[\u0600-\u06FF]/.test(raw)) {
      try { sheet_(CFG.LOG).appendRow([now_(), user ? user.name : '', 'error', req.action || '', raw.slice(0, 500)]); } catch (e) {}
    }
    return { ok: false, error: friendlyError_(raw) };
  }
}

/** Turn Google's technical errors into a clear Arabic message for the resident. */
function friendlyError_(raw) {
  if (raw === 'NEEDS_OPERATION' || raw === 'auth' || /[\u0600-\u06FF]/.test(raw)) return raw;
  var m;
  if ((m = /cell ([A-Z]+)\d+ violates the data validation/i.exec(raw)))
    return 'الشيت رفض قيمة بعمود ' + m[1] + ' (مش من القائمة المسموحة). حدّث الصفحة وابعت صورة للدكتور عبود.';
  if (/lock|timed out waiting|Lock timeout/i.test(raw)) return 'في حدا تاني بيحفظ بنفس اللحظة. استنى ثواني وجرب كمان مرة.';
  if (/too many times|quota|rate limit|Service unavailable|Service error|backend error|internal error|try again/i.test(raw))
    return 'جوجل مشغول هلأ. استنى دقيقة، حدّث الصفحة وشوف إذا انحفظ قبل ما تعيد.';
  if (/exceeded maximum execution time/i.test(raw)) return 'العملية طوّلت كتير. حدّث الصفحة وتأكد إذا انحفظت قبل ما تعيدها.';
  if (/protected/i.test(raw)) return 'هاد الجزء من الشيت محمي وما بنقدر نكتب عليه. احكي مع الدكتور عبود.';
  if (/out of bounds|range not found|row .* out of|Those rows are out of bounds/i.test(raw)) return 'الشيت تغيّر وانتا فاتح الصفحة. حدّث الصفحة وجرب كمان مرة.';
  return 'صار خطأ. حدّث الصفحة وشوف إذا انحفظ قبل ما تعيد، وإذا تكرر ابعت صورة: ' + raw.slice(0, 160);
}

var API = {
  ward: function (d, u) { maybeRollover_(); ensureBgTrigger_(); if (!bgActive_()) maybeSyncWafd_(); return ward_(); },
  syncWafd: function (d, u) { if (u.role !== 'admin') throw new Error('للمدير بس'); return locked_(function () { return syncWafd_(u); }); },
  database: function (d, u) { return database_(); },
  biopsies: function (d, u) { return biopsies_(); },
  waitlist: function (d, u) { return waitlist_(); },
  wlAction: function (d, u) { return locked_(function () { return wlAction_(d, u); }); },
  wlAdd: function (d, u) { return locked_(function () { return wlAdd_(d, u); }); },
  admit: function (d, u) { return locked_(function () { return admit_(d, u); }); },
  edit: function (d, u) { return locked_(function () { return edit_(d, u); }); },
  note: function (d, u) { return locked_(function () { return note_(d, u); }); },
  noteEdit: function (d, u) { return locked_(function () { return noteEdit_(d, u); }); },
  noteDelete: function (d, u) { return locked_(function () { return noteDelete_(d, u); }); },
  meds: function (d, u) { return locked_(function () { return meds_(d, u); }); },
  moveText: function (d, u) { return locked_(function () { return moveText_(d, u); }); },
  plan: function (d, u) { return locked_(function () { return plan_(d, u); }); },
  operation: function (d, u) { return locked_(function () { return operation_(d, u); }); },
  discharge: function (d, u) { return locked_(function () { return discharge_(d, u); }); },
  cancelAdmission: function (d, u) { return locked_(function () { return cancelAdmission_(d, u); }); },
  undoDischarge: function (d, u) { return locked_(function () { return undoDischarge_(d, u); }); },
  moveSection: function (d, u) { return locked_(function () { return moveSection_(d, u); }); },
  biopsyResult: function (d, u) { return locked_(function () { return biopsyResult_(d, u); }); },
  biopsyAdd: function (d, u) { return locked_(function () { return biopsyAdd_(d, u); }); },
  dbEdit: function (d, u) { return locked_(function () { return dbEdit_(d, u); }); },
  uploadPart: function (d, u) { return uploadPart_(d, u); },
  uploadImage: function (d, u) { return locked_(function () { return uploadImage_(d, u); }); },
  image: function (d, u) { return image_(d); },
  deleteImage: function (d, u) { return locked_(function () { return deleteImage_(d, u); }); },
  listAdd: function (d, u) { return locked_(function () { return listAdd_(d, u); }); },
  listRemove: function (d, u) { return locked_(function () { return listRemove_(d, u); }); },
  attendGet: function (d, u) { return attendGet_(d); },
  attendSave: function (d, u) { return locked_(function () { return attendSave_(d, u); }); },
  attendReport: function (d, u) { return attendReport_(d); },
  mistakes: function (d, u) { admin_(u); return mistakes_(d); },
  mistakeAdd: function (d, u) { admin_(u); return locked_(function () { return mistakeAdd_(d, u); }); },
  mistakeDel: function (d, u) { admin_(u); return locked_(function () { return mistakeDel_(d, u); }); },
  taskAdd: function (d, u) { return locked_(function () { return taskAdd_(d, u); }); },
  taskDone: function (d, u) { return locked_(function () { return taskDone_(d, u); }); },
  users: function (d, u) { admin_(u); return rows_(CFG.USERS).map(function (x) { return { id: x.id, name: x.name, role: x.role, active: String(x.active) === 'true', created: x.created, lastSeen: x.lastSeen }; }); },
  userAdd: function (d, u) { admin_(u); return locked_(function () { var c = addUser_(req_(d.name, 'الاسم'), d.role || 'resident'); log_(u, 'user add', '', d.name + ' (' + (d.role || 'resident') + ')'); return { code: c }; }); },
  userReset: function (d, u) { admin_(u); return locked_(function () { return { code: userReset_(d.id, u) }; }); },
  userActive: function (d, u) { admin_(u); return locked_(function () { return userActive_(d.id, d.active, u); }); },
  log: function (d, u) { admin_(u); var r = rows_(CFG.LOG); return r.slice(-300).reverse(); },
  rollover: function (d, u) { admin_(u); return locked_(function () { return rollover(true); }); }
};

/* ------------------------------------------------------------------ auth */

function login_(code) {
  code = String(code || '').trim();
  if (!code) return { ok: false, error: 'اكتب الكود' };
  var h = hash_(code);
  var sh = sheet_(CFG.USERS), vals = sh.getDataRange().getValues();
  for (var i = 1; i < vals.length; i++) {
    if (vals[i][3] === h) {
      if (String(vals[i][4]) !== 'true') return { ok: false, error: 'الكود موقوف' };
      sh.getRange(i + 1, 7).setValue(now_());
      var id = vals[i][0];
      var ver = PropertiesService.getScriptProperties().getProperty('V_' + id) || '0';
      var token = id + '.' + ver + '.' + sign_(id + '.' + ver);
      return { ok: true, token: token, me: { id: id, name: vals[i][1], role: vals[i][2] } };
    }
  }
  Utilities.sleep(800);
  return { ok: false, error: 'الكود غلط' };
}

function auth_(token) {
  if (!token) return null;
  var parts = String(token).split('.');
  if (parts.length !== 3) return null;
  if (sign_(parts[0] + '.' + parts[1]) !== parts[2]) return null;
  var ver = PropertiesService.getScriptProperties().getProperty('V_' + parts[0]) || '0';
  if (ver !== parts[1]) return null;
  var cache = CacheService.getScriptCache(), key = 'u_' + parts[0], c = cache.get(key);
  var u = c ? JSON.parse(c) : null;
  if (!u) {
    u = rows_(CFG.USERS).filter(function (x) { return x.id === parts[0]; })[0];
    if (!u) return null;
    u = { id: u.id, name: u.name, role: u.role, active: String(u.active) === 'true' };
    cache.put(key, JSON.stringify(u), 300);
  }
  return u.active ? u : null;
}

function admin_(u) { if (u.role !== 'admin') throw new Error('للمسؤول فقط'); }

function addUser_(name, role) {
  var code = newCode_();
  var id = 'u' + Date.now().toString(36) + Math.floor(Math.random() * 1000);
  sheet_(CFG.USERS).appendRow([id, name, role, hash_(code), 'true', now_(), '']);
  return code;
}

function userReset_(id, admin) {
  var sh = sheet_(CFG.USERS), vals = sh.getDataRange().getValues();
  for (var i = 1; i < vals.length; i++) if (vals[i][0] === id) {
    var code = newCode_();
    sh.getRange(i + 1, 4).setValue(hash_(code));
    bumpVersion_(id);
    log_(admin, 'user code reset', '', vals[i][1]);
    return code;
  }
  throw new Error('user not found');
}

function userActive_(id, active, admin) {
  var sh = sheet_(CFG.USERS), vals = sh.getDataRange().getValues();
  for (var i = 1; i < vals.length; i++) if (vals[i][0] === id) {
    if (id === admin.id && !active) throw new Error('ما بتقدر توقف حسابك');
    sh.getRange(i + 1, 5).setValue(active ? 'true' : 'false');
    bumpVersion_(id);
    log_(admin, active ? 'user enabled' : 'user disabled', '', vals[i][1]);
    return true;
  }
  throw new Error('user not found');
}

function bumpVersion_(id) {
  var p = PropertiesService.getScriptProperties();
  p.setProperty('V_' + id, String(Number(p.getProperty('V_' + id) || 0) + 1));
  CacheService.getScriptCache().remove('u_' + id);
}

function newCode_() {
  var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = '';
  for (var i = 0; i < 8; i++) s += chars.charAt(Math.floor(Math.random() * chars.length));
  return s.slice(0, 4) + '-' + s.slice(4);
}

function hash_(code) {
  var norm = String(code).toUpperCase().replace(/[^A-Z0-9]/g, '');
  return 'h:' + Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, norm + '|' + secret_()));
}
function sign_(s) {
  return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(s, secret_())).replace(/=+$/, '');
}
function secret_() {
  var s = PropertiesService.getScriptProperties().getProperty('SECRET');
  if (!s) throw new Error('run setup() first');
  return s;
}

/* ------------------------------------------------------------ ward (read) */

function readInpatient_() {
  var sh = sheet_(CFG.IN);
  var last = sh.getLastRow();
  if (last < 3) return { sh: sh, rows: [] };
  var vals = sh.getRange(1, 1, last, IN_COLS).getDisplayValues();
  var out = [], section = null, sub = null, fixIds = [], blanks = [];
  for (var i = 2; i < vals.length; i++) {        // from sheet row 3
    var r = vals[i], a = String(r[0]).trim(), rowNo = i + 1;
    var sec = sectionOf_(a, r);
    if (sec) { section = sec; sub = null; out.push({ row: rowNo, type: 'header', section: sec, title: a }); continue; }
    if (isSubHeader_(a, r)) { sub = a; out.push({ row: rowNo, type: 'sub', section: section, title: a, date: dateInText_(a) }); continue; }
    if (!a && rowEmpty_(r)) { if (!String(r[C.APPID - 1] || '').trim()) blanks.push(rowNo); continue; }
    if (/^لا يوجد/.test(a)) { out.push({ row: rowNo, type: 'empty', section: section, title: a }); continue; }
    var id = r[C.APPID - 1];
    if (!id) { id = newId_(); fixIds.push([rowNo, id]); }
    out.push({ row: rowNo, type: 'patient', section: section, sub: sub, id: id, cells: r.slice(0, 25) });
  }
  fixIds.forEach(function (f) { sh.getRange(f[0], C.APPID).setValue(f[1]); });
  var lastUsed = out.length ? out[out.length - 1].row : 0;
  return { sh: sh, rows: out, blanks: blanks.filter(function (b) { return b < lastUsed; }) };
}

function sectionOf_(a, r) {
  if (!a || !restEmpty_(r)) return null;
  if (/tracheostomy/i.test(a)) return 'trach';
  for (var i = 0; i < SECTIONS.length; i++) {
    var t = SECTIONS[i].title;
    if (a === t || a.indexOf(t.split(' - ')[0]) === 0) return SECTIONS[i].key;
  }
  return null;
}
function isSubHeader_(a, r) { return a && restEmpty_(r) && /^عمليات\s/.test(a); }
function restEmpty_(r) { for (var j = 1; j < 25; j++) if (String(r[j]).trim()) return false; return true; }
function rowEmpty_(r) { for (var j = 0; j < 25; j++) if (String(r[j]).trim()) return false; return true; }

/* 16/12/2026: "حالات مشتركة" became its own section (after حالات القسم) and the trach section is "Tracheostomy cases".
   Done once on the sheet: header + placeholder rows inserted, trach header renamed, A2 count formula rebuilt. */
function ensureSections_(data) {
  var hdr = function (k) { return data.rows.filter(function (x) { return x.type === 'header' && x.section === k; })[0]; };
  if (hdr('shared')) return false;
  var ops = hdr('ops'), dept = hdr('dept'), tr = hdr('trach'), sh = data.sh;
  if (!ops) return false;
  sh.insertRowsAfter(ops.row - 1, 2);
  try { if (dept) sh.getRange(dept.row, 1, 1, 25).copyTo(sh.getRange(ops.row, 1, 1, 25), { formatOnly: true }); } catch (e) {}
  try { var ph = data.rows.filter(function (x) { return x.type === 'empty'; })[0]; if (ph) sh.getRange(ph.row < ops.row ? ph.row : ph.row + 2, 1, 1, 25).copyTo(sh.getRange(ops.row + 1, 1, 1, 25), { formatOnly: true }); } catch (e) {}
  sh.getRange(ops.row, 1).setValue('حالات مشتركة');
  sh.getRange(ops.row + 1, 1).setValue('لا يوجد حالات مشتركة');
  if (tr) sh.getRange(tr.row + 2, 1).setValue('Tracheostomy cases');
  try { sh.getRange(2, 1).setFormula(countFormula_()); } catch (e) {}
  log_({ name: 'تلقائي' }, 'sections', '', 'added حالات مشتركة after حالات القسم; trach header -> Tracheostomy cases');
  return true;
}
/** A2: per-section counts. Sub-headers, placeholders and "****" rows are not counted. */
function countFormula_() {
  var H = { new: 'دخول جديد', dept: 'حالات القسم', shared: 'حالات مشتركة', ops: 'حالات العمليات', wafd: 'عمليات الوفد', trach: 'Tracheostomy cases' };
  var L = { new: 'دخول جديد', dept: 'حالات القسم', shared: 'حالات مشتركة', ops: 'حالات العمليات', wafd: 'عمليات الوفد', trach: 'Tracheostomy' };
  var A = '$A$3:$A', m = function (t) { return 'MATCH("' + t + '",' + A + ',0)'; }, vars = [], names = ['qa', 'qb', 'qc', 'qd', 'qe', 'qf'];
  SHEET_ORDER_.forEach(function (k, i) {
    var from = 'INDEX(' + A + ',' + m(H[k]) + '+1)', to = i < SHEET_ORDER_.length - 1 ? 'INDEX(' + A + ',' + m(H[SHEET_ORDER_[i + 1]]) + '-1)' : 'INDEX(' + A + ',ROWS(' + A + '))';
    var rg = from + ':' + to;
    // an empty section (next header right below) has no rows: without this guard the range runs backwards over both headers
    var empty = i < SHEET_ORDER_.length - 1 ? m(H[SHEET_ORDER_[i + 1]]) + '-' + m(H[k]) + '<2' : m(H[k]) + '>=ROWS(' + A + ')';
    vars.push(names[i] + ',IFERROR(IF(' + empty + ',0,SUMPRODUCT((' + rg + '<>"")*NOT(REGEXMATCH(' + rg + '&"","^\\s*(لا يوجد|/?عمليات|\\*+\\s*$)")))),0)');
  });
  var label = ['dept', 'new', 'shared', 'ops', 'wafd', 'trach'].map(function (k) { return '"' + L[k] + ': "&' + names[SHEET_ORDER_.indexOf(k)]; }).join('&"     |     "&');
  return '=LET(' + vars.join(',') + ',' + label + '&"     |     المجموع: "&(' + names.join('+') + '))';
}

function ward_() {
  // every ~30 min, make sure no archived discharge lost data (cheap flag in the script cache)
  if (!bgActive_()) { try { var cc = CacheService.getScriptCache(); if (!cc.get('integ')) { cc.put('integ', '1', 1800); archiveIntegrity_(); } } catch (e) {} }
  var data = readInpatient_();
  try { if (ensureSections_(data)) data = readInpatient_(); } catch (e) { try { log_({ name: 'تلقائي' }, 'error', '', 'sections: ' + e); } catch (e2) {} }
  var meta = metaAll_();
  var imgs = imagesAll_();
  var tasks = rows_(CFG.TASKS).filter(function (t) { return t.status !== 'done'; });
  var patients = data.rows.filter(function (x) { return x.type === 'patient'; }).map(function (p) {
    var m = meta[p.id] || {};
    return { id: p.id, row: p.row, section: p.section, sub: p.sub, cells: p.cells, meta: m,
      opDone: opDoneOf_(p.cells, m), needsOp: needsOperation_(p.section, p.cells, m), images: imgs[p.id] || [] };
  });
  return {
    now: now_(), today: today_(), meetingEnd: CFG.MEETING_END, meetingDays: CFG.MEETING_DAYS,
    layout: data.rows.filter(function (x) { return x.type !== 'patient'; }),
    patients: patients, tasks: tasks, doctors: doctors_(), wafdSurgeon: CFG.WAFD_SURGEON
  };
}

/* One list of doctor names for every signature / surgeon / assistant field, so the same doctor is always written
   the same way: the app's members + names added with "آخر" (kept in APP_LISTS) + the visiting surgeon. */
var DOC_LIST_ = '__doctors';
function docKey_(n) { return norm_(n).toLowerCase().replace(/^(د\.?|dr\.?)\s*/i, '').replace(/[^\w\u0600-\u06FF]+/g, ' ').trim(); }
function doctors_() {
  var names = [], seen = {};
  var add = function (n) { n = String(n || '').trim(); var k = docKey_(n); if (n && !seen[k]) { seen[k] = 1; names.push(n); } };
  rows_(CFG.USERS).filter(function (x) { return String(x.active) === 'true'; }).forEach(function (x) { add(x.name); });
  rows_(CFG.LISTS).filter(function (x) { return x.list === DOC_LIST_; }).forEach(function (x) { add(x.name); });
  add(CFG.WAFD_SURGEON);
  return names;
}
function rememberDoctors_(list, u) {
  var known = {}; doctors_().forEach(function (n) { known[docKey_(n)] = 1; });
  list.forEach(function (n) {
    n = String(n || '').trim(); if (!n || n.length < 3) return;
    var k = docKey_(n);
    if (known[k]) return;
    known[k] = 1;
    sheet_(CFG.LISTS).appendRow([DOC_LIST_, k, n, '', u.name, today_()]);
  });
}

/* ------------------------------------------------------------- admission */

function admit_(d, u) {
  req_(d.name, 'الاسم'); req_(d.age, 'العمر'); req_(d.dx, 'التشخيص'); req_(d.meds, 'العلاج'); req_(d.ward, 'القسم / الغرفة');
  req_(d.plan, 'الخطة'); req_(d.nid, 'رقم الهوية'); req_(d.mobile, 'رقم الجوال');
  if (!dxCoded_(d.dx)) throw new Error('اختار التشخيص من القائمة المعتمدة (ICD-10)');
  var section = d.section || 'new';
  if (section === 'ops' || section === 'wafd') req_(d.opDate, 'تاريخ العملية');
  checkIdMobile_(d.nid, d.mobile);
  var doa = d.doa || today_(), doaT = parseDate_(doa);
  if (!doaT) throw new Error('تاريخ الدخول مش مفهوم');
  var opSec = section === 'ops' || section === 'wafd';
  // a surgery case can be registered ahead of time (coming tomorrow for tomorrow's / the next day's list)
  if (doaT > parseDate_(today_()) && !opSec) throw new Error('تاريخ الدخول ما بصير يكون بالمستقبل. إذا المريض جاي لعملية، اختار "حالات العمليات" أو "الوفد"');
  if (d.opDate) { var opT = parseDate_(d.opDate); if (!opT) throw new Error('تاريخ العملية مش مفهوم'); if (opT < doaT) throw new Error('تاريخ العملية قبل تاريخ الدخول'); }
  var data = readInpatient_(), sh = data.sh;
  var nidN = String(d.nid).replace(/\D/g, ''), nameN = norm_(d.name);
  var dup = data.rows.filter(function (x) { return x.type === 'patient' && (String(x.cells[C.ID - 1]).replace(/\D/g, '') === nidN || norm_(x.cells[0]) === nameN); })[0];
  if (dup) throw new Error('المريض موجود بالقسم أصلاً (' + dup.cells[0] + '). افتح ملفه بدل ما تدخله مرة تانية.');
  var target = insertRowIn_(sh, data.rows, section, d.opDate);
  var id = newId_();
  var row = new Array(IN_COLS).fill('');
  row[C.NAME - 1] = d.name.trim();
  row[C.MOBILE - 1] = d.mobile || '';
  row[C.DOB - 1] = d.dob || '';
  row[C.AGE - 1] = d.age;
  row[C.GENDER - 1] = d.gender || '';
  row[C.WARD - 1] = d.ward;
  row[C.DOA - 1] = doa;
  row[C.ID - 1] = d.nid || '';
  row[C.DX - 1] = d.dx.trim();
  var hx = (d.hx || '').trim();
  if (d.exam && String(d.exam).trim()) hx += (hx ? '\n' : '') + (/^\s*O\/?E\b/i.test(d.exam) ? '' : 'O/E: ') + String(d.exam).trim();
  if (d.labs) hx += (hx ? ' ' : '') + 'Labs: ' + d.labs.trim().replace(/\.?$/, '.');
  row[C.HX - 1] = hx;
  row[C.MEDS - 1] = medsText_(d.meds);
  row[C.ADMBY - 1] = d.admittedBy || u.name;
  if (section === 'ops' || section === 'wafd') row[C.SURG - 1] = shortDate_(d.opDate) + ': ' + (d.opName || d.plan);
  if (d.labs) row[C.LABS - 1] = shortDate_(doa) + ': ' + d.labs;
  row[C.IMAGING - 1] = d.imaging ? shortDate_(doa) + ': ' + String(d.imaging).trim() : '';
  row[C.CULTURE - 1] = d.culture ? shortDate_(doa) + ': ' + String(d.culture).trim() : '';
  if (d.biopsy && String(d.biopsy).trim()) row[C.BIOPSY - 1] = shortDate_(doa) + ': ' + String(d.biopsy).trim() + ' (Pending)';
  if (d.other && String(d.other).trim()) row[C.OTHER - 1] = String(d.other).trim();
  row[C.NOTES - 1] = d.notes || '';
  row[C.APPID - 1] = id;
  fitValidation_(sh, target, row);
  sh.getRange(target, 1, 1, IN_COLS).setNumberFormat('@').setValues([row]);
  setPlanRich_(sh.getRange(target, C.PLAN), d.plan, []);
  styleRow_(sh, target);
  var meta = { admittedAt: now_(), admittedBy: u.name, section: section };
  if (d.opDate) meta.opPlanned = { date: d.opDate, name: d.opName || d.plan };
  if (d.waitlistRow) meta.waitlistRow = d.waitlistRow;
  if (d.category) meta.category = d.category;
  metaSet_(id, meta);
  if (d.biopsy && String(d.biopsy).trim())
    sheet_(CFG.BX).appendRow([d.name.trim(), d.age, d.nid || '', d.mobile || '', d.dx.trim(), 'Admission', String(d.biopsy).trim(),
      longDate_(doa), 'Pending', '', '', '', '', id]);
  try { rememberDoctors_([d.admittedBy], u); } catch (e) {}
  log_(u, 'admit', d.name, section + ' / ' + d.dx);
  return { id: id };
}

function checkIdMobile_(nid, mobile) {
  if (nid != null && !/^\d{9}$/.test(String(nid).replace(/[\s-]/g, ''))) throw new Error('رقم الهوية لازم يكون 9 أرقام');
  if (mobile != null) {
    var parts = String(mobile).split(/[\/,،;]|\s{2,}| - /).map(function (x) { return x.replace(/[\s-]/g, '').replace(/^(\+|00)?97[02]/, '0'); }).filter(String);
    if (!parts.length || parts.some(function (x) { return !/^\d{9,10}$/.test(x); })) throw new Error('رقم الجوال لازم يكون 10 أرقام (مثلاً 0599123456)، ولو أكتر من رقم افصل بينهم بـ /');
  }
}

var AR_DAYS_ = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
function subTitle_(date) { var t = parseDate_(date); return 'عمليات ' + AR_DAYS_[new Date(t).getDay()] + ' ' + shortDate_(date); }
function sameDM_(a, b) { var x = String(a || '').match(/(\d{1,2})\/(\d{1,2})/), y = String(b || '').match(/(\d{1,2})\/(\d{1,2})/); return !!(x && y && +x[1] === +y[1] && +x[2] === +y[2]); }

/** Inserts an empty row at the end of a section; removes its placeholder. Returns the sheet row number.
    For operation sections that use day sub-headers ("عمليات السبت 12/12"), the row goes under the sub-header
    of the operation date; a missing sub-header is created in date order. */
function insertRowIn_(sh, rows, section, opDate) {
  var hdr = null, last = null, placeholder = null, next = null, subs = [];
  for (var i = 0; i < rows.length; i++) {
    var x = rows[i];
    if (x.type === 'header') { if (hdr && !next) next = x.row; if (x.section === section) hdr = x; continue; }
    if (hdr && !next && x.section === section) {
      if (x.type === 'empty') placeholder = x.row;
      else { last = x.row; if (x.type === 'sub') subs.push({ row: x.row, title: x.title, date: x.date, end: x.row }); else if (subs.length) subs[subs.length - 1].end = x.row; }
    }
  }
  if (!hdr) throw new Error('القسم مش موجود بالشيت: ' + section);
  if (opDate && parseDate_(opDate) && (section === 'wafd' || (section === 'ops' && subs.length))) {
    var hit = subs.filter(function (b) { return sameDM_(b.date, opDate); })[0];
    if (hit) { sh.insertRowAfter(hit.end); return hit.end + 1; }
    // new day sub-header, placed before the first later day (or at the end of the section)
    var od = parseDate_(opDate), yr = String(opDate).match(/\d{4}/)[0];
    var later = subs.filter(function (b) { var bd = parseDate_(b.date + (/\/\d{4}$/.test(b.date) ? '' : '/' + yr)); return bd && bd > od; })[0];
    var at = later ? later.row - 1 : (last || hdr.row);
    sh.insertRowsAfter(at, 2);
    sh.getRange(at + 1, 1, 1, 25).setBackground('#d9ead3').setFontColor('#000000').setFontWeight('bold').setFontSize(10);
    sh.getRange(at + 1, 1).setValue(subTitle_(opDate));
    var tgt = at + 2;
    if (placeholder) { var pp = placeholder >= tgt ? placeholder + 2 : placeholder; sh.deleteRow(pp); if (pp < tgt) tgt--; }
    return tgt;
  }
  var after = last || hdr.row;
  sh.insertRowAfter(after);
  var target = after + 1;
  if (placeholder) {
    var p = placeholder >= target ? placeholder + 1 : placeholder;
    sh.deleteRow(p);
    if (p < target) target--;
  }
  return target;
}

function styleRow_(sh, r) {
  var rg = sh.getRange(r, 1, 1, 25);
  rg.setBackground('#ffffff').setFontColor('#000000').setFontWeight('normal').setFontSize(10)
    .setVerticalAlignment('top').setWrap(true).setBorder(true, true, true, true, true, true, '#b7b7b7', SpreadsheetApp.BorderStyle.SOLID);
  sh.getRange(r, C.NAME).setFontWeight('bold').setFontSize(11);
  sh.getRange(r, C.DX).setFontWeight('bold').setFontSize(12).setFontColor('#1f3864');
  sh.getRange(r, C.HX).setFontWeight('bold').setFontColor('#54196f');
}

function medsText_(m) {
  var list = Array.isArray(m) ? m : String(m).split(/\n+/);
  return list.map(function (x) { x = String(x).trim().replace(/^[-•]\s*/, ''); return x ? '- ' + x : ''; })
    .filter(String).join('\n');
}

/* ------------------------------------------------------------ edit fields */

var EDITABLE = { mobile: C.MOBILE, dob: C.DOB, age: C.AGE, gender: C.GENDER, ward: C.WARD, doa: C.DOA, nid: C.ID,
  dx: C.DX, hx: C.HX, meds: C.MEDS, admittedBy: C.ADMBY, surgeries: C.SURG, labs: C.LABS, imaging: C.IMAGING,
  biopsy: C.BIOPSY, result: C.RESULT, culture: C.CULTURE, other: C.OTHER, notes: C.NOTES, name: C.NAME };

function edit_(d, u) {
  var f = findRow_(d.id);
  var changes = [];
  Object.keys(d.fields || {}).forEach(function (k) {
    var col = EDITABLE[k];
    if (!col) return;
    var v = d.fields[k];
    if (k === 'meds') v = medsText_(v);
    if ((k === 'name' || k === 'dx' || k === 'age' || k === 'ward') && !String(v).trim()) throw new Error('هذا الحقل إجباري');
    if (k === 'dx' && !dxCoded_(v)) throw new Error('اختار التشخيص من القائمة المعتمدة (ICD-10)');
    if (k === 'nid' && String(v).trim()) checkIdMobile_(v, null);
    if (k === 'mobile' && String(v).trim()) checkIdMobile_(null, v);
    setFit_(f.sh, f.row, col, v);
    changes.push(k);
  });
  if (d.meta) { var m = metaGet_(d.id); Object.keys(d.meta).forEach(function (k) { m[k] = d.meta[k]; }); metaSet_(d.id, m); changes.push('meta'); }
  log_(u, 'edit', f.name, changes.join(', '));
  return true;
}

/* ------------------------------------------------------- daily note (K) */

function note_(d, u) {
  req_(d.text, 'الملاحظة');
  var date = d.date || today_();
  if (parseDate_(date) && parseDate_(date) > parseDate_(today_())) throw new Error('تاريخ الملاحظة ما بصير يكون بالمستقبل');
  var f = findRow_(d.id);
  var cell = f.sh.getRange(f.row, C.PROGRESS);
  var old = cell.getDisplayValue();
  var text = longDate_(date) + '  ' + String(d.text).trim();
  var medsMsg = applyMedsChanges_(f, d, date);
  if (medsMsg) text += (/[.!]$/.test(text) ? ' ' : '. ') + medsMsg;
  if (d.by) text += ' (' + d.by + ')';
  // a late note (date older than the newest one) goes in its date place, so the newest date stays on top
  var nd = parseDate_(date), notes = splitNotes_(old);
  var dOf = function (n) { var mm = n.match(/^(\d{1,2}\/\d{1,2}\/\d{4})/); return mm ? parseDate_(mm[1]) : null; };
  var top = notes.length ? dOf(notes[0]) : null;
  if (nd && top && top > nd) {
    var pos = notes.length;
    for (var q = 0; q < notes.length; q++) { var dq = dOf(notes[q]); if (dq && dq < nd) { pos = q; break; } }
    notes.splice(pos, 0, text);
    setProgressRich_(cell, notes[0], notes.slice(1).join('\n\n'));
  } else setProgressRich_(cell, text, old);
  if (d.planUpdate) appendPlan_(f.sh.getRange(f.row, C.PLAN), shortDate_(date) + ': ' + d.planUpdate.trim());
  if (d.labs) appendLine_(f.sh.getRange(f.row, C.LABS), shortDate_(date) + ': ' + d.labs.trim());
  if (d.culture) appendLine_(f.sh.getRange(f.row, C.CULTURE), shortDate_(date) + ': ' + d.culture.trim());
  if (d.imaging) appendLine_(f.sh.getRange(f.row, C.IMAGING), shortDate_(date) + ': ' + d.imaging.trim());
  var m = metaGet_(d.id);
  if (d.cultureSent) { m.cultureSent = date; }
  if (!m.lastNote || !parseDate_(m.lastNote) || (nd && parseDate_(m.lastNote) < nd)) m.lastNote = date;
  metaSet_(d.id, m);
  try { rememberDoctors_([d.by], u); } catch (e) {}
  log_(u, 'note', f.name, text.slice(0, 120));
  return true;
}

/** Medication changes written with a daily note: start, stop, or switch. The MEDS cell keeps every line,
    stopped ones marked "(stopped d/m)" and switched ones "(changed to X d/m)", so the history stays readable. */
function applyMedsChanges_(f, d, date) {
  var add = (d.medsAdd || []).map(function (x) { return String(x).trim().replace(/^[-•]\s*/, ''); }).filter(String);
  var stop = (d.medsStop || []).map(function (x) { return String(x).trim(); }).filter(String);
  var chg = (d.medsChange || []).filter(function (x) { return x && String(x.from || '').trim() && String(x.to || '').trim(); });
  if (!add.length && !stop.length && !chg.length) return '';
  var cell = f.sh.getRange(f.row, C.MEDS), sd = shortDate_(date);
  var lines = String(cell.getDisplayValue() || '').split('\n').filter(function (x) { return x.trim(); });
  var base = function (x) { return String(x).replace(/^[-•]\s*/, '').replace(/\s*\((from|added|stopped|changed to)[^)]*\)\s*$/i, '').trim(); };
  var find = function (name) { var n = norm_(base(name)); for (var i = 0; i < lines.length; i++) if (norm_(base(lines[i])) === n && !/\((stopped|changed to)/i.test(lines[i])) return i; return -1; };
  var parts = [];
  stop.forEach(function (x) { var i = find(x); if (i < 0) throw new Error('الدواء "' + base(x) + '" مش موجود بقائمة الأدوية الحالية'); lines[i] = '- ' + base(lines[i]) + ' (stopped ' + sd + ')'; parts.push('stopped ' + base(x)); });
  chg.forEach(function (x) { var i = find(x.from); if (i < 0) throw new Error('الدواء "' + base(x.from) + '" مش موجود بقائمة الأدوية الحالية'); var to = String(x.to).trim().replace(/^[-•]\s*/, ''); lines[i] = '- ' + base(lines[i]) + ' (changed to ' + to + ' ' + sd + ')'; lines.push('- ' + to + ' (from ' + sd + ')'); parts.push(base(x.from) + ' changed to ' + to); });
  add.forEach(function (x) { lines.push('- ' + x + ' (from ' + sd + ')'); parts.push('started ' + x); });
  cell.setValue(lines.join('\n'));
  var m = metaGet_(d.id); m.medsChanged = date; metaSet_(d.id, m);
  return 'Medications: ' + parts.join('; ') + '.';
}

/** Medication changes from the patient's Medications tab (no daily note needed). */
function meds_(d, u) {
  var date = d.date || today_();
  if (parseDate_(date) && parseDate_(date) > parseDate_(today_())) throw new Error('التاريخ ما بصير يكون بالمستقبل');
  var f = findRow_(d.id);
  var msg = applyMedsChanges_(f, d, date);
  if (!msg) throw new Error('ما في تغيير على الأدوية');
  log_(u, 'meds', f.name, msg);
  return true;
}

/** DAILY PROGRESS (K) -> notes, newest first. A note is a dated block: a blank line inside one note (the resident
    pressed Enter twice) does not start a new note; only a blank line followed by a date does (Dr. Abood 16/12). */
function splitNotes_(k) {
  var out = [];
  String(k || '').split(/\n\s*\n/).forEach(function (x) {
    x = x.trim(); if (!x) return;
    if (out.length && !/^\d{1,2}\/\d{1,2}(\/\d{2,4})?\b/.test(x)) out[out.length - 1] += '\n\n' + x; else out.push(x);
  });
  return out;
}

/** Deletes one note from DAILY PROGRESS (K). The deleted text is kept in APP_LOG. */
function noteDelete_(d, u) {
  var f = findRow_(d.id);
  var cell = f.sh.getRange(f.row, C.PROGRESS);
  var notes = splitNotes_(cell.getDisplayValue());
  var i = Number(d.index);
  if (!(i >= 0 && i < notes.length) || notes[i].replace(/\s+/g, ' ') !== String(d.old || '').trim().replace(/\s+/g, ' '))
    throw new Error('الملاحظة تغيّرت بالشيت وانتا فاتح الصفحة. حدّث الصفحة وجرب كمان مرة.');
  var gone = notes.splice(i, 1)[0];
  if (notes.length) setProgressRich_(cell, notes[0], notes.slice(1).join('\n\n')); else cell.setValue('');
  log_(u, 'note deleted', f.name, gone.slice(0, 1500));
  return true;
}

/** Corrects one note in DAILY PROGRESS (K) in place. The previous wording is kept in APP_LOG. */
function noteEdit_(d, u) {
  var text = String(d.text || '').trim();
  if (!text) throw new Error('الملاحظة ما بتصير فاضية');
  var f = findRow_(d.id);
  var cell = f.sh.getRange(f.row, C.PROGRESS);
  var notes = splitNotes_(cell.getDisplayValue());
  var i = Number(d.index);
  if (!(i >= 0 && i < notes.length) || notes[i].replace(/\s+/g, ' ') !== String(d.old || '').trim().replace(/\s+/g, ' '))
    throw new Error('الملاحظة تغيّرت بالشيت وانتا فاتح الصفحة. حدّث الصفحة وجرب كمان مرة.');
  // keep the note's date at the start even if it was deleted by mistake
  var dm = notes[i].match(/^\d{1,2}\/\d{1,2}\/\d{4}/);
  if (dm && !/^\d{1,2}\/\d{1,2}\/\d{4}/.test(text)) text = dm[0] + '  ' + text;
  // editing is for corrections only: changing a note's date turns one day's note into another day's and the old one is lost
  var nm = text.match(/^\d{1,2}\/\d{1,2}\/\d{4}/);
  if (dm && nm && String(parseDate_(dm[0])) !== String(parseDate_(nm[0])) && !d.dateFix)
    throw new Error('التعديل بيصلّح الملاحظة بس، ما بيغيّر تاريخها. إذا هاي ملاحظة يوم جديد استعمل "✎ ملاحظة اليوم" وبتنضاف لحالها. إذا التاريخ نفسه غلط، اختار "التاريخ غلط" بشاشة التعديل.');
  var before = notes[i];
  notes[i] = text;
  setProgressRich_(cell, notes[0], notes.slice(1).join('\n\n'));
  log_(u, 'note edited', f.name, 'before: ' + before.slice(0, 240) + ' || after: ' + text.slice(0, 240));
  return true;
}

var MOVE_TO_ = { labs: 'LABS', imaging: 'IMAGING', surg: 'SURG', culture: 'CULTURE', meds: 'MEDS', hx: 'HX', biopsy: 'BIOPSY', other: 'OTHER' };

// Text written in the progress note by mistake (labs, CT, op note...) moves to its own column.
function moveText_(d, u) {
  var moves = d.moves && d.moves.length ? d.moves : [{ part: d.part, to: d.to }];
  moves.forEach(function (m) {
    if (!MOVE_TO_[m.to]) throw new Error('اختار وين بدك تنقل الكلام');
    if (!String(m.part || '').trim()) throw new Error('حدد الكلام اللي بدك تنقله');
  });
  var f = findRow_(d.id);
  var cell = f.sh.getRange(f.row, C.PROGRESS);
  var notes = splitNotes_(cell.getDisplayValue());
  var i = Number(d.index);
  var norm = function (x) { return String(x || '').replace(/\s+/g, ' ').trim(); };
  if (!(i >= 0 && i < notes.length) || norm(notes[i]) !== norm(d.old))
    throw new Error('الملاحظة تغيّرت بالشيت وانتا فاتح الصفحة. حدّث الصفحة وجرب كمان مرة.');
  var note = notes[i];
  var dm = note.match(/^(\d{1,2})\/(\d{1,2})\/\d{4}/);
  var stamp = dm ? Number(dm[1]) + '/' + Number(dm[2]) : '';
  // locate every part first so nothing is written if one is missing
  var found = moves.map(function (m) {
    var part = String(m.part).trim(), at = note.indexOf(part);
    if (at < 0) {
      var rx = part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
      var mm = note.match(new RegExp(rx));
      if (!mm) throw new Error('الكلام المحدد مش موجود بالملاحظة. انسخه منها زي ما هو.');
      at = mm.index; part = mm[0];
    }
    return { at: at, part: part, key: MOVE_TO_[m.to], to: m.to };
  });
  found.forEach(function (m) {
    var dest = f.sh.getRange(f.row, C[m.key]);
    var clean = m.part.replace(/\s*\n\s*/g, '\n').trim();
    if (m.key === 'MEDS') clean.split(/\n|,(?![^()]*\))/).forEach(function (x) { x = x.trim().replace(/^[-•]\s*/, ''); if (x) appendLine_(dest, '- ' + x); });
    else if (m.key === 'HX') appendLine_(dest, clean);
    else appendLine_(dest, (stamp ? stamp + ': ' : '') + clean);
  });
  found.sort(function (a, b) { return b.at - a.at; }).forEach(function (m) {
    var at = note.indexOf(m.part, m.at) === m.at ? m.at : note.indexOf(m.part);
    if (at >= 0) note = note.slice(0, at) + note.slice(at + m.part.length);
  });
  var rest = note.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').replace(/[ \t]{3,}/g, '  ').trim();
  if (!rest || (dm && rest.replace(dm[0], '').replace(/[\s.,:;-]/g, '') === '')) notes.splice(i, 1);
  else notes[i] = rest;
  if (notes.length) setProgressRich_(cell, notes[0], notes.slice(1).join('\n\n'));
  else cell.setValue('');
  log_(u, 'text moved', f.name, found.map(function (m) { return m.to + ': ' + m.part.slice(0, 200); }).join(' | '));
  return true;
}

function setProgressRich_(cell, newest, old) {
  var full = old ? newest + '\n\n' + old : newest;
  var black = SpreadsheetApp.newTextStyle().setBold(true).setForegroundColor('#000000').setFontSize(10).build();
  var dateB = SpreadsheetApp.newTextStyle().setBold(true).build();
  var gray = SpreadsheetApp.newTextStyle().setBold(false).setForegroundColor('#666666').setFontSize(9).build();
  var b = SpreadsheetApp.newRichTextValue().setText(full).setTextStyle(0, newest.length, black);
  if (old) {
    var start = newest.length + 2;
    b.setTextStyle(start, full.length, gray);
    var re = /(^|\n)(\d{1,2}\/\d{1,2}\/\d{4})/g, m;
    while ((m = re.exec(old)) !== null) {
      var s = start + m.index + m[1].length;
      b.setTextStyle(s, s + m[2].length, SpreadsheetApp.newTextStyle().setBold(true).setForegroundColor('#666666').setFontSize(9).build());
    }
  }
  cell.setRichTextValue(b.build());
}

/* -------------------------------------------------------------- plan (L) */

function plan_(d, u) {
  var f = findRow_(d.id);
  var cell = f.sh.getRange(f.row, C.PLAN);
  if (d.main) {
    var lines = cell.getDisplayValue().split('\n').filter(function (l) { return l && !/^MAIN PLAN:/i.test(l); });
    setPlanRich_(cell, d.main, lines);
  }
  if (d.update) appendPlan_(cell, shortDate_(d.date || today_()) + ': ' + d.update.trim());
  log_(u, 'plan', f.name, (d.main ? 'MAIN: ' + d.main + ' ' : '') + (d.update || ''));
  return true;
}

function setPlanRich_(cell, main, updates) {
  var first = 'MAIN PLAN: ' + String(main).replace(/^MAIN PLAN:\s*/i, '').trim();
  var text = [first].concat(updates || []).join('\n');
  var red = SpreadsheetApp.newTextStyle().setBold(true).setForegroundColor('#990000').build();
  var plain = SpreadsheetApp.newTextStyle().setBold(false).setForegroundColor('#000000').build();
  var b = SpreadsheetApp.newRichTextValue().setText(text).setTextStyle(0, text.length, plain).setTextStyle(0, first.length, red);
  cell.setRichTextValue(b.build());
}

function appendPlan_(cell, line) {
  var lines = cell.getDisplayValue().split('\n').filter(String);
  var main = lines.filter(function (l) { return /^MAIN PLAN:/i.test(l); })[0];
  var rest = lines.filter(function (l) { return !/^MAIN PLAN:/i.test(l); });
  rest.push(line);
  if (main) setPlanRich_(cell, main, rest); else cell.setValue(rest.join('\n'));
}

function appendLine_(cell, line) {
  var v = cell.getDisplayValue();
  cell.setValue(v ? v + '\n' + line : line);
}

/* --------------------------------------------------------------- operation */

function operation_(d, u) {
  var f = findRow_(d.id);
  var m = metaGet_(d.id);
  var todayT = parseDate_(today_()), doaT = parseDate_(f.cells[C.DOA - 1]);
  if (d.cancelled) {
    req_(d.reason, 'سبب عدم إجراء العملية');
    var cd = d.date || today_(), cdT = parseDate_(cd);
    if (cdT && cdT > todayT) throw new Error('تاريخ العملية اللي ما انعملت ما بصير يكون بالمستقبل. إذا تأجلت، حط الموعد الجديد بخانة "الموعد الجديد"');
    var nd = d.newDate ? String(d.newDate).trim() : '', ndT = parseDate_(nd);
    if (nd && !ndT) throw new Error('الموعد الجديد مش مفهوم');
    if (ndT && ndT < (cdT || todayT)) throw new Error('الموعد الجديد لازم يكون بعد تاريخ التأجيل');
    var cl = longDate_(cd) + '  Operation not done: ' + d.reason.trim() + '.' + (nd ? ' Rescheduled to ' + shortDate_(nd) + '.' : '');
    setProgressRich_(f.sh.getRange(f.row, C.PROGRESS), cl, f.sh.getRange(f.row, C.PROGRESS).getDisplayValue());
    var pcell = f.sh.getRange(f.row, C.PLAN);
    if (nd) {
      // move the date in MAIN PLAN to the new date, keep the dated updates
      var plines = pcell.getDisplayValue().split('\n'), mainL = plines.filter(function (l) { return /^MAIN PLAN:/i.test(l); })[0];
      if (mainL) {
        var newMain = /\d{1,2}\/\d{1,2}(\/\d{4})?/.test(mainL) ? mainL.replace(/\d{1,2}\/\d{1,2}(\/\d{4})?/, shortDate_(nd)) : mainL + ' ' + shortDate_(nd);
        setPlanRich_(pcell, newMain, plines.filter(function (l) { return l && !/^MAIN PLAN:/i.test(l); }));
      }
      m.opPlanned = { date: longDate_(nd), name: (m.opPlanned && m.opPlanned.name) || '' };
    }
    appendPlan_(pcell, shortDate_(cd) + ': ' + (nd ? 'Postponed (' + d.reason.trim() + '); rescheduled to ' + shortDate_(nd) + '.' : 'Operation not done (' + d.reason.trim() + ').'));
    // Postponed to a new date = the operation is still due (it must be recorded or postponed again before discharge).
    // No new date = no operation in this admission (discharge allowed without one); the waitlist keeps the case.
    m.opPostponed = (m.opPostponed || []).concat([{ date: cd, reason: d.reason, newDate: nd, by: u.name }]);
    if (nd) delete m.opCancelled; else m.opCancelled = { date: cd, reason: d.reason, newDate: '', by: u.name };
    metaSet_(d.id, m);
    // waitlist: a postponed case is never marked Done; it gets the new date, or stays on the list with no date
    if (f.section === 'wafd' || f.section === 'ops' || m.waitlistRow) {
      try {
        var wsh = wlSheet_(), wf = null;
        try { wf = wlFind_(wsh, m.waitlistRow, f.cells[C.NAME - 1], f.cells[C.ID - 1]); } catch (e) {}
        if (wf && !String(wf.r[10]).trim()) wlAction_({ row: wf.row, name: f.cells[C.NAME - 1], nid: f.cells[C.ID - 1], action: nd ? 'reschedule' : 'unschedule',
          newDate: nd ? longDate_(nd) : '', reason: 'operation postponed: ' + d.reason.trim(), wafd: f.section === 'wafd' }, u);
      } catch (e) { log_(u, 'waitlist postpone failed', f.name, String(e)); }
    }
    if (nd && (f.section === 'wafd' || f.section === 'ops')) { try { moveRow_(d.id, f.section, longDate_(nd)); } catch (e) { log_(u, 'move after postpone failed', f.name, String(e)); } }
    log_(u, 'operation cancelled', f.name, d.reason + (nd ? ' -> ' + nd : ''));
    return true;
  }
  var procs = (d.procedures || []).map(function (x) { return String(x).trim(); }).filter(String);
  if (!procs.length) throw new Error('اختار العمليات اللي انعملت');
  req_(d.date, 'تاريخ العملية'); req_(d.surgeon, 'الجراح');
  var odT = parseDate_(d.date);
  if (!odT) throw new Error('تاريخ العملية مش مفهوم');
  if (odT > todayT) throw new Error('تاريخ العملية ما بصير يكون بالمستقبل');
  if (doaT && odT < doaT) throw new Error('تاريخ العملية (' + shortDate_(d.date) + ') قبل تاريخ الدخول (' + shortDate_(f.cells[C.DOA - 1]) + '). تأكد من التاريخ');
  if (d.biopsy !== true && d.biopsy !== false) throw new Error('جاوب على سؤال الـ Biopsy');
  if (d.biopsy) req_(d.specimen, 'نوع العينة');
  var list = procs.join(', ');
  var line = shortDate_(d.date) + ' Done: ' + list + '. Surgeon: ' + d.surgeon + (d.assistant ? ', assistant: ' + d.assistant : '') + '.';
  // A second record for the same day by the same doctor within 30 minutes, sharing a procedure, is a correction of the
  // first (29/12: "Tracheostomy, Temporary tracheostomy" then "Temporary tracheostomy" a minute later): it replaces it.
  m.ops = m.ops || [];
  var key = function (x) { var c = String(x).match(/\(ICD-9 ([^)]+)\)/); return c ? 'c' + c[1] : 'n' + norm_(x).toLowerCase(); };
  var mine = {}; procs.forEach(function (x) { mine[key(x)] = 1; });
  var stamp = function (x) { var t = String(x || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4}) (\d{1,2}):(\d{2})/); return t ? parseDate_(t[0]) + (Number(t[4]) * 60 + Number(t[5])) * 6e4 : null; };
  var minsAgo = function (at) { var a = stamp(at); return a === null ? 1e9 : (stamp(now_()) - a) / 6e4; };
  var prevI = -1;
  m.ops.forEach(function (o, i) { if (parseDate_(o.date) === odT && o.by === u.name && minsAgo(o.at) <= 30 && (o.procedures || []).some(function (x) { return mine[key(x)]; })) prevI = i; });
  if (prevI >= 0) {
    var po = m.ops[prevI];
    var pline = po.line || (shortDate_(po.date) + ' Done: ' + po.procedures.join(', ') + '. Surgeon: ' + po.surgeon + (po.assistant ? ', assistant: ' + po.assistant : '') + '.');
    var sc = f.sh.getRange(f.row, C.SURG), sl = sc.getDisplayValue().split('\n'), si = sl.lastIndexOf(pline);
    if (si >= 0) { sl.splice(si, 1); sc.setValue(sl.join('\n')); }
    var pplain = po.procedures.map(function (x) { return x.replace(/\s*\(ICD-9 [^)]*\)/, ''); }).join(', ');
    var kc = f.sh.getRange(f.row, C.PROGRESS), kn = splitNotes_(kc.getDisplayValue()), head = longDate_(po.date) + '  Day 0 post ' + pplain;
    var ki = -1; kn.forEach(function (n, i) { if (ki < 0 && n.indexOf(head) === 0) ki = i; });
    if (ki >= 0) { kn.splice(ki, 1); if (kn.length) setProgressRich_(kc, kn[0], kn.slice(1).join('\n\n')); else kc.setValue(''); }
    m.ops.splice(prevI, 1);
    log_(u, 'operation corrected', f.name, 'replaced: ' + pline);
  }
  appendLine_(f.sh.getRange(f.row, C.SURG), line);
  var plain = procs.map(function (x) { return x.replace(/\s*\(ICD-9 [^)]*\)/, ''); }).join(', ');
  var note = longDate_(d.date) + '  Day 0 post ' + plain + (d.anesthesia ? ' under ' + d.anesthesia : '') + '.' +
    (d.findings ? ' Findings: ' + d.findings.trim().replace(/\.?$/, '.') : '') +
    (d.biopsy ? ' Specimen (' + d.specimen + ') sent for histopathology.' : '') +
    (d.note ? ' ' + d.note.trim() : '');
  setProgressRich_(f.sh.getRange(f.row, C.PROGRESS), note, f.sh.getRange(f.row, C.PROGRESS).getDisplayValue());
  if (d.biopsy) {
    appendLine_(f.sh.getRange(f.row, C.BIOPSY), shortDate_(d.date) + ': ' + d.specimen + ' (Pending)');
    var c = f.cells;
    sheet_(CFG.BX).appendRow([c[C.NAME - 1], c[C.AGE - 1], c[C.ID - 1], c[C.MOBILE - 1], c[C.DX - 1], list, d.specimen,
      longDate_(d.date), 'Pending', '', '', '', '', d.id]);
  }
  m.ops.push({ date: d.date, procedures: procs, surgeon: d.surgeon, assistant: d.assistant || '', biopsy: !!d.biopsy,
    specimen: d.specimen || '', by: u.name, at: now_(), line: line });
  m.opDone = d.date;
  m.biopsyAnswered = true;
  delete m.opCancelled;
  metaSet_(d.id, m);
  if (m.waitlistRow || f.section === 'wafd' || f.section === 'ops') { try { markWaitlistDone_(f.cells, d.date, m.waitlistRow, f.section === 'wafd' ? d.surgeon : 'القسم'); } catch (e) { log_(u, 'waitlist mark failed', f.name, String(e)); } }
  try { rememberDoctors_([d.surgeon].concat(String(d.assistant || '').split(/[,،]/)), u); } catch (e) {}
  log_(u, 'operation', f.name, line);
  // A tracheostomy case belongs under Tracheostomy cases (Abdullah Awad, 25/12: recorded as a new admission)
  if (f.section !== 'trach' && procs.some(function (x) { return /trach[e]?ostomy/i.test(x) && !/clos|decann|change|revision of trach/i.test(x); })) {
    try { moveRow_(d.id, 'trach'); log_(u, 'moved', f.name, f.section + ' -> trach (tracheostomy recorded)'); } catch (e) { log_(u, 'move to trach failed', f.name, String(e)); }
  }
  return true;
}

function markWaitlistDone_(cells, date, rowHint, who) {
  var sh = SpreadsheetApp.openById(CFG.WAITLIST_ID).getSheetByName('Form Responses 1');
  var vals = sh.getDataRange().getDisplayValues();
  var name = norm_(cells[C.NAME - 1]), nid = String(cells[C.ID - 1]).replace(/\D/g, '');
  var hit = -1;
  for (var i = vals.length - 1; i >= 1; i--) {
    var idOk0 = nid && nid.length >= 6 && String(vals[i][3]).replace(/\D/g, '') === nid;
    if (rowHint && i + 1 === Number(rowHint) && (idOk0 || norm_(vals[i][1]) === name)) { hit = i; break; }
    var idOk = nid && nid.length >= 6 && String(vals[i][3]).replace(/\D/g, '') === nid;
    if (idOk || (name && norm_(vals[i][1]) === name)) { if (String(vals[i][10]).toLowerCase() !== 'done') { hit = i; break; } }
  }
  if (hit < 0) return false;
  var p = String(date).split('/');   // the waitlist reads dates as M/D/Y
  sh.getRange(hit + 1, 11).setValue('Done');
  sh.getRange(hit + 1, 12).setValue(p.length === 3 ? p[1] + '/' + p[0] + '/' + p[2] : date);
  var mNote = 'Operated ' + shortDate_(date) + ' - ' + (who || 'القسم'), mOld = String(vals[hit][12] || '');
  if (mOld.indexOf(mNote) < 0) sh.getRange(hit + 1, 13).setValue(mOld ? mOld + ' / ' + mNote : mNote);
  return true;
}

/* --------------------------------------------------------------- discharge */

function discharge_(d, u) {
  var f = findRow_(d.id);
  var m = metaGet_(d.id);
  var c = f.cells;
  req_(d.date, 'تاريخ الخروج');
  req_(d.outcome, 'الـ Outcome');
  if (/Referred|Transferred/.test(d.outcome)) req_(d.referredTo, 'محول لوين');
  var dd = parseDate_(d.date), doa = parseDate_(c[C.DOA - 1]);
  if (!dd) throw new Error('تاريخ الخروج مش مفهوم');
  if (dd > parseDate_(today_())) throw new Error('تاريخ الخروج ما بصير يكون بالمستقبل');
  if (doa && dd < doa) throw new Error('تاريخ الخروج قبل تاريخ الدخول');
  if (needsOperation_(f.section, c, m) && d.outcome !== 'Death') throw new Error('NEEDS_OPERATION');
  if (!opDoneOf_(c, m) && !needsOperation_(f.section, c, m)) {
    if (d.hadOp !== true && d.hadOp !== false) throw new Error('جاوب: انعملت عملية للمريض خلال هالدخول ولا لأ');
    if (d.hadOp === true) throw new Error('NEEDS_OPERATION');
  }
  if (!m.biopsyAnswered && d.biopsy !== true && d.biopsy !== false) throw new Error('جاوب على سؤال الـ Biopsy');
  if (d.biopsy === true && !m.biopsyAnswered) {
    req_(d.specimen, 'نوع العينة');
    appendLine_(f.sh.getRange(f.row, C.BIOPSY), shortDate_(d.date) + ': ' + d.specimen + ' (Pending)');
    sheet_(CFG.BX).appendRow([c[C.NAME - 1], c[C.AGE - 1], c[C.ID - 1], c[C.MOBILE - 1], c[C.DX - 1], d.biopsyProc || '', d.specimen,
      longDate_(d.biopsyDate || d.date), 'Pending', '', '', '', '', d.id]);
  }
  var disTo = d.outcome === 'Improved' ? (d.disTo || 'Home') : d.outcome + (d.referredTo ? ' - ' + d.referredTo : '');
  f.sh.getRange(f.row, C.DISTO).setValue(disTo);
  f.sh.getRange(f.row, C.DISDATE).setNumberFormat('@').setValue(longDate_(d.date));
  if (d.summary) {
    var cell = f.sh.getRange(f.row, C.PROGRESS);
    setProgressRich_(cell, longDate_(d.date) + '  Discharged (' + d.outcome + '). ' + d.summary.trim(), cell.getDisplayValue());
  }
  // re-read the row (rich text included) and append to ENT DATABASE
  var src = f.sh.getRange(f.row, 1, 1, IN_COLS);
  var v = src.getDisplayValues()[0];
  var db = sheet_(CFG.DB);
  var target = lastDataRow_(db) + 1;
  if (target > db.getMaxRows()) db.insertRowsAfter(db.getMaxRows(), 10);
  var out = new Array(DB_COLS).fill('');
  out[D.NAME - 1] = v[C.NAME - 1]; out[D.MOBILE - 1] = v[C.MOBILE - 1]; out[D.DOB - 1] = v[C.DOB - 1];
  out[D.AGE - 1] = v[C.AGE - 1]; out[D.GENDER - 1] = v[C.GENDER - 1]; out[D.WARD - 1] = v[C.WARD - 1];
  out[D.DOA - 1] = v[C.DOA - 1]; out[D.ID - 1] = v[C.ID - 1]; out[D.HX - 1] = v[C.HX - 1];
  out[D.LABS - 1] = v[C.LABS - 1]; out[D.IMAGING - 1] = v[C.IMAGING - 1]; out[D.DX - 1] = v[C.DX - 1];
  if (d.finalDx && String(d.finalDx).trim() !== String(v[C.DX - 1]).trim()) {
    if (!dxCoded_(d.finalDx)) throw new Error('اختار التشخيص النهائي من القائمة المعتمدة (ICD-10)');
    out[D.DX - 1] = String(d.finalDx).trim();
    v[C.NOTES - 1] = [v[C.NOTES - 1], 'Admission diagnosis: ' + v[C.DX - 1]].filter(String).join('\n');
  }
  out[D.ADMBY - 1] = v[C.ADMBY - 1]; out[D.SURG - 1] = v[C.SURG - 1]; out[D.BIOPSY - 1] = v[C.BIOPSY - 1];
  out[D.RESULT - 1] = v[C.RESULT - 1]; out[D.CULTURE - 1] = v[C.CULTURE - 1];
  out[D.OTHER - 1] = [v[C.OTHER - 1], v[C.MEDS - 1] ? 'Medications:\n' + v[C.MEDS - 1] : ''].filter(String).join('\n');
  out[D.PROGRESS - 1] = v[C.PROGRESS - 1]; out[D.PLAN - 1] = v[C.PLAN - 1];
  out[D.DISTO - 1] = v[C.DISTO - 1]; out[D.DISDATE - 1] = v[C.DISDATE - 1]; out[D.DISBY - 1] = d.dischargedBy || u.name;
  out[D.NOTES - 1] = [v[C.NOTES - 1], v[C.LP - 1]].filter(String).join('\n');
  out[D.OUTCOME - 1] = d.outcome + (d.referredTo ? ' - ' + d.referredTo : '');
  out[D.CATEGORY - 1] = d.category || m.category || '';
  out[D.APPID - 1] = d.id;
  out[D.BXDONE - 1] = (m.ops || []).some(function (o) { return o.biopsy; }) || d.biopsy === true ? 'Yes' : 'No';
  fitValidation_(db, target, out);
  try {
    db.getRange(target, 1, 1, DB_COLS).setNumberFormat('@').setValues([out]);
    // keep the progress formatting
    try { db.getRange(target, D.PROGRESS).setRichTextValue(f.sh.getRange(f.row, C.PROGRESS).getRichTextValue()); } catch (e) {}
    try { db.getRange(target, D.PLAN).setRichTextValue(f.sh.getRange(f.row, C.PLAN).getRichTextValue()); } catch (e) {}
    db.getRange(target, 1, 1, DB_COLS).setWrap(true).setVerticalAlignment('top').setBackground('#ffffff');
    // verify the archive row before removing the patient from INPATIENT (Sheets may report a failed write only here)
    SpreadsheetApp.flush();
    var bad = verifyDbRow_(db, target, out);
    if (bad.length) {
      db.getRange(target, 1, 1, DB_COLS).setNumberFormat('@').setValues([out]);
      SpreadsheetApp.flush();
      bad = verifyDbRow_(db, target, out);
      if (bad.length) throw new Error('الأرشيف ما انكتب كامل (' + bad.join(', ') + ')');
    }
  } catch (e) {
    // never leave a half-written archive row behind: clear it only if it is still this patient's new row
    try {
      var nm = String(db.getRange(target, D.NAME).getDisplayValue()).trim();
      if (!nm || nm === String(out[D.NAME - 1]).trim()) db.getRange(target, 1, 1, DB_COLS).clearContent();
    } catch (e2) {}
    throw new Error('ما قدرت أكتب بالأرشيف، المريض لسا بالقسم وما ضاع إشي. جرب كمان مرة، وإذا تكرر ابعت صورة. (' + friendlyError_(String(e && e.message || e)).slice(0, 120) + ')');
  }
  // full copy of what was archived, so nothing can be lost even if the DB row is later changed by hand
  backup_(d.id, v[C.NAME - 1], target, out);
  // remove from INPATIENT, put the placeholder back if the section is now empty
  var section = f.section;
  f.sh.deleteRow(f.row);
  restorePlaceholder_(section);
  m.discharged = { date: d.date, outcome: d.outcome, by: u.name, at: now_(), dbRow: target, section: section };
  metaSet_(d.id, m);
  log_(u, 'discharge', v[C.NAME - 1], d.outcome + ' / ' + longDate_(d.date) + ' -> DB row ' + target);
  return { dbRow: target, previous: previousAdmissions_(v[C.NAME - 1], v[C.ID - 1], target) };
}


/* Cancel an admission that never happened (Dr. Abood 16/12/2026: "في حالات بتكون مجدولة بس اصلا ما بتدخل").
   The row leaves INPATIENT without going to the archive (the patient was never admitted). A full copy goes to
   APP_BACKUP and the cancellation is logged, so nothing is lost. Waitlist (surgery cases): 'date' = new appointment,
   'nodate' = stays on the list with no date (a وفد case becomes PRIORITY next وفد), 'none' = waitlist untouched.
   The وفد sync will not bring the case back for the same date. */
function cancelAdmission_(d, u) {
  var f = findRow_(d.id), m = metaGet_(d.id), c = f.cells;
  req_(d.reason, 'سبب إلغاء الدخول');
  if (opDoneOf_(c, m) || (m.ops || []).length) throw new Error('المريض إله عملية مسجلة، يعني دخل فعلاً. اعمله خروج مش إلغاء دخول.');
  var surgical = f.section === 'ops' || f.section === 'wafd';
  var planned = (m.opPlanned && m.opPlanned.date) || (f.sub ? dateInText_(f.sub) : '') || '';
  var wl = d.waitlist || 'none', wlDone = '';
  if (wl === 'date') {
    req_(d.newDate, 'الموعد الجديد');
    var nT = parseDate_(d.newDate); if (!nT) throw new Error('الموعد الجديد مش مفهوم');
    if (nT < parseDate_(today_())) throw new Error('الموعد الجديد بالماضي');
  }
  // waitlist first: if it fails nothing has been removed yet
  if (wl === 'date' || wl === 'nodate') {
    var name = c[C.NAME - 1], nid = c[C.ID - 1], sh = wlSheet_(), found = null;
    try { found = wlFind_(sh, null, name, nid); } catch (e) {}
    if (found && String(found.r[10]).trim()) found = null;          // closed (done / refused / removed)
    if (found) {
      wlAction_({ row: found.row, name: name, nid: nid, action: wl === 'date' ? 'reschedule' : 'unschedule', newDate: d.newDate,
        reason: 'admission cancelled: ' + d.reason, wafd: f.section === 'wafd' }, u);
      wlDone = wl === 'date' ? 'new date ' + shortDate_(d.newDate) : 'kept with no date';
    } else {
      try { wlAdd_({ name: name, age: c[C.AGE - 1], nid: /^\d{9}$/.test(String(nid).replace(/\D/g, '')) ? nid : '', mobile: c[C.MOBILE - 1] || '-',
        dx: c[C.DX - 1] || '-', surgery: (m.opPlanned && m.opPlanned.name) || String(c[C.PLAN - 1]).split('\n')[0].replace(/^MAIN PLAN:\s*/i, '') || '-',
        surgeon: f.section === 'wafd' ? CFG.WAFD_SURGEON : '', wafd: f.section === 'wafd', date: wl === 'date' ? d.newDate : '',
        notes: 'Admission cancelled ' + shortDate_(today_()) + ': ' + d.reason }, u);
      wlDone = 'added to the waitlist'; } catch (e) { wlDone = 'NOT on the waitlist (' + String(e.message || e).slice(0, 80) + ')'; }
    }
  }
  var v = f.sh.getRange(f.row, 1, 1, IN_COLS).getDisplayValues()[0];
  backup_(d.id, v[C.NAME - 1], 'cancelled', v);
  f.sh.deleteRow(f.row);
  restorePlaceholder_(f.section);
  try { cleanEmptySubHeaders_(); } catch (e) {}
  m.cancelledAdmission = { date: today_(), reason: d.reason, by: u.name, at: now_(), section: f.section, planned: planned,
    name: v[C.NAME - 1], nid: v[C.ID - 1], waitlist: wlDone };
  metaSet_(d.id, m);
  log_(u, 'cancel admission', v[C.NAME - 1], d.reason + (planned ? ' (op ' + shortDate_(planned) + ')' : '') + (wlDone ? ' / waitlist: ' + wlDone : ''));
  return { waitlist: wlDone, surgical: surgical };
}

/* Undo a discharge done by mistake (Dr. Abood 16/12/2026: a patient recorded as transferred who is still ours).
   The archive row goes back to INPATIENT with everything it held (notes with their formatting, plan, meds, ops,
   images and meta keep the same APP ID). The DB row is cleared, never deleted (Repeat admissions points at row
   numbers). A full copy of it stays in APP_BACKUP and the undo is logged. */
var UNDO_DISCHARGE_DAYS_ = 30;
function undoDischarge_(d, u) {
  req_(d.reason, 'سبب إلغاء الخروج');
  var section = d.section || 'dept';
  if (!SECTIONS.some(function (x) { return x.key === section; })) throw new Error('القسم مش مفهوم');
  var db = sheet_(CFG.DB), last = lastDataRow_(db), r = 0;
  if (d.id) {
    var ids = db.getRange(1, D.APPID, Math.max(last, 1), 1).getDisplayValues().map(function (x) { return String(x[0]).trim(); });
    r = ids.lastIndexOf(String(d.id)) + 1;
  }
  if (!r && d.row && d.row >= 2 && d.row <= last && norm_(db.getRange(d.row, D.NAME).getDisplayValue()) === norm_(d.name)) r = Number(d.row);
  if (!r) throw new Error('ما لقيت المريض بالأرشيف. حدّث الصفحة.');
  var v = db.getRange(r, 1, 1, DB_COLS).getDisplayValues()[0];
  var name = v[D.NAME - 1];
  var dd = parseDate_(v[D.DISDATE - 1]);
  if (dd && (parseDate_(today_()) - dd) / 864e5 > UNDO_DISCHARGE_DAYS_)
    throw new Error('الخروج أقدم من ' + UNDO_DISCHARGE_DAYS_ + ' يوم. إذا رجع المريض اعمله دخول جديد.');
  var id = String(v[D.APPID - 1]).trim();
  if (!/^p[0-9a-z]{9,}$/.test(id)) id = newId_();
  if (findRow_(id, true)) throw new Error('المريض موجود بالقسم أصلاً.');
  var dup = readInpatient_().rows.filter(function (x) {
    return x.type === 'patient' && (norm_(x.cells[0]) === norm_(name) || (v[D.ID - 1] && String(x.cells[C.ID - 1]).replace(/\D/g, '') === String(v[D.ID - 1]).replace(/\D/g, '')));
  })[0];
  if (dup) throw new Error('في مريض بنفس الاسم أو رقم الهوية بالقسم: ' + dup.cells[0]);

  // DB -> INPATIENT columns
  var other = String(v[D.OTHER - 1] || ''), meds = '', k = other.lastIndexOf('Medications:\n');
  if (k >= 0) { meds = other.slice(k + 13).trim(); other = other.slice(0, k).trim(); }
  var prog = String(v[D.PROGRESS - 1] || ''), dropTop = /^\d{1,2}\/\d{1,2}\/\d{4}\s+Discharged \(/.test(prog);
  if (dropTop) prog = prog.indexOf('\n\n') >= 0 ? prog.slice(prog.indexOf('\n\n') + 2).replace(/^\n+/, '') : '';
  var row = new Array(IN_COLS).fill('');
  row[C.NAME - 1] = name; row[C.MOBILE - 1] = v[D.MOBILE - 1]; row[C.DOB - 1] = v[D.DOB - 1]; row[C.AGE - 1] = v[D.AGE - 1];
  row[C.GENDER - 1] = v[D.GENDER - 1]; row[C.WARD - 1] = v[D.WARD - 1]; row[C.DOA - 1] = v[D.DOA - 1]; row[C.ID - 1] = v[D.ID - 1];
  row[C.DX - 1] = v[D.DX - 1];
  row[C.HX - 1] = [v[D.HX - 1], v[D.EXAM - 1] ? 'O/E: ' + v[D.EXAM - 1] : ''].filter(String).join('\n');
  row[C.PROGRESS - 1] = prog; row[C.PLAN - 1] = v[D.PLAN - 1]; row[C.MEDS - 1] = meds; row[C.ADMBY - 1] = v[D.ADMBY - 1];
  row[C.SURG - 1] = v[D.SURG - 1]; row[C.LABS - 1] = v[D.LABS - 1]; row[C.IMAGING - 1] = v[D.IMAGING - 1];
  row[C.BIOPSY - 1] = v[D.BIOPSY - 1]; row[C.RESULT - 1] = v[D.RESULT - 1]; row[C.CULTURE - 1] = v[D.CULTURE - 1];
  row[C.OTHER - 1] = other; row[C.NOTES - 1] = v[D.NOTES - 1]; row[C.APPID - 1] = id;

  var data = readInpatient_(), sh = data.sh;
  var target = insertRowIn_(sh, data.rows, section);
  fitValidation_(sh, target, row);
  sh.getRange(target, 1, 1, IN_COLS).setNumberFormat('@').setValues([row]);
  styleRow_(sh, target);
  // keep the note and plan formatting
  if (prog) {
    var cut = prog.indexOf('\n\n');
    try { setProgressRich_(sh.getRange(target, C.PROGRESS), cut >= 0 ? prog.slice(0, cut) : prog, cut >= 0 ? prog.slice(cut + 2) : ''); } catch (e) {}
  }
  try { sh.getRange(target, C.PLAN).setRichTextValue(db.getRange(r, D.PLAN).getRichTextValue()); } catch (e) {}
  SpreadsheetApp.flush();
  var back = sh.getRange(target, C.NAME).getDisplayValue();
  if (String(back).trim() !== String(name).trim()) throw new Error('ما قدرت أرجّع المريض للقسم. ما تغيّر إشي بالأرشيف، جرب كمان مرة.');

  // only now take it out of the archive (cleared, row kept); full copy stays in APP_BACKUP
  backupSheet_().appendRow([now_(), id, name, 'undone from DB row ' + r, JSON.stringify(v)]);
  backup_(id, name, 'readmitted', {});   // newest backup = nothing to restore, so the integrity check leaves the row empty
  db.getRange(r, 1, 1, DB_COLS).clearContent();

  var m = metaGet_(id);
  (m.undischarged = m.undischarged || []).push({ date: today_(), at: now_(), by: u.name, reason: d.reason, dbRow: r,
    was: m.discharged || { date: v[D.DISDATE - 1], outcome: v[D.OUTCOME - 1] } });
  delete m.discharged;
  metaSet_(id, m);
  log_(u, 'discharge undone', name, d.reason + ' / was ' + (v[D.OUTCOME - 1] || v[D.DISTO - 1]) + ' ' + v[D.DISDATE - 1] + ' (DB row ' + r + ' cleared) -> ' + section);
  return { id: id, section: section, row: target };
}

/* Make the archive row fit the DB tab's dropdown rules (e.g. GENDER MALE/FEMALE, WARD list).
   A value matching a list item in another case/wording is changed to the list item; a value that
   fits no item keeps its text and only that cell's dropdown rule is removed, so nothing is lost. */
var WARD_ALIASES_ = [
  [/ميدان|field/i, 'FIELD HOSP'], [/متوسط|intermed/i, 'ICU INTERMEDIATE'], [/عناية|icu|مركز/i, 'ICU CENTRAL'],
  [/msf|أطباء بلا حدود/i, 'MSF'], [/باطن.*(أ|a)\b|medical a/i, 'MEDICAL A'], [/باطن.*(ب|b)\b|medical b/i, 'MEDICAL B'],
  [/نسا|female surg|fsw/i, 'FSW'], [/رجال|male surg|msw|جراحة/i, 'MSW']
];
function fitValidation_(db, row, out, col0) {
  col0 = col0 || 1;
  var rules;
  try { rules = db.getRange(row, col0, 1, out.length).getDataValidations()[0]; } catch (e) { return out; }
  for (var i = 0; i < out.length; i++) {
    var r = rules[i], val = String(out[i] == null ? '' : out[i]).trim();
    if (!r || !val) continue;
    var type = r.getCriteriaType(), args = r.getCriteriaValues(), colN = col0 + i;
    if (String(type) !== 'VALUE_IN_LIST' && type !== SpreadsheetApp.DataValidationCriteria.VALUE_IN_LIST) { db.getRange(row, colN).clearDataValidations(); continue; }
    var list = []; try { var a0 = args[0]; for (var q = 0; a0 && q < a0.length; q++) list.push(String(a0[q])); } catch (e) {}
    var hit = list.filter(function (x) { return x.trim().toLowerCase() === val.toLowerCase(); })[0];
    if (!hit && colN === D.GENDER) hit = list.filter(function (x) { return x.charAt(0).toLowerCase() === val.charAt(0).toLowerCase() || (/ذكر/.test(val) && /^m/i.test(x)) || (/أنث|انث/.test(val) && /^f/i.test(x)); })[0];
    if (!hit && colN === D.WARD) {
      for (var k = 0; k < WARD_ALIASES_.length && !hit; k++) if (WARD_ALIASES_[k][0].test(val) && list.indexOf(WARD_ALIASES_[k][1]) >= 0) hit = WARD_ALIASES_[k][1];
    }
    if (hit) out[i] = hit; else db.getRange(row, colN).clearDataValidations();
  }
  return out;
}
/** setValue that first fits the cell's dropdown rule (see fitValidation_). */
function setFit_(sh, row, col, v) { var a = fitValidation_(sh, row, [v], col); sh.getRange(row, col).setValue(a[0]); return a[0]; }

/* --------------------------------------------- archive safety: backup + integrity check */
function backupSheet_() {
  var ss = ss_(), sh = ss.getSheetByName('APP_BACKUP');
  if (!sh) { sh = ss.insertSheet('APP_BACKUP'); sh.getRange(1, 1, 1, 5).setValues([APP_TABS.APP_BACKUP]).setFontWeight('bold'); sh.hideSheet(); }
  return sh;
}
function backup_(id, name, dbRow, out) {
  backupSheet_().appendRow([now_(), id, name, dbRow, JSON.stringify(out)]);
}
/** Columns (letters) whose archived text is missing or different from what was written. */
function verifyDbRow_(db, row, out) {
  var got = db.getRange(row, 1, 1, DB_COLS).getDisplayValues()[0], bad = [];
  for (var i = 0; i < DB_COLS; i++) {
    var want = String(out[i] || '').trim();
    if (want && String(got[i] || '').replace(/\s+/g, ' ').trim() !== want.replace(/\s+/g, ' ').trim()) bad.push(colLetter_(i + 1));
  }
  return bad;
}
function colLetter_(n) { var s = ''; while (n > 0) { var m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; }
/** Re-checks every archived discharge against its backup and fills back anything that went missing. */
/* A row cut from INPATIENT and pasted into ENT DATABASE by hand keeps the INPATIENT layout (dx in I, notes in K,
   plan in L, surgeries in O, APP ID in Z). Recognised by the APP ID sitting in Z with AC empty; moved to the right
   columns. Nothing is dropped: every value lands in its DB column. */
function fixPastedDbRows_() {
  var db = sheet_(CFG.DB), last = lastDataRow_(db), fixed = [];
  if (last < 2) return fixed;
  var from = Math.max(2, last - 60), vals = db.getRange(from, 1, last - from + 1, DB_COLS).getDisplayValues();
  vals.forEach(function (v, i) {
    if (!/^p[0-9a-z]{9,}$/.test(String(v[C.APPID - 1]).trim()) || String(v[D.APPID - 1]).trim()) return;
    var out = new Array(DB_COLS).fill('');
    out[D.NAME - 1] = v[C.NAME - 1]; out[D.MOBILE - 1] = v[C.MOBILE - 1]; out[D.DOB - 1] = v[C.DOB - 1]; out[D.AGE - 1] = v[C.AGE - 1];
    out[D.GENDER - 1] = v[C.GENDER - 1]; out[D.WARD - 1] = v[C.WARD - 1]; out[D.DOA - 1] = v[C.DOA - 1]; out[D.ID - 1] = v[C.ID - 1];
    out[D.HX - 1] = v[C.HX - 1]; out[D.LABS - 1] = v[C.LABS - 1]; out[D.IMAGING - 1] = v[C.IMAGING - 1]; out[D.DX - 1] = v[C.DX - 1];
    out[D.ADMBY - 1] = v[C.ADMBY - 1]; out[D.SURG - 1] = v[C.SURG - 1]; out[D.BIOPSY - 1] = v[C.BIOPSY - 1]; out[D.RESULT - 1] = v[C.RESULT - 1];
    out[D.CULTURE - 1] = v[C.CULTURE - 1];
    out[D.OTHER - 1] = [v[C.OTHER - 1], v[C.MEDS - 1] ? 'Medications:\n' + v[C.MEDS - 1] : ''].filter(String).join('\n');
    out[D.PROGRESS - 1] = v[C.PROGRESS - 1]; out[D.PLAN - 1] = v[C.PLAN - 1]; out[D.DISTO - 1] = v[C.DISTO - 1]; out[D.DISDATE - 1] = v[C.DISDATE - 1];
    out[D.NOTES - 1] = [v[C.NOTES - 1], v[C.LP - 1]].filter(String).join('\n');
    out[D.APPID - 1] = String(v[C.APPID - 1]).trim();
    var r = from + i;
    fitValidation_(db, r, out);
    db.getRange(r, 1, 1, DB_COLS).setNumberFormat('@').setValues([out]);
    fixed.push(out[0] + ' (row ' + r + ')');
  });
  if (fixed.length) log_({ name: 'تلقائي' }, 'archive layout fixed', '', 'pasted from INPATIENT by hand: ' + fixed.join('; '));
  return fixed;
}

function archiveIntegrity_() {
  try { fixPastedDbRows_(); } catch (e) {}
  var bsh = SpreadsheetApp.openById(CFG.SHEET_ID).getSheetByName('APP_BACKUP');
  if (!bsh || bsh.getLastRow() < 2) return [];
  var db = sheet_(CFG.DB), last = db.getLastRow();
  var ids = db.getRange(1, D.APPID, last, 1).getDisplayValues().map(function (r) { return r[0]; });
  var all = bsh.getRange(2, 1, bsh.getLastRow() - 1, 5).getValues(), fixed = [], latest = {};
  all.forEach(function (b) { latest[String(b[1])] = b; });   // only the newest backup of each patient counts
  var rows = Object.keys(latest).map(function (k) { return latest[k]; });
  rows.forEach(function (b) {
    var out; try { out = JSON.parse(b[4]); } catch (e) { return; }
    var r = ids.indexOf(String(b[1])) + 1;
    if (!r) { // APP ID itself was wiped: fall back to the row recorded at discharge if the name still matches
      var cand = Number(b[3]);
      if (cand && cand <= last && String(db.getRange(cand, D.NAME).getDisplayValue()).trim() === String(b[2]).trim()) r = cand; else return;
    }
    var got = db.getRange(r, 1, 1, DB_COLS).getDisplayValues()[0], put = got.slice(), changed = [];
    for (var i = 0; i < DB_COLS; i++) if (String(out[i] || '').trim() && !String(got[i] || '').trim()) { put[i] = out[i]; changed.push(colLetter_(i + 1)); }
    if (changed.length) {
      fitValidation_(db, r, put);
      try { db.getRange(r, 1, 1, DB_COLS).setNumberFormat('@').setValues([put]); } catch (e) { return; }
      fixed.push(b[2] + ' (row ' + r + ': ' + changed.join(',') + ')');
    }
  });
  if (fixed.length) log_({ name: 'تلقائي' }, 'archive restored', '', fixed.join('; '));
  return fixed;
}

/** Date the operation was done: from the app, or from a "Day 0" note / "Done" line the residents typed. */
function opDoneOf_(c, m) {
  if (m.opDone) return m.opDone;
  var k = String(c[C.PROGRESS - 1]).match(/(\d{1,2}\/\d{1,2}\/\d{4})\s+(Day\s*0|Op(eration)? day|post[- ]?op day 0)/i);
  if (k) return k[1];
  var o = String(c[C.SURG - 1]).match(/(\d{1,2}\/\d{1,2}(\/\d{4})?)\s*Done/i);
  if (o) return o[2] ? o[1] : o[1] + '/' + today_().split('/')[2];
  return '';
}

function needsOperation_(section, c, m) {
  if (opDoneOf_(c, m) || m.opCancelled) return false;
  // Tracheostomy cases were operated on the day they were added (Dr. Abood, 12/12/2026)
  if (section === 'trach') return false;
  if (section === 'ops' || section === 'wafd') return true;
  var plan = String(c[C.PLAN - 1]).split('\n')[0];
  return /FESS|septo|tonsil|adenoid|tympano|mastoid|laryngo|\bDL\b|bronchoscop|esophagoscop|tracheostom|excision|biopsy|surgery|operation|ectomy|plasty|I\s*&\s*D|incision and drainage/i.test(plan)
    && !/no surgery|conservative|medical management|refused surgery|trach(eostomy)? care/i.test(plan);
}

function restorePlaceholder_(section) {
  var s = SECTIONS.filter(function (x) { return x.key === section; })[0];
  if (!s || !s.empty) return;
  var data = readInpatient_();
  var has = data.rows.some(function (x) { return x.section === section && (x.type === 'patient' || x.type === 'empty'); });
  if (has) return;
  var hdr = data.rows.filter(function (x) { return x.type === 'header' && x.section === section; })[0];
  if (!hdr) return;
  data.sh.insertRowAfter(hdr.row);
  data.sh.getRange(hdr.row + 1, 1, 1, 25).setBackground('#ffffff').setFontColor('#666666').setFontWeight('normal').setFontSize(10);
  data.sh.getRange(hdr.row + 1, 1).setValue(s.empty);
}

function previousAdmissions_(name, nid, skipRow) {
  var db = sheet_(CFG.DB), last = lastDataRow_(db);
  if (last < 2) return [];
  var vals = db.getRange(2, 1, last - 1, 24).getDisplayValues();
  var n = norm_(name), id = String(nid || '').replace(/\D/g, ''), out = [];
  vals.forEach(function (r, i) {
    if (i + 2 === skipRow) return;
    var idOk = id.length >= 6 && String(r[D.ID - 1]).replace(/\D/g, '') === id;
    if (idOk || (n && norm_(r[0]) === n)) out.push({ row: i + 2, doa: r[D.DOA - 1], dx: r[D.DX - 1] || r[D.HX - 1].slice(0, 80) });
  });
  return out;
}

/* ------------------------------------------------- move between sections */

function moveSection_(d, u) {
  var f = findRow_(d.id);
  if (!SECTIONS.some(function (s) { return s.key === d.to; })) throw new Error('bad section');
  var mm = metaGet_(d.id);
  if ((d.to === 'ops' || d.to === 'wafd') && d.opDate) { mm.opPlanned = { date: longDate_(d.opDate), name: (mm.opPlanned && mm.opPlanned.name) || '' }; metaSet_(d.id, mm); }
  moveRow_(d.id, d.to, d.opDate || (mm.opPlanned && mm.opPlanned.date));
  log_(u, 'move', f.name, f.section + ' -> ' + d.to);
  return true;
}

function moveRow_(id, to, opDate) {
  var data = readInpatient_(), sh = data.sh;
  var from = data.rows.filter(function (x) { return x.id === id; })[0];
  if (!from) return;
  if (from.section === to) {
    if (!opDate || !parseDate_(opDate)) return;
    if (from.sub && sameDM_(dateInText_(from.sub), opDate)) return;
    var hasSubs = data.rows.some(function (x) { return x.type === 'sub' && x.section === to; });
    if (!from.sub && !hasSubs && to !== 'wafd') return;
  }
  var target = insertRowIn_(sh, data.rows, to, opDate);  // empty row in the target section (under its day sub-header)
  var ids = sh.getRange(1, C.APPID, sh.getLastRow(), 1).getValues();
  var src = -1;
  for (var i = 0; i < ids.length; i++) if (ids[i][0] === id) { src = i + 1; break; }
  if (src < 0) throw new Error('row lost while moving');
  sh.getRange(src, 1, 1, sh.getMaxColumns()).copyTo(sh.getRange(target, 1, 1, sh.getMaxColumns()));
  sh.deleteRow(src);
  restorePlaceholder_(from.section);
  cleanEmptySubHeaders_();
}

/** After the morning meeting: new admissions -> department cases; operated cases -> department cases. */
/* Background work runs from a 15-minute time trigger, not while a doctor waits for the page:
   the after-meeting move, the وفد sync (every ~30 min, 6:00-23:00) and the archive integrity check.
   Time triggers call the global rollover() with an event object. */
function bgTick_() {
  try { maybeRollover_(); } catch (e) { try { log_({ name: 'تلقائي' }, 'error', '', 'rollover: ' + e); } catch (e2) {} }
  var cc = CacheService.getScriptCache(), hm = Utilities.formatDate(new Date(), CFG.TZ, 'HH:mm');
  if (hm >= '06:00' && hm <= '23:00' && !cc.get('wafdsync')) maybeSyncWafd_();
  if (!cc.get('integ')) { cc.put('integ', '1', 1800); try { archiveIntegrity_(); } catch (e) {} }
  if (hm >= '14:00') { try { autoNoteMistakes_(); } catch (e) { try { log_({ name: 'تلقائي' }, 'error', '', 'note mistakes: ' + e); } catch (e2) {} } }
  PropertiesService.getScriptProperties().setProperty('BG_LAST', String(Date.now()));
}

/* His rule 25/12: a patient with no daily note for day D is flagged until 14:00 of D+1. After that the alert goes away
   and the miss is recorded on the mistakes page against the first-year resident(s) on call on D (hidden tab APP_DUTY,
   copied from the residency app roster: date | r1 | oncall). Once a day; each patient/day is recorded once. */
function dutyOf_(dmy) {
  var sh = ss_().getSheetByName('APP_DUTY'); if (!sh || sh.getLastRow() < 2) return null;
  var t = parseDate_(dmy), hit = null;
  sh.getRange(2, 1, sh.getLastRow() - 1, 3).getDisplayValues().forEach(function (r) { if (parseDate_(r[0]) === t) hit = r; });
  if (!hit) return null;
  var sp = function (v) { return String(v || '').split('|').map(function (x) { return x.trim(); }).filter(String); };
  return { r1: sp(hit[1]), oncall: sp(hit[2]) };
}
function autoNoteMistakes_(force) {
  var p = PropertiesService.getScriptProperties(), t = today_();
  if (!force && p.getProperty('NOTE_MISTAKES') === t) return [];
  var dT = parseDate_(t) - 864e5, D = Utilities.formatDate(new Date(dT), CFG.TZ, 'dd/MM/yyyy');
  var duty = dutyOf_(D);
  var who = duty ? (duty.r1.length ? duty.r1 : duty.oncall) : [];
  if (!who.length) who = ['غير معروف (ما في جدول مناوبات لهاد اليوم)'];
  var have = {}; mistakeRows_().forEach(function (x) { have[x.id] = 1; });
  var data = readInpatient_(), added = [], sh = mistakeSheet_();
  data.rows.forEach(function (x) {
    if (x.type !== 'patient' || x.section === 'trach') return;
    var doa = parseDate_(x.cells[C.DOA - 1]); if (!doa || doa >= dT) return;
    var dated = splitNotes_(x.cells[C.PROGRESS - 1]).some(function (n) { var m = n.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/); return m && parseDate_(m[0]) === dT; });
    if (dated) return;
    who.forEach(function (r, k) {
      var id = 'an' + x.id + D.replace(/\//g, '') + k;
      if (have[id]) return;
      sh.appendRow([id, longDate_(D), r, x.cells[0], 'ملاحظة يومية ناقصة', 'ما انكتبت ملاحظة ' + shortDate_(D) + ' لحد الساعة 2 الظهر ' + shortDate_(t) + (duty && duty.r1.length > 1 ? ' (مناوبين سنة أولى: ' + duty.r1.join('، ') + ')' : ''), 'تلقائي', now_()]);
      have[id] = 1; added.push(x.cells[0] + ' → ' + r);
    });
  });
  p.setProperty('NOTE_MISTAKES', t);
  if (added.length) log_({ name: 'تلقائي' }, 'mistake', '', 'missing note ' + D + ': ' + added.join('; '));
  return added;
}
function bgActive_() { var t = Number(PropertiesService.getScriptProperties().getProperty('BG_LAST') || 0); return Date.now() - t < 40 * 60000; }
function ensureBgTrigger_() {
  var p = PropertiesService.getScriptProperties();
  if (p.getProperty('BG_TRIGGER') === '1') return;
  try {
    var has = ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'rollover' && t.getEventType() === ScriptApp.EventType.CLOCK && p.getProperty('BG_TRIGGER_ID') === t.getUniqueId(); });
    if (!has) { var tr = ScriptApp.newTrigger('rollover').timeBased().everyMinutes(15).create(); p.setProperty('BG_TRIGGER_ID', tr.getUniqueId()); }
    p.setProperty('BG_TRIGGER', '1');
  } catch (e) { try { log_({ name: 'تلقائي' }, 'error', '', 'bg trigger: ' + e); } catch (e2) {} }
}
function rollover(force) {
  if (force && typeof force === 'object') { bgTick_(); return { moved: [] }; }   // time trigger
  var t = today_(), p = PropertiesService.getScriptProperties();
  if (!force && p.getProperty('ROLLOVER') === t) return { moved: [] };
  if (!force && !isMeetingDay_()) { p.setProperty('ROLLOVER', t); return { moved: [] }; }
  var lock = LockService.getScriptLock();
  if (!force && !lock.tryLock(20000)) return { moved: [] };
  try {
    var moved = [], guard = 0, todayD = parseDate_(t);
    while (guard++ < 60) {
      var data = readInpatient_(), meta = metaAll_(), next = null;
      for (var i = 0; i < data.rows.length; i++) {
        var x = data.rows[i];
        if (x.type !== 'patient') continue;
        var m = meta[x.id] || {};
        if (x.section === 'new') {
          var doa = parseDate_(x.cells[C.DOA - 1]);
          if (doa && doa < todayD) { next = x; break; }
        }
        // Operated cases (ops / wafd) stay in their section until discharge (Dr. Abood, 12/12/2026).
      }
      if (!next) break;
      moveRow_(next.id, 'dept');
      moved.push(next.cells[0] + ' (' + next.section + ' -> dept)');
    }
    cleanEmptySubHeaders_();
    try { archiveIntegrity_(); } catch (e) {}
    p.setProperty('ROLLOVER', t);
    if (moved.length) log_({ name: 'تلقائي' }, 'rollover', '', moved.join('; '));
    return { moved: moved };
  } finally { if (!force) lock.releaseLock(); }
}

/** Removes "عمليات <day> dd/mm" sub-headers left with no patients under them. */
function cleanEmptySubHeaders_() {
  var data = readInpatient_();
  var rows = data.rows, del = [];
  for (var i = 0; i < rows.length; i++) {
    if (rows[i].type !== 'sub') continue;
    var nx = rows[i + 1];
    if (!nx || nx.type !== 'patient' || nx.sub !== rows[i].title) del.push(rows[i].row);
  }
  // empty rows left inside the sections (e.g. after a row was cut out by hand)
  del = del.concat(data.blanks || []);
  del.sort(function (a, b) { return b - a; }).forEach(function (r) { data.sh.deleteRow(r); });
}

function isMeetingDay_() {
  return CFG.MEETING_DAYS.indexOf(Number(Utilities.formatDate(new Date(), CFG.TZ, 'u'))) >= 0;
}

function maybeRollover_() {
  var t = today_(), p = PropertiesService.getScriptProperties();
  if (p.getProperty('ROLLOVER') === t) return;
  var hm = Utilities.formatDate(new Date(), CFG.TZ, 'HH:mm');
  if (hm >= CFG.MEETING_END) rollover(false);
}

/* ----------------------------------------------------------------- biopsy */

function biopsies_() {
  var sh = sheet_(CFG.BX), last = sh.getLastRow();
  if (last < 2) return [];
  return sh.getRange(2, 1, last - 1, BX_COLS).getDisplayValues().map(function (r, i) {
    return { row: i + 2, name: r[0], age: r[1], nid: r[2], mobile: r[3], dx: r[4], proc: r[5], specimen: r[6], sent: r[7],
      status: r[8] || 'Pending', result: r[9], rdate: r[10], notes: r[11], image: r[12], id: r[13] };
  }).filter(function (x) { return x.name; });
}

function biopsyAdd_(d, u) {
  req_(d.name, 'الاسم'); req_(d.specimen, 'العينة'); req_(d.sent, 'تاريخ الإرسال');
  if (parseDate_(d.sent) && parseDate_(d.sent) > parseDate_(today_())) throw new Error('تاريخ الإرسال ما بصير يكون بالمستقبل');
  if (d.nid || d.mobile) checkIdMobile_(d.nid || null, d.mobile || null);
  var notes = [d.source ? 'From: ' + d.source : '', d.by ? 'By: ' + d.by : '', d.notes || ''].filter(String).join(' · ');
  sheet_(CFG.BX).appendRow([d.name, d.age || '', d.nid || '', d.mobile || '', d.dx || '', d.proc || '', d.specimen,
    longDate_(d.sent), 'Pending', '', '', notes, '', d.id || '']);
  log_(u, 'biopsy add', d.name, d.specimen);
  return true;
}

function biopsyResult_(d, u) {
  if (!d.result && !d.imageId) throw new Error('اكتب النتيجة أو ارفق صورتها');
  var sh = sheet_(CFG.BX), r = Number(d.row);
  var cur = sh.getRange(r, 1, 1, BX_COLS).getDisplayValues()[0];
  if (!cur[0] || norm_(cur[0]) !== norm_(d.name || '')) throw new Error('الصف تغيّر بالشيت، حدّث الصفحة');
  var date = longDate_(d.date || today_());
  sh.getRange(r, B.STATUS).setValue('Result received');
  sh.getRange(r, B.RESULT).setValue(d.result || 'See attached image');
  sh.getRange(r, B.RDATE).setNumberFormat('@').setValue(date);
  if (d.imageId) sh.getRange(r, B.IMAGE).setValue(d.imageId);
  // copy the result to the patient's RESULT column (ward or database)
  var pid = cur[B.APPID - 1], txt = shortDate_(date) + ' Histopathology (' + cur[B.SPEC - 1] + '): ' + (d.result || 'see image');
  try {
    if (pid) {
      var f = findRow_(pid, true);
      if (f) appendLine_(f.sh.getRange(f.row, C.RESULT), txt);
      else { var dbr = findDbRow_(pid, cur[0]); if (dbr) appendLine_(sheet_(CFG.DB).getRange(dbr, D.RESULT), txt); }
    } else {
      var dbr2 = findDbRow_('', cur[0]);
      var w = findByName_(cur[0]);
      if (w) appendLine_(w.sh.getRange(w.row, C.RESULT), txt); else if (dbr2) appendLine_(sheet_(CFG.DB).getRange(dbr2, D.RESULT), txt);
    }
  } catch (e) {}
  log_(u, 'biopsy result', cur[0], (d.result || 'image') .slice(0, 120));
  return true;
}

/* --------------------------------------------------------------- database */

function database_() {
  var sh = sheet_(CFG.DB), last = lastDataRow_(sh);
  if (last < 2) return { rows: [] };
  var vals = sh.getRange(2, 1, last - 1, DB_COLS).getDisplayValues();
  var lists = rows_(CFG.LISTS).filter(function (x) { return x.list !== DOC_LIST_; });
  var imgs = imagesAll_();
  var rows = [];
  vals.forEach(function (r, i) {
    if (!String(r[0]).trim() && !String(r[D.HX - 1]).trim()) return;
    var key = r[D.APPID - 1] || ('db' + (i + 2));
    rows.push({ row: i + 2, key: key, c: r, images: imgs[key] || [] });
  });
  return { rows: rows, lists: lists };
}

var DB_EDITABLE = { category: D.CATEGORY, outcome: D.OUTCOME, notes: D.NOTES, result: D.RESULT, dx: D.DX, disdate: D.DISDATE, disto: D.DISTO };

function dbEdit_(d, u) {
  var sh = sheet_(CFG.DB), r = Number(d.row);
  var cur = sh.getRange(r, 1, 1, DB_COLS).getDisplayValues()[0];
  if (norm_(cur[0]) !== norm_(d.name)) throw new Error('الصف تغيّر بالشيت، حدّث الصفحة');
  var key = cur[D.APPID - 1];
  if (!key) { key = newId_(); sh.getRange(r, D.APPID).setValue(key); }
  if (d.fields && d.fields.disdate) {
    var dd = parseDate_(d.fields.disdate), doa = parseDate_(cur[D.DOA - 1]);
    if (!dd) throw new Error('تاريخ الخروج مش مفهوم');
    if (dd > parseDate_(today_())) throw new Error('تاريخ الخروج ما بصير يكون بالمستقبل');
    if (doa && dd < doa) throw new Error('تاريخ الخروج قبل تاريخ الدخول');
    d.fields.disdate = longDate_(d.fields.disdate);
    sh.getRange(r, D.DISDATE).setNumberFormat('@');
  }
  Object.keys(d.fields || {}).forEach(function (k) { if (DB_EDITABLE[k]) setFit_(sh, r, DB_EDITABLE[k], d.fields[k]); });
  log_(u, 'db edit', cur[0], Object.keys(d.fields || {}).join(', '));
  return { key: key };
}

function findDbRow_(id, name) {
  var sh = sheet_(CFG.DB), last = lastDataRow_(sh);
  if (last < 2) return null;
  var vals = sh.getRange(2, 1, last - 1, DB_COLS).getDisplayValues();
  for (var i = vals.length - 1; i >= 0; i--) {
    if (id && vals[i][D.APPID - 1] === id) return i + 2;
  }
  if (name) for (var j = vals.length - 1; j >= 0; j--) if (norm_(vals[j][0]) === norm_(name)) return j + 2;
  return null;
}

/* --------------------------------------------------------------- waitlist */

function waitlist_() {
  var ss = SpreadsheetApp.openById(CFG.WAITLIST_ID);
  var sh = ss.getSheetByName('Form Responses 1');
  var vals = sh.getDataRange().getDisplayValues();
  var out = [];
  for (var i = 1; i < vals.length; i++) {
    var r = vals[i];
    if (!String(r[1]).trim()) continue;
    var k = String(r[10]).trim().toLowerCase();
    var status = k === 'done' ? 'done' : k ? 'closed' : (r[11] ? 'scheduled' : 'pending');
    var dt = r[11] ? mdyToDmy_(r[11]) : '';
    out.push({ row: i + 1, ts: r[0], name: r[1], age: r[2], nid: r[3], mobile: r[4], dx: r[5], surgery: r[6], by: r[7],
      notes: r[8], status: status, date: dt, comments: r[12], wafd: /وفد/.test(r[12]) });
  }
  return out;
}

/* Waitlist actions from the operations screen. 'Form Responses 1' columns: B name, C age, D ID, E mobile,
   F diagnosis, G surgery, H surgeon/team, I notes, K status, L date (M/D/Y), M comments. Rows shift when the
   Google Form adds answers, so the row is always re-found by name / ID before writing. */
function wlSheet_() { return SpreadsheetApp.openById(CFG.WAITLIST_ID).getSheetByName('Form Responses 1'); }
function wlFind_(sh, row, name, nid) {
  var vals = sh.getDataRange().getDisplayValues(), n = norm_(name), id = String(nid || '').replace(/\D/g, '');
  var ok = function (i) { var r = vals[i]; return r && (norm_(r[1]) === n || (id.length >= 6 && String(r[3]).replace(/\D/g, '') === id)); };
  if (row && ok(Number(row) - 1)) return { row: Number(row), r: vals[Number(row) - 1] };
  for (var i = vals.length - 1; i >= 1; i--) if (ok(i) && String(vals[i][10]).toLowerCase() !== 'done') return { row: i + 1, r: vals[i] };
  throw new Error('ما لقيت المريض بقائمة الانتظار. حدّث الصفحة.');
}
function dmyToMdy_(s) { var m = String(s).match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/); return m ? Number(m[2]) + '/' + Number(m[1]) + '/' + m[3] : s; }
function wlAction_(d, u) {
  var sh = wlSheet_(), f = wlFind_(sh, d.row, d.name, d.nid), r = f.r, today = today_();
  var com = String(r[12] || ''), wafd = /وفد/.test(com), tag = ' - ' + u.name;
  if (d.action === 'reschedule') {
    req_(d.newDate, 'الموعد الجديد');
    var nT = parseDate_(d.newDate); if (!nT) throw new Error('الموعد الجديد مش مفهوم');
    if (nT < parseDate_(today)) throw new Error('الموعد الجديد بالماضي');
    var oldD = r[11] ? shortDate_(mdyToDmy_(r[11])) : '';
    com = com.replace(/^⚠ PRIORITY next وفد[^/]*\/?\s*/, '');
    if (/✔ Scheduled \d{1,2}\/\d{1,2}/.test(com)) com = com.replace(/✔ Scheduled \d{1,2}\/\d{1,2}/, '✔ Scheduled ' + shortDate_(d.newDate));
    else com = '✔ Scheduled ' + shortDate_(d.newDate) + (r[7] ? ' - ' + r[7] : '') + (wafd || d.wafd ? ' (وفد)' : '') + (com ? ' / ' + com : '');
    com += ' / ' + (oldD ? 'Rescheduled ' + oldD + ' → ' + shortDate_(d.newDate) : 'Scheduled ' + shortDate_(today)) + (d.reason ? ' (' + d.reason + ')' : '') + tag;
    sh.getRange(f.row, 12).setValue(dmyToMdy_(longDate_(d.newDate)));
    sh.getRange(f.row, 13).setValue(com);
  } else if (d.action === 'unschedule') {
    req_(d.reason, 'السبب');
    com = com.replace(/✔ Scheduled [^/]*\/?\s*/, '').trim();
    var line = 'Appointment cancelled ' + shortDate_(today) + ' (' + d.reason + ')' + tag;
    com = wafd ? '⚠ PRIORITY next وفد - postponed ' + shortDate_(today) + ' (' + d.reason + ') / ' + com + (com ? ' / ' : '') + line : (com ? com + ' / ' : '') + line;
    sh.getRange(f.row, 12).setValue('');
    sh.getRange(f.row, 13).setValue(com);
  } else if (d.action === 'remove') {
    req_(d.reason, 'السبب');
    sh.getRange(f.row, 11).setValue(d.refused ? 'Refused' : 'Removed');
    sh.getRange(f.row, 13).setValue((com ? com + ' / ' : '') + (d.refused ? 'رافض العملية' : 'Removed') + ' ' + shortDate_(today) + ': ' + d.reason + tag);
  } else throw new Error('bad action');
  log_(u, 'waitlist ' + d.action, r[1], (d.newDate || '') + ' ' + (d.reason || ''));
  return true;
}
function wlAdd_(d, u) {
  req_(d.name, 'الاسم'); req_(d.surgery, 'العملية'); req_(d.dx, 'التشخيص'); req_(d.mobile, 'رقم الجوال');
  checkIdMobile_(d.nid ? d.nid : null, d.mobile);
  var sh = wlSheet_(), vals = sh.getDataRange().getDisplayValues(), n = norm_(d.name), id = String(d.nid || '').replace(/\D/g, '');
  for (var i = 1; i < vals.length; i++) {
    var same = norm_(vals[i][1]) === n || (id.length >= 6 && String(vals[i][3]).replace(/\D/g, '') === id);
    if (same && !String(vals[i][10]).trim()) throw new Error('المريض موجود أصلاً بقائمة الانتظار (' + vals[i][1] + ' - ' + vals[i][6] + ')');
  }
  var com = d.date ? '✔ Scheduled ' + shortDate_(d.date) + (d.surgeon ? ' - ' + d.surgeon : '') + (d.wafd ? ' (وفد)' : '') : '';
  com += (com ? ' / ' : '') + 'Added from the app ' + shortDate_(today_()) + ' - ' + u.name;
  sh.appendRow([Utilities.formatDate(new Date(), CFG.TZ, 'MM/dd/yyyy HH:mm'), d.name.trim(), d.age || '', d.nid || '', d.mobile, d.dx, d.surgery,
    d.surgeon || '', d.notes || '', '', '', d.date ? dmyToMdy_(longDate_(d.date)) : '', com]);
  log_(u, 'waitlist add', d.name, d.surgery + (d.date ? ' ' + d.date : ''));
  return true;
}

/* ------------------------------------------------- وفد sync (Dr. Zaqout's sheet)
   Dr. Abood 13/12/2026: all department coordination goes through the app. Every ~20 minutes (on page load) and
   from the admin button:
   1) every case on "حالات الوفد" gets its date on the waitlist (added if missing, rescheduled if the date moved);
   2) today's and tomorrow's cases are put in INPATIENT under "عمليات الوفد" / "عمليات <day> d/m" if not there,
      flagged so the residents complete the admission; a case whose date moved is moved under its new day;
   3) every case on "الحالات المنجزة" is marked Done on the waitlist with the operator in M.
   Only what changed on Dr. Zaqout's sheet is changed here. */
function wafdRows_(tab) {
  var sh = SpreadsheetApp.openById(CFG.WAFD_ID).getSheetByName(tab);
  if (!sh || sh.getLastRow() < 4) return [];
  return sh.getRange(4, 1, sh.getLastRow() - 3, 12).getDisplayValues().map(function (r) {
    return { date: longDate_(r[1]), name: String(r[3]).replace(/[⚠★✔]/g, '').trim(), age: r[4], mobile: r[5], nid: String(r[6]).replace(/\D/g, ''),
      dx: r[7], op: r[8], notes: r[9], labs: r[10] };
  }).filter(function (x) { return x.name && parseDate_(x.date); });
}
function samePerson_(aName, aNid, bName, bNid) {
  var a = String(aNid || '').replace(/\D/g, ''), b = String(bNid || '').replace(/\D/g, '');
  if (a.length >= 6 && b.length >= 6) return a === b;
  return norm_(aName) === norm_(bName);
}
function addDays_(dmy, n) { var t = new Date(parseDate_(dmy)); t.setDate(t.getDate() + n); return Utilities.formatDate(t, CFG.TZ, 'dd/MM/yyyy').replace(/^0/, '').replace(/\/0/, '/'); }

function syncWafd_(u) {
  u = u || { name: 'تلقائي' };
  var plan = wafdRows_(CFG.WAFD_TAB), done = wafdRows_(CFG.WAFD_DONE_TAB);
  var t = today_(), tT = parseDate_(t), tom = parseDate_(addDays_(t, 1));
  var report = { waitlist: [], admitted: [], moved: [], done: [] };
  // ---- waitlist
  var wl = wlSheet_(), wv = wl.getDataRange().getDisplayValues();
  var findWl = function (x) { for (var i = wv.length - 1; i >= 1; i--) if (samePerson_(wv[i][1], wv[i][3], x.name, x.nid)) return i; return -1; };
  plan.forEach(function (x) {
    if (parseDate_(x.date) < tT) return;           // past dates on the list are not re-written
    var i = findWl(x), dm = shortDate_(x.date);
    if (i < 0) {
      wl.appendRow([Utilities.formatDate(new Date(), CFG.TZ, 'MM/dd/yyyy HH:mm'), x.name, x.age, x.nid, x.mobile, x.dx, x.op, CFG.WAFD_SURGEON, x.notes, '', '',
        dmyToMdy_(x.date), '✔ Scheduled ' + dm + ' - ' + CFG.WAFD_SURGEON + ' (وفد) / added from the وفد list']);
      wv.push(['', x.name, x.age, x.nid, x.mobile, x.dx, x.op, CFG.WAFD_SURGEON, '', '', '', dmyToMdy_(x.date), '']);
      report.waitlist.push(x.name + ' (new, ' + dm + ')');
      return;
    }
    var r = wv[i], k = String(r[10]).trim().toLowerCase();
    if (k) return;                                   // done / refused / removed: leave it
    var cur = r[11] ? longDate_(mdyToDmy_(r[11])) : '';
    if (parseDate_(cur) === parseDate_(x.date)) return;
    var com = String(r[12] || '').replace(/^⚠ PRIORITY next وفد[^/]*\/?\s*/, '');
    com = /✔ Scheduled \d{1,2}\/\d{1,2}/.test(com) ? com.replace(/✔ Scheduled \d{1,2}\/\d{1,2}/, '✔ Scheduled ' + dm)
      : '✔ Scheduled ' + dm + ' - ' + CFG.WAFD_SURGEON + ' (وفد)' + (com ? ' / ' + com : '');
    com += ' / ' + (cur ? 'Rescheduled ' + shortDate_(cur) + ' → ' + dm : 'Scheduled') + ' (وفد list)';
    wl.getRange(i + 1, 12).setValue(dmyToMdy_(x.date));
    wl.getRange(i + 1, 13).setValue(com);
    r[11] = dmyToMdy_(x.date);
    report.waitlist.push(x.name + ' (' + (cur ? shortDate_(cur) + ' → ' : '') + dm + ')');
  });
  done.forEach(function (x) {
    var i = findWl(x), dm = shortDate_(x.date), note = 'Operated ' + dm + ' - ' + CFG.WAFD_SURGEON;
    if (i < 0) {
      wl.appendRow([Utilities.formatDate(new Date(), CFG.TZ, 'MM/dd/yyyy HH:mm'), x.name, x.age, x.nid, x.mobile, x.dx, x.op, CFG.WAFD_SURGEON, '', '', 'Done', dmyToMdy_(x.date), note]);
      wv.push(['', x.name, x.age, x.nid, x.mobile, '', '', '', '', '', 'Done', '', note]);
      report.done.push(x.name + ' (added as Done)');
      return;
    }
    if (String(wv[i][10]).trim().toLowerCase() === 'done') return;
    wl.getRange(i + 1, 11).setValue('Done');
    wl.getRange(i + 1, 12).setValue(dmyToMdy_(x.date));
    var c0 = String(wv[i][12] || '');
    if (c0.indexOf(note) < 0) wl.getRange(i + 1, 13).setValue(c0 ? c0 + ' / ' + note : note);
    wv[i][10] = 'Done';
    report.done.push(x.name);
  });
  // ---- INPATIENT: today's and tomorrow's cases; date changes for cases already in the ward
  var doneSet = done.map(function (x) { return x; });
  plan.forEach(function (x) {
    var xT = parseDate_(x.date);
    if (doneSet.some(function (y) { return samePerson_(y.name, y.nid, x.name, x.nid) && parseDate_(y.date) >= xT; })) return;
    var data = readInpatient_(), meta = metaAll_();
    var p = data.rows.filter(function (r) { return r.type === 'patient' && samePerson_(r.cells[0], r.cells[C.ID - 1], x.name, x.nid); })[0];
    if (p) {
      var m = meta[p.id] || {};
      if (opDoneOf_(p.cells, m) || (p.section !== 'wafd' && p.section !== 'ops')) return;
      var planned = (m.opPlanned && m.opPlanned.date) || (p.sub ? dateInText_(p.sub) : '');
      if (planned && sameDM_(planned, x.date)) return;
      if (xT < tT) return;
      var pcell = data.sh.getRange(p.row, C.PLAN), lines = pcell.getDisplayValue().split('\n'), mainL = lines.filter(function (l) { return /^MAIN PLAN:/i.test(l); })[0];
      if (mainL && /\d{1,2}\/\d{1,2}/.test(mainL)) setPlanRich_(pcell, mainL.replace(/\d{1,2}\/\d{1,2}(\/\d{4})?/, shortDate_(x.date)), lines.filter(function (l) { return l && !/^MAIN PLAN:/i.test(l); }));
      appendPlan_(pcell, shortDate_(t) + ': Rescheduled to ' + shortDate_(x.date) + ' (وفد list).');
      m.opPlanned = { date: x.date, name: (m.opPlanned && m.opPlanned.name) || x.op };
      metaSet_(p.id, m);
      moveRow_(p.id, p.section, x.date);
      report.moved.push(x.name + ' → ' + shortDate_(x.date));
      return;
    }
    if (xT < tT || xT > tom) return;
    // admission cancelled in the app for this date? (patient did not come) then do not bring back
    if (Object.keys(meta).some(function (k) { var ca = meta[k] && meta[k].cancelledAdmission; return ca && samePerson_(ca.name, ca.nid, x.name, x.nid) && (!ca.planned || sameDM_(ca.planned, x.date)); })) return;
    // discharged in the last days (already operated and gone)? then do not bring back
    if (previousAdmissions_(x.name, x.nid, -1).some(function (h) { var d = parseDate_(h.doa); return d && d >= xT - 7 * 864e5; })) return;
    var target = insertRowIn_(data.sh, data.rows, 'wafd', x.date), id = newId_();
    var row = new Array(IN_COLS).fill('');
    row[C.NAME - 1] = x.name; row[C.MOBILE - 1] = x.mobile; row[C.AGE - 1] = x.age; row[C.ID - 1] = x.nid;
    row[C.DOA - 1] = xT > tT ? t : x.date;
    row[C.DX - 1] = x.dx; row[C.ADMBY - 1] = 'قائمة الوفد';
    row[C.SURG - 1] = shortDate_(x.date) + ': ' + x.op + ' (' + CFG.WAFD_SURGEON + ')';
    if (x.labs) row[C.LABS - 1] = x.labs;
    row[C.APPID - 1] = id;
    fitValidation_(data.sh, target, row);
    data.sh.getRange(target, 1, 1, IN_COLS).setNumberFormat('@').setValues([row]);
    setPlanRich_(data.sh.getRange(target, C.PLAN), x.op + ' ' + shortDate_(x.date) + ' (' + CFG.WAFD_SURGEON + ')', []);
    styleRow_(data.sh, target);
    metaSet_(id, { admittedAt: now_(), admittedBy: 'قائمة الوفد', section: 'wafd', autoAdded: true, opPlanned: { date: x.date, name: x.op } });
    report.admitted.push(x.name + ' (' + shortDate_(x.date) + ')');
  });
  cleanEmptySubHeaders_();
  var any = report.waitlist.length + report.admitted.length + report.moved.length + report.done.length;
  if (any) log_(u, 'وفد sync', '', JSON.stringify(report).slice(0, 480));
  return report;
}
function maybeSyncWafd_() {
  try {
    var cc = CacheService.getScriptCache(); if (cc.get('wafdsync')) return;
    cc.put('wafdsync', '1', 1200);
    var lock = LockService.getScriptLock(); if (!lock.tryLock(5000)) return;
    try { syncWafd_(); } finally { SpreadsheetApp.flush(); lock.releaseLock(); }
  } catch (e) { try { log_({ name: 'تلقائي' }, 'error', '', 'وفد sync: ' + e); } catch (e2) {} }
}

/* ----------------------------------------------------------------- images */

function folder_() {
  var p = PropertiesService.getScriptProperties(), id = p.getProperty('FOLDER');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  var f = DriveApp.createFolder(CFG.IMAGE_FOLDER);
  p.setProperty('FOLDER', f.getId());
  return f;
}

var MEDIA_CHUNK_ = 3 * 1024 * 1024;
var MEDIA_MAX_ = 50 * 1024 * 1024;
var MEDIA_EXT_ = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/heic': 'heic', 'video/mp4': 'mp4', 'video/quicktime': 'mov', 'video/webm': 'webm', 'video/3gpp': '3gp', 'video/x-matroska': 'mkv' };

// Big files (videos) arrive in parts; each part is kept as a temporary Drive file until the last call.
function uploadPart_(d, u) {
  var uid = String(d.uid || '');
  if (!/^[a-z0-9]{6,30}$/.test(uid)) throw new Error('رفع غير صالح');
  var i = Number(d.i);
  if (!(i >= 0 && i < Math.ceil(MEDIA_MAX_ / MEDIA_CHUNK_) + 1)) throw new Error('الملف كبير كثير');
  var bytes = Utilities.base64Decode(String(d.data || '').replace(/^data:[^,]+,/, ''));
  if (bytes.length > MEDIA_CHUNK_ + 1024) throw new Error('جزء كبير كثير');
  var f = folder_().createFile(Utilities.newBlob(bytes, 'application/octet-stream', '__part-' + uid + '-' + i));
  CacheService.getScriptCache().put('up_' + uid + '_' + i, f.getId(), 21600);
  return { i: i };
}

function uploadImage_(d, u) {
  var mime = String(d.mime || 'image/jpeg').toLowerCase();
  var isVideo = /^video\//.test(mime);
  var bytes;
  if (d.uid) {
    var n = Number(d.parts), cache = CacheService.getScriptCache(), all = [], ids = [];
    if (!(n >= 1 && n <= Math.ceil(MEDIA_MAX_ / MEDIA_CHUNK_) + 1)) throw new Error('الملف كبير كثير');
    for (var i = 0; i < n; i++) {
      var id0 = cache.get('up_' + d.uid + '_' + i);
      if (!id0) throw new Error('الرفع ما كمل. جرب كمان مرة.');
      ids.push(id0);
    }
    ids.forEach(function (fid) { all = all.concat(DriveApp.getFileById(fid).getBlob().getBytes()); });
    ids.forEach(function (fid, k) { try { DriveApp.getFileById(fid).setTrashed(true); } catch (e) {} cache.remove('up_' + d.uid + '_' + k); });
    bytes = all;
  } else {
    req_(d.data, 'الصورة');
    bytes = Utilities.base64Decode(String(d.data).replace(/^data:[^,]+,/, ''));
  }
  if (bytes.length > (isVideo ? MEDIA_MAX_ : 8 * 1024 * 1024)) throw new Error(isVideo ? 'الفيديو أكبر من 50 ميغا. قصّه وجرب كمان مرة.' : 'الصورة كبيرة كثير');
  var ext = MEDIA_EXT_[mime] || (isVideo ? 'mp4' : 'jpg');
  var blob = Utilities.newBlob(bytes, mime, (d.patient || 'img') + '-' + Date.now() + '.' + ext);
  var file = folder_().createFile(blob);
  var id = 'i' + Date.now().toString(36) + Math.floor(Math.random() * 46656).toString(36);
  sheet_(CFG.IMAGES).appendRow([id, d.patient || '', file.getId(), d.caption || '', today_(), u.name, isVideo ? 'video' : (d.kind || 'image')]);
  log_(u, isVideo ? 'video' : 'image', d.patientName || d.patient, d.caption || d.kind || '');
  return { id: id, video: isVideo };
}

function image_(d) {
  var r = rows_(CFG.IMAGES).filter(function (x) { return x.id === d.id; })[0];
  if (!r) throw new Error('image not found');
  var blob = DriveApp.getFileById(r.fileId).getBlob();
  if (d.part === undefined || d.part === null) return { data: 'data:' + blob.getContentType() + ';base64,' + Utilities.base64Encode(blob.getBytes()) };
  var bytes = blob.getBytes(), parts = Math.max(1, Math.ceil(bytes.length / MEDIA_CHUNK_)), k = Number(d.part);
  return { mime: blob.getContentType(), parts: parts, data: Utilities.base64Encode(bytes.slice(k * MEDIA_CHUNK_, (k + 1) * MEDIA_CHUNK_)) };
}

function deleteImage_(d, u) {
  var sh = sheet_(CFG.IMAGES), vals = sh.getDataRange().getValues();
  for (var i = vals.length - 1; i >= 1; i--) if (vals[i][0] === d.id) {
    if (vals[i][5] !== u.name && u.role !== 'admin') throw new Error('بس اللي رفع الصورة أو المسؤول بيقدر يحذفها');
    try { DriveApp.getFileById(vals[i][2]).setTrashed(true); } catch (e) {}
    sh.deleteRow(i + 1);
    log_(u, 'image delete', vals[i][1], vals[i][3]);
    return true;
  }
  return false;
}

function imagesAll_() {
  var out = {};
  rows_(CFG.IMAGES).forEach(function (x) { (out[x.patient] = out[x.patient] || []).push({ id: x.id, caption: x.caption, date: x.date, by: x.by, kind: x.kind }); });
  return out;
}

/* --------------------------------------------------------- research lists */

function listAdd_(d, u) {
  req_(d.list, 'اسم القائمة');
  var sh = sheet_(CFG.LISTS);
  (d.items || []).forEach(function (it) { sh.appendRow([d.list, it.key, it.name, d.note || '', u.name, today_()]); });
  log_(u, 'list add', '', d.list + ' +' + (d.items || []).length);
  return true;
}

function listRemove_(d, u) {
  var sh = sheet_(CFG.LISTS), vals = sh.getDataRange().getValues();
  for (var i = vals.length - 1; i >= 1; i--) if (vals[i][0] === d.list && (!d.key || vals[i][1] === d.key)) sh.deleteRow(i + 1);
  log_(u, 'list remove', '', d.list + (d.key ? ' / ' + d.key : ' (all)'));
  return true;
}

/* ------------------------------------------------------------------ tasks */

function taskAdd_(d, u) {
  req_(d.text, 'المهمة');
  var id = 't' + Date.now().toString(36);
  sheet_(CFG.TASKS).appendRow([id, d.patient || '', d.name || '', d.text, d.assignee || '', 'open', u.name, now_(), '', '']);
  if (d.patient && d.toPlan) { try { var f = findRow_(d.patient); appendPlan_(f.sh.getRange(f.row, C.PLAN), shortDate_(today_()) + ': ' + d.text); } catch (e) {} }
  log_(u, 'task', d.name || '', d.text + (d.assignee ? ' -> ' + d.assignee : ''));
  return { id: id };
}

function taskDone_(d, u) {
  var sh = sheet_(CFG.TASKS), vals = sh.getDataRange().getValues();
  for (var i = 1; i < vals.length; i++) if (vals[i][0] === d.id) {
    sh.getRange(i + 1, 6, 1, 5).setValues([['done', vals[i][6], vals[i][7], u.name, now_()]]);
    log_(u, 'task done', vals[i][2], vals[i][3]);
    return true;
  }
  return false;
}

/* ------------------------------------------------- meeting attendance
   Dr. Abood 19/12: whoever starts the morning meeting marks who attended (everyone ticked by default, untick the
   absent); editable during the meeting or later (late comers, guests); kept per day, exportable. */
var ATTEND_STATUS_ = { present: 1, late: 1, absent: 1 };
function attendSheet_() {
  var ss = ss_(), sh = ss.getSheetByName('APP_ATTEND');
  if (!sh) {
    sh = ss.insertSheet('APP_ATTEND');
    sh.getRange(1, 1, 1, APP_TABS.APP_ATTEND.length).setValues([APP_TABS.APP_ATTEND]).setFontWeight('bold');
    sh.setFrozenRows(1); sh.getRange('A:A').setNumberFormat('@'); sh.hideSheet();
  }
  return sh;
}
function attendRows_() {
  var sh = attendSheet_(), v = sh.getDataRange().getDisplayValues();
  return v.slice(1).map(function (r, i) { return { row: i + 2, date: longDate_(r[0]), name: r[1], status: r[2], by: r[3], at: r[4] }; })
    .filter(function (x) { return x.date && x.name; });
}
// the day's activity: plain morning meeting, or + case presentation / lecture / journal club / M&M / chart review / grand round, each with its presenter
var ACT_TYPES_ = ['Case presentation', 'Lecture', 'Journal club', 'M&M', 'Chart review', 'Grand round'];
function meetDaySheet_() {
  var ss = ss_(), sh = ss.getSheetByName('APP_MEETDAY');
  if (!sh) {
    sh = ss.insertSheet('APP_MEETDAY');
    sh.getRange(1, 1, 1, APP_TABS.APP_MEETDAY.length).setValues([APP_TABS.APP_MEETDAY]).setFontWeight('bold');
    sh.setFrozenRows(1); sh.getRange('A:A').setNumberFormat('@'); sh.hideSheet();
  }
  return sh;
}
function meetDays_() {
  var v = meetDaySheet_().getDataRange().getDisplayValues(), out = {};
  v.slice(1).forEach(function (r, i) { var d = longDate_(r[0]); if (!d) return; var a = []; try { a = JSON.parse(r[1] || '[]'); } catch (e) {} out[d] = { row: i + 2, activities: a, by: r[2] }; });
  return out;
}
function saveActivities_(date, acts, u) {
  acts = (acts || []).map(function (x) { return { type: String(x.type || '').trim(), presenter: String(x.presenter || '').trim(), topic: String(x.topic || '').trim() }; })
    .filter(function (x) { return x.type; });
  acts.forEach(function (x) {
    if (ACT_TYPES_.indexOf(x.type) < 0) throw new Error('نوع النشاط مش معروف: ' + x.type);
    if (!x.presenter) throw new Error('اكتب اسم مقدّم الـ ' + x.type);
  });
  var sh = meetDaySheet_(), cur = meetDays_()[date], val = [date, JSON.stringify(acts), u.name, now_()];
  if (cur) sh.getRange(cur.row, 1, 1, 4).setValues([val]);
  else { var r = sh.getLastRow() + 1; sh.getRange(r, 1).setNumberFormat('@'); sh.getRange(r, 1, 1, 4).setValues([val]); }
  rememberDoctors_(acts.map(function (x) { return x.presenter; }), u);
  return acts;
}
// only the department members who have an app account (names typed by hand elsewhere are not on the list; Dr. Abood 23/12)
function attendRoster_() { return rows_(CFG.USERS).filter(function (x) { return String(x.active) === 'true'; }).map(function (x) { return String(x.name).trim(); }); }
// his order (23/12): Dr. Yaser, Dr. Haitham, Dr. Al-Lahham, Dr. Abdalhadi, Kullab, Abu Hilal, then everyone else as listed
var ATTEND_ORDER_ = [/ياسر/, /هيثم/, /اللحام/, /عبد ?الهادي/, /كلاب/, /هلال/];
function attendRank_(n) { for (var i = 0; i < ATTEND_ORDER_.length; i++) if (ATTEND_ORDER_[i].test(n)) return i; return ATTEND_ORDER_.length; }
function attendGet_(d) {
  var date = longDate_(d.date || today_());
  var rows = attendRows_().filter(function (x) { return x.date === date; });
  var seen = {}, people = [];
  rows.forEach(function (x) { seen[docKey_(x.name)] = 1; people.push({ name: x.name, status: x.status }); });
  attendRoster_().forEach(function (n) { if (!seen[docKey_(n)]) people.push({ name: n, status: rows.length ? '' : 'present' }); });
  var roster = attendRoster_(), pos = function (n) { var k = roster.indexOf(n); return k < 0 ? 999 : k; };
  people.sort(function (a, b) { return attendRank_(a.name) - attendRank_(b.name) || pos(a.name) - pos(b.name); });
  var md = meetDays_()[date];
  return { date: date, recorded: rows.length > 0, by: rows.length ? rows[0].by : '', at: rows.length ? rows[0].at : '', people: people,
    activities: md ? md.activities : [], types: ACT_TYPES_ };
}
function attendSave_(d, u) {
  var date = longDate_(req_(d.date, 'التاريخ'));
  var dt = parseDate_(date); if (!dt) throw new Error('التاريخ مش مفهوم');
  if (dt > parseDate_(today_())) throw new Error('ما بصير تسجل حضور ليوم بالمستقبل');
  var acts = d.activities ? saveActivities_(date, d.activities, u) : null;
  var people = (d.people || []).filter(function (x) { return String(x.name || '').trim() && ATTEND_STATUS_[x.status]; });
  if (!people.length) throw new Error('ما في ولا اسم معلّم');
  var sh = attendSheet_(), rows = attendRows_(), idx = {};
  rows.forEach(function (x) { if (x.date === date) idx[docKey_(x.name)] = x; });
  var changes = [], add = [];
  people.forEach(function (x) {
    var name = String(x.name).trim(), old = idx[docKey_(name)];
    if (old) { if (old.status !== x.status) { sh.getRange(old.row, 3, 1, 3).setValues([[x.status, u.name, now_()]]); changes.push(name + ': ' + old.status + ' -> ' + x.status); } }
    else { add.push([date, name, x.status, u.name, now_()]); }
  });
  if (add.length) { var r0 = sh.getLastRow() + 1; sh.getRange(r0, 1, add.length, 1).setNumberFormat('@'); sh.getRange(r0, 1, add.length, 5).setValues(add); }
  rememberDoctors_(people.map(function (x) { return String(x.name).trim(); }), u);
  var p = people.filter(function (x) { return x.status !== 'absent'; }).length;
  log_(u, 'meeting attendance', '', date + ': ' + p + ' present / ' + (people.length - p) + ' absent' + (changes.length ? ' | changed: ' + changes.join('; ') : '')
    + (acts ? ' | activity: ' + (acts.length ? 'Morning meeting + ' + acts.map(function (x) { return x.type + ' (' + x.presenter + ')'; }).join(', ') : 'Morning meeting') : ''));
  return attendGet_({ date: date });
}
function attendReport_(d) {
  var from = parseDate_(d.from || '01/01/2000'), to = parseDate_(d.to || today_());
  var rows = attendRows_().filter(function (x) { var t = parseDate_(x.date); return t && t >= from && t <= to; });
  var days = {}; rows.forEach(function (x) { days[x.date] = 1; });
  var md = meetDays_(), acts = {};
  Object.keys(days).forEach(function (k) { acts[k] = md[k] ? md[k].activities : []; });
  return { days: Object.keys(days).sort(function (a, b) { return parseDate_(a) - parseDate_(b); }), rows: rows.map(function (x) { return { date: x.date, name: x.name, status: x.status }; }), activities: acts };
}

/* ------------------------------------------------------- recording mistakes */
// Admin-only list of recording mistakes by resident (Dr. Abood 25/12: "اعطي تنبيه للمقيم اللي بيغلط").
var MISTAKE_TYPES_ = ['نوع دخول غلط', 'تاريخ دخول غلط', 'حالة ما انسجلت بالبرنامج', 'ملاحظة يومية ناقصة', 'عملية ما انسجلت', 'خروج ناقص أو غلط', 'تشخيص غلط', 'بيانات إجبارية ناقصة', 'غير ذلك'];
function mistakeSheet_() {
  var ss = ss_(), sh = ss.getSheetByName('APP_MISTAKES');
  if (!sh) {
    sh = ss.insertSheet('APP_MISTAKES');
    sh.getRange(1, 1, 1, APP_TABS.APP_MISTAKES.length).setValues([APP_TABS.APP_MISTAKES]).setFontWeight('bold');
    sh.setFrozenRows(1); sh.getRange('B:B').setNumberFormat('@'); sh.hideSheet();
  }
  return sh;
}
function mistakeRows_() {
  var v = mistakeSheet_().getDataRange().getDisplayValues();
  return v.slice(1).map(function (r, i) { return { row: i + 2, id: r[0], date: longDate_(r[1]), resident: r[2], patient: r[3], type: r[4], details: r[5], by: r[6], at: r[7] }; })
    .filter(function (x) { return x.id && x.resident; });
}
function mistakes_(d) {
  var from = parseDate_((d && d.from) || '01/01/2000'), to = parseDate_((d && d.to) || today_());
  var rows = mistakeRows_().filter(function (x) { var t = parseDate_(x.date); return t && t >= from && t <= to; })
    .sort(function (a, b) { return parseDate_(b.date) - parseDate_(a.date); });
  return { rows: rows, types: MISTAKE_TYPES_, residents: attendRoster_() };
}
function mistakeAdd_(d, u) {
  req_(d.resident, 'اسم المقيم'); req_(d.type, 'نوع الغلط');
  var dt = String(d.date || today_()).trim(), t = parseDate_(dt);
  if (!t) throw new Error('التاريخ مش مفهوم');
  if (t > parseDate_(today_())) throw new Error('التاريخ ما بصير يكون بالمستقبل');
  var id = 'm' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
  mistakeSheet_().appendRow([id, longDate_(dt), String(d.resident).trim(), String(d.patient || '').trim(), String(d.type).trim(), String(d.details || '').trim(), u.name, now_()]);
  log_(u, 'mistake', String(d.patient || ''), d.resident + ': ' + d.type + (d.details ? ' (' + d.details + ')' : ''));
  return { id: id };
}
function mistakeDel_(d, u) {
  var sh = mistakeSheet_(), x = mistakeRows_().filter(function (r) { return r.id === d.id; })[0];
  if (!x) throw new Error('الغلط مش موجود');
  sh.deleteRow(x.row);
  log_(u, 'mistake deleted', x.patient, x.resident + ': ' + x.type + ' ' + x.date);
  return true;
}

/* ------------------------------------------------------------------- meta */

function metaAll_() {
  var out = {};
  rows_(CFG.META).forEach(function (x) { try { out[x.patient] = JSON.parse(x.json); } catch (e) {} });
  return out;
}
function metaGet_(id) { return metaAll_()[id] || {}; }
function metaSet_(id, obj) {
  var sh = sheet_(CFG.META), vals = sh.getDataRange().getValues();
  for (var i = 1; i < vals.length; i++) if (vals[i][0] === id) { sh.getRange(i + 1, 2, 1, 2).setValues([[JSON.stringify(obj), now_()]]); return; }
  sh.appendRow([id, JSON.stringify(obj), now_()]);
}

/* ---------------------------------------------------------------- helpers */

function findRow_(id, soft) {
  var data = readInpatient_();
  var p = data.rows.filter(function (x) { return x.type === 'patient' && x.id === id; })[0];
  if (!p) { if (soft) return null; throw new Error('المريض مش موجود بالـ INPATIENT (يمكن انتقل أو انحذف). حدّث الصفحة.'); }
  return { sh: data.sh, row: p.row, section: p.section, sub: p.sub, cells: p.cells, name: p.cells[0] };
}

function findByName_(name) {
  var data = readInpatient_();
  var p = data.rows.filter(function (x) { return x.type === 'patient' && norm_(x.cells[0]) === norm_(name); })[0];
  return p ? { sh: data.sh, row: p.row } : null;
}

function locked_(fn) {
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try { return fn(); } finally { SpreadsheetApp.flush(); lock.releaseLock(); }
}

function log_(u, action, patient, details) {
  try { sheet_(CFG.LOG).appendRow([now_(), u.name, action, patient || '', String(details || '').slice(0, 500)]); } catch (e) {}
}

function rows_(tab) {
  var sh = sheet_(tab), vals = sh.getDataRange().getValues();
  var h = vals[0];
  return vals.slice(1).filter(function (r) { return String(r[0]) !== ''; }).map(function (r) {
    var o = {}; h.forEach(function (k, i) { o[k] = r[i] instanceof Date ? Utilities.formatDate(r[i], CFG.TZ, 'dd/MM/yyyy HH:mm') : r[i]; }); return o;
  });
}

function ss_() { return SpreadsheetApp.openById(CFG.SHEET_ID); }
function sheet_(name) { var s = ss_().getSheetByName(name); if (!s) throw new Error('missing tab ' + name + ' (run setup)'); return s; }
function lastDataRow_(sh) {
  var last = sh.getLastRow();
  if (last < 2) return last;
  var a = sh.getRange(1, 1, last, 1).getDisplayValues();
  var j = sh.getRange(1, D.HX, last, 1).getDisplayValues();
  for (var i = last - 1; i >= 0; i--) if (String(a[i][0]).trim() || String(j[i][0]).trim()) return i + 1;
  return 1;
}
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function dxCoded_(v) { return /\[ICD-10 [A-Z][0-9][0-9A-Z.]*( \| ICD-9 [^\]]+)?\]/.test(String(v || '')); }
function req_(v, label) { if (v === undefined || v === null || !String(v).trim()) throw new Error('حقل إجباري ناقص: ' + label); return v; }
function newId_() { return 'p' + Date.now().toString(36) + Math.floor(Math.random() * 46656).toString(36); }
function now_() { return Utilities.formatDate(new Date(), CFG.TZ, 'dd/MM/yyyy HH:mm'); }
function today_() { return Utilities.formatDate(new Date(), CFG.TZ, 'dd/MM/yyyy'); }
function norm_(s) {
  return String(s || '').replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ').trim();
}
function parseDate_(s) {
  var m = String(s || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (!m) return null;
  var d = Number(m[1]), mo = Number(m[2]);
  if (mo > 12 && d <= 12) { var t = d; d = mo; mo = t; }   // written month/day by mistake
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  return new Date(Number(m[3]), mo - 1, d).getTime();
}
function dateInText_(s) { var m = String(s).match(/(\d{1,2})\/(\d{1,2})(\/\d{2,4})?/); return m ? m[0] : ''; }
function longDate_(s) {
  var m = String(s || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (!m) { var t = String(s).match(/(\d{4})-(\d{2})-(\d{2})/); if (t) return Number(t[3]) + '/' + Number(t[2]) + '/' + t[1]; return String(s); }
  return Number(m[1]) + '/' + Number(m[2]) + '/' + m[3];
}
function shortDate_(s) { var l = longDate_(s).split('/'); return l.length === 3 ? l[0] + '/' + l[1] : l.join('/'); }
function mdyToDmy_(s) { var m = String(s).match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/); return m ? Number(m[2]) + '/' + Number(m[1]) + '/' + m[3] : s; }
