const assert = require('assert');
const { makeContext } = require('./gas-mock');
const fixture = require('./fixture');
const SID = '1JDBEK-KFGjJabPP5Y7uaOzqPgYiFzhzZWOVhC7GB-jc', WID = '1corSLoDreNjQKyKrK0ofG5DxmvOtdPFL8gl-Rvl9xuc';
// Friday 11/12/2026 07:00 Hebron (before the meeting ends)
const g = makeContext(fixture, { now: new Date('2026-12-11T05:00:00Z') });
const IN = () => g.__books[SID].sheets['INPATIENT'].data;
const col = (r, c) => (r[c - 1] ?? '');
const names = () => IN().map(r => r[0]);
let n = 0; const t = (name, fn) => { fn(); n++; console.log('✓', name); };

const msg = g.setup(); const code = msg.split(': ')[1];
t('setup creates admin code', () => assert(/^[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(code)));
t('wrong code rejected', () => assert.equal(g.call('login', { code: 'XXXX-YYYY' }).ok, false));
const L = g.call('login', { code: code.toLowerCase().replace('-', '') });
t('login (case/dash insensitive)', () => assert(L.ok && L.me.role === 'admin'));
const T = L.token;
const call = (a, d) => { const r = g.call(a, d, T); if (!r.ok) throw new Error(a + ': ' + r.error); return r.data; };
const fail = (a, d) => { const r = g.call(a, d, T); assert.equal(r.ok, false, a + ' should fail'); return r.error; };
t('bad token rejected', () => assert.equal(g.call('ward', {}, T + 'x').error, 'auth'));

let W = call('ward');
t('ward reads sections', () => {
  const by = s => W.patients.filter(p => p.section === s).map(p => p.cells[0]);
  assert.deepEqual(by('new'), ['سامي خليل النجار', 'ليلى أحمد عيسى']);
  assert.equal(by('dept').length, 2); assert.equal(by('wafd').length, 3); assert.equal(by('trach').length, 1);
  assert.equal(W.patients.find(p => p.cells[0] === 'هبة نمر سالم').sub, 'عمليات الجمعة 11/12');
  assert(W.patients.every(p => p.id));
});
t('opDone detected from resident Day 0 note', () => assert.equal(W.patients.find(p => p.cells[0] === 'هبة نمر سالم').opDone, '11/12/2026'));
t('no rollover before 9:30 / same day', () => assert(names().includes('سامي خليل النجار') && names().indexOf('سامي خليل النجار') < names().indexOf('حالات القسم')));

// admission: mandatory fields
t('admit refuses missing age', () => assert(/العمر/.test(fail('admit', { name: 'x', dx: 'y', meds: 'z', ward: 'w', plan: 'p' }))));
t('admit refuses free-text diagnosis', () => assert(/المعتمدة/.test(fail('admit', { name: 'x', age: '3', dx: 'Epistaxis', nid: '1', mobile: '1', meds: 'z', ward: 'w', plan: 'p' }))));
t('admit refuses missing ID / mobile', () => assert(/الهوية|الجوال/.test(fail('admit', { name: 'x', age: '3', dx: 'Epistaxis [ICD-10 R04.0]', meds: 'z', ward: 'w', plan: 'p' }))));
t('admit refuses missing meds', () => assert(/العلاج/.test(fail('admit', { name: 'x', age: '3', dx: 'y', ward: 'w', plan: 'p' }))));
const a1 = call('admit', { name: 'طارق سمير', age: '40', gender: 'Male', dx: 'Epistaxis [ICD-10 R04.0]', nid: '400000001', mobile: '0599000001', meds: 'Tranexamic acid\nAcamol', ward: 'جراحة رجال', plan: 'Nasal packing, CBC', labs: 'Hb 11' });
t('admit adds under دخول جديد with formatted cols', () => {
  const r = IN().find(r => r[0] === 'طارق سمير');
  assert.equal(col(r, 13), '- Tranexamic acid\n- Acamol');
  assert(col(r, 12).startsWith('MAIN PLAN: Nasal packing'));
  assert(col(r, 10).endsWith('Labs: Hb 11.'));
  assert.equal(col(r, 7), '11/12/2026'); assert.equal(col(r, 14), 'د. عبد الهادي صيام');
  assert(names().indexOf('طارق سمير') < names().indexOf('حالات القسم'));
});
const a2 = call('admit', { name: 'سلمى عادل', age: '6', dx: 'Adenotonsillar hypertrophy [ICD-10 J35.3]', nid: '400000002', mobile: '0599000002', meds: 'Acamol', ward: 'أطفال', plan: 'Adenotonsillectomy', section: 'ops', opDate: '12/12/2026', opName: 'Adenotonsillectomy' });
t('surgery admission replaces placeholder', () => {
  assert(!names().includes('لا يوجد حالات عمليات'));
  const i = names().indexOf('حالات العمليات'); assert.equal(names()[i + 1], 'سلمى عادل');
});
t('surgery admission needs op date', () => assert(/تاريخ العملية/.test(fail('admit', { name: 'x', age: '3', dx: 'Epistaxis [ICD-10 R04.0]', nid: '1', mobile: '1', meds: 'z', ward: 'w', plan: 'p', section: 'ops' }))));

// note
call('note', { id: a1.id, text: '1st day of admission. No more bleeding.', planUpdate: 'Remove packs tomorrow' });
t('note prepended + rich text styles', () => {
  const sh = g.__books[SID].sheets['INPATIENT']; const r = IN().findIndex(r => r[0] === 'طارق سمير') + 1;
  assert(sh.data[r - 1][10].startsWith('11/12/2026  1st day of admission'));
  assert(/\n11\/12: Remove packs tomorrow$/.test(sh.data[r - 1][11]));
  t('note refuses a future date', () => assert(/المستقبل/.test(fail('note', { id: a1.id, date: '12/12/2026', text: 'x' }))));
  call('note', { id: a1.id, date: '11/12/2026', text: '2nd day.' });
  const k = sh.data[r - 1][10]; assert(k.startsWith('11/12/2026  2nd day.\n\n11/12/2026  1st'));
  assert(sh.rich[r + ',11'].styles.length >= 3);
});

// discharge blocked when operation pending
t('discharge blocked for surgery case without op', () => assert.equal(fail('discharge', { hadOp: false, id: a2.id, date: '11/12/2026', outcome: 'Improved', biopsy: false }), 'NEEDS_OPERATION'));
t('discharge needs outcome', () => assert(/Outcome/.test(fail('discharge', { hadOp: false, id: a1.id, date: '11/12/2026', biopsy: false }))));
t('discharge needs biopsy answer', () => assert(/Biopsy/.test(fail('discharge', { hadOp: false, id: a1.id, date: '11/12/2026', outcome: 'Improved' }))));
t('discharge refuses future date', () => assert(/المستقبل/.test(fail('discharge', { hadOp: false, id: a1.id, date: '20/12/2026', outcome: 'Improved', biopsy: false }))));
t('referred needs destination', () => assert(/لوين/.test(fail('discharge', { hadOp: false, id: a1.id, date: '11/12/2026', outcome: 'Referred', biopsy: false }))));

// operation
g.__setNow(new Date('2026-12-12T12:00:00Z'));
t('operation needs biopsy answer', () => assert(/Biopsy/.test(fail('operation', { id: a2.id, date: '12/12/2026', surgeon: 'Dr. X', procedures: ['Adenotonsillectomy'] }))));
call('operation', { id: a2.id, date: '12/12/2026', surgeon: 'د. فاطمة', assistant: 'د. محمد', procedures: ['Adenoidectomy', 'Tonsillectomy'], biopsy: true, specimen: 'Tonsils' });
t('operation writes O, K, biopsy list', () => {
  const r = IN().find(r => r[0] === 'سلمى عادل');
  assert(/12\/12 Done: Adenoidectomy, Tonsillectomy\. Surgeon: د\. فاطمة, assistant: د\. محمد\./.test(col(r, 15)));
  assert(col(r, 11).startsWith('12/12/2026  Day 0 post Adenoidectomy, Tonsillectomy.'));
  assert(/Tonsils \(Pending\)/.test(col(r, 18)));
  const bx = g.__books[SID].sheets['PENDING BIOPSY'].data; assert.equal(bx[bx.length - 1][0], 'سلمى عادل'); assert.equal(bx[bx.length - 1][8], 'Pending');
});
call('operation', { id: W.patients.find(p => p.cells[0] === 'علاء محمد درويش').id, date: '11/12/2026', surgeon: 'Dr. Shihab', procedures: ['Bilateral FESS', 'Concha bullosa trimming'], biopsy: false });
{ const tr = call('admit', { name: 'عبد الله تجربة', age: '11', dx: 'Fracture of cervical spine [ICD-10 S12.9]', nid: '400000077', mobile: '0599000077', meds: 'x', ward: 'ICU', plan: 'Tracheostomy', section: 'new' });
  call('operation', { id: tr.id, date: '12/12/2026', surgeon: 'د. عبد الهادي صيام', procedures: ['Tracheostomy (ICD-9 31.1)'], biopsy: false });
  t('recording a tracheostomy moves the case under Tracheostomy cases', () => { const n = names(); assert(n.indexOf('عبد الله تجربة') > n.indexOf('Tracheostomy cases')); });
  // 29/12: the same op saved again a minute later with a corrected list replaces the first record
  call('operation', { id: tr.id, date: '12/12/2026', surgeon: 'د. سامح', assistant: 'د. البراء', procedures: ['Tracheostomy (ICD-9 31.1)', 'DL'], biopsy: false });
  t('a corrected op record replaces the earlier one (no double line, no double Day 0 note)', () => {
    const r = IN().find(r => r[0] === 'عبد الله تجربة');
    assert.equal(String(r[14]).split('\n').filter(l => /Done:/.test(l)).length, 1); assert.match(r[14], /DL\. Surgeon: د\. سامح/);
    assert.equal(g.splitNotes_(r[10]).filter(n => /Day 0 post/.test(n)).length, 1); assert.match(r[10], /Day 0 post Tracheostomy, DL/);
  }); }
t('waitlist marked Done with M/D/Y date', () => {
  const wl = g.__books[WID].sheets['Form Responses 1'].data; const r = wl.find(r => r[1] === 'علاء محمد درويش');
  assert.equal(r[10], 'Done'); assert.equal(r[11], '12/11/2026');
});

// rollover on Saturday 12/12 09:40
g.__setNow(new Date('2026-12-12T07:40:00Z'));
W = call('ward');
t('rollover after meeting: new admissions (<today) -> dept; operated stay in their section until discharge', () => {
  const by = s => W.patients.filter(p => p.section === s).map(p => p.cells[0]);
  assert.deepEqual(by('new'), []);
  assert(by('dept').includes('سامي خليل النجار') && by('dept').includes('طارق سمير'));
  assert(by('wafd').includes('هبة نمر سالم') && by('wafd').includes('علاء محمد درويش'), 'operated wafd stay');
  assert(!by('dept').includes('هبة نمر سالم'));
  assert(by('ops').includes('سلمى عادل'));
  assert(by('wafd').includes('رنا يوسف عابد'));
  assert(names().includes('لا يوجد دخول جديد'));
  assert(names().includes('عمليات الجمعة 11/12'), 'sub-header kept while it has patients');
});

// discharge with past date -> DB
const dbLen = g.__books[SID].sheets['ENT DATABASE'].getLastRow();
const DBsh = g.__books[SID].sheets['ENT DATABASE'];
DBsh.colRules = { 5: ['MALE', 'FEMALE'], 6: ['MSW', 'FSW', 'FIELD HOSP', 'MEDICAL A', 'MEDICAL B', 'ICU CENTRAL', 'ICU INTERMEDIATE', 'MSF'] };
const D1 = call('discharge', { hadOp: false, id: a1.id, date: '11/12/2026', outcome: 'Improved', biopsy: false, category: 'Epistaxis' });
t('discharge moves to DB mapped columns + removed from INPATIENT', () => {
  const db = g.__books[SID].sheets['ENT DATABASE'].data; const r = db[D1.dbRow - 1];
  assert.equal(D1.dbRow, dbLen + 1); assert.equal(r[0], 'طارق سمير'); assert.equal(r[13], 'Epistaxis [ICD-10 R04.0]');
  assert.equal(r[23], '11/12/2026'); assert.equal(r[26], 'Improved'); assert.equal(r[27], 'Epistaxis'); assert.equal(r[29], 'No');
  assert(r[20].startsWith('11/12/2026  2nd day.')); assert(r[19].includes('Medications:\n- Tranexamic acid'));
  assert(!names().includes('طارق سمير'));
});
const prev = call('discharge', { hadOp: false, id: W.patients.find(p => p.cells[0] === 'هبة نمر سالم').id, date: '12/12/2026', outcome: 'Referred', referredTo: 'Pediatric surgery', biopsy: false, finalDx: 'Chronic rhinosinusitis with nasal polyps (Bilateral) [ICD-10 J33.9]' });
t('final diagnosis replaces admission dx in archive, admission dx kept in notes', () => { const r = g.__books[SID].sheets['ENT DATABASE'].data[prev.dbRow - 1]; assert.match(r[13], /^Chronic rhinosinusitis with nasal polyps \(Bilateral\) \[ICD-10 J33.9/); assert.match(r[25], /Admission diagnosis: Nasal polyps/); });
t('discharge returns previous admissions', () => assert(prev.previous.length >= 1));
t('archive fits DB dropdowns (gender MALE, ward MSW)', () => {
  const r = DBsh.data[D1.dbRow - 1]; assert.equal(r[4], 'MALE'); assert.equal(r[5], 'MSW'); assert.equal(r[0], 'طارق سمير'); assert(r[22]);
});
t('ops case discharge allowed after op', () => assert(call('discharge', { hadOp: false, id: a2.id, date: '12/12/2026', outcome: 'Improved', disTo: 'Home' })));

// biopsy result
const bl = call('biopsies');
const sal = bl.find(b => b.name === 'سلمى عادل');
call('biopsyResult', { row: sal.row, name: sal.name, result: 'Reactive lymphoid hyperplasia', date: '20/12/2026' });
t('biopsy result recorded and copied to DB', () => {
  const b2 = call('biopsies').find(b => b.name === 'سلمى عادل'); assert.equal(b2.status, 'Result received');
  const db = g.__books[SID].sheets['ENT DATABASE'].data; const r = db.find(r => r[0] === 'سلمى عادل');
  assert(/Histopathology \(Tonsils\): Reactive/.test(r[17]));
});

// images
const im = call('uploadImage', { patient: a2.id, data: 'data:image/jpeg;base64,' + Buffer.from('hello').toString('base64'), caption: 'CT' });

{
  const big = Buffer.alloc(7 * 1024 * 1024 + 123, 7); big[0] = 1; big[big.length - 1] = 9;
  const CH = 3 * 1024 * 1024, parts = Math.ceil(big.length / CH);
  for (let i = 0; i < parts; i++) call('uploadPart', { uid: 'vidtest01', i, data: big.slice(i * CH, (i + 1) * CH).toString('base64') });
  const v = call('uploadImage', { patient: a2.id, uid: 'vidtest01', parts, mime: 'video/mp4', caption: 'Endoscopy' });
  t('video upload in parts is joined and stored as video', () => assert(v.video && v.id));
  const p0 = call('image', { id: v.id, part: 0 });
  t('video comes back in parts', () => { assert.equal(p0.parts, 3); assert.equal(p0.mime, 'video/mp4'); });
  const back = Buffer.concat([0, 1, 2].map(k => Buffer.from(call('image', { id: v.id, part: k }).data, 'base64')));
  t('video bytes intact', () => { assert.equal(back.length, big.length); assert.equal(back[0], 1); assert.equal(back[back.length - 1], 9); });
  t('upload refuses a missing part', () => assert.match(g.call('uploadImage', { patient: a2.id, uid: 'nopartsxx', parts: 2, mime: 'video/mp4' }, T).error, /ما كمل/));
}t('image upload + fetch', () => assert(call('image', { id: im.id }).data.endsWith(Buffer.from('hello').toString('base64'))));

// database, lists, tasks, users
const DBD = call('database');
t('database returns rows with keys', () => assert(DBD.rows.length > 40 && DBD.rows.every(r => r.key)));
const e1 = DBD.rows[3];
call('dbEdit', { row: e1.row, name: e1.c[0], fields: { category: 'Research: CRS' } });
call('listAdd', { list: 'CRS study', items: [{ key: e1.key, name: e1.c[0] }] });
t('db edit + research list', () => { const d2 = call('database'); assert.equal(d2.rows[3].c[27], 'Research: CRS'); assert.equal(d2.lists.length, 1); });
const tk = call('taskAdd', { patient: W.patients[0].id, name: 'x', text: 'Repeat CBC', assignee: 'د. محمد' });
call('taskDone', { id: tk.id });
t('tasks', () => assert.equal(call('ward').tasks.length, 0));
const nu = call('userAdd', { name: 'د. محمد', role: 'resident' });
const L2 = g.call('login', { code: nu.code });
t('resident login + cannot manage users', () => { assert(L2.ok); assert.equal(g.call('users', {}, L2.token).ok, false); });
const uid = call('users').find(u => u.name === 'د. محمد').id;
call('userActive', { id: uid, active: false });
t('disabled user token stops working', () => { assert.equal(g.call('ward', {}, L2.token).error, 'auth'); assert.equal(g.call('login', { code: nu.code }).ok, false); });
t('audit log written', () => assert(call('log').length > 10));
t('waitlist read with D/M dates', () => { const w = call('waitlist'); assert.equal(w.find(x => x.name === 'هبة نمر سالم').date, '11/12/2026'); });


// archive safety: backup + integrity restore
{
  const dbs = g.__books[SID].sheets['ENT DATABASE'];
  const bk = g.__books[SID].sheets['APP_BACKUP'];
  t('discharge writes a full backup row', () => assert(bk && bk.data.length >= 2));
  const row = D1.dbRow, before = dbs.data[row - 1].slice();
  for (let i = 2; i < 30; i++) if (i !== 3 && i !== 21) dbs.data[row - 1][i] = '';   // wipe like the 12/12 incident
  const fixed = g.archiveIntegrity_();
  t('integrity check refills wiped archive cells', () => {
    assert(fixed.length >= 1);
    assert.equal(dbs.data[row - 1][13], before[13]); assert.equal(dbs.data[row - 1][28], before[28]);
  });
}
// postpone with a new date (Saturday 12/12)
{
  const rana = call('ward').patients.find(p => p.cells[0] === 'رنا يوسف عابد');
  t('cancel with future date rejected', () => assert.match(g.call('operation', { id: rana.id, cancelled: true, reason: 'TIME', date: '13/12/2026' }, T).error, /بالمستقبل/));
  call('operation', { id: rana.id, cancelled: true, reason: 'TIME', date: '12/12/2026', newDate: '15/12/2026' });
  const r2 = call('ward').patients.find(p => p.id === rana.id);
  t('postpone moves MAIN PLAN date + dated update', () => {
    const plan = r2.cells[11];
    assert.match(plan.split('\n')[0], /^MAIN PLAN: FESS 15\/12/);
    assert.match(plan, /12\/12: Postponed \(TIME\); rescheduled to 15\/12\./);
    assert.equal(r2.meta.opPlanned.date, '15/12/2026');
  });
  t('postponed to a new date: the operation is still due (not cancelled), history kept', () => { assert(r2.needsOp); assert(!r2.meta.opCancelled); assert.equal(r2.meta.opPostponed.length, 1); });
  t('postponed case is not marked Done on the waitlist', () => assert(!g.__books[WID].sheets['Form Responses 1'].data.some(r => r[1] === 'رنا يوسف عابد' && /done/i.test(r[10]))));
  t('op date before admission rejected', () => assert.match(g.call('operation', { id: rana.id, procedures: ['Bilateral FESS'], date: '11/11/2026', surgeon: 'Dr. X', biopsy: false }, T).error, /قبل تاريخ الدخول/));
  t('op date in future rejected', () => assert.match(g.call('operation', { id: rana.id, procedures: ['Bilateral FESS'], date: '20/12/2026', surgeon: 'Dr. X', biopsy: false }, T).error, /بالمستقبل/));
}

// ---- resident scenarios (12/12 evening audit)
{
  const nm = () => names();
  t('postponed wafd case moves under its new day sub-header', () => {
    const i = nm().indexOf('عمليات الثلاثاء 15/12'); assert(i > 0, 'sub created'); assert.equal(nm()[i + 1], 'رنا يوسف عابد');
  });
  const base = { age: '30', dx: 'Epistaxis [ICD-10 R04.0]', meds: 'Acamol', ward: 'جراحة ميداني', plan: 'FESS', section: 'wafd' };
  const inSh = g.__books[SID].sheets['INPATIENT'];
  inSh.colRules = { 5: ['MALE', 'FEMALE'], 6: ['MSW', 'FSW', 'FIELD HOSP', 'MEDICAL A', 'MEDICAL B', 'ICU CENTRAL', 'ICU INTERMEDIATE', 'MSF'] };
  const w1 = call('admit', Object.assign({}, base, { name: 'سامي وليد حسن', gender: 'Male', nid: '401234567', mobile: '0599111222 / 0567111222', opDate: '13/12/2026', opName: 'FESS' }));
  t('new wafd day sub-header created in date order', () => {
    const a = nm().indexOf('عمليات الأحد 13/12'), b = nm().indexOf('عمليات الثلاثاء 15/12');
    assert(a > 0 && a < b); assert.equal(nm()[a + 1], 'سامي وليد حسن');
  });
  t('admission fits INPATIENT dropdowns (MALE, FIELD HOSP)', () => { const r = IN().find(r => r[0] === 'سامي وليد حسن'); assert.equal(r[4], 'MALE'); assert.equal(r[5], 'FIELD HOSP'); });
  call('admit', Object.assign({}, base, { name: 'هالة سمير', nid: '401234568', mobile: '0599111223', opDate: '13/12/2026', opName: 'FESS' }));
  t('second case same day goes under the same sub-header', () => { const a = nm().indexOf('عمليات الأحد 13/12'); assert.deepEqual(nm().slice(a + 1, a + 3), ['سامي وليد حسن', 'هالة سمير']); });
  t('same patient cannot be admitted twice', () => assert.match(g.call('admit', Object.assign({}, base, { name: 'سامي  وليد حسن', nid: '401234567', mobile: '0599111222', opDate: '13/12/2026' }), T).error, /موجود بالقسم/));
  t('ID must be 9 digits', () => assert.match(g.call('admit', Object.assign({}, base, { name: 'x y', nid: '12345', mobile: '0599111222', opDate: '13/12/2026' }), T).error, /9 أرقام/));
  t('mobile must be a phone number', () => assert.match(g.call('admit', Object.assign({}, base, { name: 'x y', nid: '402222222', mobile: 'لا يوجد', opDate: '13/12/2026' }), T).error, /الجوال/));
  t('admission date cannot be in the future (department case)', () => assert.match(g.call('admit', Object.assign({}, base, { section: 'new', name: 'x y', nid: '402222222', mobile: '0599111222', doa: '20/12/2026' }), T).error, /المستقبل/));
  t('surgery case can be registered for a future admission', () => assert(g.call('admit', Object.assign({}, base, { name: 'قادم بكرة', nid: '402222223', mobile: '0599111224', doa: '13/12/2026', opDate: '13/12/2026', opName: 'FESS' }), T).ok));
  t('op date before admission refused at admit', () => assert.match(g.call('admit', Object.assign({}, base, { name: 'x y', nid: '402222222', mobile: '0599111222', doa: '12/12/2026', opDate: '10/12/2026' }), T).error, /قبل تاريخ الدخول/));
  const rowOf = () => IN().find(r => r[0] === 'سامي وليد حسن');
  call('note', { id: w1.id, text: 'Same note twice.' }); call('note', { id: w1.id, text: 'Same note twice.' });
  t('double tap saves a note once', () => assert.equal(rowOf()[10].split('Same note twice.').length - 1, 1));
  t('edit gender fits dropdown', () => { call('edit', { id: w1.id, fields: { gender: 'female' } }); assert.equal(rowOf()[4], 'FEMALE'); });
  t('edit refuses a bad ID', () => assert.match(g.call('edit', { id: w1.id, fields: { nid: '12' } }, T).error, /9 أرقام/));
  t('technical errors become clear Arabic', () => {
    assert.match(g.friendlyError_('Lock timeout: another process was holding the lock for too long.'), /بنفس اللحظة/);
    assert.match(g.friendlyError_('The data you entered in cell E940 violates the data validation rules set on this cell.'), /عمود E/);
    assert.match(g.friendlyError_('Service invoked too many times for one day'), /جوجل مشغول/);
  });
}

{
  const pid = call('ward').patients.find(p => p.cells[0] === 'سامي وليد حسن').id;
  const k0 = () => IN().find(r => r[0] === 'سامي وليد حسن')[10];
  const first = k0().split(/\n\s*\n/)[0];
  call('noteEdit', { id: pid, index: 0, old: first, text: first.replace('Same note twice.', 'Corrected note.') });
  t('note edit replaces the note in place', () => { assert(k0().startsWith('12/12/2026  Corrected note.')); assert(!/Same note twice/.test(k0())); });
  t('note edit refuses a stale copy', () => assert.match(g.call('noteEdit', { id: pid, index: 0, old: first, text: 'x' }, T).error, /تغيّرت/));
  const now = k0().split(/\n\s*\n/)[0];
  call('noteEdit', { id: pid, index: 0, old: now, text: 'Date removed by mistake.' });
  t('note edit keeps the date', () => assert(k0().startsWith('12/12/2026  Date removed by mistake.')));
  t('note edit refuses turning a note into another day', () => { const n = k0().split(/\n\s*\n/)[0]; assert.match(g.call('noteEdit', { id: pid, index: 0, old: n, text: n.replace('12/12/2026', '13/12/2026') }, T).error, /ما بيغيّر تاريخها/); });
  call('note', { id: pid, date: '10/12/2026', text: 'Late note for an older day.' });
  t('a late note goes in its date place, not on top', () => { const ns = k0().split(/\n\s*\n/); assert(ns[0].startsWith('12/12/2026')); assert(ns.some(n => n.startsWith('10/12/2026  Late note'))); });
}

{
  const nm = 'سامي وليد حسن';
  const pid = call('ward').patients.find(p => p.cells[0] === nm).id;
  const row = () => IN().find(r => r[0] === nm);
  const n0 = () => row()[10].split(/\n\s*\n/)[0];
  call('noteEdit', { id: pid, index: 0, old: n0(), text: '12/12/2026  Stable, afebrile. Labs: WBC 9, Hb 12. CT sinus: pansinusitis.' });
  call('moveText', { id: pid, index: 0, old: n0(), part: 'Labs: WBC 9, Hb 12.', to: 'labs' });
  t('move text: labs go to LABS with the note date', () => { assert(/12\/12: Labs: WBC 9, Hb 12\./.test(row()[15])); assert(!/WBC 9/.test(row()[10])); });
  call('moveText', { id: pid, index: 0, old: n0(), part: 'CT sinus:  pansinusitis.', to: 'imaging' });
  t('move text: CT goes to IMAGING (spacing tolerated)', () => { assert(/12\/12: CT sinus: pansinusitis\./.test(row()[16])); assert.equal(n0(), '12/12/2026  Stable, afebrile.'); });
  t('move text refuses text not in the note', () => assert.match(g.call('moveText', { id: pid, index: 0, old: n0(), part: 'nothing here', to: 'labs' }, T).error, /مش موجود/));
  t('move text refuses a stale note', () => assert.match(g.call('moveText', { id: pid, index: 0, old: 'old copy', part: 'Stable', to: 'labs' }, T).error, /تغيّرت/));
  call('noteEdit', { id: pid, index: 0, old: n0(), text: '12/12/2026  Stable, afebrile. Started Augmentin 1g bid, Otrivin. Culture sent.' });
  call('moveText', { id: pid, index: 0, old: n0(), moves: [{ part: 'Started Augmentin 1g bid, Otrivin.', to: 'meds' }, { part: 'Culture sent.', to: 'culture' }] });
  t('move text: several parts at once (meds as lines, culture dated)', () => { assert(/- Started Augmentin 1g bid\n- Otrivin\./.test(row()[12])); assert(/12\/12: Culture sent\./.test(row()[19])); assert.equal(n0(), '12/12/2026  Stable, afebrile.'); });
  const before = row()[10].split(/\n\s*\n/).length;
  call('moveText', { id: pid, index: 0, old: n0(), part: 'Stable, afebrile.', to: 'surg' });
  t('move text: a note left with only its date is removed', () => assert.equal(row()[10] ? row()[10].split(/\n\s*\n/).length : 0, before - 1));
}

{
  const pid = call('ward').patients.find(p => p.cells[0] === 'هالة سمير').id;
  call('moveSection', { id: pid, to: 'dept' }); call('plan', { id: pid, main: 'Medical management, IV antibiotics' });
  t('discharge asks whether an operation was done', () => assert.match(g.call('discharge', { id: pid, date: '12/12/2026', outcome: 'Improved', biopsy: false }, T).error, /انعملت عملية/));
  t('answer yes without an op record is blocked', () => assert.equal(g.call('discharge', { id: pid, date: '12/12/2026', outcome: 'Improved', biopsy: false, hadOp: true }, T).error, 'NEEDS_OPERATION'));
  call('operation', { id: pid, date: '12/12/2026', surgeon: 'Dr. X', procedures: ['Bilateral FESS'], biopsy: false });
  t('after the op is recorded discharge goes straight through', () => assert(call('discharge', { id: pid, date: '12/12/2026', outcome: 'Improved', hadOp: true })));
}

{
  const wl = () => g.__books[WID].sheets['Form Responses 1'].data;
  call('wlAdd', { name: 'شام أحمد ماجد', age: '8', nid: '409111111', mobile: '0599333444', dx: 'Nasal polyps', surgery: 'FESS', surgeon: 'Dr. Ammar', date: '14/12/2026', wafd: true });
  const row = () => wl().findIndex(r => r[1] === 'شام أحمد ماجد') + 1;
  t('booking adds a scheduled waitlist row', () => { const r = wl()[row() - 1]; assert.equal(r[11], '12/14/2026'); assert.match(r[12], /^✔ Scheduled 14\/12 - Dr\. Ammar \(وفد\)/); });
  t('booking the same patient twice is refused', () => assert.match(g.call('wlAdd', { name: 'شام احمد ماجد', mobile: '0599333444', dx: 'x', surgery: 'y' }, T).error, /موجود أصلاً/));
  call('wlAction', { action: 'reschedule', row: row(), name: 'شام أحمد ماجد', newDate: '20/12/2026', reason: 'fever' });
  t('reschedule moves the date and the ✔ Scheduled tag', () => { const r = wl()[row() - 1]; assert.equal(r[11], '12/20/2026'); assert.match(r[12], /^✔ Scheduled 20\/12/); assert.match(r[12], /Rescheduled 14\/12 → 20\/12 \(fever\)/); });
  call('wlAction', { action: 'unschedule', row: row(), name: 'شام أحمد ماجد', reason: 'no beds' });
  t('cancelled appointment stays on the list, flagged priority for وفد', () => { const r = wl()[row() - 1]; assert.equal(r[11], ''); assert.equal(r[10], ''); assert.match(r[12], /^⚠ PRIORITY next وفد - postponed/); assert(!/✔ Scheduled/.test(r[12])); });
  // a new Google Form answer shifts rows: the action must still hit the right patient
  wl().splice(1, 0, ['x', 'مريض جديد من الفورم', '', '', '', '', '', '', '', '', '', '', '']);
  call('wlAction', { action: 'remove', row: row() - 1, name: 'شام أحمد ماجد', reason: 'family refused', refused: true });
  t('remove finds the patient even after rows shifted', () => { const r = wl()[row() - 1]; assert.equal(r[10], 'Refused'); assert.equal(wl()[1][10], ''); });
  t('refused patient no longer shows on the waitlist', () => assert(!call('waitlist').some(w => w.name === 'شام أحمد ماجد' && w.status !== 'closed')));
}

{
  g.__setNow(new Date('2026-12-12T18:00:00Z'));   // Saturday evening 12/12
  const rep = call('syncWafd', {});
  const wl = g.__books[WID].sheets['Form Responses 1'].data;
  t('وفد sync: tomorrow\'s case is put under its day in INPATIENT, flagged incomplete', () => {
    const i = names().indexOf('عمليات الأحد 13/12'); assert(i > 0); assert(names().slice(i + 1, i + 6).includes('وليد سامي جبر'));
    const p = call('ward').patients.find(x => x.cells[0] === 'وليد سامي جبر'); assert(p.meta.autoAdded); assert.equal(p.cells[7], '411111111'); assert.match(p.cells[11], /^MAIN PLAN: FESS 13\/12 \(Dr\. Shihab\)/);
  });
  t('وفد sync: a case 8 days away is not put in INPATIENT yet but is on the waitlist', () => {
    assert(!names().includes('منى عادل'));
    const r = wl.find(r => r[1] === 'منى عادل'); assert.equal(r[11], '12/20/2026'); assert.match(r[12], /✔ Scheduled 20\/12 - Dr\. Shihab \(وفد\)/);
  });
  t('وفد sync: operated case marked Done on the waitlist', () => { const r = wl.find(r => r[1] === 'علاء محمد درويش'); assert.equal(r[10], 'Done'); });
  t('وفد sync: a second run changes nothing', () => { const r2 = call('syncWafd', {}); assert.equal(r2.admitted.length + r2.moved.length + r2.waitlist.length + r2.done.length, 0); });
  // Dr. Zaqout moves وليد to Monday 14/12
  g.__books['1qyRXYDBbUGDb0pNK8HuHfV-LFnTEM7O65Id8wVgUk2A'].sheets['حالات الوفد'].data[4][1] = '14/12/2026';
  const r3 = call('syncWafd', {});
  t('وفد sync: a postponed case moves under its new day', () => {
    assert.equal(r3.moved.length, 1); const i = names().indexOf('عمليات الاثنين 14/12'); assert(i > 0); assert.equal(names()[i + 1], 'وليد سامي جبر');
    const r = wl.find(r => r[1] === 'وليد سامي جبر'); assert.equal(r[11], '12/14/2026'); assert.match(r[12], /Rescheduled 13\/12 → 14\/12/);
  });
}

{
  const w = call('ward');
  t('doctor list = members + visiting surgeon', () => { assert(w.doctors.includes('د. عبد الهادي صيام')); assert(w.doctors.includes('Dr. Shihab')); });
  t('a new name typed with "آخر" joins the list once', () => {
    const w2 = call('ward'); const n0 = w2.doctors.length;
    assert(w2.doctors.includes('Dr. X'));   // surgeon typed in earlier op tests
    const pid = w2.patients[0].id;
    call('note', { id: pid, date: '12/12/2026', text: 'sig test', by: 'dr. x' });
    assert.equal(call('ward').doctors.length, n0);
  });
}

{
  // a resident cuts a row out of INPATIENT by hand and pastes it at the end of the DB
  const inS = g.__books[SID].sheets['INPATIENT'], dbs = g.__books[SID].sheets['ENT DATABASE'];
  const i = inS.data.findIndex((r, k) => k > 1 && /^p[0-9a-z]{9,}$/.test(r[25] || '') && r[8]);
  const row = inS.data[i].slice(); const name = row[0];
  inS.data[i] = new Array(26).fill('');
  const at = g.lastDataRow_(dbs) + 1; dbs._ensure(at, 30); dbs.data[at - 1] = row.concat(new Array(4).fill(''));
  g.archiveIntegrity_(); g.cleanEmptySubHeaders_();
  t('pasted INPATIENT-layout row is moved to the DB columns', () => {
    const r = dbs.data[at - 1]; assert.equal(r[0], name); assert.equal(r[13], row[8]); assert.equal(r[20], row[10]); assert.equal(r[21], row[11]); assert.equal(r[28], row[25]); assert.equal(r[25], '');
  });
  t('the empty row left in INPATIENT is removed', () => assert(!inS.data.slice(2, inS.getLastRow()).some(r => !(r || []).some(v => String(v || '').trim()))));
}
{
  // Dr. Abood 16/12: cancel admission for scheduled cases that never came
  const wl = g.__books[WID].sheets['Form Responses 1'].data;
  const p = call('ward').patients.find(x => x.cells[0] === 'وليد سامي جبر');
  t('cancel admission needs a reason', () => assert(/سبب/.test(fail('cancelAdmission', { id: p.id, waitlist: 'nodate' }))));
  const r = call('cancelAdmission', { id: p.id, reason: 'المريض ما إجا', waitlist: 'nodate' });
  t('cancelled case leaves INPATIENT, not archived', () => { assert(!names().includes('وليد سامي جبر')); assert(!call('database').rows.some(x => x.c[0] === 'وليد سامي جبر')); });
  t('cancelled وفد case stays on the waitlist with no date, as PRIORITY', () => { const w = wl.find(x => x[1] === 'وليد سامي جبر'); assert.equal(w[10], ''); assert.equal(w[11], ''); assert.match(w[12], /^⚠ PRIORITY next وفد/); assert.equal(r.waitlist, 'kept with no date'); });
  t('the sub-header of the now empty day is removed', () => assert(!names().includes('عمليات الاثنين 14/12')));
  t('cancel is logged', () => assert(call('log').some(x => x.action === 'cancel admission' && x.patient === 'وليد سامي جبر')));
  g.__setNow(new Date('2026-12-13T18:00:00Z'));   // 14/12 is now tomorrow and still on Dr. Zaqout's list
  const r2 = call('syncWafd', {});
  t('وفد sync does not bring a cancelled case back for the same date', () => { assert(!names().includes('وليد سامي جبر')); assert(!r2.admitted.some(x => /وليد/.test(x))); });
  const q = call('ward').patients.find(x => x.opDone);
  if (q) t('cancel admission refused once an operation is recorded', () => assert(/خروج/.test(fail('cancelAdmission', { id: q.id, reason: 'x', waitlist: 'none' }))));
  const n0 = call('ward').patients.find(x => x.section === 'new' || x.section === 'dept');
  if (n0 && !n0.opDone) {
    const wlLen = wl.length;
    call('cancelAdmission', { id: n0.id, reason: 'انسجل بالغلط', waitlist: 'none' });
    t('cancel of a department case leaves the waitlist untouched', () => { assert(!call('ward').patients.some(x => x.id === n0.id)); assert.equal(wl.length, wlLen); });
  }
}
{
  // archive rows pasted by hand (no discharge date / outcome) can be completed from the archive
  const db = call('database'); const r = db.rows.filter(x => /^p[0-9a-z]{9,}$/.test(x.c[28]) && !x.c[23]).pop();
  if (r) {
    t('archive completion refuses a future discharge date', () => assert(/المستقبل/.test(fail('dbEdit', { row: r.row, name: r.c[0], fields: { disdate: '20/12/2026', outcome: 'Improved' } }))));
    call('dbEdit', { row: r.row, name: r.c[0], fields: { disdate: '13/12/2026', disto: 'Home', outcome: 'Improved' } });
    t('archive completion writes discharge date, destination and outcome', () => { const x = call('database').rows.find(y => y.row === r.row); assert.equal(x.c[23], '13/12/2026'); assert.equal(x.c[22], 'Home'); assert.equal(x.c[26], 'Improved'); });
  } else t('archive completion test row exists', () => assert.fail('no incomplete row in fixture'));
}
{
  const nm = names();
  t('حالات مشتركة is its own section right after حالات القسم; trach stays last', () => {
    const d = nm.indexOf('حالات القسم'), sh = nm.indexOf('حالات مشتركة'), o = nm.indexOf('حالات العمليات'), tr = nm.indexOf('Tracheostomy cases');
    assert(d >= 0 && sh > d && o > sh && tr > o, JSON.stringify({ d, sh, o, tr }));
    assert(!nm.includes('حالات مشتركة - Tracheostomy cases'));
  });
  t('trach patients still read as trach', () => assert(call('ward').patients.some(p => p.section === 'trach')));
  t('A2 count formula covers the shared section', () => assert(/حالات مشتركة: "&qc/.test(String(g.__books[SID].sheets['INPATIENT'].formulas && g.__books[SID].sheets['INPATIENT'].formulas['A2'] || g.__books[SID].sheets['INPATIENT'].data[1][0]))));
}

// ------------------------------------------------ full resident scenario (his 16/12 story)
{
  const DXP = 'Parapharyngeal abscess [ICD-10 J39.0]';
  const r = call('admit', { name: 'مريض سيناريو كامل', age: '49', gender: 'Male', nid: '402222333', mobile: '0599777888', ward: 'جراحة رجال', doa: '10/12/2026', admittedBy: 'Dr. Test',
    dx: DXP, hx: '49 y/o M, sore throat 5 days, fever, dysphagia.', exam: 'Lt lateral pharyngeal wall bulge, trismus.', labs: 'WBC 16, CRP 80', imaging: '', biopsy: '', other: 'IV fluids',
    meds: 'Rocephin 1 g IV q12h\nClindamycin 600 mg IV q8h', plan: 'CT neck tomorrow' });
  const row = () => IN().find(x => x[0] === 'مريض سيناريو كامل');
  t('scenario: admission keeps HX and O/E apart, labs dated, other tx', () => { const x = row(); assert(/dysphagia\.\nO\/E: Lt lateral/.test(x[9])); assert.equal(x[15], '10/12: WBC 16, CRP 80'); assert.equal(x[20], 'IV fluids'); assert(/MAIN PLAN|CT neck tomorrow/.test(x[11])); });
  call('note', { id: r.id, date: '11/12/2026', text: 'CT done, collection confirmed.', imaging: 'CT neck: 2 cm Lt parapharyngeal collection', medsAdd: ['Decort 8 mg IV q8h'] });
  t('scenario: new CT dated in IMAGING, Decort added with its date', () => { const x = row(); assert(/11\/12: CT neck: 2 cm/.test(x[16])); assert(/- Decort 8 mg IV q8h \(from 11\/12\)/.test(x[12])); assert(/Medications: started Decort/.test(x[10])); });
  call('note', { id: r.id, date: '12/12/2026', text: 'Culture: sensitive to Meropenem.', culture: 'Pus culture: Klebsiella, sensitive to Meropenem', medsChange: [{ from: 'Rocephin 1 g IV q12h', to: 'Meronem 1 g IV q8h' }], medsStop: ['Clindamycin 600 mg IV q8h'] });
  t('scenario: antibiotic switch and stop are recorded with dates, history kept', () => { const x = row()[12]; assert(/Rocephin 1 g IV q12h \(changed to Meronem 1 g IV q8h 12\/12\)/.test(x)); assert(/- Meronem 1 g IV q8h \(from 12\/12\)/.test(x)); assert(/Clindamycin 600 mg IV q8h \(stopped 12\/12\)/.test(x)); });
  call('meds', { id: r.id, date: '12/12/2026', medsAdd: ['Omeprazole 40 mg IV daily'] });
  t('scenario: meds tab adds a drug without a note', () => assert(/- Omeprazole 40 mg IV daily \(from 12\/12\)/.test(row()[12])));
  t('scenario: stopping a drug that is not on the list is refused', () => assert.match(g.call('note', { id: r.id, date: '12/12/2026', text: 'x', medsStop: ['Augmentin'] }, T).error, /مش موجود/));
  t('scenario: discharge without an op asks first', () => assert.match(g.call('discharge', { id: r.id, date: '12/12/2026', outcome: 'Improved', biopsy: false }, T).error, /انعملت عملية/));
  call('discharge', { id: r.id, date: '12/12/2026', outcome: 'Improved', biopsy: false, hadOp: false, disTo: 'Home' });
  const db = call('database').rows.find(x => x.c[0] === 'مريض سيناريو كامل');
  t('scenario: archive row has dx, history, CT, meds history, outcome and date', () => {
    assert(db); assert(/Parapharyngeal abscess/.test(db.c[13])); assert(/O\/E: Lt lateral/.test(db.c[9] + db.c[10])); assert(/CT neck/.test(db.c[12])); assert(/Meronem/.test(db.c[18] + db.c[19] + JSON.stringify(db.c)));
    assert.equal(db.c[26], 'Improved'); assert.equal(db.c[23], '12/12/2026'); assert(!IN().some(x => x[0] === 'مريض سيناريو كامل'));
  });
  // discharge done by mistake (Dr. Ali 16/12: transferred, but still ours) -> undo
  t('scenario: undo discharge needs a reason', () => assert.match(g.call('undoDischarge', { id: r.id, section: 'dept' }, T).error, /سبب إلغاء الخروج/));
  const ud = call('undoDischarge', { id: r.id, section: 'dept', reason: 'transferred by mistake' });
  t('scenario: undo discharge brings the patient back with notes, meds, imaging and the same id', () => {
    const x = row(); assert(x); assert.equal(ud.id, r.id); assert.equal(x[25], r.id);
    assert(/Meronem 1 g IV q8h \(from 12\/12\)/.test(x[12])); assert(!/Medications:/.test(x[20])); assert.equal(x[20], 'IV fluids');
    assert(/CT neck: 2 cm/.test(x[16])); assert(/Culture: sensitive/.test(x[10])); assert(!x[21] && !x[22]);
    assert(call('ward').patients.find(p => p.id === r.id).section === 'dept');
  });
  t('scenario: archive row is cleared (not deleted) and stays empty after the integrity check', () => {
    assert(!call('database').rows.some(x => x.c[0] === 'مريض سيناريو كامل'));
    g.archiveIntegrity_(); assert(!call('database').rows.some(x => x.c[0] === 'مريض سيناريو كامل'));
  });
  t('scenario: undo twice is refused', () => assert(!g.call('undoDischarge', { id: r.id, section: 'dept', reason: 'x' }, T).ok));
  call('discharge', { id: r.id, date: '13/12/2026', outcome: 'Improved', biopsy: false, hadOp: false, disTo: 'Home' });
  t('scenario: re-discharge after undo archives again', () => assert(call('database').rows.some(x => x.c[0] === 'مريض سيناريو كامل' && x.c[23] === '13/12/2026')));
  call('biopsyAdd', { name: 'مريض عيادة', age: '55', nid: '403333444', mobile: '0599888999', dx: 'Neck mass', proc: 'FNA in clinic', specimen: 'Lt neck node FNA', sent: '12/12/2026', source: 'العيادة', by: 'Dr. Test' });
  t('scenario: clinic biopsy (never admitted) goes on Pending Biopsy', () => { const b = call('biopsies').find(x => x.name === 'مريض عيادة'); assert(b && /pending/i.test(b.status) && /From: العيادة/.test(b.notes)); });
  t('scenario: clinic biopsy refuses a future date', () => assert.match(g.call('biopsyAdd', { name: 'x', specimen: 'y', sent: '30/12/2026' }, T).error, /المستقبل/));
}

// notes with a blank line inside stay one note; delete removes one note (Dr. Abood 16/12)
{
  const r = call('admit', { name: 'مريض ملاحظات', age: '30', gender: 'Male', nid: '404444555', mobile: '0599111000', ward: 'جراحة رجال', doa: '9/12/2026', admittedBy: 'Dr. Test',
    dx: 'Peritonsillar abscess [ICD-10 J36]', hx: 'sore throat', exam: 'bulge', meds: 'Rocephin 1 g IV', plan: 'IV abx' });
  call('note', { id: r.id, date: '10/12/2026', text: 'Improving.' });
  call('note', { id: r.id, date: '11/12/2026', text: 'Much better.\n\nO/E: afebrile.\n\n(Dr. A)' });
  const K = () => IN().find(x => x[0] === 'مريض ملاحظات')[10];
  t('a note with blank lines inside stays one note', () => { const ns = g.splitNotes_(K()); assert.equal(ns.length, 2); assert(/O\/E: afebrile\.\n\n\(Dr\. A\)/.test(ns[0])); });
  const ns = g.splitNotes_(K());
  t('delete refuses a stale note', () => assert(!g.call('noteDelete', { id: r.id, index: 1, old: 'other text' }, T).ok));
  call('noteDelete', { id: r.id, index: 1, old: ns[1] });
  t('delete removes only that note and logs it', () => { assert(!/Improving/.test(K())); assert(/Much better/.test(K())); assert(JSON.stringify(g.__books[SID].sheets['APP_LOG'].data).includes('note deleted')); });
}

// meeting attendance (Dr. Abood 19/12)
{
  const a = call('attendGet', { date: '12/12/2026' });
  t('attendance: not recorded yet, everyone defaults to present, visiting surgeon left out', () => { assert(!a.recorded); assert(a.people.length >= 1); assert(a.people.every(x => x.status === 'present')); assert(!a.people.some(x => x.name === 'Dr. Shihab')); });
  const ppl = a.people.map((x, i) => ({ name: x.name, status: i === 0 ? 'absent' : 'present' }));
  call('attendSave', { date: '12/12/2026', people: ppl });
  t('attendance: saved, absent kept', () => { const b = call('attendGet', { date: '12/12/2026' }); assert(b.recorded); assert.equal(b.people[0].status, 'absent'); });
  call('attendSave', { date: '12/12/2026', people: [{ name: ppl[0].name, status: 'late' }, { name: 'ضيف زائر', status: 'late' }] });
  t('attendance: edit later (late comer + guest) updates without duplicates', () => { const b = call('attendGet', { date: '12/12/2026' }); assert.equal(b.people.filter(x => x.name === ppl[0].name).length, 1); assert.equal(b.people[0].status, 'late'); assert(b.people.some(x => x.name === 'ضيف زائر' && x.status === 'late')); });
  t('attendance: no future dates', () => assert.match(g.call('attendSave', { date: '30/12/2026', people: ppl }, T).error, /المستقبل/));
  t('activity needs a presenter', () => assert.match(g.call('attendSave', { date: '12/12/2026', people: ppl, activities: [{ type: 'Case presentation', presenter: '' }] }, T).error, /مقدّم/));
  call('attendSave', { date: '12/12/2026', people: ppl, activities: [{ type: 'Case presentation', presenter: 'د. فاطمة', topic: 'Parapharyngeal abscess' }, { type: 'Lecture', presenter: 'د. محمد' }] });
  t('activity saved with presenters, editable (back to meeting only)', () => {
    const b = call('attendGet', { date: '12/12/2026' }); assert.equal(b.activities.length, 2); assert.equal(b.activities[0].presenter, 'د. فاطمة');
    call('attendSave', { date: '12/12/2026', people: ppl, activities: [] }); assert.equal(call('attendGet', { date: '12/12/2026' }).activities.length, 0);
    call('attendSave', { date: '12/12/2026', people: ppl, activities: [{ type: 'M&M', presenter: 'د. فاطمة' }] });
    assert.equal(call('attendReport', {}).activities['12/12/2026'][0].type, 'M&M');
  });
  t('attendance: report by doctor and day', () => { const r = call('attendReport', {}); assert.deepEqual(r.days, ['12/12/2026']); assert(r.rows.some(x => x.name === 'ضيف زائر')); });
  { const m = call('mistakeAdd', { resident: 'د. محمد', date: '12/12/2026', patient: 'عبد الله', type: 'نوع دخول غلط', details: 'Tracheostomy case admitted as new' });
    t('mistakes: admin records one, listed by resident', () => { const r = call('mistakes', {}); assert.equal(r.rows.length, 1); assert.equal(r.rows[0].resident, 'د. محمد'); assert(r.types.length > 3); });
    t('mistakes: future date refused', () => assert(/المستقبل/.test(fail('mistakeAdd', { resident: 'x', type: 'غير ذلك', date: '1/1/2030' }))));
    t('mistakes: resident cannot see them', () => assert.equal(g.call('mistakes', {}, L2.token).ok, false));
    call('mistakeDel', { id: m.id });
    t('mistakes: delete', () => assert.equal(call('mistakes', {}).rows.length, 0)); }
  { // his rule 25/12: no note for yesterday by 14:00 -> recorded on the R1 on call yesterday, once
    const b = g.__books[SID], yT = g.parseDate_(g.today_()) - 864e5, y = new Date(yT), Y = y.getDate() + '/' + (y.getMonth() + 1) + '/' + y.getFullYear();
    b.sheets['APP_DUTY'] = new (b.sheets['INPATIENT'].constructor)('APP_DUTY', [['date', 'r1', 'oncall'], [Y, 'د علي الطويل', 'د جهاد فارس | د علي الطويل']], 3);
    const added = g.autoNoteMistakes_(true);
    t('missing note: recorded on yesterday\'s R1', () => { assert(added.length > 0); const r = call('mistakes', {}).rows.filter(x => x.type === 'ملاحظة يومية ناقصة'); assert.equal(r.length, added.length); assert(r.every(x => x.resident === 'د علي الطويل' && x.date === Y)); });
    t('missing note: trach cases and patients admitted yesterday are skipped', () => { const w = call('ward', {}).patients; added.forEach(a => { const p = w.find(q => q.cells[0] === a.split(' → ')[0]); assert(p && p.section !== 'trach' && g.parseDate_(p.cells[6]) < yT); }); });
    t('missing note: not recorded twice', () => { assert.equal(g.autoNoteMistakes_(true).length, 0); });
  }
}

console.log(`\n${n} tests passed`);
