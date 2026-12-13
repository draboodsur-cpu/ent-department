// Fake data with the same structure as the real ENT DEPARTMENT sheet (no real patients).
const IN_H = ["NAME","Mobile Number","DOB","Age","GENDER","WARD","DOA","ID","DIAGNOSIS","ADMISSION PRESENTING HISTORY & EXAMINATION","DAILY PROGRESS","PLAN","MEDICATIONS","ADMITTED BY","SURGERIES","LABS","IMAGING","BIOPSY","RESULT","CULTURE","OTHER TRATMENTS","DISCHARGED TO","DISCHARGE DATE","lp","NOTES"];
const P = (name, age, g, ward, doa, dx, hx, k, l, extra = {}) => {
  const r = Array(25).fill('');
  Object.assign(r, { 0: name, 3: age, 4: g, 5: ward, 6: doa, 8: dx, 9: hx, 10: k, 11: l });
  for (const i in extra) r[i] = extra[i];
  return r;
};
const INPATIENT = [
  IN_H,
  ['حالات القسم: 3 | دخول جديد: 2 | ...'],
  ['دخول جديد'],
  P('سامي خليل النجار', '34', 'Male', 'جراحة رجال', '10/12/2026', 'Lt peritonsillar abscess', '34 y/o male c/o sore throat, trismus. Labs: WBC 15.', '', 'MAIN PLAN: IV antibiotics; I&D', { 12: '- Rocephin 1g q12h\n- Flagyl 500 q8h', 13: 'Dr. Mohammed', 19: '10/12: pus culture sent' }),
  P('ليلى أحمد عيسى', '9', 'Female', 'أطفال', '11/12/2026', 'Acute mastoiditis (Rt)', '9 y/o female, Rt postauricular swelling.', '', 'MAIN PLAN: IV antibiotics; CT temporal bone', { 12: '- Rocephin', 13: 'Dr. Fatma' }),
  ['حالات القسم'],
  P('كرم ناصر الحلو', '45', 'Male', 'جراحة ميداني', '6/12/2026', 'Deep neck space infection', '45 y/o male...', '11/12/2026  6th day of admission. Afebrile.\n\n10/12/2026 5th day. Low grade fever.', 'MAIN PLAN: Medical management (IV antibiotics)\n10/12: Repeat CBC', { 12: '- Rocephin\n- Clindamycin', 15: '7/12: WBC 16.2, CRP 88', 19: '8/12: aspirate culture sent' }),
  P('مريم سعيد عودة', '28', 'Female', 'جراحة حريم', '9/12/2026', 'CRSwNP', 'for FESS', '', 'MAIN PLAN: FESS', { 12: '- Augmentin' }),
  ['حالات العمليات'],
  ['لا يوجد حالات عمليات'],
  ['عمليات الوفد'],
  P('رنا يوسف عابد', '11', 'Female', '', '7/12/2026', 'Nasal polyps', 'Admitted for FESS.', '', 'MAIN PLAN: FESS 14/12 (Dr. Shihab)'),
  ['عمليات الجمعة 11/12'],
  P('هبة نمر سالم', '22', 'Female', '', '11/12/2026', 'Nasal polyps', 'Admitted for FESS.', '11/12/2026 Day 0 post full-house FESS, no complication', 'MAIN PLAN: FESS 11/12 (Dr. Shihab)', { 7: '409100000' }),
  P('علاء محمد درويش', '35', 'Male', '', '11/12/2026', 'CRS + concha bullosa', 'Admitted for FESS.', '', 'MAIN PLAN: FESS 11/12 (Dr. Shihab)'),
  ['حالات مشتركة - Tracheostomy cases'],
  P('نور رامي صالح', '21', 'Female', 'ICU', '23/11/2026', 'Supraglottitis, post urgent tracheostomy', 'urgent trach 23/11', '10/12/2026  17th day.', 'MAIN PLAN: Tracheostomy care (ICU)', { 14: '23/11: Urgent tracheostomy' }),
];
const DB_H = ["","mobile number","DOB","age","GENDER","WARD","DOA","ID`","FILE NUMBER","dignosis","PRESENTING EXAMINATION","LABS","IMAGING","DIAGNOSIS","ADMITTED BY","SURGERIES","BIOPSY","RESULT","CULTURE/ANTIBIOTICS ","OTHER TRATMENTS","DAILY PROGRESS","PLAN","DISCHARGE TO","DISCHARGE DATE","DISCHARGE BY","NOTES"];
const DB = [DB_H];
const dxs = ['CRSwNP', 'Peritonsillar abscess', 'Lt CSOM (cholesteatoma)', 'Rt VC polyp', 'Deep neck infection', 'Epistaxis'];
for (let i = 0; i < 40; i++) {
  const r = Array(26).fill('');
  r[0] = 'مريض أرشيف ' + (i + 1); r[3] = String(10 + i); r[6] = (1 + (i % 28)) + '/' + (1 + (i % 11)) + '/2026';
  r[9] = 'history text ' + i; r[13] = dxs[i % dxs.length]; r[15] = i % 3 ? '' : 'FESS'; r[23] = r[6];
  DB.push(r);
}
DB[5][0] = 'هبة نمر سالم'; DB[5][7] = '409100000';
const BX = [["NAME","Age","ID","Mobile","DIAGNOSIS","PROCEDURE","SPECIMEN","DATE SENT","STATUS","RESULT","RESULT DATE","NOTES"],
  ['سلمى خالد يونس', '36', '', '', 'Rt tonsillar mass', 'Rt tonsillectomy', 'Rt tonsil', '2/12/2026', 'Pending']];
const WL = [["Timestamp","Patient Name","Patient Age","ID Number","Phone Number","Diagnosis","Surgery Needed","Scheduled by","Notes","Column 13","Status","Surgery Date","Comments"],
  ['12/15/2025 15:06:14', 'فادي حليب', '30', '', '0599000000', 'DNS', 'Septorhinoplasty', 'Herzalla', '', '', '', '', ''],
  ['12/17/2025 3:24:50', 'هبة نمر سالم', '22', '409100000', '059', 'Nasal polyps', 'FESS', 'A.hadi', '', '', '', '12/11/2026', '✔ Scheduled 11/12 - Dr. Shihab (وفد)'],
  ['1/2/2026 9:00:00', 'علاء محمد درويش', '35', '', '059', 'CRS', 'FESS', 'A.hadi', '', '', '', '12/11/2026', '(وفد)']];
const ZH = [['حالات وفد'], ['المصدر'], ['م', 'التاريخ', 'اليوم', 'اسم المريض', 'العمر', 'رقم الجوال', 'رقم الهوية', 'التشخيص', 'العملية', 'ملاحظات', 'تحاليل', 'Difficulty']];
const ZPLAN = ZH.concat([
  ['1', '15/12/2026', 'الثلاثاء', 'رنا يوسف عابد', '11', '0599', '', 'Nasal polyps', 'FESS', ''],
  ['2', '13/12/2026', 'الأحد', 'وليد سامي جبر ⚠', '40', '0599444555', '411111111', 'CRSwNP', 'FESS', 'Hard case', 'INR 1.1'],
  ['3', '20/12/2026', 'الأحد', 'منى عادل', '30', '0599444556', '411111112', 'DNS', 'Septoplasty', '']]);
const ZDONE = ZH.concat([['1', '11/12/2026', 'الجمعة', 'علاء محمد درويش', '35', '059', '', 'CRS', 'FESS', '✔ Operated']]);
module.exports = {
  '1qyRXYDBbUGDb0pNK8HuHfV-LFnTEM7O65Id8wVgUk2A': { 'حالات الوفد': ZPLAN, 'الحالات المنجزة': ZDONE },
  '1JDBEK-KFGjJabPP5Y7uaOzqPgYiFzhzZWOVhC7GB-jc': { 'INPATIENT': INPATIENT, 'ENT DATABASE': DB, 'PENDING BIOPSY': BX },
  '1corSLoDreNjQKyKrK0ofG5DxmvOtdPFL8gl-Rvl9xuc': { 'Form Responses 1': WL },
};
