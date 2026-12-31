/* ENT Department app — English UI layer.
   The app is written in Arabic. When English is chosen, every UI text node and placeholder that
   the page shows is translated on the fly (MutationObserver), so app logic and data stay untouched.
   Patient data (names, notes) is never changed: only whole known UI phrases are replaced. */
(function () {
'use strict';
var KEY = 'ent_lang';
function getLang() { try { return localStorage.getItem(KEY) || 'ar'; } catch (e) { return window.__entLang || 'ar'; } }
function setLang(l) { try { localStorage.setItem(KEY, l); } catch (e) { window.__entLang = l; } }

// Longest phrases first is handled by sorting below. Keys are Arabic UI phrases exactly as the app writes them.
var D = {
  // ---------- app / login / navigation
  'برنامج قسم الأنف والأذن والحنجرة': 'ENT Department app',
  'قسم الأنف والأذن والحنجرة': 'ENT Department',
  'ادخل كود الدخول الشخصي تبعك': 'Enter your personal login code',
  'الكود بتاخده من مسؤول القسم. ما تشاركه مع حدا.': 'You get the code from the department admin. Do not share it.',
  'كود الدخول تبعك:': 'Your login code:',
  'شخصي، ما تشاركه)': 'personal, do not share)',
  'انتهت الجلسة، ادخل الكود من جديد': 'Session ended, enter your code again',
  'ما في اتصال بالخادم': 'No connection to the server',
  'ما في اتصال': 'No connection',
  'عنوان الخادم مش مضبوط بـ config.js': 'Server address not set in config.js',
  'الكود غلط': 'Wrong code',
  'الكود موقوف': 'This code is disabled',
  'اكتب الكود': 'Enter the code',
  'المرضى': 'Patients', 'الاجتماع': 'Meeting', 'العمليات': 'Operations', 'المزيد': 'More',
  'المرضى في القسم': 'Patients on the ward',
  'تسجيل خروج': 'Log out',
  'دخول': 'Log in',
  'تحديث': 'Refresh',
  // ---------- sections
  'دخول جديد': 'New admissions',
  'حالات القسم': 'Ward cases',
  'حالات العمليات والوفد': 'Surgical and visiting-team cases',
  'حالات العمليات': 'Surgical cases',
  'عمليات الوفد': 'Visiting team operations',
  'حالات مشتركة - Tracheostomy cases': 'Shared cases - Tracheostomy',
  'حالات مشتركة - Tracheostomy': 'Shared cases - Tracheostomy',
  'عمليات انعملت': 'Operated', 'حالات منجزة': 'Operated (until discharge)', 'انعملت العملية، بتضل هون لحد الخروج': 'operated, stays here until discharge',
  'عمليات مجدولة': 'Scheduled operations',
  'بيتعرض بأول اجتماع': 'presented at the next meeting',
  'بتتعرض باجتماع اليوم اللي بعد العملية': 'presented at the meeting after the operation',
  'لا يوجد دخول جديد': 'No new admissions',
  'لا يوجد حالات عمليات': 'No surgical cases',
  'لا يوجد': 'None',
  'ما في مرضى': 'No patients',
  'الكل': 'All', 'القسم': 'Ward', 'عمليات': 'Operations', 'تنبيهات': 'Alerts', 'وفد': 'Visiting team',
  'مشترك': 'Shared',
  // ---------- ward / alerts
  'ابحث باسم المريض أو التشخيص': 'Search by patient name or diagnosis',
  'أشياء لازم تنعمل': 'things to do',
  'عملية ما انسجلت': 'operation not recorded',
  'بدون ملاحظة يومية': 'no daily note',
  'تغيير Trach مستحق': 'Trach change due',
  'تغيير Trach بعد': 'Trach change in',
  'تغيير Trach': 'Trach change',
  'بدون نتيجة': 'without result',
  'آخر Labs': 'last Labs',
  'ما في Labs مسجلة': 'No labs recorded',
  'ما في ولا ملاحظة يومية': 'No daily note at all',
  'الخطة عملية': 'Plan: surgery',
  'فيها عملية': 'has surgery',
  'فيها Biopsy': 'has Biopsy',
  'مهمة مفتوحة': 'open task',
  'الاجتماع الجاي:': 'Next meeting:',
  'اجتماع اليوم 8:00 الصبح': 'Today\'s meeting 8:00 AM',
  'اجتماع الصبح': 'Morning meeting',
  'الصبح': 'AM',
  'ابدأ': 'Start',
  'حالة': 'cases',
  'يوم إقامة': 'days admitted',
  // ---------- days
  'الأحد': 'Sunday', 'الاثنين': 'Monday', 'الثلاثاء': 'Tuesday', 'الأربعاء': 'Wednesday', 'الخميس': 'Thursday', 'الجمعة': 'Friday', 'السبت': 'Saturday',
  'اليوم': 'Today', 'بكرة': 'Tomorrow',
  // ---------- patient file
  'فتح الملف': 'Open file', 'افتح ملفه': 'Open file',
  'ملاحظة': 'Note', 'ملاحظة يومية': 'Daily note', 'ملاحظة اليوم': 'Today\'s note',
  'آخر ملاحظة': 'Latest note', 'كل الملاحظات': 'All notes', 'الملاحظات': 'Notes', 'ما في ملاحظات': 'No notes',
  'ما في ملاحظة من': 'No note for',
  'الملاحظة (English)': 'Note (English)',
  'اكتب الملاحظة': 'Write the note',
  'كمّل الملاحظة': 'Continue the note',
  'حفظ الملاحظة': 'Save note',
  'انحفظت الملاحظة': 'Note saved',
  '↪ نقل لمكانه': '↪ Move to its column', '↪ نقل كلام لمكانه الصح': '↪ Move text to the right column', 'يضل بالملاحظة': 'Keeps in the note', 'نقل': 'Move', 'انتقل الكلام لمكانه': 'Text moved', 'اختار مكان لجملة وحدة على الأقل': 'Pick a column for at least one sentence', 'اللي مكتوب جنبه اسم عمود هو اقتراح، غيّره إذا مش صح.': 'A column shown next to a sentence is a suggestion; change it if wrong.', 'اختار لكل جملة مكانها. الجمل اللي بتنقلها بتنشال من الملاحظة وبتنضاف لعمودها بتاريخ الملاحظة.': 'Pick a place for each sentence. Moved sentences leave the note and are added to their column with the note date.',
  'تعديل الملاحظة': 'Edit note', 'حفظ التعديل': 'Save changes', 'انعدلت الملاحظة': 'Note updated', 'الملاحظة ما بتصير فاضية': 'The note cannot be empty', 'التعديل بينحفظ بنفس مكانها بالشيت، والنسخة القديمة بتنحفظ بسجل البرنامج': 'The change is saved in place in the sheet; the old wording is kept in the app log',
  'حالات مشتركة': 'Shared cases', 'مشتركة': 'Shared', 'حالة مشتركة': 'Shared case', 'مرضى أقسام تانية بنتابعهم': 'Other departments\' patients we follow', 'لا يوجد حالات مشتركة': 'No shared cases',
  'ناقص خروج': 'Discharge missing', 'بيانات الخروج ناقصة': 'Discharge data missing', 'حفظ بيانات الخروج': 'Save discharge data', 'انحفظت بيانات الخروج': 'Discharge data saved', 'اعرضهم بس': 'Show only these', 'عرض الكل': 'Show all', 'المريض انحط بالأرشيف بدون تاريخ خروج أو Outcome.': 'The patient was put in the archive with no discharge date or outcome.',
  'مساعد تاني (اختياري)': 'Second assistant (optional)',
  'المريض ما دخل أصلاً؟ ← إلغاء الدخول': 'Patient never came? → Cancel admission', '✕ إلغاء الدخول (المريض ما دخل)': '✕ Cancel admission (patient did not come)', 'المريض ما إجا': 'Did not show up', 'المريض رافض / غيّر رأيه': 'Refused / changed mind', 'تأجلت العملية': 'Surgery postponed', 'الجراح/الوفد ألغى': 'Cancelled by surgeon / team', 'مش جاهز (تحاليل / مرض)': 'Not fit (labs / illness)', 'انسجل بالغلط': 'Registered by mistake', 'سبب آخر': 'Other reason', 'اكتب السبب': 'Write the reason', 'تفاصيل (اختياري)': 'Details (optional)', 'قائمة الانتظار': 'Waitlist', 'يضل بالقائمة بدون موعد': 'Stays on the list, no date', 'موعد جديد': 'New date', 'الموعد الجديد': 'New date', 'تأكيد إلغاء الدخول': 'Confirm cancel admission', 'انلغى الدخول': 'Admission cancelled', 'بيضل اسمه بقائمة الانتظار.': 'The patient stays on the waitlist.', 'حالة وفد بدون موعد بتطلع أول القائمة (⚠ PRIORITY next وفد).': 'A delegation case with no date goes to the top of the list (⚠ PRIORITY next delegation).',
  '— اختار —': '— choose —', 'آخر (اكتب الاسم)': 'Other (type the name)',
  'مزامنة الوفد الآن': 'Sync visiting-team list now', 'كل إشي مطابق لشيت د. زقوت': 'Everything matches Dr. Zaqout\'s sheet', 'مكان النوم': 'ward', 'تشخيص معتمد': 'approved diagnosis',
  'قائمة الانتظار': 'Waitlist', '+ حجز عملية': '+ Book surgery', 'حجز عملية': 'Book surgery', 'حجز': 'Book', 'تأجيل / موعد جديد': 'Postpone / new date', 'إعطاء موعد': 'Give a date', 'إلغاء الموعد': 'Cancel appointment', 'شطب من القائمة': 'Remove from list', 'شطب من قائمة الانتظار': 'Remove from waitlist', '📞 اتصال': '📞 Call', 'بدون موعد': 'No date', 'أولوية': 'Priority', 'الموعد الجديد': 'New date', 'انحفظ بقائمة الانتظار': 'Saved to the waitlist', 'انضاف لقائمة الانتظار': 'Added to the waitlist', 'كل قائمة الانتظار (المجدولين أول)': 'Whole waitlist (scheduled first)', 'رافض العملية': 'Refused surgery', 'ما عاد بحاجة للعملية': 'No longer needs surgery', 'انعملت بمكان تاني': 'Operated elsewhere', 'توفي': 'Died', 'رقم غلط / ما بيرد': 'Wrong number / no answer', 'الجراح / الفريق': 'Surgeon / team', 'موعد العملية (اختياري)': 'Surgery date (optional)',
  'انعملت عملية للمريض خلال هالدخول؟': 'Was an operation done during this admission?', 'سجّل العملية أول، وبعدها بيكمل الخروج': 'Record the operation first, then the discharge continues', 'جاوب: انعملت عملية ولا لأ': 'Answer: was an operation done?',
  'بتنضاف أول الخلية، والقديمة بتصير رمادي': 'Added at the top of the cell; older notes turn gray',
  'الخطة': 'Plan', 'انحفظت الخطة': 'Plan saved', 'الخطة إجبارية': 'Plan is required',
  'تحديث الخطة (اختياري)': 'Plan update (optional)',
  'تحديث بتاريخ اليوم (اختياري)': 'Update dated today (optional)',
  'مثلاً: Repeat CBC': 'e.g. Repeat CBC',
  'قرار الاجتماع': 'Meeting decision', 'القرار': 'Decision', 'اكتب القرار': 'Write the decision',
  'انحفظ القرار': 'Decision saved',
  'هذا القرار بيصير الـ MAIN PLAN': 'This decision becomes the MAIN PLAN',
  'بينضاف لخطة المريض بتاريخ اليوم': 'Added to the patient plan with today\'s date',
  'تنضاف كمان لخطة المريض بتاريخ اليوم': 'Also added to the patient plan with today\'s date',
  'مهمة لمقيم': 'Task for resident', 'مهمة': 'Task', 'مهمة جديدة': 'New task', 'المهمة': 'Task',
  'اكتب المهمة': 'Write the task', 'انحفظت المهمة': 'Task saved', 'لمين؟ (اختياري)': 'For whom? (optional)',
  'أي حدا': 'Anyone',
  'المهام': 'Tasks', 'مهامي': 'My tasks', 'كل المهام': 'All tasks', 'المهام المفتوحة': 'Open tasks',
  'ما في مهام مفتوحة': 'No open tasks', 'مهام الاجتماع للمقيمين': 'Meeting tasks for residents',
  'تعديل البيانات': 'Edit details', 'تعديل': 'Edit', 'حفظ التعديلات': 'Save changes', 'انحفظت التعديلات': 'Changes saved',
  'للتصحيح. الملاحظات والخطة بتنضاف من أزرارها.': 'For corrections. Notes and plan are added from their own buttons.',
  'كل البيانات': 'All data', 'الملخص': 'Summary',
  'إضافة Labs / Imaging / Culture': 'Add Labs / Imaging / Culture',
  'إضافة نتائج': 'Add results',
  'بتنضاف بتاريخها بالعمود الصح بالشيت': 'Added with its date in the right sheet column',
  'نقل للقسم': 'Move to section', 'انتقل:': 'Moved:', 'انتقل': 'Moved',
  'المريض خرج': 'Patient discharged',
  'المريض مش بالقسم (يمكن طلع أو انتقل).': 'Patient is not on the ward (discharged or moved?).',
  'الصور': 'Images', 'صور': 'Images', 'صورة': 'Image', 'إضافة صورة': 'Add image', 'رفع الصورة': 'Upload image',
  'نوع الصورة': 'Image type', 'وصف (اختياري)': 'Caption (optional)', 'انرفعت الصورة': 'Image uploaded',
  'ما قدرت أقرأ الصورة': 'Could not read the image',
  'ما في صور. أضف CT أو Endoscopy من الزر.': 'No images. Add CT or Endoscopy with the button.',
  'اضغط للإغلاق': 'Tap to close',
  'الصورة كبيرة كثير': 'Image is too large',
  'بس اللي رفع الصورة أو المسؤول بيقدر يحذفها': 'Only the uploader or the admin can delete it',
  // ---------- meeting
  'خلص الاجتماع': 'Meeting finished',
  'خلص الاجتماع. بعد 9:30 الحالات بتنتقل لحالها.': 'Meeting finished. After 9:30 cases move automatically.',
  'التالي': 'Next', 'السابق': 'Previous', 'رجوع': 'Back',
  // ---------- admission
  'نوع الدخول': 'Admission type', 'دخول للقسم': 'Ward admission', 'دخول لعملية': 'Admission for surgery',
  'جاي من قائمة الانتظار؟': 'Coming from the waitlist?',
  'ابحث بالاسم وبتتعبى البيانات لحالها': 'Search by name and the details fill in',
  'من قائمة الانتظار (لسا ما دخلوا)': 'From the waitlist (not admitted yet)',
  'مربوطة مع شيت قائمة الانتظار': 'Linked to the waitlist sheet',
  'اسم المريض الرباعي': 'Full patient name',
  'الاسم': 'Name', 'العمر': 'Age', 'الجنس': 'Gender', 'الهوية': 'ID', 'رقم الهوية': 'ID number', 'الجوال': 'Mobile',
  'تاريخ الميلاد': 'Date of birth', 'سنة أو تاريخ': 'Years or date',
  'القسم / الغرفة': 'Ward / room', 'تاريخ الدخول': 'Admission date', 'أدخله': 'Admitted by', 'مين أدخله': 'Admitted by',
  'الدخول': 'Admission',
  'ذكر': 'Male', 'أنثى': 'Female', 'طفل': 'Child',
  'جراحة رجال': 'Male surgical', 'جراحة حريم': 'Female surgical', 'جراحة ميداني': 'Field surgical',
  'أطفال': 'Pediatrics', 'عناية متوسطة': 'Intermediate care',
  'التشخيص': 'Diagnosis', 'العلاج / MEDICATIONS (كل دواء بسطر)': 'Treatment / MEDICATIONS (one drug per line)',
  'العلاج': 'Treatment',
  'مثلاً: CRSwNP / Deep neck infection': 'e.g. CRSwNP / Deep neck infection',
  'اسم الدكتور اللي فحص (اختياري)': 'Examining doctor (optional)',
  'الاسم إجباري': 'Name is required', 'العمر إجباري': 'Age is required', 'التشخيص إجباري': 'Diagnosis is required',
  'العلاج إجباري': 'Treatment is required', 'التاريخ إجباري': 'Date is required', 'إجباري': 'required',
  'هذا الحقل إجباري': 'This field is required', 'حقل إجباري ناقص:': 'Missing required field:',
  'لازم تختار وين المريض نايم': 'Choose where the patient is admitted',
  'ناقص:': 'Missing:', 'تختار وين المريض نايم': 'Ward / room',
  'كل الحقول الإجبارية تعبّت. بعد الحفظ بينضاف صف جديد بالشيت تحت': 'All required fields are filled. On save a new row is added to the sheet under',
  'حفظ الدخول': 'Save admission', 'انضاف المريض': 'Patient added', 'النوع': 'Type',
  'المريض موجود بالقسم حالياً!': 'This patient is already on the ward!',
  'دخول سابق بالأرشيف:': 'Previous admissions in archive:', 'دخول سابق بالأرشيف': 'previous admission(s) in archive',
  'انتبه: إله': 'Note: has',
  'خطوة': 'Step', 'من 3': 'of 3', 'من': 'of',
  'انعمل Biopsy خلال هالدخول؟': 'Biopsy taken during this admission?',
  'انعمل Biopsy / أخذت عينة للـ Histopathology؟': 'Biopsy / specimen sent for histopathology?',
  'جاوب على سؤال الـ Biopsy': 'Answer the Biopsy question',
  'جاوب: انعمل Biopsy ولا لا؟': 'Answer: was a biopsy taken?',
  'العينة (Specimen)': 'Specimen', 'العينة': 'Specimen', 'اكتب العينة': 'Enter the specimen', 'نوع العينة': 'Specimen type',
  'نعم': 'Yes', 'لا': 'No',
  // ---------- operation / discharge
  'تسجيل العملية': 'Record operation', 'حفظ العملية': 'Save operation', 'انسجلت العملية': 'Operation recorded',
  'العملية انعملت': 'Operation done', 'العملية ما انعملت (تأجلت / ألغيت)': 'Operation not done (postponed / cancelled)',
  'العملية ما انعملت:': 'Operation not done:', 'العملية ما انعملت': 'Operation not done', 'العملية ما انسجلت': 'Operation not recorded',
  'ما انعملت': 'Not done', 'انعملت': 'Done', 'تأجلت / ألغيت': 'Postponed / cancelled',
  'العملية': 'Operation', 'عملية': 'Operation',
  'شو العمليات اللي انعملت؟': 'Which operations were done?',
  'اختار العمليات اللي انعملت': 'Choose the operations that were done',
  'اختار عملية وحدة على الأقل': 'Choose at least one operation',
  'اكتب عملية مش بالقائمة': 'Type an operation not in the list',
  'إضافة المكتوب': 'Add typed', 'اكتب العملية': 'Type the operation',
  'تاريخ العملية': 'Operation date', 'كان المفروض تنعمل بتاريخ': 'Was planned for', 'الموعد الجديد (إذا تأجلت)': 'New date (if postponed)',
  'إذا تأجلت لبكرة أو ليوم تاني، حط الموعد الجديد وبيتعدل الـ MAIN PLAN لحاله.': 'If postponed, set the new date and the MAIN PLAN updates itself.',
  'تاريخ العملية ما بصير يكون بالمستقبل': 'Operation date cannot be in the future', 'تاريخ العملية مش مفهوم': 'Operation date not understood',
  'الموعد الجديد مش مفهوم': 'New date not understood', 'الموعد الجديد لازم يكون بعد تاريخ التأجيل': 'New date must be after the postponed date', 'تاريخ العملية إجباري': 'Operation date is required',
  'الجراح': 'Surgeon', 'اكتب اسم الجراح': 'Enter the surgeon\'s name', 'المساعد': 'Assistant', 'التخدير': 'Anesthesia',
  'ملاحظات (اختياري)': 'Notes (optional)', 'ملاحظة (اختياري)': 'Note (optional)',
  'بتنكتب بالـ SURGERIES وبالـ DAILY PROGRESS': 'Written to SURGERIES and DAILY PROGRESS',
  'وبتتعلّم Done بقائمة الانتظار': 'and marked Done on the waitlist',
  'ليش ما انعملت؟': 'Why was it not done?', 'سبب عدم إجراء العملية': 'Reason the operation was not done',
  'خروج': 'Discharge', 'خروج:': 'Discharge:',
  'ما بتقدر تعمل خروج قبل ما تسجل العملية': 'You cannot discharge before recording the operation',
  'المريض بحالات العمليات': 'Patient is in surgical cases',
  'الخطة:': 'Plan:',
  'وما في عملية مسجلة.': 'and no operation is recorded.',
  'في عملية مسجلة بتاريخ': 'Operation recorded on',
  'لو هاي عملية تانية كمّل.': 'If this is another operation, continue.',
  'انعملت؟ سجلها أو سجل إنها تأجلت.': 'Done? Record it or record that it was postponed.',
  'تاريخ الخروج الفعلي': 'Actual discharge date', 'اختار تاريخ الخروج': 'Choose the discharge date', 'تاريخ الخروج': 'Discharge date',
  'تاريخ الخروج قبل تاريخ الدخول': 'Discharge date is before admission date',
  'تاريخ الخروج ما بصير يكون بالمستقبل': 'Discharge date cannot be in the future',
  'تاريخ الخروج مش مفهوم': 'Discharge date not understood',
  'قبل تاريخ الدخول': 'before admission date', 'التاريخ بالمستقبل': 'date is in the future',
  'وإنت بتسجل الخروج اليوم': 'and you are recording the discharge today',
  'الـ Outcome': 'Outcome', 'اختار الـ Outcome': 'Choose the outcome',
  'تحسن (Improved)': 'Improved', 'تحويل (Referred)': 'Referred', 'وفاة (Death)': 'Death',
  'نقل لقسم آخر (Transferred)': 'Transferred to another department', 'خرج على مسؤوليته (LAMA)': 'LAMA',
  'محوّل لوين؟': 'Referred to where?', 'محول لوين': 'Referred to where', 'اكتب لوين': 'Write where',
  'خرج إلى': 'Discharged to',
  'ملخص الخروج (اختياري، بينضاف كملاحظة)': 'Discharge summary (optional, added as a note)',
  'تصنيف للأرشيف (اختياري)': 'Archive category (optional)', 'تصنيف (اختياري، للأبحاث)': 'Category (optional, for research)',
  'مثلاً: Peritonsillar abscess 2026': 'e.g. Peritonsillar abscess 2026',
  'تأكيد الخروج ونقله للأرشيف': 'Confirm discharge and move to archive',
  'ينتقل لـ ENT DATABASE بالأعمدة الصح وينحذف من INPATIENT': 'Moves to ENT DATABASE in the right columns and is removed from INPATIENT',
  'طلع المريض وانتقل للأرشيف (صف': 'Patient discharged and moved to archive (row',
  'بالـ ENT DATABASE': 'in ENT DATABASE',
  'متأكد؟ اضغط كمان مرة': 'Sure? Tap again',
  // ---------- ops view
  'مجدولة': 'Scheduled', 'بكرة': 'Tomorrow',
  // ---------- biopsy
  'شيت PENDING BIOPSY': 'PENDING BIOPSY sheet', 'إضافة Biopsy': 'Add Biopsy',
  'ابحث بالاسم، التشخيص، العينة، النتيجة': 'Search name, diagnosis, specimen, result',
  'مستنية النتيجة': 'Awaiting result', 'انبعتت': 'Sent', 'انبعت': 'Sent', 'نتيجة': 'Result', 'النتيجة': 'Result',
  'النتيجة (Histopathology)': 'Result (Histopathology)', 'صورة النتيجة': 'Result image',
  'اكتب النتيجة أو ارفق صورتها': 'Type the result or attach a photo',
  'تعديل النتيجة': 'Edit result', 'تسجيل النتيجة': 'Record result', 'انحفظت النتيجة': 'Result saved',
  'حفظ النتيجة ونقلها لـ Biopsy Results': 'Save result and move to Biopsy Results',
  'تاريخ الإرسال': 'Date sent', 'تاريخ النتيجة': 'Result date', 'الإجراء': 'Procedure',
  'لحالة مش مسجلة من البرنامج (مثلاً من العيادة الخارجية)': 'For a case not entered in the app (e.g. outpatient clinic)',
  'ما في نتائج': 'No results',
  // ---------- database / research
  'الأرشيف والأبحاث': 'Archive & research', 'الأرشيف': 'Archive',
  'بحث، ترتيب، تصنيف، قوائم دراسات، تنزيل Excel': 'Search, sort, categorize, study lists, Excel export',
  'ابحث بأي إشي: اسم، تشخيص، عملية، نتيجة… (كلمات متعددة)': 'Search anything: name, diagnosis, operation, result… (multiple words)',
  'الأحدث أول': 'Newest first', 'الأقدم أول': 'Oldest first', 'حسب التشخيص': 'By diagnosis', 'حسب الاسم': 'By name',
  'حسب التصنيف': 'By category', 'كل السنين': 'All years', 'كل التصنيفات': 'All categories', 'كل الـ Outcomes': 'All outcomes',
  'كل الحالات': 'All cases', 'إلغاء التحديد': 'Clear selection', 'لقائمة بحث': 'to study list', 'قائمة بحث': 'Study list',
  'حدد حالات لتجمعها بقائمة بحث': 'Select cases to group in a study list',
  'اسم القائمة': 'List name', 'اكتب اسم القائمة': 'Enter list name', 'حذف القائمة': 'Delete list',
  'حالة. اختار قائمة موجودة أو اكتب اسم جديد.': 'cases. Choose an existing list or type a new name.',
  'انضافوا للقائمة': 'Added to list', 'التصنيف': 'Category', 'حفظ التصنيف': 'Save category',
  'نتيجة': 'Result', 'من الشيت)': 'from the sheet)',
  // ---------- admin
  'الإدارة': 'Admin', 'أكواد الدخول وسجل التعديلات': 'Login codes and change log',
  'بس أعضاء القسم اللي إلهم كود بيقدروا يدخلوا': 'Only department members with a code can log in',
  'عضو جديد': 'New member', 'الأعضاء': 'Members', 'فعّال': 'active', 'موقوف': 'Disabled',
  'آخر دخول:': 'Last seen:', 'كود جديد': 'New code', 'إيقاف': 'Disable', 'تفعيل': 'Enable',
  'تشغيل نقل الحالات الآن': 'Run case moves now', 'بيصير لحاله كل يوم اجتماع بعد 9:30': 'Runs automatically every meeting day after 9:30',
  'ما في حالات للنقل': 'No cases to move',
  'سجل التعديلات': 'Change log', 'الصفة': 'Role', 'مقيم': 'Resident', 'أخصائي': 'Specialist', 'مسؤول': 'Admin',
  'إنشاء كود': 'Create code', 'كود': 'Code',
  'ابعتله الكود. ما بيظهر مرة تانية (بتقدر تعمل كود جديد بأي وقت).': 'Send them the code. It will not be shown again (you can make a new code any time).',
  'واتساب': 'WhatsApp', 'نسخ': 'Copy', 'انسخ': 'Copy', 'تمام': 'Done',
  'للمسؤول فقط': 'Admin only', 'ما بتقدر توقف حسابك': 'You cannot disable your own account',
  // ---------- generic
  'حفظ': 'Save', 'إلغاء': 'Cancel', 'إضافة': 'Add', 'انحفظ': 'Saved', 'انحفظت': 'Saved', 'انضافت': 'Added',
  'خطأ': 'Error', 'تم': 'Done', 'ما في': 'None', 'لازم': 'required', 'اختياري)': 'optional)', 'اختياري': 'optional',
  'التاريخ': 'Date', 'السبب': 'Reason', 'اكتب السبب': 'Write the reason', 'اكتب الاسم': 'Enter the name',
  'آخر': 'Last', 'يوم': 'days', 'أيام': 'days', 'سنة': 'y', 'دخل': 'admitted', 'تلقائي': 'automatic',
  'الصف تغيّر بالشيت، حدّث الصفحة': 'The row changed in the sheet, refresh the page',
  'المريض مش موجود بالـ INPATIENT (يمكن انتقل أو انحذف). حدّث الصفحة.': 'Patient not found in INPATIENT (moved or deleted?). Refresh the page.',
  'القسم مش موجود بالشيت:': 'Section not found in the sheet:',
  'اسم أو رقم هوية': 'Name or ID number',
  'بنحط': 'We put', 'بعدين': 'later',
  // ---------- offline
  'أوفلاين': 'Offline', 'بانتظار الإرسال': 'Waiting to send',
  'ما في نت. البيانات المعروضة من آخر تحديث، والملاحظات بتنحفظ وبتنبعت لما يرجع النت.': 'No internet. Showing data from the last refresh; notes are saved and sent when the connection returns.',
  'بدها نت': 'Needs internet',
  'هاي الخطوة بدها نت عشان تنفحص مع الشيت. جرب لما يرجع النت.': 'This step needs internet to be checked against the sheet. Try when you are back online.',
  'انحفظت على الجهاز وبتنبعت لما يرجع النت': 'Saved on this device; will be sent when the connection returns',
  'انبعت كل اللي كان مستني': 'Everything pending was sent',
  'من القائمة المعتمدة (ICD-10)': 'from the approved list (ICD-10)',
  'التشخيص المكتوب:': 'Written diagnosis:', 'اختار التشخيص المعتمد اللي بيطابقه.': 'Choose the matching approved diagnosis.',
  'اختار التشخيص من القائمة المعتمدة': 'Choose the diagnosis from the approved list',
  'اختار التشخيص النهائي من القائمة المعتمدة': 'Choose the final diagnosis from the approved list',
  'التشخيص عند الخروج': 'Diagnosis at discharge', 'التشخيص تغيّر عن تشخيص الدخول': 'Diagnosis changed from admission diagnosis',
  'التشخيص النهائي': 'Final diagnosis', 'كل التشخيصات المعتمدة': 'All approved diagnoses',
  'رقم الهوية إجباري': 'ID number is required', 'رقم الجوال إجباري': 'Mobile number is required',
  'اللغة': 'Language', 'English': 'English', 'عربي': 'عربي'
};
var PATTERNS = [
  [/اليوم (\d+)/g, 'Day $1'],
  [/(\d+) يوم/g, '$1 days'],
  [/(\d+) أيام/g, '$1 days'],
  [/(\d+) سنة/g, '$1 y'],
  [/Post-op day/g, 'Post-op day'],
  [/خطوة (\d) من 3/g, 'Step $1 of 3'],
  [/(\d+) نتيجة/g, '$1 results'],
  [/(\d+) حالة/g, '$1 cases'],
  [/من (\d+ days)/g, 'for $1'],
  [/(\d+) فعّال/g, '$1 active'],
  [/آخر (\d+)/g, 'last $1'],
  [/دخل (\d)/g, 'admitted $1'],
  [/عملية (\d)/g, 'Operation $1'],
  [/وفد ·/g, 'Visiting team ·'],
  [/الصور \(/g, 'Images ('],
  [/Trach \/ مشترك/g, 'Trach / shared'],
  [/(^|[^\u0621-\u064A])(الأحد|الاثنين|الثلاثاء|الأربعاء|الخميس|الجمعة|السبت)(?=$|[^\u0621-\u064A])/g, function (m, a, d) { return a + D[d]; }],
  [/(^|[^\u0621-\u064A])(أطفال|جراحة رجال|جراحة حريم|جراحة ميداني|عناية متوسطة)(?=$|[^\u0621-\u064A])/g, function (m, a, d) { return a + D[d]; }]
];
// Inside longer text only multi-word or long phrases are swapped; short single words are swapped only when they are
// the whole text of an element (buttons, labels), so free text such as notes is not chopped up.
var keys = Object.keys(D).filter(function (k) { return D[k] !== k && (k.indexOf(' ') > 0 || k.length >= 6); }).sort(function (a, b) { return b.length - a.length; });
function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
// Arabic-letter boundaries so a phrase never matches inside a longer word (names stay intact).
var AR = '\\u0621-\\u064A\\u0660-\\u0669\\u0671-\\u06D3';
var BIG = new RegExp('(^|[^' + AR + '])(' + keys.map(esc).join('|') + ')(?=$|[^' + AR + '])', 'g');
var HAS_AR = /[؀-ۿ]/;
function tr(s) {
  if (!s || !HAS_AR.test(s)) return s;
  var t = s.trim(); if (D[t] && D[t] !== t) return s.replace(t, D[t]);
  // a known phrase wrapped in symbols, e.g. "＋ مهمة", "‹ إلغاء", "✎ قرار الاجتماع"
  var m = /^([^\u0600-\u06FF]*?)([\u0600-\u06FF][^]*?[\u0600-\u06FF\)؟]|[\u0600-\u06FF])([^\u0600-\u06FF]*)$/.exec(t);
  if (m && D[m[2]] && D[m[2]] !== m[2]) return s.replace(t, m[1].replace('‹', '›') + D[m[2]] + m[3].replace('‹', '›'));
  var o = s;
  for (var i = 0; i < PATTERNS.length; i++) o = o.replace(PATTERNS[i][0], PATTERNS[i][1]);
  o = o.replace(BIG, function (m, pre, k) { return pre + D[k]; });
  return o;
}
var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, OPTION: 0 };
function walk(root) {
  if (!root) return;
  if (root.nodeType === 3) { var p = root.parentNode; if (p && !SKIP[p.nodeName] && !(p.closest && p.closest('[data-nt]'))) { var n = tr(root.nodeValue); if (n !== root.nodeValue) root.nodeValue = n; } return; }
  if (root.nodeType !== 1 || (root.hasAttribute && root.hasAttribute('data-nt'))) return;
  ['placeholder', 'title', 'aria-label'].forEach(function (a) { var v = root.getAttribute(a); if (v && HAS_AR.test(v)) root.setAttribute(a, tr(v)); });
  if (SKIP[root.nodeName]) return;
  for (var c = root.firstChild; c; c = c.nextSibling) walk(c);
}
var obs = null;
function apply() {
  var en = getLang() === 'en';
  document.documentElement.setAttribute('dir', en ? 'ltr' : 'rtl');
  document.documentElement.setAttribute('lang', en ? 'en' : 'ar');
  document.documentElement.classList.toggle('en', en);
  if (obs) { obs.disconnect(); obs = null; }
  if (!en) return;
  walk(document.body);
  obs = new MutationObserver(function (ms) {
    obs.disconnect();
    ms.forEach(function (m) {
      if (m.type === 'characterData') walk(m.target);
      else m.addedNodes.forEach(walk);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  });
  obs.observe(document.body, { childList: true, subtree: true, characterData: true });
}
window.ENT_I18N = { lang: getLang, set: function (l) { setLang(l); location.reload(); }, tr: function (s) { return getLang() === 'en' ? tr(s) : s; }, apply: apply };
if (document.body) apply(); else document.addEventListener('DOMContentLoaded', apply);
})();

/* Approved ENT diagnoses (WHO ICD-10 + ICD-9-CM) and procedures (ICD-9-CM Vol.3).
   Procedure list from the residency app ICD tab; diagnosis list curated for ENT inpatients. */
window.ENT_DX = [{"n":"Acute tonsillitis","i10":"J03.9","i9":"463","al":"\\baft\\b|follicular|membran|acute tons|adenotonsillitis$","g":"Pharynx"},{"n":"Chronic tonsillitis","i10":"J35.0","i9":"474.00","al":"ch\\.? *tons|chronic tons|recurrent tons","g":"Pharynx"},{"n":"Chronic adenotonsillitis","i10":"J35.0","i9":"474.02","al":"chronic adenotons|tonsillitis and adenoiditis|adenoiditis","g":"Pharynx"},{"n":"Hypertrophy of tonsils","i10":"J35.1","i9":"474.11","al":"tons[ui]llar hypertroph|kissing","g":"Pharynx"},{"n":"Hypertrophy of adenoids","i10":"J35.2","i9":"474.12","al":"adenoid hyp|hypertrophy of adenoid|adenoid hpert","g":"Pharynx"},{"n":"Adenotonsillar hypertrophy","i10":"J35.3","i9":"474.10","al":"adenoton[s]?[ui]l+ar hyp|tonsils with adenoids","g":"Pharynx"},{"n":"Obstructive sleep apnoea","i10":"G47.3","i9":"327.23","al":"\\bosa\\b|\\bosp\\b|sleep apn","g":"Pharynx"},{"n":"Peritonsillar abscess","i10":"J36","i9":"475","al":"peri ?ton?s?[iu]l+[ae]r? *(abs|abc|absc)|quinsy","g":"Pharynx"},{"n":"Peritonsillar cellulitis","i10":"J36","i9":"475","al":"peri ?ton?s?[iu]l+[ae]r? *cellul","g":"Pharynx"},{"n":"Parapharyngeal abscess","i10":"J39.0","i9":"478.22","al":"parapha.*abs|parapha.*abc","g":"Pharynx"},{"n":"Parapharyngeal cellulitis","i10":"J39.0","i9":"478.22","al":"parapha.*cellul","g":"Pharynx"},{"n":"Retropharyngeal abscess","i10":"J39.0","i9":"478.24","al":"retropha","g":"Pharynx"},{"n":"Acute pharyngitis","i10":"J02.9","i9":"462","al":"pharyngitis","g":"Pharynx"},{"n":"Acute nasopharyngitis","i10":"J00","i9":"460","al":"nasopharyngitis","g":"Pharynx"},{"n":"Infectious mononucleosis","i10":"B27.9","i9":"075","al":"mononucleos|\\bebv\\b","g":"Pharynx"},{"n":"Post-tonsillectomy haemorrhage","i10":"T81.0","i9":"998.11","al":"post[- ]?tons.*(bleed|hem|haem)|tonsillectomy bleeding","g":"Pharynx"},{"n":"Post-adenoidectomy haemorrhage","i10":"T81.0","i9":"998.11","al":"post[- ]?adenoid.*(bleed|hem|haem)","g":"Pharynx"},{"n":"Poor oral intake after tonsillectomy","i10":"T81.8","i9":"998.89","al":"oral intake post","g":"Pharynx"},{"n":"Post-tonsillectomy infection","i10":"T81.4","i9":"998.59","al":"post tons.*infect","g":"Pharynx"},{"n":"Tonsillar mass, uncertain behaviour","i10":"D37.0","i9":"235.1","al":"tonsil+ar mass|oro ?pha.*mass","g":"Pharynx"},{"n":"Malignant neoplasm of tonsil","i10":"C09.9","i9":"146.0","al":"tonsil+ar (cancer|carcinoma|lymphoma)","g":"Pharynx"},{"n":"Nasopharyngeal carcinoma","i10":"C11.9","i9":"147.9","al":"nasopharyngeal (cancer|carcinoma)|\\bnpc\\b","g":"Pharynx"},{"n":"Ludwig angina","i10":"K12.2","i9":"528.3","al":"ludwig","g":"Neck"},{"n":"Deep neck space infection","i10":"L03.8","i9":"682.1","al":"deep neck","g":"Neck"},{"n":"Necrotising fasciitis of neck","i10":"M72.6","i9":"728.86","al":"necroti[sz]ing fasc","g":"Neck"},{"n":"Neck abscess","i10":"L02.1","i9":"682.1","al":"neck abscess|submandibular (swelling|abscess)","g":"Neck"},{"n":"Suppurative cervical lymphadenitis","i10":"L04.0","i9":"683","al":"lymphadenitis","g":"Neck"},{"n":"Neck mass","i10":"R22.1","i9":"784.2","al":"neck mass|neck swelling","g":"Neck"},{"n":"Branchial cleft cyst","i10":"Q18.0","i9":"744.42","al":"branchial","g":"Neck"},{"n":"Thyroglossal duct cyst","i10":"Q89.2","i9":"759.2","al":"thyroglossal","g":"Neck"},{"n":"Nontoxic single thyroid nodule","i10":"E04.1","i9":"241.0","al":"thyroid nodule|goit","g":"Neck"},{"n":"Malignant neoplasm of thyroid","i10":"C73","i9":"193","al":"thyroid (cancer|carcinoma)","g":"Neck"},{"n":"Sialadenitis","i10":"K11.2","i9":"527.2","al":"sialaden|parotitis","g":"Neck"},{"n":"Benign neoplasm of parotid gland","i10":"D11.0","i9":"210.2","al":"parotid (tumou?r|mass|adenoma)|pleomorphic","g":"Neck"},{"n":"Penetrating injury of neck","i10":"S11.9","i9":"874.8","al":"neck (injury|wound)|penetrat|shrap|stab","g":"Neck"},{"n":"Acute epiglottitis / supraglottitis","i10":"J05.1","i9":"464.30","al":"epiglot|supra ?gl[ou]t+[iu]t","g":"Larynx & airway"},{"n":"Croup (acute laryngotracheitis)","i10":"J05.0","i9":"464.4","al":"croup|laryngotrach|subglot+[iu]tis|subglotitis","g":"Larynx & airway"},{"n":"Laryngeal oedema","i10":"J38.4","i9":"478.6","al":"(supraglottic|subglottic|vc|laryngeal) (o?edema)","g":"Larynx & airway"},{"n":"Angioedema","i10":"T78.3","i9":"995.1","al":"angio ?o?edema","g":"Larynx & airway"},{"n":"Subglottic stenosis","i10":"J38.6","i9":"478.74","al":"subglottic stenosis|supra ?stomal","g":"Larynx & airway"},{"n":"Tracheal stenosis","i10":"J39.8","i9":"519.19","al":"tracheal stenosis","g":"Larynx & airway"},{"n":"Vocal cord paralysis","i10":"J38.0","i9":"478.30","al":"v\\.?c\\.? paraly|vocal cord paraly|cord palsy","g":"Larynx & airway"},{"n":"Vocal cord mass, uncertain behaviour","i10":"D38.0","i9":"235.6","al":"v\\.?c\\.? mass|vocal cord mass","g":"Larynx & airway"},{"n":"Leukoplakia of vocal cords","i10":"J38.3","i9":"478.79","al":"leukoplak","g":"Larynx & airway"},{"n":"Polyp of vocal cord","i10":"J38.1","i9":"478.4","al":"vocal (cord|fold) polyp","g":"Larynx & airway"},{"n":"Malignant neoplasm of larynx","i10":"C32.9","i9":"161.9","al":"laryn.*(carcinoma|cancer|scc)","g":"Larynx & airway"},{"n":"Laryngomalacia","i10":"Q31.5","i9":"748.3","al":"laryngomalac","g":"Larynx & airway"},{"n":"Foreign body in respiratory tract (aspiration)","i10":"T17.9","i9":"934.9","al":"f\\.?b\\.? *(aspir|inhal)|foreign body aspir|aspration","g":"Larynx & airway"},{"n":"Foreign body in oesophagus","i10":"T18.1","i9":"935.1","al":"f\\.?b\\.? *swallow|foregin body swallow|esophag.*foreign","g":"Larynx & airway"},{"n":"Foreign body in pharynx","i10":"T17.2","i9":"933.0","al":"pharyn.*foreign|foreign.*pharyn|due to fb","g":"Larynx & airway"},{"n":"Tracheostomy status (care / decannulation)","i10":"Z93.0","i9":"V44.0","al":"trach?e?o?st?omy|trachstomy|tracystomy|trachectomy|decanul","g":"Larynx & airway"},{"n":"Prolonged intubation (ICU, for tracheostomy)","i10":"Z99.1","i9":"V46.11","al":"prolong|intubat|\\bett\\b","g":"Larynx & airway"},{"n":"Blunt neck trauma","i10":"S19.9","i9":"959.09","al":"blunt|neck trauma|strangul|hanging","g":"Neck"},{"n":"Fracture of cervical spine","i10":"S12.9","i9":"805.00","al":"cervical (spine )?(fract|#|injur)|c-?spine|\\bc[1-7]\\b.*(fract|#)","g":"Neck"},{"n":"Dependence on ventilator (ICU, for tracheostomy)","i10":"Z99.1","i9":"V46.11","al":"\\bmv\\b|ventilat|rosc|cva|brain","g":"Larynx & airway"},{"n":"Epistaxis","i10":"R04.0","i9":"784.7","al":"epistax","g":"Nose & sinus"},{"n":"Deviated nasal septum","i10":"J34.2","i9":"470","al":"\\bdns\\b|septal deviat|deviated|septal spur|caudal septal","g":"Nose & sinus"},{"n":"Abscess of nose (vestibular / septal)","i10":"J34.0","i9":"478.19","al":"vestib[uil]+[ae]r? *abs|nasal abs|nasal abc|septal abs|vestibule abs|vestibul[ae]r abc","g":"Nose & sinus"},{"n":"Nasal vestibulitis / furunculosis","i10":"J34.0","i9":"478.19","al":"vestibulitis|furunc","g":"Nose & sinus"},{"n":"Nasal septal haematoma","i10":"J34.8","i9":"478.19","al":"septal h(a)?ematoma|septal heamatoma","g":"Nose & sinus"},{"n":"Hypertrophy of nasal turbinates","i10":"J34.3","i9":"478.0","al":"turbinate hyp|concha bullosa","g":"Nose & sinus"},{"n":"Nasal septal perforation / synechiae","i10":"J34.8","i9":"478.19","al":"perforation|adhesion|synech","g":"Nose & sinus"},{"n":"Allergic rhinitis","i10":"J30.4","i9":"477.9","al":"allergic rhinitis|\\bar\\b","g":"Nose & sinus"},{"n":"Acute rhinosinusitis","i10":"J01.9","i9":"461.9","al":"acute rhino ?sinus|\\bars\\b","g":"Nose & sinus"},{"n":"Chronic rhinosinusitis without polyps","i10":"J32.9","i9":"473.9","al":"crs ?w(ith)?o(ut)? ?(np|polyp)|crs without|chronic rhinosinusitis$","g":"Nose & sinus"},{"n":"Chronic rhinosinusitis with nasal polyps","i10":"J33.9","i9":"471.9","al":"crs ?w(ith)? ?(np|bil|nasal)|crswnp|nasal polyp|\\bnp\\b|polyposis","g":"Nose & sinus"},{"n":"Antrochoanal polyp","i10":"J33.8","i9":"471.0","al":"antrochoa?nal|antrochananal","g":"Nose & sinus"},{"n":"Allergic fungal rhinosinusitis","i10":"J32.9","i9":"473.9","al":"afrs|allergic fungal|fungal ?rs","g":"Nose & sinus"},{"n":"Invasive fungal sinusitis (mucormycosis)","i10":"B46.1","i9":"117.7","al":"mucor","g":"Nose & sinus"},{"n":"Preseptal (periorbital) cellulitis","i10":"L03.2","i9":"682.0","al":"pre ?septal","g":"Nose & sinus"},{"n":"Orbital cellulitis / subperiosteal abscess","i10":"H05.0","i9":"376.01","al":"orbital cellul|subperiosteal","g":"Nose & sinus"},{"n":"Pott puffy tumour (frontal osteomyelitis)","i10":"M86.8","i9":"730.08","al":"pott","g":"Nose & sinus"},{"n":"Fracture of nasal bones","i10":"S02.2","i9":"802.0","al":"nasal bone|nasal #|nasal fract","g":"Nose & sinus"},{"n":"Choanal atresia","i10":"Q30.0","i9":"748.0","al":"choanal atresia","g":"Nose & sinus"},{"n":"Inverted papilloma","i10":"D14.0","i9":"212.0","al":"inverted papilloma","g":"Nose & sinus"},{"n":"Sinonasal mass, uncertain behaviour","i10":"D38.5","i9":"235.9","al":"(nasal|sinonasal|post-?nasal) mass","g":"Nose & sinus"},{"n":"Pituitary adenoma","i10":"D35.2","i9":"227.3","al":"pituitary","g":"Nose & sinus"},{"n":"Facial cellulitis","i10":"L03.2","i9":"682.0","al":"facial cellul","g":"Nose & sinus"},{"n":"Facial soft tissue injury","i10":"S09.9","i9":"959.09","al":"facial trauma|face injury","g":"Nose & sinus"},{"n":"Acute otitis media","i10":"H66.9","i9":"382.9","al":"\\ba\\.?o\\.?m\\b|acute otitis media","g":"Ear"},{"n":"Acute mastoiditis","i10":"H70.0","i9":"383.00","al":"mast[oi]+d+itis|masoiditis|mastoditis","g":"Ear"},{"n":"Mastoid (subperiosteal) abscess","i10":"H70.0","i9":"383.01","al":"mastoid abs|mastiod abs","g":"Ear"},{"n":"Otitis media with effusion","i10":"H65.9","i9":"381.4","al":"\\bome\\b|glue ear|effusion","g":"Ear"},{"n":"Chronic suppurative otitis media, mucosal","i10":"H66.1","i9":"382.1","al":"mucosal csom|csom|chronic suppurative","g":"Ear"},{"n":"Cholesteatoma (squamous CSOM)","i10":"H71","i9":"385.30","al":"chol?esteatoma|chloesteatoma|seq?uam[ou]s","g":"Ear"},{"n":"Perforation of tympanic membrane","i10":"H72.9","i9":"384.20","al":"tm perf|tympanic membrane perf","g":"Ear"},{"n":"Otosclerosis","i10":"H80.9","i9":"387.9","al":"otoscler","g":"Ear"},{"n":"Acute otitis externa","i10":"H60.9","i9":"380.10","al":"\\baoe\\b|otitis externa","g":"Ear"},{"n":"Malignant otitis externa","i10":"H60.2","i9":"380.14","al":"malignant otitis|\\bmoe\\b","g":"Ear"},{"n":"Subcutaneous abscess (supra / peri / retro-auricular)","i10":"L02.0","i9":"682.0","al":"subcut|s\\.?c\\.? abs|(supra|peri|retro) ?-?auric[ul]+ar (abs|abc|collection)|scalp abs|temporal abs","g":"Ear"},{"n":"Perichondritis / abscess of auricle","i10":"H61.0","i9":"380.01","al":"perichondr|auric[ul]+ar abs|tragal abs|tragel abc","g":"Ear"},{"n":"Haematoma of auricle","i10":"H61.1","i9":"380.31","al":"auric.*h(a)?ematoma","g":"Ear"},{"n":"Stenosis of external ear canal","i10":"H61.3","i9":"380.50","al":"eac stenosis","g":"Ear"},{"n":"External ear canal mass","i10":"D48.5","i9":"238.2","al":"eac mass","g":"Ear"},{"n":"Keloid of auricle","i10":"L91.0","i9":"701.4","al":"kel+oid","g":"Ear"},{"n":"Preauricular sinus / abscess","i10":"Q18.1","i9":"744.46","al":"preauricular","g":"Ear"},{"n":"Vestibular neuritis","i10":"H81.2","i9":"386.12","al":"vestib[uil]+ar n[eu]+ritis|vestibuar nueritis|vestibular syndrome","g":"Ear"},{"n":"Benign paroxysmal positional vertigo","i10":"H81.1","i9":"386.11","al":"bppv|positional vertigo","g":"Ear"},{"n":"Meniere disease","i10":"H81.0","i9":"386.00","al":"meni[eè]re","g":"Ear"},{"n":"Sudden sensorineural hearing loss","i10":"H91.2","i9":"388.2","al":"sudden.*hearing|ssnhl","g":"Ear"},{"n":"Bell palsy (facial nerve palsy)","i10":"G51.0","i9":"351.0","al":"bell|facial (nerve )?pals","g":"Ear"},{"n":"Fracture of temporal bone / mastoid","i10":"S02.1","i9":"801.00","al":"mastoid #|temporal bone fract","g":"Ear"},{"n":"Foreign body in ear","i10":"T16","i9":"931","al":"foreign body.*ear|f\\.?b\\.? ear","g":"Ear"},{"n":"Foreign body in nose","i10":"T17.1","i9":"932","al":"foreign body.*nose|f\\.?b\\.? nose","g":"Ear"},{"n":"Other condition (specify in detail)","i10":"R69","i9":"799.9","al":"","g":"Other"}];
window.ENT_PROC_CODE = {"Bilateral FESS":"22.63","Rt FESS":"22.63","Lt FESS":"22.63","Revision FESS":"22.63","Septoplasty":"21.88","Endoscopic septoplasty":"21.88","Septorhinoplasty":"21.87","Bilateral inferior turbinate outfracture":"21.62","Inferior turbinate reduction":"21.69","Concha bullosa trimming":"21.69","Polypectomy":"21.31","Antrochoanal polyp excision":"22.2","Frontal sinusotomy":"22.41","Sphenoidotomy":"22.52","Middle meatal antrostomy":"22.2","Nasal packing":"21.01","Silastic splints":"21.99","Cauterization":"21.03","Closed reduction nasal bones":"21.71","Myringotomy + V tube":"20.01","Myringoplasty":"19.4","Tympanoplasty":"19.52","Cortical mastoidectomy":"20.41","Canal wall down mastoidectomy":"20.49","Radical mastoidectomy":"20.42","Meatoplasty":"18.6","Ear exploration":"20.23","Excision of preauricular sinus":"18.21","Tonsillectomy":"28.2","Adenoidectomy":"28.6","Endoscopic adenoidectomy":"28.6","Adenotonsillectomy":"28.3","I&D peritonsillar abscess":"28.0","DL":"31.42","DL + biopsy":"31.43","Microlaryngoscopy + excision":"30.09","Bronchoscopy":"33.23","Rigid bronchoscopy + FB removal":"98.15","Esophagoscopy":"42.23","Esophagoscopy + FB removal":"98.02","Tracheostomy":"31.1","Tracheostomy tube change":"97.23","I&D neck abscess":"86.04","Excision of neck mass":"86.3","Excisional LN biopsy":"40.11","Thyroglossal cyst excision (Sistrunk)":"06.7","Branchial cyst excision":"29.2","Superficial parotidectomy":"26.31","Total thyroidectomy":"06.4","Hemithyroidectomy":"06.2","Submandibular gland excision":"26.32","EUA + biopsy":"29.12"};
window.ENT_PROC_ALL = [["Otology",[["20.01","Myringotomy with insertion of tube (grommet)"],["20.09","Other myringotomy"],["20.1","Removal of tympanostomy tube"],["19.4","Myringoplasty (type I tympanoplasty)"],["19.52","Type II tympanoplasty"],["19.53","Type III tympanoplasty"],["19.6","Revision of tympanoplasty"],["19.3","Other operations on ossicular chain (ossiculoplasty)"],["19.11","Stapedectomy with incus replacement"],["19.19","Other stapedectomy / stapedotomy"],["20.41","Simple (cortical) mastoidectomy"],["20.42","Radical mastoidectomy"],["20.49","Other mastoidectomy (modified radical, atticotomy)"],["20.92","Revision of mastoidectomy"],["20.98","Cochlear implant, multiple channel"],["20.95","Implantation of electromagnetic hearing device (BAHA)"],["18.6","Reconstruction of external auditory canal (canaloplasty)"],["18.21","Excision of preauricular sinus"],["18.5","Surgical correction of prominent ear (otoplasty)"],["18.29","Excision or destruction of other lesion of external ear"],["98.11","Removal of foreign body from ear without incision"]]],["Rhinology & sinus",[["21.88","Other septoplasty"],["21.5","Submucous resection of nasal septum"],["21.69","Other turbinectomy (partial / submucosal)"],["21.61","Turbinectomy by diathermy or cryosurgery"],["21.62","Fracture (outfracture) of turbinates"],["21.87","Other rhinoplasty (septorhinoplasty)"],["21.84","Revision rhinoplasty"],["21.71","Closed reduction of nasal fracture"],["21.72","Open reduction of nasal fracture"],["21.03","Control of epistaxis by cauterization (and packing)"],["21.02","Control of epistaxis by posterior (and anterior) packing"],["21.04","Control of epistaxis by ligation of ethmoidal arteries"],["21.31","Local excision or destruction of intranasal lesion (polypectomy)"],["22.2","Intranasal antrotomy (middle meatal antrostomy)"],["22.63","Ethmoidectomy (FESS)"],["22.41","Frontal sinusotomy"],["22.52","Sphenoidotomy"],["22.53","Incision of multiple nasal sinuses"],["22.31","Radical maxillary antrotomy (Caldwell-Luc)"],["22.62","Excision of lesion of maxillary sinus, other approach"],["22.11","Closed (endoscopic) biopsy of nasal sinus"],["21.22","Biopsy of nose"],["21.1","Incision of nose (drainage of septal abscess)"],["16.09","Other orbitotomy (drainage of orbital abscess)"],["09.81","Dacryocystorhinostomy (DCR)"],["29.39","Excision of lesion of pharynx (nasopharyngeal angiofibroma)"]]],["Pharynx & oral cavity",[["28.2","Tonsillectomy without adenoidectomy"],["28.3","Tonsillectomy with adenoidectomy"],["28.6","Adenoidectomy without tonsillectomy"],["28.7","Control of hemorrhage after tonsillectomy and adenoidectomy"],["28.0","Incision and drainage of tonsil and peritonsillar structure"],["28.11","Biopsy of tonsils and adenoids"],["29.12","Pharyngeal biopsy"],["98.13","Removal of foreign body from pharynx without incision"],["27.69","Uvulopalatopharyngoplasty (UPPP), with 29.4"],["27.72","Excision of uvula"],["25.91","Lingual frenotomy"],["25.92","Lingual frenectomy"],["25.02","Open biopsy of tongue"],["25.1","Excision or destruction of lesion of tongue"],["25.2","Partial glossectomy"],["27.49","Other excision of lesion of mouth"],["27.0","Drainage of face and floor of mouth (Ludwig's angina)"],["29.32","Pharyngeal diverticulectomy (Zenker)"]]],["Larynx, airway & endoscopy",[["31.1","Tracheostomy"],["97.23","Replacement of tracheostomy tube"],["31.42","Laryngoscopy and other tracheoscopy (DL)"],["31.43","Closed (endoscopic) biopsy of larynx"],["30.09","Excision or destruction of lesion of larynx (MLS)"],["31.0","Injection of larynx (vocal cord injection)"],["31.92","Lysis of adhesions of trachea or larynx"],["30.1","Hemilaryngectomy"],["30.29","Other partial laryngectomy"],["30.3","Complete (total) laryngectomy"],["30.4","Radical laryngectomy (with neck dissection)"],["31.95","Tracheoesophageal fistulization (voice prosthesis)"],["98.14","Removal of foreign body from larynx without incision"],["98.15","Removal of foreign body from trachea and bronchus without incision"],["33.23","Other bronchoscopy (rigid)"],["33.22","Fiber-optic bronchoscopy"],["42.23","Other esophagoscopy (rigid)"],["98.02","Removal of foreign body from esophagus without incision"],["42.92","Dilation of esophagus"]]],["Head & neck",[["06.2","Unilateral thyroid lobectomy (hemithyroidectomy)"],["06.39","Other partial thyroidectomy (isthmusectomy, subtotal)"],["06.4","Complete thyroidectomy"],["06.52","Complete substernal thyroidectomy"],["06.7","Excision of thyroglossal duct or tract (Sistrunk)"],["06.89","Other parathyroidectomy"],["06.11","Closed (needle) biopsy of thyroid"],["26.31","Partial sialoadenectomy (superficial parotidectomy)"],["26.32","Complete sialoadenectomy (total parotidectomy / submandibular gland excision)"],["26.0","Incision of salivary gland or duct (removal of calculus)"],["26.29","Excision of other lesion of salivary gland (ranula)"],["26.12","Open biopsy of salivary gland or duct"],["40.11","Biopsy of lymphatic structure (excision biopsy of node)"],["40.21","Excision of deep cervical lymph node"],["40.3","Regional lymph node excision (selective neck dissection)"],["40.41","Radical neck dissection, unilateral"],["40.42","Radical neck dissection, bilateral"],["29.2","Excision of branchial cleft cyst or vestige"],["40.29","Simple excision of other lymphatic structure (cystic hygroma)"],["86.04","Incision with drainage of skin and subcutaneous tissue (neck abscess)"],["86.3","Local excision of lesion of skin and subcutaneous tissue"]]],["Facial plastics & trauma",[["86.22","Excisional debridement of wound"],["86.05","Removal of foreign body from skin and subcutaneous tissue (shrapnel)"],["86.59","Closure of skin and subcutaneous tissue of other sites"],["18.4","Suture of laceration of external ear"],["21.81","Suture of laceration of nose"],["27.51","Suture of laceration of lip"],["76.72","Open reduction of malar and zygomatic fracture"],["76.76","Open reduction of mandibular fracture"],["18.39","Other excision of external ear (partial amputation)"]]]];

/* ENT Department app — front end. Talks to the Apps Script web app in config.js. */
(function () {
'use strict';

/* ------------------------------------------------------------ safe storage + crash screen */
// Apps Script serves the page in a sandboxed iframe where localStorage can throw. Fall back quietly.
const store = (function () {
  const mem = {};
  function pick(name) { try { const s = window[name]; const k = '__t'; s.setItem(k, '1'); s.removeItem(k); return s; } catch (e) { return null; } }
  const s = pick('localStorage') || pick('sessionStorage');
  return {
    getItem(k) { try { if (s) return s.getItem(k); } catch (e) {} return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null; },
    setItem(k, v) { try { if (s) { s.setItem(k, v); return; } } catch (e) {} mem[k] = String(v); },
    removeItem(k) { try { if (s) s.removeItem(k); } catch (e) {} delete mem[k]; },
  };
})();
function showCrash(msg) {
  try {
    const d = document.createElement('div');
    d.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;z-index:99999;background:#7f1d1d;color:#fff;padding:12px;border-radius:10px;font:13px/1.5 monospace;direction:ltr;white-space:pre-wrap;max-height:45vh;overflow:auto';
    d.textContent = 'App error (send a screenshot, tap to close):\n' + msg;
    d.onclick = () => d.remove();
    document.body.appendChild(d);
  } catch (e) {}
}
window.addEventListener('error', (e) => showCrash((e.message || '') + (e.error && e.error.stack ? '\n' + e.error.stack : '')));
window.addEventListener('unhandledrejection', (e) => { if (e.reason && e.reason.shown) { e.preventDefault(); return; } showCrash('Promise: ' + (e.reason && (e.reason.stack || e.reason.message) || e.reason)); });

/* ------------------------------------------------------------ constants */
// INPATIENT column indexes (0-based)
const K = { NAME:0, MOBILE:1, DOB:2, AGE:3, GENDER:4, WARD:5, DOA:6, ID:7, DX:8, HX:9, PROGRESS:10, PLAN:11, MEDS:12,
  ADMBY:13, SURG:14, LABS:15, IMAGING:16, BIOPSY:17, RESULT:18, CULTURE:19, OTHER:20, DISTO:21, DISDATE:22, LP:23, NOTES:24 };
const IN_LABELS = ['NAME','Mobile Number','DOB','Age','GENDER','WARD','DOA','ID','DIAGNOSIS','ADMISSION HISTORY & EXAMINATION','DAILY PROGRESS','PLAN','MEDICATIONS','ADMITTED BY','SURGERIES','LABS','IMAGING','BIOPSY','RESULT','CULTURE','OTHER TREATMENTS','DISCHARGED TO','DISCHARGE DATE','lp','NOTES'];
const EDIT_KEYS = { 0:'name',1:'mobile',2:'dob',3:'age',4:'gender',5:'ward',6:'doa',7:'nid',8:'dx',9:'hx',12:'meds',13:'admittedBy',14:'surgeries',15:'labs',16:'imaging',17:'biopsy',18:'result',19:'culture',20:'other',24:'notes' };
// ENT DATABASE column indexes (0-based)
const DB = { NAME:0, MOBILE:1, DOB:2, AGE:3, GENDER:4, WARD:5, DOA:6, ID:7, FILE:8, HX:9, EXAM:10, LABS:11, IMAGING:12, DX:13,
  ADMBY:14, SURG:15, BIOPSY:16, RESULT:17, CULTURE:18, OTHER:19, PROGRESS:20, PLAN:21, DISTO:22, DISDATE:23, DISBY:24, NOTES:25,
  OUTCOME:26, CATEGORY:27, APPID:28, BXDONE:29 };
const DB_LABELS = ['NAME','Mobile','DOB','Age','Gender','Ward','DOA','ID','File number','History','Examination','Labs','Imaging','DIAGNOSIS','Admitted by','Surgeries','Biopsy','Result','Culture / antibiotics','Other treatments','Daily progress','Plan','Discharged to','Discharge date','Discharged by','Notes','Outcome','Category','App ID','Biopsy done'];

const GROUPS = [
  { key: 'new',   title: 'دخول جديد',        color: 'var(--new)',  sub: 'بيتعرض بأول اجتماع' },
  { key: 'done',  title: 'حالات منجزة',     color: 'var(--done)', sub: 'انعملت العملية، بتضل هون لحد الخروج' },
  { key: 'dept',  title: 'حالات القسم',       color: 'var(--dept)' },
  { key: 'shared', title: 'حالات مشتركة',     color: 'var(--shared)', sub: 'مرضى أقسام تانية بنتابعهم' },
  { key: 'ops',   title: 'عمليات مجدولة',      color: 'var(--op)',   sub: 'حالات العمليات والوفد' },
  { key: 'trach', title: 'Tracheostomy', color: 'var(--trach)' }
];
const SECTION_NAMES = { new: 'دخول جديد', dept: 'حالات القسم', ops: 'حالات العمليات', wafd: 'عمليات الوفد', shared: 'حالات مشتركة', trach: 'Tracheostomy' };
const PROCS = {
  'Nose & sinus': ['Bilateral FESS','Rt FESS','Lt FESS','Revision FESS','Septoplasty','Endoscopic septoplasty','Septorhinoplasty','Bilateral inferior turbinate outfracture','Inferior turbinate reduction','Concha bullosa trimming','Polypectomy','Antrochoanal polyp excision','Frontal sinusotomy','Sphenoidotomy','Middle meatal antrostomy','Nasal packing','Silastic splints','Cauterization','Closed reduction nasal bones'],
  'Ear': ['Myringotomy + V tube','Myringoplasty','Tympanoplasty','Cortical mastoidectomy','Canal wall down mastoidectomy','Radical mastoidectomy','Meatoplasty','Ear exploration','Excision of preauricular sinus'],
  'Throat & airway': ['Tonsillectomy','Adenoidectomy','Endoscopic adenoidectomy','Adenotonsillectomy','I&D peritonsillar abscess','DL','DL + biopsy','Microlaryngoscopy + excision','Bronchoscopy','Rigid bronchoscopy + FB removal','Esophagoscopy','Esophagoscopy + FB removal','Tracheostomy','Tracheostomy tube change'],
  'Head & neck': ['I&D neck abscess','Excision of neck mass','Excisional LN biopsy','Thyroglossal cyst excision (Sistrunk)','Branchial cyst excision','Superficial parotidectomy','Total thyroidectomy','Hemithyroidectomy','Submandibular gland excision','EUA + biopsy']
};
const OUTCOMES = [
  { v: 'Improved', t: 'تحسن (Improved)' },
  { v: 'Referred', t: 'تحويل (Referred)', needs: true },
  { v: 'Transferred', t: 'نقل لقسم آخر (Transferred)', needs: true },
  { v: 'LAMA', t: 'خرج على مسؤوليته (LAMA)' },
  { v: 'Death', t: 'وفاة (Death)' }
];
const AV_COLORS = { new: '#f59e0b', done: '#9333ea', dept: '#2563eb', ops: '#7c3aed', wafd: '#db2777', trach: '#0d9488' };

const ICON = {
  pts: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  meet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>',
  or: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 21l9-9M12.2 6.2l5.6 5.6M15 3l6 6-8 8-6-6z"/></svg>',
  bx: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/><path d="M7 15h10"/></svg>',
  db: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5M3 12c0 1.7 4 3 9 3s9-1.3 9-3"/></svg>',
  more: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/></svg>',
  task: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
  admin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>',
  cam: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>'
};

/* ---------------------------------------------------------------- state */
const S = {
  token: store.getItem('ent_token') || '',
  me: JSON.parse(store.getItem('ent_me') || 'null'),
  ward: null, db: null, bx: null, wl: null, users: null,
  filter: 'all', dbq: { q: '', sort: 'date-desc', outcome: '', cat: '', year: '', bx: '', page: 0, sel: {} , list: '' },
  bxTab: 'pending', bxq: '', opsTab: 'today', imgCache: {}, meetIdx: 0, modal: false
};
window.__ENT = { S, api: (a, d) => api(a, d) };   // handle for the automated UI tests

/* -------------------------------------------------------------- helpers */
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const initial = n => (String(n || '?').trim().replace(/^(د\.|طفل[ة]?)\s*/, '')[0] || '?');
const norm = s => String(s || '').replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase().replace(/\s+/g, ' ').trim();
function pd(s) { const m = String(s || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/); if (!m) return null; let d = +m[1], mo = +m[2]; if (mo > 12 && d <= 12) [d, mo] = [mo, d]; if (mo < 1 || mo > 12 || d < 1 || d > 31) return null; return new Date(+m[3], mo - 1, d); }
function fmt(d) { return d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear(); }
function todayStr() { return S.ward ? S.ward.today : fmt(new Date()); }
function today() { return pd(todayStr()) || new Date(new Date().toDateString()); }
function daysBetween(a, b) { return Math.round((b - a) / 86400000); }
function isoToDmy(v) { const m = String(v).match(/(\d{4})-(\d{2})-(\d{2})/); return m ? (+m[3]) + '/' + (+m[2]) + '/' + m[1] : v; }
function dmyToIso(v) { const d = pd(v); return d ? d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') : ''; }
function ordinal(n) { const s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
function lastDateIn(text) { let best = null; String(text || '').replace(/(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?/g, (m, d, mo, y) => { const dt = y ? new Date(+y, +mo - 1, +d) : dmNear(+d, +mo); if (!best || dt > best) best = dt; return m; }); return best; }
function firstDateIn(text) { const m = String(text || '').match(/(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?/); return m ? (m[3] ? new Date(+m[3], +m[2] - 1, +m[1]) : dmNear(+m[1], +m[2])) : null; }
// a day/month with no year: the year that puts it nearest to today (1/1 written on 31/12 is next year)
function dmNear(d, mo) { const t = today(); let dt = new Date(t.getFullYear(), mo - 1, d); if (dt - t > 182 * 864e5) dt = new Date(t.getFullYear() - 1, mo - 1, d); else if (t - dt > 182 * 864e5) dt = new Date(t.getFullYear() + 1, mo - 1, d); return dt; }
function mainPlan(p) { const l = String(p || '').split('\n'); const m = l.find(x => /^MAIN PLAN:/i.test(x)); return m ? m.replace(/^MAIN PLAN:\s*/i, '') : (l[0] || ''); }
function planUpdates(p) { return String(p || '').split('\n').filter(x => x && !/^MAIN PLAN:/i.test(x)); }
// a blank line inside a note does not start a new note; only a blank line followed by a date does (same as the server)
function notesOf(k) { const out = []; String(k || '').split(/\n\s*\n/).forEach(x => { x = x.trim(); if (!x) return; if (out.length && !/^\d{1,2}\/\d{1,2}(\/\d{2,4})?\b/.test(x)) out[out.length - 1] += '\n\n' + x; else out.push(x); }); return out; }
function toast(msg, err) { const t = document.createElement('div'); t.className = 'toast' + (err ? ' err' : ''); t.textContent = msg; document.body.appendChild(t); if (err) t.onclick = () => t.remove(); setTimeout(() => t.remove(), err ? 9000 : 2600); }

const GAS = !!(window.google && google.script && google.script.run);
function post(body) {
  if (GAS) return new Promise((res, rej) => google.script.run.withSuccessHandler(t => res(JSON.parse(t))).withFailureHandler(e => rej(new Error(e && e.message || 'ما في اتصال'))).rpc(JSON.stringify(body)));
  const url = window.ENT_API;
  if (!url || /PASTE_/.test(url)) return Promise.reject(new Error('عنوان الخادم مش مضبوط بـ config.js'));
  return fetch(url, { method: 'POST', body: JSON.stringify(body) }).then(r => r.json());
}
/* ---------------------------------------------- offline: cached reads + queued writes */
const CACHE_READ = { ward: 1, biopsies: 1, database: 1 };
const QUEUE_OK = { note: 1, plan: 1, taskAdd: 1, taskDone: 1 };
function isNetErr(e) { return (typeof navigator !== 'undefined' && navigator.onLine === false) || /network|connection|HTTP 0|failed to fetch|load failed|timed? ?out|ما في اتصال/i.test(String(e && e.message || e)); }
function queueGet() { try { return JSON.parse(store.getItem('ent_queue') || '[]'); } catch (e) { return []; } }
function queueSet(q) { store.setItem('ent_queue', JSON.stringify(q)); offBar(); }
function dmyToday() { const d = new Date(); return d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear(); }
let OFFLINE = false;
function offBar() {
  const n = queueGet().length;
  let b = document.getElementById('offbar');
  if (!OFFLINE && !n) { if (b) b.remove(); return; }
  if (!b) { b = document.createElement('div'); b.id = 'offbar'; document.body.appendChild(b); }
  b.className = OFFLINE ? 'off' : 'pend';
  b.textContent = (OFFLINE ? 'أوفلاين' : 'بانتظار الإرسال') + (n ? ' · ' + (OFFLINE ? 'بانتظار الإرسال' + ' (' + n + ')' : '(' + n + ')') : '');
  b.title = 'ما في نت. البيانات المعروضة من آخر تحديث، والملاحظات بتنحفظ وبتنبعت لما يرجع النت.';
}
function setOffline(v) { if (OFFLINE !== v) { OFFLINE = v; offBar(); } }
let FLUSHING = false;
async function flushQueue() {
  if (FLUSHING || !S.token) return;
  let q = queueGet(); if (!q.length) return;
  FLUSHING = true; let sent = 0;
  try {
    while (q.length) {
      const it = q[0]; let j;
      try { j = await post({ action: it.action, data: it.data, token: S.token }); } catch (e) { if (isNetErr(e)) { setOffline(true); break; } j = { ok: false, error: e.message }; }
      setOffline(false);
      if (j.error === 'auth') break;
      if (!j.ok) toast((it.label || it.action) + ': ' + (j.error || 'خطأ'), true); else sent++;
      q.shift(); queueSet(q);
    }
  } finally { FLUSHING = false; }
  if (sent && !queueGet().length) { toast('انبعت كل اللي كان مستني'); if (/^#(ward)?$/.test(location.hash || '#ward') && !S.modal) { try { await loadWard(true); route(); } catch (e) {} } }
}
async function api(action, data) {
  let j;
  try { j = await post({ action, data, token: S.token, code: data && data.code }); }
  catch (e) {
    if (!isNetErr(e) || action === 'login') throw e;
    setOffline(true);
    if (CACHE_READ[action]) { const c = store.getItem('ent_c_' + action); if (c) return JSON.parse(c); }
    if (QUEUE_OK[action]) {
      const d = Object.assign({}, data || {}); if ((action === 'note' || action === 'plan') && !d.date) d.date = dmyToday();
      const q = queueGet(); q.push({ action, data: d, at: Date.now(), label: d.patientName || '' }); queueSet(q);
      toast('انحفظت على الجهاز وبتنبعت لما يرجع النت');
      return { queued: true };
    }
    throw new Error('هاي الخطوة بدها نت عشان تنفحص مع الشيت. جرب لما يرجع النت.');
  }
  setOffline(false);
  if (!j.ok) {
    if (j.error === 'auth') { logout(true); throw new Error('انتهت الجلسة، ادخل الكود من جديد'); }
    throw new Error(j.error || 'خطأ');
  }
  if (j.me) { S.me = j.me; store.setItem('ent_me', JSON.stringify(j.me)); }
  if (CACHE_READ[action] && !(data && Object.keys(data).length)) { try { store.setItem('ent_c_' + action, JSON.stringify(j.data)); } catch (e) {} }
  if (queueGet().length) setTimeout(flushQueue, 0);
  return j.data;
}
window.addEventListener('online', () => { flushQueue(); });
window.addEventListener('offline', () => setOffline(true));
setInterval(() => { if (queueGet().length) flushQueue(); }, 20000);
async function run(btn, fn) {
  const old = btn && btn.innerHTML;
  if (btn) { btn.disabled = true; btn.innerHTML = '<span class="spin" style="width:18px;height:18px;margin:0;border-width:2px"></span>'; }
  try { return await fn(); } catch (e) { toast(e.message, true); if (e && typeof e === 'object') e.shown = true; throw e; } finally { if (btn) { btn.disabled = false; btn.innerHTML = old; } }
}

/* ------------------------------------------------------ patient helpers */
function P(id) { return S.ward && S.ward.patients.find(p => p.id === id); }
function groupOf(p) {
  if (p.section === 'ops' || p.section === 'wafd') return p.opDone ? 'done' : 'ops';
  return p.section;
}
function dayOfStay(p) { const d = pd(p.cells[K.DOA]); return d ? daysBetween(d, today()) + 1 : null; }
function scheduledOpDate(p) {
  const m = p.meta || {};
  if (m.opPlanned && pd(m.opPlanned.date)) return pd(m.opPlanned.date);
  if (p.sub) { const d = firstDateIn(p.sub); if (d) return d; }
  const mp = mainPlan(p.cells[K.PLAN]); const d2 = firstDateIn(mp); if (d2) return d2;
  return null;
}
function alertsOf(p) {
  const c = p.cells, out = [], t = today(), now = new Date();
  // added automatically from the وفد list: the residents must complete the admission
  if (p.meta && p.meta.autoAdded) {
    const miss = [!c[K.WARD] && 'مكان النوم', !c[K.ID] && 'الهوية', !c[K.MOBILE] && 'الجوال', !dxIsCoded(c[K.DX]) && 'تشخيص معتمد', !c[K.MEDS] && 'العلاج'].filter(Boolean);
    if (miss.length) out.push({ c: 'p-red', t: 'من قائمة الوفد، ناقص: ' + miss.join('، '), k: 'adm' });
  }
  const g = groupOf(p);
  // culture sent without result
  const cul = c[K.CULTURE];
  if (cul && /sent|pending|requested|انبعت|مرسل/i.test(cul) && !/result|growth|grew|sensitiv|negative|no growth|isolated|resistant/i.test(cul)) {
    const d = lastDateIn(cul) || pd(c[K.DOA]);
    const h = d ? (now - d) / 3600000 : 0;
    if (h >= 48) out.push({ c: 'p-red', t: 'Culture بدون نتيجة ' + Math.round(h / 24) + ' أيام', k: 'culture' });
    else out.push({ c: 'p-amb', t: 'Culture مستنية النتيجة', k: 'culture-wait' });
  }
  // labs not repeated
  if (g === 'dept' || g === 'shared' || g === 'new') {
    const ld = lastDateIn(c[K.LABS]); const doa = pd(c[K.DOA]);
    if (ld && daysBetween(ld, t) > 3) out.push({ c: 'p-amb', t: 'آخر Labs ' + ld.getDate() + '/' + (ld.getMonth() + 1), k: 'labs' });
    else if (!ld && doa && daysBetween(doa, t) >= 2 && g === 'dept') out.push({ c: 'p-amb', t: 'ما في Labs مسجلة', k: 'labs' });
    if (!activeMeds(c[K.MEDS]).length) out.push({ c: 'p-red', t: 'خانة الأدوية فاضية', k: 'meds' });
    const mc = pd((p.meta && p.meta.medsChanged) || '') || doa;
    if (mc && doa && daysBetween(doa, t) >= 5 && daysBetween(mc, t) >= 5) out.push({ c: 'p-amb', t: 'راجع الأدوية (آخر تغيير ' + mc.getDate() + '/' + (mc.getMonth() + 1) + ')', k: 'meds' });
  }
  // no daily note
  if (g === 'dept' || g === 'shared' || g === 'done') {
    const nd = lastNoteDate(p); const doa = pd(c[K.DOA]);
    if (nd && daysBetween(nd, t) >= 2) out.push({ c: 'p-red', t: 'ما في ملاحظة من ' + daysBetween(nd, t) + ' أيام', k: 'note' });
    else if (!nd && doa && daysBetween(doa, t) >= 1) out.push({ c: 'p-red', t: 'ما في ولا ملاحظة يومية', k: 'note' });
  }
  // tracheostomy change
  if (p.section === 'trach') {
    const s = c[K.SURG] + '\n' + c[K.PROGRESS] + '\n' + c[K.DX] + '\n' + c[K.HX];
    const changes = [...s.matchAll(/(\d{1,2}\/\d{1,2}(?:\/\d{4})?)[^\n]{0,200}(tube change|changed|trach(?:eostomy)? change|replacement of trach|97\.23|تغيير)/gi)].map(m => firstDateIn(m[1])).filter(Boolean);
    let base = changes.sort((a, b) => b - a)[0];
    let first = false;
    if (!base) { const tm = s.match(/tracheostomy[^\n]{0,30}?(\d{1,2}\/\d{1,2}\/\d{4})|(\d{1,2}\/\d{1,2}(?:\/\d{4})?)[^\n]{0,20}tracheostomy/i); base = tm ? firstDateIn(tm[1] || tm[2]) : pd(c[K.DOA]); first = true; }
    if (base) {
      const due = new Date(base.getTime() + (first ? 7 : 30) * 86400000);
      const left = daysBetween(t, due);
      if (left <= 0) out.push({ c: 'p-red', t: 'تغيير Trach مستحق' + (left < 0 ? ' من ' + (-left) + ' يوم' : ' اليوم'), k: 'trach' });
      else if (left <= 3) out.push({ c: 'p-amb', t: 'تغيير Trach بعد ' + left + ' يوم', k: 'trach' });
    }
  }
  // operation not recorded
  if (g === 'ops') {
    const sd = scheduledOpDate(p);
    if (sd && (sd < t || (daysBetween(sd, t) === 0 && now.getHours() >= 16))) out.push({ c: 'p-red', t: 'العملية ما انسجلت', k: 'op' });
    else if (sd) out.push({ c: 'p-vio', t: 'عملية ' + (daysBetween(t, sd) === 0 ? 'اليوم' : daysBetween(t, sd) === 1 ? 'بكرة' : sd.getDate() + '/' + (sd.getMonth() + 1)), k: 'op-plan' });
  }
  if (p.needsOp && g !== 'ops' && g !== 'done') out.push({ c: 'p-vio', t: 'الخطة عملية', k: 'op-plan' });
  // pending biopsy
  if (/pending/i.test(c[K.BIOPSY]) && !c[K.RESULT]) out.push({ c: 'p-amb', t: 'Biopsy pending', k: 'biopsy' });
  const tasks = (S.ward.tasks || []).filter(x => x.patient === p.id);
  if (tasks.length) out.push({ c: 'p-blu', t: tasks.length + ' مهمة مفتوحة', k: 'task' });
  return out;
}

/* What must be done TODAY for each patient (Dr. Abood 16/12: nothing may be left un-updated). Each item has
   its own buttons, so the resident answers it in one tap: operation done / postponed / patient did not come,
   discharged after the operation, today's note. */
// newest date among all notes: a note typed with a wrong (older) date on top must not hide a newer one
function lastNoteDate(p) { let best = null; notesOf(p.cells[K.PROGRESS]).forEach(n => { const m = n.match(/^\d{1,2}\/\d{1,2}\/\d{4}/); const d = m ? pd(m[0]) : null; if (d && (!best || d > best)) best = d; }); return best; }
function dutiesOf(p) {
  const t = today(), out = [], now = new Date(), g = groupOf(p), c = p.cells;
  const noteToday = (() => { const d = lastNoteDate(p); return d && daysBetween(d, t) === 0; })();
  if (p.meta && p.meta.autoAdded && (!c[K.WARD] || !c[K.ID] || !c[K.MOBILE] || !dxIsCoded(c[K.DX]) || !c[K.MEDS]))
    out.push({ t: 'انضاف من قائمة الوفد: كمّل بيانات الدخول', a: [['edit', '✎ كمّل البيانات']] });
  if (!p.opDone && (p.section === 'ops' || p.section === 'wafd' || p.needsOp)) {
    const sd = scheduledOpDate(p);
    if (sd && sd <= t) out.push({ t: daysBetween(sd, t) === 0 ? 'اليوم يوم العملية: شو صار؟' : 'العملية كانت ' + sd.getDate() + '/' + (sd.getMonth() + 1) + ' وما انسجلت', red: daysBetween(sd, t) > 0 || now.getHours() >= 14,
      a: [['op', '✓ انعملت'], ['post', '⏸ تأجلت'], ['cancel', '✕ ما دخل']] });
  }
  if (p.opDone && p.section !== 'trach') {
    const od = pd(p.opDone), n = od ? daysBetween(od, t) : 0;
    if (n >= 1 && !noteToday) out.push({ t: 'اليوم ' + n + ' بعد العملية: طلع ولا لسا؟', red: n >= 2, a: [['dis', '🏠 طلع (خروج)'], ['note', '✎ لسا، اكتب ملاحظة']] });
  }
  // the notes say an operation was done but none is recorded
  if (p.section !== 'trach') {
    const seen = new Set();
    notesOf(c[K.PROGRESS]).slice(0, 6).forEach(n => {
      const m = n.match(/^\d{1,2}\/\d{1,2}\/\d{4}/); if (!m) return;
      const od = opMentionDate(n.slice(m[0].length), m[0]);
      if (od === 'past') return; // "a case of X who underwent Y" = an earlier operation, not a new one
      if (od && !opRecordedOn(p, od) && !seen.has(fmt(od))) { seen.add(fmt(od)); out.push({ t: 'الملاحظة بتقول انعملت عملية ' + od.getDate() + '/' + (od.getMonth() + 1) + ' وهي مش مسجلة', red: true, a: [['op@' + fmt(od), '✓ سجّل العملية']] }); }
    });
  }
  // every day after admission needs its own note: list the missing days (last 10 days)
  if (g !== 'trach' && g !== 'ops' && g !== 'done' && !activeMeds(c[K.MEDS]).length) out.push({ t: 'خانة الأدوية فاضية' + (medsFromNotes(p).length ? ' (في أدوية مكتوبة بالملاحظات)' : ''), red: true, a: [['meds', '💊 عبّي الأدوية']] });
  // tracheostomy cases are followed in ICU by their own team: no daily-note duties for them (his rule 16/12)
  const doa = pd(c[K.DOA]);
  if (doa && g !== 'trach') {
    const have = new Set(notesOf(c[K.PROGRESS]).map(n => { const m = n.match(/^\d{1,2}\/\d{1,2}\/\d{4}/); const d = m ? pd(m[0]) : null; return d ? fmt(d) : ''; }));
    const miss = [];
    // his rule 25/12: yesterday's missing note shows until 14:00 today; after that it goes to the mistakes page (on the R1 on call)
    if (now.getHours() < 14) { const d = new Date(t.getTime() - 86400000); if (d > doa && !have.has(fmt(d))) miss.push(d); }
    const dm = d => d.getDate() + '/' + (d.getMonth() + 1);
    if (miss.length) out.push({ t: 'ناقصة ملاحظة يوم ' + miss.map(dm).join('، ') + '، اكتبها قبل الساعة 2 وإلا بتنسجل غلط على المناوب', red: true, a: miss.slice(-4).map(d => ['note@' + fmt(d), '✎ ' + dm(d)]) });
  }
  if (!out.some(x => x.a.some(a => a[0] === 'note' || a[0] === 'dis')) && !noteToday && (g === 'dept' || g === 'shared' || g === 'done') && now.getHours() >= 11) {
    if (doa && daysBetween(doa, t) >= 1) out.push({ t: 'ما انكتبت ملاحظة اليوم', a: [['note', '✎ اكتب']] });
  }
  return out;
}
function dutyAct(p, k0) {
  const [k, dt] = String(k0).split('@');
  if (k === 'op' && dt) opSheet(p, { date: dt, note: true }); else if (k === 'note' && dt) noteSheet(p, dt);
  else if (k === 'meds') { const sg = !activeMeds(p.cells[K.MEDS]).length ? medsFromNotes(p) : []; medsSheet(p, sg); }
  else if (k === 'op') opSheet(p); else if (k === 'post') postponeSheet(p); else if (k === 'cancel') cancelAdmSheet(p);
  else if (k === 'dis') dischargeSheet(p); else if (k === 'note') noteSheet(p); else if (k === 'edit') editSheet(p);
}
function dutiesPanel(pts) {
  const items = pts.flatMap(p => dutiesOf(p).map(d => ({ p, d })));
  if (!items.length) return `<div class="duties ok">✓ كل المرضى محدّثين اليوم</div>`;
  items.sort((a, b) => (b.d.red ? 1 : 0) - (a.d.red ? 1 : 0));
  return `<div class="duties"><div class="dh">لازم ينعمل اليوم <span class="cnt">${items.length}</span></div>
    ${items.map(({ p, d }) => `<div class="duty ${d.red ? 'red' : ''}"><div class="grow" data-open="${p.id}"><b>${esc(p.cells[K.NAME])}</b><div>${esc(d.t)}</div></div>
      <div class="dbtns">${d.a.map(([k, l]) => `<button class="btn sm ${/^(op|note|edit)/.test(k) ? 'b-pri' : k === 'dis' ? 'b-grn' : 'b-ghost'}" data-duty="${p.id}|${k}">${l}</button>`).join('')}</div></div>`).join('')}</div>`;
}

/* ---------------------------------------------------------------- apps bar (shared with MCQ / OSCE / Residency) */
const APPS_BAR = [
  ['MCQ', 'https://ent-bank-abdalhadi.dr-abood-sur.workers.dev'],
  ['OSCE', 'https://ent-osce.dr-abood-sur.workers.dev'],
  ['Residency', 'https://draboodsur-cpu.github.io/ENT-GAZA-Residency-/'],
  ['Cases', '']
];
function appsBar() {
  return `<nav class="appsbar" data-nt dir="ltr">${APPS_BAR.map(([t, u]) => u
    ? `<a href="${u}" target="_blank" rel="noopener">${t}</a>`
    : `<span class="on" aria-current="page">${t}</span>`).join('')}</nav>`;
}

/* ---------------------------------------------------------------- shell */
function navItems() {
  const items = [['ward', 'المرضى', 'pts'], ['meeting', 'الاجتماع', 'meet'], ['ops', 'العمليات', 'or'], ['biopsy', 'Biopsy', 'bx'], ['db', 'الأرشيف', 'db']];
  return items;
}
function shell(active, inner, opts = {}) {
  const nav = navItems();
  const side = `<nav class="side"><div class="brand">قسم الأنف والأذن والحنجرة<small>${esc(S.me ? S.me.name : '')}</small></div>
    ${nav.map(([k, t, i]) => `<a href="#${k}" class="${active === k ? 'on' : ''}">${ICON[i]}${t}</a>`).join('')}
    <a href="#tasks" class="${active === 'tasks' ? 'on' : ''}">${ICON.task}المهام</a>
    ${S.me && S.me.role === 'admin' ? `<a href="#admin" class="${active === 'admin' ? 'on' : ''}">${ICON.admin}الإدارة</a>` : ''}
    <div class="me"><a href="#logout" style="padding:6px 0;color:rgba(255,255,255,.7)">تسجيل خروج</a></div></nav>`;
  const tab = `<div class="tabbar">${[['ward', 'المرضى', 'pts'], ['meeting', 'الاجتماع', 'meet'], ['ops', 'العمليات', 'or'], ['biopsy', 'Biopsy', 'bx'], ['more', 'المزيد', 'more']]
    .map(([k, t, i]) => `<a href="#${k}" class="${active === k || (k === 'more' && ['db', 'tasks', 'admin', 'more'].includes(active)) ? 'on' : ''}">${ICON[i]}${t}</a>`).join('')}</div>`;
  $('#app').innerHTML = `${appsBar()}<div class="shell">${side}<main class="main"><div class="page">${inner}</div></main></div>${tab}${opts.after || ''}`;
}

/* ---------------------------------------------------------------- login */
function langSwitch() {
  const l = window.ENT_I18N ? ENT_I18N.lang() : 'ar';
  return `<div class="langsw" data-nt><button type="button" data-lang="ar" class="${l === 'ar' ? 'on' : ''}">عربي</button><button type="button" data-lang="en" class="${l === 'en' ? 'on' : ''}">English</button></div>`;
}
function bindLang() { document.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => window.ENT_I18N && ENT_I18N.set(b.dataset.lang)); }
function viewLogin(err) {
  $('#app').innerHTML = `${appsBar()}<div class="login"><form class="box" id="lf">
    <div class="logo"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg></div>
    <div style="font-size:20px;font-weight:700">قسم الأنف والأذن والحنجرة</div>
    <div class="mut" style="margin:4px 0 18px;font-size:13px">ادخل كود الدخول الشخصي تبعك</div>
    <input class="inp" id="code" autocomplete="one-time-code" placeholder="XXXX-XXXX" maxlength="12" autofocus>
    ${err ? `<div class="errt" style="margin-top:8px">${esc(err)}</div>` : ''}
    <button class="btn b-pri" style="width:100%;margin-top:14px">دخول</button>
    <div class="mut" style="font-size:11.5px;margin-top:14px">الكود بتاخده من مسؤول القسم. ما تشاركه مع حدا.</div>${langSwitch()}</form></div>`;
  bindLang();
  $('#lf').onsubmit = async e => {
    e.preventDefault();
    const b = e.target.querySelector('button');
    try {
      const r = await run(b, () => post({ action: 'login', code: $('#code').value }));
      if (!r.ok) return viewLogin(r.error);
      S.token = r.token; S.me = r.me;
      store.setItem('ent_token', r.token); store.setItem('ent_me', JSON.stringify(r.me));
      pinSession(); location.hash = '#ward'; route();
      if (GAS && /iPhone|iPad|iPod/.test(navigator.userAgent)) setTimeout(() => modal(`<h2>📌 عشان ما يطلب الكود كل مرة</h2>
        <div style="font-size:14px;line-height:1.8">الآيفون بيمسح تسجيل الدخول لما تفتح البرنامج من رابط واتساب. افتحه من <b>أيقونة على الشاشة الرئيسية</b>:<br>
        1. اضغط زر المشاركة <b>⬆︎</b> تحت بـ Safari.<br>2. اختار <b>"إضافة إلى الشاشة الرئيسية" (Add to Home Screen)</b>.<br>3. من هلأ افتح البرنامج من الأيقونة، وبيفتح على طول بدون كود.</div>
        <div class="mut" style="font-size:12px;margin-top:8px">الأيقونة خاصة فيك، لا تبعتها لحدا.</div>
        <div class="foot"><button class="btn b-pri" style="width:100%" onclick="document.getElementById('ov').remove()">تمام</button></div>`), 800);
    } catch (e2) { viewLogin('ما في اتصال بالخادم'); }
  };
}
function logout(silent) {
  S.token = ''; S.me = null; store.removeItem('ent_token'); store.removeItem('ent_me'); pinSession();
  if (!silent) { location.hash = ''; }
  viewLogin();
}

/* ----------------------------------------------------------------- ward */
/* Opens at once from the last copy saved on this device, then refreshes from the sheet in the background
   (the page is redrawn when the fresh copy arrives, unless a form is open or someone is typing). */
async function loadWard(force) {
  if (S.ward && !force) return S.ward;
  if (!S.ward && !force) {
    const c = store.getItem('ent_c_ward');
    if (c) { try { S.ward = JSON.parse(c); refreshBg('ward'); return S.ward; } catch (e) {} }
  }
  S.ward = await api('ward');
  return S.ward;
}
const BG = {};
async function refreshBg(what) {
  if (BG[what]) return; BG[what] = 1; syncDot(true);
  try {
    const fresh = await api(what);
    if (what === 'ward') S.ward = fresh; else if (what === 'database') { S.db = fresh; }
    const typing = /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '');
    if (!S.modal && !typing && !$('#meet')) route(); else S.pendingRedraw = true;
  } catch (e) {} finally { BG[what] = 0; syncDot(false); }
}
function syncDot(on) {
  let d = document.getElementById('syncdot');
  if (!on) { if (d) d.remove(); return; }
  if (!d) { d = document.createElement('div'); d.id = 'syncdot'; d.textContent = 'بيتحدّث…'; document.body.appendChild(d); }
}
function pcard(p) {
  const c = p.cells, g = groupOf(p), day = dayOfStay(p), al = alertsOf(p).slice(0, 4);
  const op = p.opDone ? `<span class="pill p-vio">✓ انعملت ${esc(p.opDone.split('/').slice(0, 2).join('/'))}</span>` : '';
  return `<div class="card pc" data-p="${p.id}"><div class="row" style="align-items:flex-start">
    <div class="av" style="background:${AV_COLORS[g] || '#64748b'}">${esc(initial(c[K.NAME]))}</div>
    <div class="grow"><div class="row" style="justify-content:space-between;gap:6px"><span class="pname">${esc(c[K.NAME])}</span>
      <span class="mut" style="font-size:11.5px;white-space:nowrap">${day ? 'اليوم ' + day : ''}${c[K.WARD] ? ' · ' + esc(c[K.WARD]) : ''}</span></div>
    <span class="dx">${esc(c[K.DX] || '—')}</span>
    <div class="pills">${op}${al.map(a => `<span class="pill ${a.c}">${esc(a.t)}</span>`).join('')}${p.images.length ? `<span class="pill p-gry">📷 ${p.images.length}</span>` : ''}</div></div></div></div>`;
}
function grouped(list) {
  const out = {};
  GROUPS.forEach(g => out[g.key] = []);
  list.forEach(p => { const g = groupOf(p); (out[g] = out[g] || []).push(p); });
  return out;
}
async function viewWard() {
  shell('ward', '<div class="spin"></div>');
  try { await loadWard(); } catch (e) { shell('ward', `<div class="empty">${esc(e.message)}</div>`); return; }
  renderWard();
}
function renderWard() {
  const W = S.ward, pts = W.patients, gr = grouped(pts);
  const allAlerts = pts.flatMap(p => alertsOf(p).filter(a => /p-red/.test(a.c)).map(a => ({ a, p })));
  const t = today();
  const nextMeet = nextMeetingLabel();
  const presenting = gr.new.length + gr.done.length;
  const f = S.filter;
  const filters = [['all', 'الكل'], ['new', 'دخول جديد'], ['dept', 'القسم'], ['shared', 'مشتركة'], ['ops', 'عمليات'], ['trach', 'Trach'], ['alerts', 'تنبيهات']];
  let body = '';
  GROUPS.forEach(g => {
    let list = gr[g.key] || [];
    if (f === 'ops' && g.key !== 'ops' && g.key !== 'done') return;
    if (f !== 'all' && f !== 'alerts' && f !== 'ops' && f !== g.key) return;
    if (f === 'alerts') list = list.filter(p => alertsOf(p).some(a => /p-red|p-amb/.test(a.c)));
    if (!list.length && f !== 'all') return;
    let inner = list.length ? '' : `<div class="empty" style="padding:10px">لا يوجد</div>`;
    if (g.key === 'ops') {
      const subs = {};
      list.forEach(p => { const sd = scheduledOpDate(p); const k = (p.section === 'wafd' ? 'عمليات الوفد' : 'عمليات') + (sd ? ' · ' + ['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'][sd.getDay()] + ' ' + sd.getDate() + '/' + (sd.getMonth() + 1) : ''); (subs[k] = subs[k] || []).push(p); });
      inner += Object.keys(subs).map(k => `<div class="mut" style="font-size:12px;font-weight:600;margin:6px 4px">${esc(k)}</div><div class="grid2">${subs[k].map(pcard).join('')}</div>`).join('');
    } else inner += `<div class="grid2">${list.map(pcard).join('')}</div>`;
    body += `<div class="secH"><b><span class="dot" style="background:${g.color}"></span>${g.title}${g.sub ? `<small>· ${g.sub}</small>` : ''}</b><span class="cnt">${list.length}</span></div>${inner}`;
  });
  const html = `<div class="top"><div class="grow"><div class="k">${esc(dayName(t))} ${esc(W.today)} · قسم الأنف والأذن والحنجرة</div>
      <h1>المرضى في القسم <span class="mut" style="font-weight:500">${pts.length}</span></h1></div>
      <button class="btn sm b-ghost" id="refresh" title="تحديث">↻</button></div>
    <div class="pad">
    <div class="hero"><div class="ic">${ICON.meet.replace('<svg', '<svg width="24" height="24"')}</div>
      <div class="grow"><div style="font-weight:700;font-size:15px">${esc(nextMeet)}</div>
      <div style="font-size:12px;opacity:.75">${gr.new.length} دخول جديد · ${gr.done.length} حالات منجزة · ${pts.length} حالة</div></div>
      <a class="go" href="#meeting">ابدأ</a></div>
    ${dutiesPanel(pts)}
    ${allAlerts.length ? `<div class="alertbox" id="alerts"><b>⚠️ ${allAlerts.length} أشياء لازم تنعمل</b><div>${esc(summarizeAlerts(allAlerts))}</div></div>` : ''}
    <div class="search" style="margin-top:12px">${ICON.search}<input class="inp" id="wq" placeholder="ابحث باسم المريض أو التشخيص"></div>
    <div class="seg" style="margin-top:10px">${filters.map(([k, t2]) => `<button data-f="${k}" class="${f === k ? 'on' : ''}">${t2}</button>`).join('')}</div>
    <div id="wardbody">${body}</div></div>
    <a class="fab" href="#admit">＋ دخول جديد</a>`;
  shell('ward', html);
  document.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { S.filter = b.dataset.f; renderWard(); });
  $('#refresh').onclick = async e => { await run(e.currentTarget, () => loadWard(true)); renderWard(); };
  if ($('#alerts')) $('#alerts').onclick = () => { S.filter = 'alerts'; renderWard(); };
  document.querySelectorAll('[data-duty]').forEach(b => b.onclick = e => { e.stopPropagation(); const [id, k] = b.dataset.duty.split('|'); const p = P(id); if (p) dutyAct(p, k); });
  document.querySelectorAll('.duty [data-open]').forEach(b => b.onclick = () => { location.hash = '#p/' + b.dataset.open; });
  $('#wq').oninput = e => {
    const q = norm(e.target.value);
    document.querySelectorAll('#wardbody .pc').forEach(el => { const p = P(el.dataset.p); el.style.display = !q || norm(p.cells[K.NAME] + ' ' + p.cells[K.DX] + ' ' + p.cells[K.ID]).includes(q) ? '' : 'none'; });
  };
  bindCards();
}
function bindCards(root) { (root || document).querySelectorAll('[data-p]').forEach(el => el.onclick = () => { location.hash = '#p/' + el.dataset.p; }); }
function summarizeAlerts(list) {
  const c = {}; list.forEach(x => { c[x.a.k] = (c[x.a.k] || 0) + 1; });
  const L = { culture: 'Culture بدون نتيجة', note: 'بدون ملاحظة يومية', trach: 'تغيير Trach', op: 'عملية ما انسجلت', labs: 'Labs' };
  return Object.keys(c).map(k => c[k] + ' ' + (L[k] || k)).join(' · ');
}
function dayName(d) { return ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'][d.getDay()]; }
function isMeetingDay(d) { const u = d.getDay() === 0 ? 7 : d.getDay(); return (S.ward.meetingDays || [1, 2, 3, 4, 5, 6, 7]).includes(u); }
function nextMeetingLabel() {
  const now = new Date(); const t = today();
  const [h, m] = (S.ward.meetingEnd || '09:30').split(':').map(Number);
  if (isMeetingDay(t) && (now.getHours() < h || (now.getHours() === h && now.getMinutes() < m))) return 'اجتماع اليوم 8:00 الصبح';
  let d = new Date(t.getTime() + 86400000);
  for (let i = 0; i < 7 && !isMeetingDay(d); i++) d = new Date(d.getTime() + 86400000);
  return 'الاجتماع الجاي: ' + dayName(d) + ' 8:00 الصبح';
}

/* ----------------------------------------------------------- patient page */
async function viewPatient(id, tab) {
  if (!S.ward) { shell('ward', '<div class="spin"></div>'); await loadWard(); }
  const p = P(id);
  if (!p) { shell('ward', `<div class="empty">المريض مش بالقسم (يمكن طلع أو انتقل). <a href="#ward">رجوع</a></div>`); return; }
  tab = tab || 'sum';
  const c = p.cells, g = groupOf(p), day = dayOfStay(p);
  const notes = notesOf(c[K.PROGRESS]);
  const al = alertsOf(p);
  const tabs = [['sum', 'الملخص'], ['notes', 'الملاحظات'], ['meds', 'الأدوية'], ['inv', 'Labs / Imaging'], ['img', 'صور (' + p.images.length + ')'], ['ops', 'عمليات'], ['all', 'كل البيانات']];
  let body = '';
  if (tab === 'sum') {
    body = `<div class="card blk" style="border-right:4px solid #b91c1c"><div class="h">MAIN PLAN <button class="btn sm b-soft" id="editPlan" style="height:28px">تعديل</button></div>
        <div class="plan-main ltr">${esc(mainPlan(c[K.PLAN]) || '—')}</div>
        ${planUpdates(c[K.PLAN]).slice(-3).map(x => `<div class="ltr mut" style="font-size:12.5px;margin-top:3px">${esc(x)}</div>`).join('')}</div>
      <div class="card blk"><div class="h">DAILY PROGRESS <span>${notes[0] ? `<button class="btn sm b-soft" data-editnote="0" style="height:28px">✎ تعديل</button> <button class="btn sm b-soft" data-movenote="0" style="height:28px">↪ نقل لمكانه</button> ` : ''}<a href="#p/${p.id}/notes">كل الملاحظات (${notes.length})</a></span></div>
        ${notes[0] ? `<div class="note ltr" style="margin-top:4px">${esc(notes[0])}</div>` : '<div class="mut">ما في ملاحظات</div>'}</div>
      ${al.length ? `<div class="pills" style="margin-top:10px">${al.map(a => `<span class="pill ${a.c}">${esc(a.t)}</span>`).join('')}</div>` : ''}
      <div class="card blk"><div class="kv">
        ${kv('DOA', c[K.DOA])}${kv('ID', c[K.ID])}${kv('Mobile', c[K.MOBILE])}${kv('Admitted by', c[K.ADMBY])}
        ${kv('Medications', c[K.MEDS])}${kv('Labs', lastLine(c[K.LABS]))}${kv('Imaging', lastLine(c[K.IMAGING]))}${kv('Culture', lastLine(c[K.CULTURE]))}
        ${kv('Biopsy', c[K.BIOPSY])}${kv('Result', c[K.RESULT])}${kv('Surgeries', c[K.SURG])}${kv('Notes', c[K.NOTES])}</div></div>
      ${tasksBlock(p)}`;
  } else if (tab === 'notes') {
    body = `<div class="card blk"><div class="h">ADMISSION HISTORY & EXAMINATION</div><div class="note ltr" style="color:#54196f;font-weight:600">${esc(c[K.HX] || '—')}</div></div>` +
      notes.map((n, i) => `<div class="card blk"><div style="text-align:left;margin-bottom:4px"><button class="btn sm b-soft" data-editnote="${i}" style="height:26px">✎ تعديل</button> <button class="btn sm b-soft" data-movenote="${i}" style="height:26px">↪ نقل لمكانه</button></div><div class="note ltr ${i ? 'old' : ''}">${esc(n)}</div></div>`).join('') +
      `<div class="card blk"><div class="h">PLAN</div><div class="note ltr">${esc(c[K.PLAN])}</div></div>`;
  } else if (tab === 'meds') {
    const lines = String(c[K.MEDS] || '').split('\n').map(x => x.trim()).filter(Boolean);
    const act = lines.filter(x => !/\((stopped|changed to)/i.test(x)), old = lines.filter(x => /\((stopped|changed to)/i.test(x));
    const sug = medsFromNotes(p);
    body = `<div class="card blk"><div class="h">MEDICATIONS الحالية (${act.length})</div>
        ${act.length ? act.map(x => `<div class="ltr medline">${esc(x.replace(/^[-•]\s*/, ''))}</div>`).join('') : '<div class="mut">خانة الأدوية فاضية</div>'}</div>
      ${sug.length ? `<div class="banner amb" style="margin-top:10px"><b>لقيت أدوية مكتوبة بالملاحظات ومش بخانة الأدوية:</b><div class="ltr" style="margin-top:4px">${esc(sug.join(' · '))}</div>
        <button class="btn sm b-pri" style="margin-top:8px" id="medSug">＋ ضيفهم لخانة الأدوية</button></div>` : ''}
      ${old.length ? `<div class="card blk"><div class="h">انوقفت / تغيّرت</div>${old.map(x => `<div class="ltr medline old">${esc(x.replace(/^[-•]\s*/, ''))}</div>`).join('')}</div>` : ''}
      <button class="btn b-pri" style="width:100%;margin-top:10px" id="medEdit">💊 إضافة / وقف / تغيير دواء</button>`;
  } else if (tab === 'inv') {
    body = ['LABS', 'IMAGING', 'CULTURE', 'BIOPSY', 'RESULT', 'OTHER TREATMENTS'].map((h, i) => {
      const v = c[[K.LABS, K.IMAGING, K.CULTURE, K.BIOPSY, K.RESULT, K.OTHER][i]];
      return `<div class="card blk"><div class="h">${h}</div><div class="note ltr">${esc(v || '—')}</div></div>`;
    }).join('') + `<button class="btn b-ghost" style="width:100%;margin-top:10px" id="addInv">＋ إضافة Labs / Imaging / Culture</button>`;
  } else if (tab === 'img') {
    body = `<div class="card blk"><div class="thumbs" id="thumbs">${p.images.map(im => thumbHtml(im)).join('')}<label class="thumb add">＋<input type="file" accept="image/*,video/*" id="imgIn" hidden></label></div></div>`;
  } else if (tab === 'ops') {
    const ops = (p.meta.ops || []);
    body = `<div class="card blk"><div class="h">SURGERIES (من الشيت)</div><div class="note ltr">${esc(c[K.SURG] || '—')}</div></div>` +
      ops.map(o => `<div class="card blk"><div class="h">${esc(o.date)} · ${esc(o.surgeon)}${o.assistant ? ' · ' + esc(o.assistant) : ''}</div><div class="ltr" style="font-weight:600">${esc(o.procedures.join(', '))}</div>
      <div class="mut" style="font-size:12px">Biopsy: ${o.biopsy ? 'Yes (' + esc(o.specimen) + ')' : 'No'} · سجلها ${esc(o.by)}</div></div>`).join('') +
      (p.meta.opCancelled ? `<div class="banner amb">العملية ما انعملت: ${esc(p.meta.opCancelled.reason)}</div>` : '');
  } else if (tab === 'all') {
    body = `<div class="card blk"><table class="fieldtbl">${IN_LABELS.map((l, i) => `<tr><td>${l}</td><td class="v">${esc(c[i])}</td></tr>`).join('')}</table>
      <button class="btn b-ghost" style="width:100%;margin-top:12px" id="editAll">✎ تعديل البيانات</button>
      <div class="two" style="margin-top:8px"><select class="inp" id="moveTo">${Object.entries(SECTION_NAMES).map(([k, v]) => `<option value="${k}" ${k === p.section ? 'selected' : ''}>${v}</option>`).join('')}</select>
      <button class="btn b-soft" id="moveBtn">نقل للقسم</button></div>
      <div id="moveOpW" class="hide" style="margin-top:8px">${field('تاريخ العملية', 'moveOp', { type: 'date', req: true, value: dmyToIso((p.meta && p.meta.opPlanned && p.meta.opPlanned.date) || '') })}</div>
      ${!p.opDone && !((p.meta && p.meta.ops) || []).length ? `<button class="btn b-ghost" style="width:100%;margin-top:10px;color:#b91c1c" id="cancAdm">✕ إلغاء الدخول (المريض ما دخل)</button>` : ''}</div>`;
  }
  const html = `<div class="phead"><a class="back" href="#ward" style="color:#fff">‹ المرضى</a>
      <div class="row" style="margin-top:10px;align-items:flex-start"><div class="av" style="background:${AV_COLORS[g]};width:52px;height:52px;font-size:20px;border:2px solid rgba(255,255,255,.3)">${esc(initial(c[K.NAME]))}</div>
      <div class="grow"><div class="big">${esc(c[K.NAME])}</div><div style="font-size:12.5px;opacity:.78">${esc([c[K.GENDER], c[K.AGE] ? c[K.AGE] + ' سنة' : '', c[K.WARD], SECTION_NAMES[p.section]].filter(Boolean).join(' · '))}</div></div>
      ${day ? `<div class="dayb"><b>${day}</b><span style="font-size:10.5px;opacity:.8">يوم</span></div>` : ''}</div>
      <div class="en" style="margin-top:12px;font-size:15.5px;font-weight:600;text-align:right;display:block">${esc(c[K.DX])}</div>
      ${p.opDone ? `<div class="pill p-vio" style="margin-top:8px">✓ العملية انعملت ${esc(p.opDone)}</div>` : ''}</div>
    <div class="pad">${dutiesOf(p).map(d => `<div class="duty ${d.red ? 'red' : ''}" style="margin-top:12px"><div class="grow"><div>${esc(d.t)}</div></div><div class="dbtns">${d.a.map(([k, l]) => `<button class="btn sm ${/^(op|note|edit)/.test(k) ? 'b-pri' : k === 'dis' ? 'b-grn' : 'b-ghost'}" data-pduty="${k}">${l}</button>`).join('')}</div></div>`).join('')}
    <div class="seg" style="margin-top:12px">${tabs.map(([k, t]) => `<button data-t="${k}" class="${tab === k ? 'on' : ''}">${t}</button>`).join('')}</div>
    ${body}
    <div style="height:70px"></div>
    <div class="actbar"><button class="btn b-pri" id="aNote">✎ ملاحظة اليوم</button><button class="btn b-ghost" id="aOp">✓ عملية</button><button class="btn b-ghost" id="aDis" style="color:#15803d">🏠 خروج</button><button class="btn b-ghost" id="aMore" title="كل الإجراءات">⋯</button></div></div>`;
  shell('ward', html);
  document.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { location.hash = '#p/' + p.id + '/' + b.dataset.t; });
  $('#aNote').onclick = () => noteSheet(p);
  $('#aOp').onclick = () => opSheet(p);
  $('#aDis').onclick = () => dischargeSheet(p);
  $('#aMore').onclick = () => actionsMenu(p);
  document.querySelectorAll('[data-pduty]').forEach(b => b.onclick = () => dutyAct(p, b.dataset.pduty));
  if ($('#editPlan')) $('#editPlan').onclick = () => planSheet(p);
  if ($('#medEdit')) $('#medEdit').onclick = () => medsSheet(p);
  if ($('#medSug')) $('#medSug').onclick = () => medsSheet(p, medsFromNotes(p));
  document.querySelectorAll('[data-editnote]').forEach(b => b.onclick = () => noteEditSheet(p, +b.dataset.editnote));
  document.querySelectorAll('[data-movenote]').forEach(b => b.onclick = () => moveTextSheet(p, +b.dataset.movenote));
  if ($('#addInv')) $('#addInv').onclick = () => invSheet(p);
  if ($('#editAll')) $('#editAll').onclick = () => editSheet(p);
  if ($('#cancAdm')) $('#cancAdm').onclick = () => cancelAdmSheet(p);
  if ($('#moveTo')) { const sync = () => $('#moveOpW').classList.toggle('hide', !['ops', 'wafd'].includes($('#moveTo').value) || $('#moveTo').value === p.section); $('#moveTo').onchange = sync; sync(); }
  if ($('#moveBtn')) $('#moveBtn').onclick = async e => {
    const to = $('#moveTo').value; if (to === p.section) { toast('المريض أصلاً بهاد القسم'); return; }
    let opDate = '';
    if (['ops', 'wafd'].includes(to)) { if (!needAll([['moveOp', 'حط تاريخ العملية']])) return; opDate = isoToDmy(val('moveOp')); }
    await run(e.currentTarget, () => api('moveSection', { id: p.id, to, opDate })); toast('انتقل'); await loadWard(true); viewPatient(p.id, 'all'); };
  if ($('#imgIn')) $('#imgIn').onchange = e => uploadFlow(e.target.files[0], p, () => viewPatient(p.id, 'img'));
  bindThumbs();
  bindTasks(p);
}
function kv(k, v) { return v ? `<div><small>${esc(k)}</small><span class="ltr" style="display:block">${esc(v)}</span></div>` : ''; }
function lastLine(v) { const l = String(v || '').split('\n').filter(Boolean); return l[l.length - 1] || ''; }
function tasksBlock(p) {
  const ts = (S.ward.tasks || []).filter(t => t.patient === p.id);
  return `<div class="card blk"><div class="h">المهام <button class="btn sm b-soft" id="addTask" style="height:28px">＋ مهمة</button></div>
    ${ts.length ? ts.map(t => `<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)"><div class="grow"><div>${esc(t.text)}</div><div class="mut" style="font-size:11.5px">${esc(t.assignee || 'أي حدا')} · من ${esc(t.by)}</div></div><button class="btn sm b-soft" data-done="${t.id}">✓ تم</button></div>`).join('') : '<div class="mut" style="font-size:12.5px">ما في مهام مفتوحة</div>'}</div>`;
}
function bindTasks(p) {
  if ($('#addTask')) $('#addTask').onclick = () => taskSheet(p);
  document.querySelectorAll('[data-done]').forEach(b => b.onclick = async e => { e.stopPropagation(); await run(b, () => api('taskDone', { id: b.dataset.done })); await loadWard(true); route(); });
}

/* ------------------------------------------------------------------ modal */
function modal(html, onMount) {
  closeModal();
  const ov = document.createElement('div');
  ov.className = 'ov'; ov.id = 'ov';
  ov.innerHTML = `<div class="sheet"><div class="grab"></div>${html}</div>`;
  ov.onclick = e => { if (e.target === ov) closeModal(); };
  document.body.appendChild(ov); S.modal = true;
  onMount && onMount(ov);
  return ov;
}
function closeModal() { const o = $('#ov'); if (o) o.remove(); S.modal = false; if (S.pendingRedraw) { S.pendingRedraw = false; setTimeout(route, 0); } }
/* ---------------------------------------------- approved diagnoses (ICD-10) */
const DXL = window.ENT_DX || [];
// Diagnoses carry ICD-10 only (his rule 16/12: ICD-9 is for operations). Older text with "| ICD-9 x" is still read.
const DX_RE = /^(.*?)(?: \((Rt|Lt|Bilateral)\))? \[ICD-10 ([^ |\]]+)(?: \| ICD-9 ([^\]]+))?\]$/;
function dxCompose(parts, det) { return parts.map(e => e.n + (e.side ? ' (' + e.side + ')' : '') + ' [ICD-10 ' + e.i10 + ']').join(' + ') + (det ? ' — ' + det : ''); }
function dxParse(v) {
  v = String(v || ''); let det = '';
  const k = v.indexOf(' — '); if (k >= 0) { det = v.slice(k + 3).trim(); v = v.slice(0, k); }
  const parts = []; let legacy = '';
  v.split(' + ').forEach(x => { const m = DX_RE.exec(x.trim()); if (m) { const d = DXL.find(z => z.n === m[1]) || { n: m[1], i10: m[3], i9: m[4] }; parts.push({ n: d.n, i10: d.i10, i9: d.i9, side: m[2] || '' }); } else if (x.trim()) legacy += (legacy ? ' + ' : '') + x.trim(); });
  return { parts, det, legacy };
}
function dxIsCoded(v) { const p = dxParse(v); return p.parts.length > 0 && !p.legacy; }
function dxMatches(d, text) { const t = String(text || ''); if (!t) return false; if (t.toLowerCase().includes(d.n.toLowerCase()) || t.includes('ICD-10 ' + d.i10 + ' ') || t.includes('ICD-10 ' + d.i10 + ']')) return true; try { return !!d.al && new RegExp(d.al, 'i').test(t); } catch (e) { return false; } }
function dxSearch(q) {
  q = q.trim().toLowerCase(); if (!q) return [];
  const words = q.split(/\s+/);
  return DXL.map(d => { const hay = (d.n + ' ' + d.i10 + ' ' + d.i9 + ' ' + d.g).toLowerCase(); let sc = words.every(w => hay.includes(w)) ? 2 : 0; if (!sc && d.al) { try { if (new RegExp(d.al, 'i').test(q)) sc = 1; } catch (e) {} } return { d, sc }; })
    .filter(x => x.sc).sort((a, b) => b.sc - a.sc).slice(0, 12).map(x => x.d);
}
function dxPicker(id, value, label) {
  const p = dxParse(value);
  return `<div class="dxp" id="${id}_w"><div class="lab">${esc(label || 'DIAGNOSIS')}<span class="req">*</span> <span class="mut" style="font-weight:400;font-size:11.5px">من القائمة المعتمدة (ICD-10)</span></div>
    ${p.legacy ? `<div class="banner amb" style="font-size:12px">التشخيص المكتوب: <b class="ltr">${esc(p.legacy)}</b>. اختار التشخيص المعتمد اللي بيطابقه.</div>` : ''}
    <div id="${id}_sel" class="chk" style="margin-bottom:6px"></div>
    <div class="search">${ICON.search}<input class="inp ltr" id="${id}_q" autocomplete="off" placeholder="Search diagnosis or ICD-10, e.g. peritonsillar / J36"></div>
    <div id="${id}_res" class="dxres"></div>
    <input class="inp ltr" id="${id}_det" style="margin-top:6px" value="${esc(p.det)}" placeholder="Details (optional), e.g. with trismus / grade II">
    <input type="hidden" id="${id}" value="${esc(dxIsCoded(value) ? value : '')}"><div class="errt hide" id="${id}_e"></div></div>`;
}
function bindDxPicker(id, value) {
  const st = dxParse(value);
  const hid = $('#' + id), q = $('#' + id + '_q'), res = $('#' + id + '_res'), det = $('#' + id + '_det');
  const write = () => { hid.value = st.parts.length ? dxCompose(st.parts, det.value.trim()) : ''; };
  const draw = () => {
    $('#' + id + '_sel').innerHTML = st.parts.map((e, i) => `<span class="chip on ltr dxchip">${esc(e.n)} <small>${esc(e.i10)}</small>
      <select data-side="${i}">${['', 'Rt', 'Lt', 'Bilateral'].map(sd => `<option value="${sd}" ${e.side === sd ? 'selected' : ''}>${sd || 'side'}</option>`).join('')}</select><b data-rmdx="${i}" style="cursor:pointer">✕</b></span>`).join('');
    document.querySelectorAll('#' + id + '_sel [data-side]').forEach(sel => sel.onchange = () => { st.parts[+sel.dataset.side].side = sel.value; write(); });
    document.querySelectorAll('#' + id + '_sel [data-rmdx]').forEach(b => b.onclick = () => { st.parts.splice(+b.dataset.rmdx, 1); draw(); });
    write();
  };
  const show = list => { res.innerHTML = list.map((d, i) => `<button type="button" class="dxopt ltr" data-dxi="${DXL.indexOf(d)}"><b>${esc(d.n)}</b><span>ICD-10 ${esc(d.i10)} · ${esc(d.g)}</span></button>`).join('');
    res.querySelectorAll('[data-dxi]').forEach(b => b.onclick = () => { const d = DXL[+b.dataset.dxi]; if (!st.parts.some(x => x.n === d.n)) st.parts.push({ n: d.n, i10: d.i10, i9: d.i9, side: '' }); q.value = ''; res.innerHTML = ''; draw(); }); };
  q.oninput = () => show(dxSearch(q.value));
  det.oninput = write;
  if (st.legacy && !st.parts.length) show(DXL.filter(d => d.al && dxMatches(d, st.legacy)).slice(0, 6));
  draw();
}
function procLabel(n) { const c = (window.ENT_PROC_CODE || {})[n]; return c ? n + ' (ICD-9 ' + c + ')' : n; }

function field(label, id, opts = {}) {
  const v = esc(opts.value || '');
  let input;
  if (opts.type === 'textarea') input = `<textarea class="inp ${opts.ltr ? 'ltr' : ''}" id="${id}" placeholder="${esc(opts.ph || '')}" ${opts.rows ? `style="min-height:${opts.rows * 24}px"` : ''}>${v}</textarea>`;
  else if (opts.type === 'select') input = `<select class="inp" id="${id}">${opts.options.map(o => `<option value="${esc(o[0])}" ${o[0] === opts.value ? 'selected' : ''}>${esc(o[1])}</option>`).join('')}</select>`;
  else input = `<input class="inp ${opts.ltr ? 'ltr' : ''}" id="${id}" type="${opts.type || 'text'}" value="${v}" placeholder="${esc(opts.ph || '')}" ${opts.list ? `list="${opts.list}"` : ''} ${opts.mode ? `inputmode="${opts.mode}"` : ''}>`;
  return `<div><div class="lab">${esc(label)}${opts.req ? '<span class="req">*</span>' : ''}</div>${input}<div class="errt hide" id="${id}_e"></div></div>`;
}
function val(id) { const el = document.getElementById(id); return el ? el.value.trim() : ''; }
function needAll(list) {
  let ok = true;
  list.forEach(([id, msg]) => {
    const el = document.getElementById(id), e = document.getElementById(id + '_e');
    const bad = !el || !String(el.value).trim();
    if (el) el.classList.toggle('err', bad);
    const sel = document.getElementById(id + '_s'); if (sel) sel.classList.toggle('err', bad);
    if (e) { e.textContent = msg; e.classList.toggle('hide', !bad); }
    if (bad) ok = false;
  });
  if (!ok) { const first = document.querySelector('.inp.err'); first && first.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  return ok;
}
function yn(id, value) { return `<div class="yn" id="${id}" data-v="${value === true ? 'y' : value === false ? 'n' : ''}"><button type="button" class="y ${value === true ? 'on' : ''}" data-v="y">نعم</button><button type="button" class="n ${value === false ? 'on' : ''}" data-v="n">لا</button></div><div class="errt hide" id="${id}_e"></div>`; }
function bindYn(id, cb) { const w = document.getElementById(id); if (!w) return; w.querySelectorAll('button').forEach(b => b.onclick = () => { w.dataset.v = b.dataset.v; w.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); cb && cb(b.dataset.v === 'y'); }); }
function ynVal(id) { const w = document.getElementById(id); return !w || !w.dataset.v ? null : w.dataset.v === 'y'; }
async function afterSave(msg, id) { closeModal(); toast(msg); await loadWard(true); if (id && P(id)) viewPatient(id, (location.hash.split('/')[2])); else route(); }

/* ------------------------------------------------------------ note sheet */
// After an operation the daily note is a post-op note ("1st day post FESS"), not "Nth day of admission".
function notePrefill(p, dateStr) {
  const c = p.cells, dx = String(c[K.DX] || '').replace(/\s*\[ICD[^\]]*\]/, '').trim(), nd = pd(dateStr) || today();
  const op = (p.meta && p.meta.ops || []).slice(-1)[0];
  const od = op ? pd(op.date) : (p.opDone ? pd(p.opDone) : null);
  if (od && nd >= od) {
    const n = daysBetween(od, nd);
    const sl = String(lastLine(c[K.SURG]) || '').replace(/^\s*\d{1,2}\/\d{1,2}(\/\d{2,4})?\s*:?\s*(Done\s*(\([^)]*\))?\s*:)?\s*/i, '').replace(/\.?\s*Surgeon:.*$/i, '').replace(/\s*\(ICD-9 [^)]*\)/g, '').trim();
    const what = op ? op.procedures.map(x => x.replace(/\s*\(ICD-9 [^)]*\)/, '')).join(', ') : (sl || 'operation');
    if (n >= 1) return ordinal(n) + ' day post ' + what + ' (' + od.getDate() + '/' + (od.getMonth() + 1) + ') as a case of ' + dx + '. ';
  }
  const doa = pd(c[K.DOA]), day = doa ? daysBetween(doa, nd) + 1 : null;
  return day ? ordinal(day) + ' day of admission as a case of ' + dx + '. ' : '';
}
/* A note that says an operation was done ("underwent FESS", "Day 0 post ...", "1st day post FESS") while no
   operation is recorded for that day: return the operation date it implies, so the app can ask to record it. */
function opMentionDate(text, noteDate) {
  const t = String(text || ''), nd = pd(noteDate); if (!nd) return null;
  if (/\b(for|planned|plan|scheduled|tomorrow|booked|candidate)\b[^.]{0,30}\b(fess|operation|surgery|septoplasty|tonsillectomy|tracheostomy|bronchoscopy)/i.test(t) && !/\b(underwent|day 0 post|done under)/i.test(t)) return null;
  const m = t.match(/\b(\d{1,2})(st|nd|rd|th) (post[- ]?op(erative)? )?day post\b|\b(\d{1,2})(st|nd|rd|th) day post[- ]?op|\bday (\d{1,2}) post\b/i);
  if (m) { const n = +(m[1] || m[5] || m[7]); return n >= 0 && n < 30 ? new Date(nd.getTime() - n * 86400000) : null; }
  if (/\b(underwent|day 0 post|post[- ]?op(erative)?ly|was operated|operated today|done under (g\.?a|l\.?a|general|local)|under g\.?a\.? (was )?done|intra-?op(erative)? findings?)\b/i.test(t)) {
    // "who underwent I&D 2 days ago" / "yesterday": the operation was before the note's day
    const W = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7 };
    const r = t.match(/\b(\d{1,2}|one|two|three|four|five|six|seven) days? ago\b/i);
    if (r) { const n = W[r[1].toLowerCase()] || +r[1]; return n < 30 ? new Date(nd.getTime() - n * 86400000) : null; }
    if (/\byesterday\b/i.test(t)) return new Date(nd.getTime() - 86400000);
    if (/\bwho underwent\b/i.test(t) && !/\btoday\b/i.test(t)) return 'past';
    return nd;
  }
  return null;
}
function opRecordedOn(p, d) {
  if (!d) return true;
  const ops = (p.meta && p.meta.ops) || [];
  if (ops.some(o => { const od = pd(o.date); return od && Math.abs(daysBetween(od, d)) <= 1; })) return true;
  if (p.opDone) { const od = pd(p.opDone); if (od && Math.abs(daysBetween(od, d)) <= 1) return true; }
  return String(p.cells[K.SURG] || '').split('\n').some(l => /done|انعملت|\bpost\b/i.test(l) && (() => { const m = l.match(/^\s*(\d{1,2})\/(\d{1,2})/); return m && +m[1] === d.getDate() && +m[2] === d.getMonth() + 1; })());
}
function activeMeds(v) { return String(v || '').split('\n').map(x => x.trim()).filter(x => x && !/\((stopped|changed to)/i.test(x)).map(x => x.replace(/^[-•]\s*/, '')); }
function medName(x) { return String(x).replace(/\s*\((from|added)[^)]*\)\s*$/i, '').trim(); }
/* Drugs the notes or history mention ("Pt on ceftriaxone, clindamycin, Decort and Acamol") that the MEDICATIONS cell
   does not have. Offered as a one-tap fill, the doctor checks them first. */
function medsFromNotes(p) {
  const c = p.cells, have = norm(String(c[K.MEDS] || ''));
  const txt = [c[K.HX], ...notesOf(c[K.PROGRESS]).slice(0, 3)].join('\n');
  const out = [];
  const rx = /\b(?:pt|patient|he|she)?\s*(?:is\s+)?(?:on|started on)\s+([A-Za-z][^.\n;]{2,160})/gi;
  let m;
  while ((m = rx.exec(txt))) {
    if (/\b(examination|exam|admission|mv\b|ventilat|room air|ra\b|nebuli[sz]er(?!s? \()|the |a |day)/i.test(m[1].slice(0, 12))) continue;
    m[1].replace(/\(.*?\)/g, x => x.replace(/,/g, ';').replace(/&/g, '§')).split(/,|\band\b|&|\+/).map(x => x.replace(/;/g, ',').replace(/§/g, '&').trim().replace(/[.:]$/, ''))
      .filter(x => x && x.length < 40 && /^[A-Za-z]/.test(x) && !/^(oral|iv|im|po|ab|abs?|antibiotics?|without|any|response|no|nothing|treatment)$/i.test(x))
      .forEach(x => { const n = x.replace(/^(iv|oral|po)\s+/i, ''); if (!out.some(o => norm(o) === norm(n)) && !have.includes(norm(n.split(' ')[0]))) out.push(n); });
  }
  return out.slice(0, 12);
}
function medsSheet(p, prefill) {
  const meds = activeMeds(p.cells[K.MEDS]);
  modal(`<h2>💊 الأدوية</h2><div class="mut" style="font-size:12.5px">${esc(p.cells[K.NAME])} · كل تغيير بينحفظ بخانة الأدوية مع تاريخه، والقديم بيضل مكتوب إنه انوقف أو تغيّر</div>
    <div class="two">${field('التاريخ', 'md_date', { type: 'date', value: dmyToIso(todayStr()), req: true })}</div>
    ${meds.length ? `<div class="lab">الحالية</div><div class="medlist">${meds.map((m, k) => `<div class="medrow" data-med="${k}"><div class="ltr grow mn">${esc(m)}</div>
      <div class="seg sm" data-medact="${k}"><button type="button" data-v="" class="on">مكمّل</button><button type="button" data-v="stop">وقف</button><button type="button" data-v="chg">تغيّر</button></div>
      <input class="inp ltr hide" data-medto="${k}" placeholder="الدواء الجديد بداله"></div>`).join('')}</div>` : ''}
    ${field('أدوية جديدة (كل دواء بسطر، مع الجرعة)', 'md_add', { type: 'textarea', ltr: true, rows: Math.max(3, (prefill || []).length + 1), value: (prefill || []).join('\n'), ph: 'Rocephin 1 g IV q12h' })}
    ${prefill && prefill.length ? '<div class="mut" style="font-size:12px">هاي من الملاحظات. تأكد منها وضيف الجرعة إذا بتعرفها.</div>' : ''}
    <div class="foot"><button class="btn b-pri" style="width:100%" id="md_save">حفظ</button></div>`, () => {
    document.querySelectorAll('[data-medact]').forEach(g => g.querySelectorAll('button').forEach(b => b.onclick = () => {
      g.dataset.v = b.dataset.v; g.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
      document.querySelector(`[data-medto="${g.dataset.medact}"]`).classList.toggle('hide', b.dataset.v !== 'chg');
      g.closest('.medrow').classList.toggle('chg', !!b.dataset.v);
    }));
    $('#md_save').onclick = async e => {
      const medsStop = [], medsChange = []; let bad = false;
      document.querySelectorAll('[data-medact]').forEach(g => {
        const k = +g.dataset.medact, v = g.dataset.v || '';
        if (v === 'stop') medsStop.push(medName(meds[k]));
        if (v === 'chg') { const to = (document.querySelector(`[data-medto="${k}"]`).value || '').trim(); if (!to) bad = true; else medsChange.push({ from: medName(meds[k]), to }); }
      });
      if (bad) { toast('اكتب الدواء الجديد للدواء اللي تغيّر', true); return; }
      const medsAdd = val('md_add').split('\n').map(x => x.trim()).filter(Boolean);
      if (!medsAdd.length && !medsStop.length && !medsChange.length) { toast('ما في تغيير', true); return; }
      await run(e.currentTarget, () => api('meds', { id: p.id, date: isoToDmy(val('md_date')), medsAdd, medsStop, medsChange }));
      afterSave('انحفظت الأدوية', p.id);
    };
  });
}
function noteSheet(p, forDate) {
  const c = p.cells, d0 = forDate || todayStr();
  let pre = notePrefill(p, d0);
  const meds = activeMeds(c[K.MEDS]);
  modal(`<h2>ملاحظة يومية</h2><div class="mut" style="font-size:12.5px">${esc(c[K.NAME])} · الأحدث بيطلع أول الخلية، والقديمة بتصير رمادي</div>
    <div class="two">${field('التاريخ', 'n_date', { type: 'date', value: dmyToIso(d0), req: true })}</div>
    ${field('DAILY PROGRESS (English)', 'n_text', { type: 'textarea', ltr: true, value: pre, req: true, rows: 6 })}
    <div class="chk" style="margin-top:8px">${['Afebrile', 'Vitally stable', 'No new complaints', 'Tolerating oral diet', 'No active bleeding', 'Wound clean', 'Pain controlled'].map(x => `<button type="button" class="chip" data-ins="${x}">${x}</button>`).join('')}</div>
    <div class="stephead" style="margin-top:16px">الجديد اليوم (اختياري)</div>
    <div class="two">${field('LABS جديدة', 'n_labs', { ltr: true, ph: 'WBC 9, Hb 12' })}${field('IMAGING جديد', 'n_img', { ltr: true, ph: 'CT neck: ...' })}</div>
    <div class="two">${field('CULTURE', 'n_cul', { ltr: true, ph: 'Pus culture sent / result' })}${field('تحديث الخطة', 'n_plan', { ltr: true, ph: 'e.g. Repeat CBC tomorrow' })}</div>
    <div class="stephead" style="margin-top:16px">الأدوية</div>
    ${meds.length ? `<div class="medlist">${meds.map((m, k) => `<div class="medrow" data-med="${k}"><div class="ltr grow mn">${esc(m)}</div>
      <div class="seg sm" data-medact="${k}"><button type="button" data-v="" class="on">مكمّل</button><button type="button" data-v="stop">وقف</button><button type="button" data-v="chg">تغيّر</button></div>
      <input class="inp ltr hide" data-medto="${k}" placeholder="الدواء الجديد بداله"></div>`).join('')}</div>` : '<div class="mut" style="font-size:12.5px">ما في أدوية مسجلة</div>'}
    ${field('أدوية جديدة (كل دواء بسطر)', 'n_madd', { type: 'textarea', ltr: true, rows: 2, ph: 'Decort 8 mg IV q8h' })}
    ${docPicker('اسم الدكتور اللي فحص (اختياري)', 'n_by', { value: S.me ? S.me.name : '' })}
    <div class="foot"><button class="btn b-pri" style="width:100%" id="n_save">حفظ الملاحظة</button></div>`, () => {
    document.querySelectorAll('[data-ins]').forEach(b => b.onclick = () => { const t = $('#n_text'); t.value = t.value.replace(/\s*$/, '') + (t.value.trim() ? ', ' : '') + b.dataset.ins.toLowerCase().replace(/^./, s => t.value.trim() ? s : s.toUpperCase()); t.focus(); });
    document.querySelectorAll('[data-medact]').forEach(g => g.querySelectorAll('button').forEach(b => b.onclick = () => {
      g.dataset.v = b.dataset.v; g.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
      const k = g.dataset.medact; document.querySelector(`[data-medto="${k}"]`).classList.toggle('hide', b.dataset.v !== 'chg');
      g.closest('.medrow').classList.toggle('chg', !!b.dataset.v);
    }));
    $('#n_date').onchange = () => { const np = notePrefill(p, isoToDmy(val('n_date'))); if (val('n_text') === pre.trim() || !val('n_text')) $('#n_text').value = np; pre = np; };
    $('#n_save').onclick = async e => {
      if (!needAll([['n_date', 'التاريخ إجباري'], ['n_text', 'اكتب الملاحظة']])) return;
      if (val('n_text') === pre.trim()) { needAll([['n_text_x', '']]); $('#n_text_e').textContent = 'كمّل الملاحظة'; $('#n_text_e').classList.remove('hide'); return; }
      const medsStop = [], medsChange = [];
      let bad = false;
      document.querySelectorAll('[data-medact]').forEach(g => {
        const k = +g.dataset.medact, v = g.dataset.v || '';
        if (v === 'stop') medsStop.push(medName(meds[k]));
        if (v === 'chg') { const to = (document.querySelector(`[data-medto="${k}"]`).value || '').trim(); if (!to) bad = true; else medsChange.push({ from: medName(meds[k]), to }); }
      });
      if (bad) { toast('اكتب الدواء الجديد للدواء اللي تغيّر', true); return; }
      const medsAdd = val('n_madd').split('\n').map(x => x.trim()).filter(Boolean);
      if (isoToDmy(val('n_date')) !== todayStr() && !forDate && !e.currentTarget.dataset.okDate) {
        e.currentTarget.dataset.okDate = '1';
        toast('انتبه: تاريخ الملاحظة ' + isoToDmy(val('n_date')) + ' مش تاريخ اليوم. إذا متأكد اضغط حفظ كمان مرة.', true); return;
      }
      const ndate = isoToDmy(val('n_date')), ntext = val('n_text');
      await run(e.currentTarget, () => api('note', { id: p.id, date: ndate, text: ntext, planUpdate: val('n_plan'), labs: val('n_labs'), imaging: val('n_img'), culture: val('n_cul'), cultureSent: /sent/i.test(val('n_cul')), by: val('n_by'), medsAdd, medsStop, medsChange }));
      const od = opMentionDate(ntext, ndate);
      if (od && od !== 'past' && p.section !== 'trach' && !opRecordedOn(p, od)) {
        closeModal(); toast('انحفظت الملاحظة'); await loadWard(true);
        const q = P(p.id) || p, ods = fmt(od);
        modal(`<h2>انعملت عملية؟</h2><div style="font-size:14px;margin-top:6px">الملاحظة بتقول إنه ${esc(q.cells[K.NAME])} انعملتله عملية بتاريخ <b>${esc(ods)}</b>، بس العملية مش مسجلة بالبرنامج.</div>
          <div class="foot"><button class="btn b-grn" style="width:100%" id="qo_yes">✓ سجّل العملية هلأ</button><button class="btn b-ghost" style="width:100%;margin-top:8px" id="qo_no">لا، ما انعملت عملية</button></div>`, () => {
          $('#qo_yes').onclick = () => { closeModal(); opSheet(q, { date: ods, note: true }); };
          $('#qo_no').onclick = () => { closeModal(); viewPatient(q.id); };
        });
        return;
      }
      afterSave('انحفظت الملاحظة', p.id);
    };
  });
}

function noteEditSheet(p, i) {
  const old = notesOf(p.cells[K.PROGRESS])[i]; if (!old) return;
  modal(`<h2>تصحيح الملاحظة</h2><div class="mut" style="font-size:12.5px">${esc(p.cells[K.NAME])} · للتصحيح بس (غلطة إملائية، رقم غلط). النسخة القديمة بتنحفظ بسجل البرنامج.</div>
    <div class="banner amb" style="margin-top:8px">ملاحظة يوم جديد؟ لا تعدّل هون، لأنه الملاحظة القديمة بتروح. سكّر واضغط "✎ ملاحظة اليوم".</div>
    ${field('الملاحظة', 'ne_text', { type: 'textarea', ltr: true, value: old, req: true, rows: 8 })}
    <label class="row" style="margin-top:8px;font-size:13px"><input type="checkbox" id="ne_datefix"> التاريخ نفسه انكتب غلط وبدي أصلّحه</label>
    <div class="foot"><button class="btn b-pri" style="width:100%" id="ne_save">حفظ التصحيح</button>
    <button class="btn b-ghost" style="width:100%;margin-top:8px" id="ne_new">لا، هاي ملاحظة يوم جديد</button>
    <button class="btn b-ghost" style="width:100%;margin-top:8px;color:#c0392b" id="ne_del">🗑 حذف هاي الملاحظة</button>
    <div class="banner red hide" id="ne_delbox" style="margin-top:8px"><b>متأكد بدك تحذفها؟</b><div style="font-size:12.5px">بتنشال من الملف والشيت، ونصها بيضل محفوظ بسجل البرنامج.</div>
      <button class="btn b-red" style="width:100%;margin-top:8px" id="ne_delok">نعم، احذفها</button></div></div>`, () => {
    $('#ne_new').onclick = () => { closeModal(); noteSheet(p); };
    $('#ne_del').onclick = () => { $('#ne_delbox').classList.remove('hide'); $('#ne_delbox').scrollIntoView({ block: 'center' }); };
    $('#ne_delok').onclick = async e => {
      await run(e.currentTarget, () => api('noteDelete', { id: p.id, index: i, old }));
      afterSave('انحذفت الملاحظة', p.id);
    };
    $('#ne_save').onclick = async e => {
      if (!needAll([['ne_text', 'الملاحظة ما بتصير فاضية']])) return;
      if (val('ne_text') === old.trim()) { closeModal(); return; }
      await run(e.currentTarget, () => api('noteEdit', { id: p.id, index: i, old, text: val('ne_text'), dateFix: $('#ne_datefix').checked }));
      afterSave('انعدلت الملاحظة', p.id);
    };
  });
}

/* ---------------------------------------------- move misplaced note text */
const MOVE_DEST = [['', 'يضل بالملاحظة'], ['labs', 'Labs'], ['imaging', 'Imaging (CT/MRI/X-ray)'], ['surg', 'Surgeries'], ['culture', 'Culture'], ['meds', 'Medications'], ['biopsy', 'Biopsy'], ['hx', 'History & Exam'], ['other', 'Other tx']];
function guessDest(t) {
  if (/\b(culture|c\/s|swab)\b/i.test(t)) return 'culture';
  if (/\b(ct|mri|x-?ray|cxr|u\/s|ultrasound|imaging|scan|cbct)\b/i.test(t)) return 'imaging';
  if (/\b(labs?|wbc|hb|hgb|plt|crp|esr|cbc|kft|lft|creat(inine)?|urea|inr|ptt?|ldh|rbs|glucose|na\+?|k\+)\b\s*[:=]?\s*\d/i.test(t) || /^\s*labs?\s*:/i.test(t)) return 'labs';
  if (/\b(operation|op note|op\.? note|underwent|under g\.?a|procedure done|intra-?op|findings?:)\b/i.test(t)) return 'surg';
  if (/\b(biopsy|histopath)/i.test(t)) return 'biopsy';
  return '';
}
function noteSegments(note) {
  const dm = note.match(/^\d{1,2}\/\d{1,2}\/\d{4}/);
  const body = dm ? note.slice(dm[0].length) : note;
  return body.split(/\n+/).flatMap(l => l.replace(/([.;])\s+(?=[A-Z0-9(])/g, '$1\u0000').split('\u0000')).map(x => x.trim()).filter(x => x && !/^[\s.,:;-]+$/.test(x));
}
function moveTextSheet(p, i) {
  const old = notesOf(p.cells[K.PROGRESS])[i]; if (!old) return;
  const segs = noteSegments(old);
  if (!segs.length) return;
  const opts = sel => MOVE_DEST.map(([v, l]) => `<option value="${v}" ${v === sel ? 'selected' : ''}>${l}</option>`).join('');
  modal(`<h2>↪ نقل كلام لمكانه الصح</h2><div class="mut" style="font-size:12.5px">${esc(p.cells[K.NAME])} · اختار لكل جملة مكانها. الجمل اللي بتنقلها بتنشال من الملاحظة وبتنضاف لعمودها بتاريخ الملاحظة.</div>
    <div class="mvlist">${segs.map((x, k) => { const g = guessDest(x); return `<div class="mvrow ${g ? 'on' : ''}" data-mv="${k}"><div class="ltr mvtxt">${esc(x)}</div><select class="inp" data-mvto="${k}">${opts(g)}</select></div>`; }).join('')}</div>
    <div class="mut" style="font-size:12px;margin-top:6px">اللي مكتوب جنبه اسم عمود هو اقتراح، غيّره إذا مش صح.</div>
    <div class="foot"><button class="btn b-pri" style="width:100%" id="mv_save">نقل</button></div>`, () => {
    document.querySelectorAll('[data-mvto]').forEach(s => s.onchange = () => s.closest('.mvrow').classList.toggle('on', !!s.value));
    $('#mv_save').onclick = async e => {
      const moves = [...document.querySelectorAll('[data-mvto]')].filter(s => s.value).map(s => ({ part: segs[+s.dataset.mvto], to: s.value }));
      if (!moves.length) { toast('اختار مكان لجملة وحدة على الأقل'); return; }
      await run(e.currentTarget, () => api('moveText', { id: p.id, index: i, old, moves }));
      afterSave('انتقل الكلام لمكانه', p.id);
    };
  });
}

/* ------------------------------------------------------------ plan sheet */
function planSheet(p) {
  modal(`<h2>الخطة</h2>
    ${field('MAIN PLAN', 'pl_main', { ltr: true, value: mainPlan(p.cells[K.PLAN]) })}
    ${field('تحديث بتاريخ اليوم (اختياري)', 'pl_up', { ltr: true })}
    <div class="foot"><button class="btn b-pri" style="width:100%" id="pl_save">حفظ</button></div>`, () => {
    $('#pl_save').onclick = async e => {
      if (!val('pl_main') && !val('pl_up')) return;
      const main = val('pl_main') !== mainPlan(p.cells[K.PLAN]) ? val('pl_main') : '';
      await run(e.currentTarget, () => api('plan', { id: p.id, main, update: val('pl_up') }));
      afterSave('انحفظت الخطة', p.id);
    };
  });
}

/* ------------------------------------------------------------ investigations */
function invSheet(p) {
  modal(`<h2>إضافة نتائج</h2><div class="mut" style="font-size:12.5px">بتنضاف بتاريخها بالعمود الصح بالشيت</div>
    ${field('التاريخ', 'i_date', { type: 'date', value: dmyToIso(todayStr()) })}
    ${field('LABS', 'i_labs', { ltr: true, ph: 'WBC 12, Hb 11, CRP 40' })}
    ${field('IMAGING', 'i_img', { ltr: true, ph: 'CT neck: ...' })}
    ${field('CULTURE', 'i_cul', { ltr: true, ph: 'Pus culture: Staph aureus, sensitive to ...' })}
    <div class="foot"><button class="btn b-pri" style="width:100%" id="i_save">حفظ</button></div>`, () => {
    $('#i_save').onclick = async e => {
      const d = { id: p.id, date: isoToDmy(val('i_date')) };
      const f = {};
      const dd = isoToDmy(val('i_date')).split('/').slice(0, 2).join('/');
      const add = (col, v) => v ? (p.cells[col] ? p.cells[col] + '\n' : '') + dd + ': ' + v : null;
      if (val('i_labs')) f.labs = add(K.LABS, val('i_labs'));
      if (val('i_img')) f.imaging = add(K.IMAGING, val('i_img'));
      if (val('i_cul')) f.culture = add(K.CULTURE, val('i_cul'));
      if (!Object.keys(f).length) return;
      await run(e.currentTarget, () => api('edit', { id: d.id, fields: f }));
      afterSave('انحفظت', p.id);
    };
  });
}

/* ------------------------------------------------------------ edit all */
function editSheet(p) {
  const c = p.cells;
  const keys = Object.keys(EDIT_KEYS).map(Number);
  modal(`<h2>تعديل البيانات</h2><div class="mut" style="font-size:12.5px">للتصحيح. الملاحظات والخطة بتنضاف من أزرارها.</div>
    ${keys.map(i => i === K.DX ? dxPicker('e_8', c[i]) : field(IN_LABELS[i], 'e_' + i, { value: i === K.MEDS ? c[i] : c[i], ltr: i >= K.DX && i !== K.ADMBY, type: [K.HX, K.MEDS, K.SURG, K.LABS, K.IMAGING, K.CULTURE, K.OTHER, K.NOTES, K.BIOPSY, K.RESULT].includes(i) ? 'textarea' : 'text', req: [K.NAME, K.AGE, K.DX, K.WARD].includes(i) })).join('')}
    <div class="foot"><button class="btn b-pri" style="width:100%" id="e_save">حفظ التعديلات</button></div>`, () => {
    bindDxPicker('e_8', c[K.DX]);
    $('#e_save').onclick = async e => {
      if (!needAll([['e_0', 'إجباري'], ['e_3', 'إجباري'], ['e_8', 'اختار التشخيص من القائمة المعتمدة'], ['e_5', 'إجباري']])) return;
      const fields = {};
      keys.forEach(i => { const v = document.getElementById('e_' + i).value; if (v !== c[i]) fields[EDIT_KEYS[i]] = v; });
      if (!Object.keys(fields).length) return closeModal();
      await run(e.currentTarget, () => api('edit', { id: p.id, fields }));
      afterSave('انحفظت التعديلات', p.id);
    };
  });
}

/* --------------------------------------------------------------- tasks */
function taskSheet(p) {
  modal(`<h2>مهمة جديدة</h2><div class="mut" style="font-size:12.5px">${p ? esc(p.cells[K.NAME]) : ''}</div>
    ${field('المهمة', 't_text', { req: true, ph: 'مثلاً: Repeat CBC + CRP' })}
    ${field('لمين؟ (اختياري)', 't_who', { ph: 'د. ...' })}
    <label class="row" style="margin-top:10px;font-size:13px"><input type="checkbox" id="t_plan" checked> تنضاف كمان لخطة المريض بتاريخ اليوم</label>
    <div class="foot"><button class="btn b-pri" style="width:100%" id="t_save">حفظ</button></div>`, () => {
    $('#t_save').onclick = async e => {
      if (!needAll([['t_text', 'اكتب المهمة']])) return;
      await run(e.currentTarget, () => api('taskAdd', { patient: p ? p.id : '', name: p ? p.cells[K.NAME] : '', text: val('t_text'), assignee: val('t_who'), toPlan: $('#t_plan').checked }));
      closeModal(); toast('انحفظت المهمة'); await loadWard(true); if (!$('.meet')) route(); else renderMeeting();
    };
  });
}

/* ---------------------------------------------------------- operation */
function opFields(p, prefix) {
  const sd = scheduledOpDate(p);
  const wsur = (S.ward && S.ward.wafdSurgeon) || '', wafd = p.section === 'wafd' && !!wsur;
  return `<div class="lab">شو العمليات اللي انعملت؟<span class="req">*</span></div>
    <div class="search">${ICON.search}<input class="inp ltr" id="${prefix}_q" placeholder="Search procedure / اكتب عملية مش بالقائمة"></div>
    <div id="${prefix}_sel" class="chk" style="margin-top:8px"></div>
    <div id="${prefix}_list" style="max-height:210px;overflow:auto;margin-top:8px;border:1px solid var(--line);border-radius:12px;padding:8px">
      ${Object.entries(PROCS).map(([g, l]) => `<div class="mut" style="font-size:11px;font-weight:700;margin:4px 2px">${g}</div><div class="chk">${l.map(x => `<button type="button" class="chip" data-proc="${esc(procLabel(x))}">${esc(x)} <small class="mut">${esc((window.ENT_PROC_CODE || {})[x] || '')}</small></button>`).join('')}</div>`).join('')}
      ${(window.ENT_PROC_ALL || []).map(([g, l]) => `<div class="mut" style="font-size:11px;font-weight:700;margin:8px 2px 4px">ICD-9 · ${esc(g)}</div><div class="chk">${l.map(([cd, n]) => `<button type="button" class="chip ltr" data-proc="${esc(n + ' (ICD-9 ' + cd + ')')}">${esc(n)} <small class="mut">${esc(cd)}</small></button>`).join('')}</div>`).join('')}</div>
    <div class="errt hide" id="${prefix}_procs_e">اختار عملية وحدة على الأقل</div>
    <div class="two">${field('تاريخ العملية', prefix + '_date', { type: 'date', value: dmyToIso(sd && sd <= today() ? fmt(sd) : todayStr()), req: true })}${field('التخدير', prefix + '_an', { type: 'select', options: [['GA', 'GA'], ['LA', 'LA'], ['Sedation', 'Sedation'], ['', '—']], value: 'GA' })}</div>
    ${wafd ? `<div class="banner amb" style="font-size:12.5px;margin-top:10px">حالة وفد: الجراح ${esc(wsur)}. أسماء دكاترة القسم اللي ساعدوا بتنكتب كمساعدين.</div>` : ''}
    ${docPicker('الجراح', prefix + '_sur', { req: true, value: wafd ? wsur : '' })}
    <div class="two">${docPicker('المساعد', prefix + '_as')}${docPicker('مساعد تاني (اختياري)', prefix + '_as2')}</div>
    ${field('Findings / ملاحظات (اختياري)', prefix + '_find', { type: 'textarea', ltr: true, rows: 3 })}
    <div class="lab">انعمل Biopsy / أخذت عينة للـ Histopathology؟<span class="req">*</span></div>${yn(prefix + '_bx')}
    <div id="${prefix}_bxw" class="hide">${field('العينة (Specimen)', prefix + '_spec', { ltr: true, req: true, ph: 'e.g. Rt VC lesion' })}</div>
    <datalist id="docs">${doctorNames().map(n => `<option value="${esc(n)}">`).join('')}</datalist>`;
}
function doctorNames() {
  const s = new Set((S.ward && S.ward.doctors) || []);
  if (S.me) s.add(S.me.name);
  return [...s].sort((a, b) => a.localeCompare(b, 'ar'));
}
/* A doctor chooser: pick from the department list, or "آخر" to type a new name (it joins the list for next time).
   The chosen name is kept in the hidden input #id, so val(id) and needAll work as with a normal field. */
function docPicker(label, id, opts = {}) {
  const names = doctorNames(), v = String(opts.value || '').trim();
  const known = names.find(n => norm(n) === norm(v));
  return `<div><div class="lab">${esc(label)}${opts.req ? '<span class="req">*</span>' : ''}</div>
    <select class="inp" data-docp="${id}" id="${id}_s"><option value="">— اختار —</option>${names.map(n => `<option ${known === n ? 'selected' : ''}>${esc(n)}</option>`).join('')}<option value="__other" ${v && !known ? 'selected' : ''}>آخر (اكتب الاسم)</option></select>
    <input class="inp ${v && !known ? '' : 'hide'}" data-docp="${id}" id="${id}_o" style="margin-top:6px" placeholder="Dr. ..." value="${v && !known ? esc(v) : ''}">
    <input type="hidden" id="${id}" value="${esc(known || v)}"><div class="errt hide" id="${id}_e"></div></div>`;
}
document.addEventListener('change', docpSync, true); document.addEventListener('input', docpSync, true);
function docpSync(e) {
  const id = e.target && e.target.dataset && e.target.dataset.docp; if (!id) return;
  const sel = document.getElementById(id + '_s'), oth = document.getElementById(id + '_o'), hid = document.getElementById(id);
  const other = sel.value === '__other';
  oth.classList.toggle('hide', !other);
  if (other && e.target === sel) oth.focus();
  hid.value = other ? oth.value.trim() : sel.value;
  sel.classList.remove('err'); const er = document.getElementById(id + '_e'); if (er) er.classList.add('hide');
}
function bindOpFields(prefix) {
  const sel = new Set();
  const draw = () => { $('#' + prefix + '_sel').innerHTML = [...sel].map(x => `<button type="button" class="chip on" data-rm="${esc(x)}">✓ ${esc(x)} ✕</button>`).join(''); document.querySelectorAll('#' + prefix + '_sel [data-rm]').forEach(b => b.onclick = () => { sel.delete(b.dataset.rm); sync(); }); };
  const sync = () => { document.querySelectorAll('#' + prefix + '_list [data-proc]').forEach(b => b.classList.toggle('on', sel.has(b.dataset.proc))); draw(); };
  document.querySelectorAll('#' + prefix + '_list [data-proc]').forEach(b => b.onclick = () => { sel.has(b.dataset.proc) ? sel.delete(b.dataset.proc) : sel.add(b.dataset.proc); sync(); });
  const q = $('#' + prefix + '_q');
  q.oninput = () => { const v = q.value.toLowerCase(); document.querySelectorAll('#' + prefix + '_list [data-proc]').forEach(b => b.style.display = !v || b.dataset.proc.toLowerCase().includes(v) ? '' : 'none'); };
  q.onkeydown = e => { if (e.key === 'Enter' && q.value.trim()) { e.preventDefault(); sel.add(q.value.trim()); q.value = ''; q.oninput(); sync(); } };
  q.insertAdjacentHTML('afterend', `<button type="button" class="btn sm b-soft" style="margin-top:6px" id="${prefix}_addq">＋ إضافة المكتوب</button>`);
  $('#' + prefix + '_addq').onclick = () => { if (q.value.trim()) { sel.add(q.value.trim()); q.value = ''; q.oninput(); sync(); } };
  bindYn(prefix + '_bx', y => $('#' + prefix + '_bxw').classList.toggle('hide', !y));
  return () => {
    const ok1 = needAll([[prefix + '_date', 'التاريخ إجباري'], [prefix + '_sur', 'اكتب اسم الجراح']]);
    const e = $('#' + prefix + '_procs_e'); e.classList.toggle('hide', sel.size > 0);
    const b = ynVal(prefix + '_bx'); $('#' + prefix + '_bx_e').textContent = 'جاوب: انعمل Biopsy ولا لا؟'; $('#' + prefix + '_bx_e').classList.toggle('hide', b !== null);
    const ok3 = !b || needAll([[prefix + '_spec', 'اكتب العينة']]);
    if (!ok1 || !sel.size || b === null || !ok3) return null;
    return { procedures: [...sel], date: isoToDmy(val(prefix + '_date')), anesthesia: val(prefix + '_an'), surgeon: val(prefix + '_sur'), assistant: [val(prefix + '_as'), val(prefix + '_as2')].filter(Boolean).filter((x, i, a) => a.indexOf(x) === i).join(', '), findings: val(prefix + '_find'), biopsy: b, specimen: val(prefix + '_spec') };
  };
}
function opSheet(p, o = {}) {
  modal(`<h2>✓ تسجيل العملية</h2>${o.note ? `<div class="banner amb" style="margin-top:8px">الملاحظة بتقول إنه انعملت عملية بتاريخ ${esc(o.date)}، بس ما في عملية مسجلة. سجّلها هون عشان تنحسب صح (قائمة الانتظار، اللوق بوك، الأرشيف).</div>` : ''}<div class="mut" style="font-size:12.5px">${esc(p.cells[K.NAME])} · بتنكتب بالـ SURGERIES وبالـ DAILY PROGRESS${p.section === 'wafd' || p.section === 'ops' ? ' وبتتعلّم Done بقائمة الانتظار' : ''}</div>
    ${p.opDone ? `<div class="banner amb">في عملية مسجلة بتاريخ ${esc(p.opDone)}. لو هاي عملية تانية كمّل.</div>` : ''}
    ${opFields(p, 'o')}
    <div class="foot"><button class="btn b-grn" style="width:100%" id="o_save">حفظ العملية</button>
    <button class="btn b-ghost" style="width:100%;margin-top:8px" id="o_cancel">العملية ما انعملت (تأجلت / ألغيت)</button></div>`, () => {
    const get = bindOpFields('o');
    if (o.date && $('#o_date')) $('#o_date').value = dmyToIso(o.date);
    $('#o_save').onclick = async e => { const d = get(); if (!d) return; await run(e.currentTarget, () => api('operation', Object.assign({ id: p.id }, d))); afterSave('انسجلت العملية', p.id); };
    $('#o_cancel').onclick = () => cancelOpSheet(p);
  });
}
const POSTPONE_REASONS = [['التخدير ألغاها', 'Cancelled by anesthesia'], ['INR / تحاليل عالية', 'Abnormal labs (INR)'], ['URTI / مريض', 'URTI / unwell'], ['ما في وقت بالعمليات', 'No OR time'],
  ['قرار الجراح / الوفد', 'Surgeon / team decision'], ['المريض رفض', 'Patient refused'], ['سبب آخر', '']];
/* The operation did not happen on its day. Postponed to a new date = still due (it stays on the ops list and on the
   waitlist with the new date). No new date = no operation this admission: the waitlist keeps the case with no date
   (never marked Done), and the patient stays, goes home, or the admission is cancelled. */
function postponeSheet(p) {
  const sd = scheduledOpDate(p), dflt = sd && sd <= today() ? fmt(sd) : todayStr();
  modal(`<h2>⏸ العملية ما انعملت</h2><div class="mut" style="font-size:12.5px">${esc(p.cells[K.NAME])}</div>
    <div class="lab">السبب<span class="req">*</span></div>
    <div class="chk" id="pp_rs">${POSTPONE_REASONS.map(([a, e]) => `<button type="button" class="chip ar" data-pr="${esc(e)}" data-pa="${esc(a)}">${esc(a)}</button>`).join('')}</div>
    <div class="errt hide" id="pp_rs_e">اختار السبب</div>
    <div id="pp_otw" class="hide">${field('اكتب السبب', 'pp_other', { req: true, ltr: true })}</div>
    ${field('تفاصيل (اختياري)', 'pp_det', { ltr: true, ph: 'e.g. INR 1.8, recheck tomorrow' })}
    ${field('كانت مفروض تنعمل بتاريخ', 'pp_date', { type: 'date', value: dmyToIso(dflt) })}
    <div class="lab">الموعد الجديد<span class="req">*</span></div>
    <div class="seg" id="pp_mode"><button type="button" data-pm="date" class="on">في موعد جديد</button><button type="button" data-pm="none">بدون موعد</button></div>
    <div id="pp_ndw">${field('الموعد الجديد', 'pp_new', { type: 'date', req: true })}</div>
    <div id="pp_now" class="hide"><div class="lab">والمريض؟<span class="req">*</span></div>
      <div class="seg" id="pp_pt"><button type="button" data-pt="stay" class="on">بيضل بالقسم</button><button type="button" data-pt="dis">طلع (خروج)</button><button type="button" data-pt="cancel">ما دخل (إلغاء الدخول)</button></div>
      <div class="mut" style="font-size:11.5px;margin-top:4px">بيضل اسمه بقائمة الانتظار بدون موعد. ما بينحط Done إلا لما تنعمل العملية فعلاً.</div></div>
    <div class="foot"><button class="btn b-pri" style="width:100%" id="pp_save">حفظ</button></div>`, () => {
    let rs = '', ra = '', mode = 'date', pt = 'stay';
    document.querySelectorAll('[data-pr]').forEach(b => b.onclick = () => { rs = b.dataset.pr; ra = b.dataset.pa; document.querySelectorAll('[data-pr]').forEach(x => x.classList.toggle('on', x === b)); $('#pp_otw').classList.toggle('hide', !!rs); $('#pp_rs_e').classList.add('hide'); });
    document.querySelectorAll('[data-pm]').forEach(b => b.onclick = () => { mode = b.dataset.pm; document.querySelectorAll('[data-pm]').forEach(x => x.classList.toggle('on', x === b)); $('#pp_ndw').classList.toggle('hide', mode !== 'date'); $('#pp_now').classList.toggle('hide', mode === 'date'); });
    document.querySelectorAll('[data-pt]').forEach(b => b.onclick = () => { pt = b.dataset.pt; document.querySelectorAll('[data-pt]').forEach(x => x.classList.toggle('on', x === b)); });
    $('#pp_save').onclick = async e => {
      let ok = true;
      if (!ra) { $('#pp_rs_e').classList.remove('hide'); ok = false; }
      if (ra && !rs && !needAll([['pp_other', 'اكتب السبب']])) ok = false;
      if (mode === 'date') { if (!needAll([['pp_new', 'اختار الموعد الجديد']])) ok = false; else { const nd = pd(isoToDmy(val('pp_new'))); if (nd && nd < today()) { toast('الموعد الجديد بالماضي', true); ok = false; } } }
      if (!ok) return;
      const reason = (rs || val('pp_other')) + (val('pp_det') ? ' - ' + val('pp_det') : '');
      await run(e.currentTarget, () => api('operation', { id: p.id, cancelled: true, reason, date: isoToDmy(val('pp_date')), newDate: mode === 'date' ? isoToDmy(val('pp_new')) : '' }));
      if (mode === 'none' && pt === 'dis') { await loadWard(true); closeModal(); const q = P(p.id); toast('انحفظ التأجيل. كمّل الخروج'); if (q) setTimeout(() => dischargeSheet(q), 60); return; }
      if (mode === 'none' && pt === 'cancel') { await loadWard(true); closeModal(); const q = P(p.id); if (q) setTimeout(() => cancelAdmSheet(q, { fromPostpone: true }), 60); return; }
      afterSave(mode === 'date' ? 'تأجلت العملية لـ ' + isoToDmy(val('pp_new')).split('/').slice(0, 2).join('/') : 'انحفظ: العملية ما انعملت', p.id);
    };
  });
}
function cancelOpSheet(p) { postponeSheet(p); }

/* Everything that can be done for a patient, each on its own screen. */
function actionsMenu(p) {
  const canCancel = !p.opDone && !((p.meta && p.meta.ops) || []).length;
  const surg = p.section === 'ops' || p.section === 'wafd' || p.needsOp;
  const items = [
    ['note', '✎', 'ملاحظة اليوم', 'Daily progress'],
    ['op', '✓', 'تسجيل عملية انعملت', 'بتنكتب بالـ SURGERIES وبقائمة الانتظار Done'],
    surg && !p.opDone ? ['post', '⏸', 'العملية ما انعملت / تأجلت', 'التخدير، تحاليل، وقت… مع موعد جديد'] : null,
    ['plan', '☰', 'تعديل الخطة', 'MAIN PLAN + تحديثات'],
    ['inv', '🧪', 'إضافة Labs / Imaging / Culture', 'كل إشي بخانته'],
    ['meds', '💊', 'الأدوية: إضافة / وقف / تغيير', 'بتنحفظ بخانة الأدوية مع التاريخ'],
    ['edit', '✎', 'تعديل بيانات المريض', 'الاسم، الهوية، القسم، التشخيص…'],
    ['dis', '🏠', 'خروج', 'ينتقل للأرشيف'],
    canCancel ? ['cancel', '✕', 'إلغاء الدخول', 'مسجّل بس ما دخل فعلاً'] : null
  ].filter(Boolean);
  modal(`<h2>${esc(p.cells[K.NAME])}</h2><div class="actlist">${items.map(([k, i, t, sub]) => `<button class="actrow ${k === 'dis' ? 'grn' : k === 'cancel' ? 'red' : ''}" data-act="${k}"><span class="ai">${i}</span><span class="grow"><b>${t}</b><small>${esc(sub)}</small></span><span class="mut">‹</span></button>`).join('')}</div>`, () => {
    document.querySelectorAll('[data-act]').forEach(b => b.onclick = () => { const k = b.dataset.act; closeModal(); setTimeout(() => {
      if (k === 'plan') planSheet(p); else if (k === 'inv') invSheet(p); else if (k === 'meds') medsSheet(p); else dutyAct(p, k); }, 30); });
  });
}

/* ----------------------------------------------------------- discharge */
function dischargeSheet(p) {
  const needOp = p.needsOp;
  const askOp = !needOp && !p.opDone;   // any section: the team may have operated and not recorded it
  const bxAnswered = !!(p.meta && p.meta.biopsyAnswered);
  const canCancel = !p.opDone && !((p.meta && p.meta.ops) || []).length;
  modal(`<h2>خروج: ${esc(p.cells[K.NAME])}</h2>
    <div class="steps" id="d_steps"></div>
    ${canCancel ? `<button type="button" class="btn b-ghost sm" id="d_cancadm" style="width:100%;margin-bottom:10px">المريض ما دخل أصلاً؟ ← إلغاء الدخول</button>` : ''}
    ${needOp || askOp ? '<div class="dstep" data-s="op">' : ''}
    ${needOp ? `<div class="banner red"><b>⛔ ما بتقدر تعمل خروج قبل ما تسجل العملية</b><div style="font-size:12px;margin-top:2px">${p.section === 'ops' || p.section === 'wafd' ? 'المريض بحالات العمليات' : 'الخطة: ' + esc(mainPlan(p.cells[K.PLAN]))} وما في عملية مسجلة.</div></div>
      <div class="seg" style="margin-top:10px"><button class="on" data-om="done">العملية انعملت</button><button data-om="no">ما انعملت</button></div>
      <div id="dop">${opFields(p, 'd')}</div><div id="dno" class="hide">${field('ليش ما انعملت؟', 'd_reason', { req: true, ltr: true, ph: 'e.g. Refused surgery / postponed' })}</div>` : ''}
    ${askOp ? `<div class="lab">انعملت عملية للمريض خلال هالدخول؟<span class="req">*</span></div>${yn('d_hadop')}
      <div id="dop" class="hide"><div class="banner amb" style="font-size:12.5px">سجّل العملية أول، وبعدها بيكمل الخروج</div>${opFields(p, 'd')}</div>` : ''}
    ${needOp || askOp ? '</div>' : ''}
    <div class="dstep" data-s="dx">
    <div class="lab">التشخيص عند الخروج<span class="req">*</span></div>
    <div class="card" style="padding:10px 12px;box-shadow:none"><div class="ltr" style="font-weight:600;color:#1e3a8a">${esc(p.cells[K.DX] || '—')}</div>
      <label class="row" style="gap:6px;margin-top:6px;font-size:13px"><input type="checkbox" id="d_dxch"> التشخيص تغيّر عن تشخيص الدخول</label></div>
    <div id="d_dxw" class="${dxIsCoded(p.cells[K.DX]) ? 'hide' : ''}">${dxPicker('d_dx', p.cells[K.DX], 'التشخيص النهائي')}</div>
    <div class="lab">تاريخ الخروج الفعلي<span class="req">*</span></div>
    <input class="inp" type="date" id="d_dd" value="${dmyToIso(todayStr())}" max="${dmyToIso(todayStr())}" min="${dmyToIso(p.cells[K.DOA])}">
    <div class="errt hide" id="d_dd_e"></div>
    <div class="banner amb hide" id="d_late"></div></div>
    <div class="dstep" data-s="out">
    <div class="lab">الـ Outcome<span class="req">*</span></div>
    <div class="chk" id="d_out">${OUTCOMES.map(o => `<button type="button" class="chip ar" data-o="${o.v}">${o.t}</button>`).join('')}</div>
    <div class="errt hide" id="d_out_e">اختار الـ Outcome</div>
    <div id="d_refw" class="hide">${field('محوّل لوين؟', 'd_ref', { req: true, ph: 'e.g. Pediatric surgery / Al-Shifa' })}</div>
    <div id="d_homew">${field('خرج إلى', 'd_to', { value: 'Home' })}</div></div>
    <div class="dstep" data-s="end">
    ${!bxAnswered && !needOp ? `<div id="d_bxblk"><div class="lab">انعمل Biopsy خلال هالدخول؟<span class="req">*</span></div>${yn('d_bx2')}<div id="d_bx2w" class="hide">${field('العينة', 'd_spec2', { ltr: true, req: true })}${field('الإجراء', 'd_proc2', { ltr: true })}</div></div>` : ''}
    ${field('ملخص الخروج (اختياري، بينضاف كملاحظة)', 'd_sum', { type: 'textarea', ltr: true, rows: 3, ph: 'Discharged in good condition on ... F/U clinic after 1 week.' })}
    ${field('تصنيف للأرشيف (اختياري)', 'd_cat', { list: 'cats', ph: 'مثلاً: CRSwNP / Deep neck infection' })}
    <datalist id="cats">${categories().map(c => `<option value="${esc(c)}">`).join('')}</datalist>
    <div id="d_review" class="card" style="padding:10px 12px;box-shadow:none;margin-top:10px;font-size:13px"></div></div>
    <div class="foot"><div class="row" style="gap:8px"><button class="btn b-ghost" id="d_back" style="flex:1">‹ رجوع</button><button class="btn b-pri" id="d_next" style="flex:2">التالي ›</button></div>
    <button class="btn b-red hide" style="width:100%" id="d_save">تأكيد الخروج ونقله للأرشيف</button>
    <div class="mut" style="font-size:11px;text-align:center;margin-top:6px">ينتقل لـ ENT DATABASE بالأعمدة الصح وينحذف من INPATIENT</div></div>`, () => {
    let mode = 'done', outcome = '';
    if ($('#d_cancadm')) $('#d_cancadm').onclick = () => { closeModal(); setTimeout(() => cancelAdmSheet(p), 50); };
    const getOp = needOp || askOp ? bindOpFields('d') : null;
    let hadOp = null;
    if (askOp) bindYn('d_hadop', y => { hadOp = y; $('#d_hadop_e').classList.add('hide'); $('#dop').classList.toggle('hide', !y); if ($('#d_bxblk')) $('#d_bxblk').classList.toggle('hide', y); });
    bindDxPicker('d_dx', p.cells[K.DX]);
    const dxCoded = dxIsCoded(p.cells[K.DX]); if (!dxCoded) $('#d_dxch').checked = true;
    $('#d_dxch').onchange = () => $('#d_dxw').classList.toggle('hide', !$('#d_dxch').checked && dxCoded);
    document.querySelectorAll('[data-om]').forEach(b => b.onclick = () => { mode = b.dataset.om; document.querySelectorAll('[data-om]').forEach(x => x.classList.toggle('on', x === b)); $('#dop').classList.toggle('hide', mode !== 'done'); $('#dno').classList.toggle('hide', mode === 'done'); });
    document.querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
      outcome = b.dataset.o; document.querySelectorAll('[data-o]').forEach(x => x.classList.toggle('on', x === b));
      const o = OUTCOMES.find(x => x.v === outcome); $('#d_refw').classList.toggle('hide', !o.needs); $('#d_homew').classList.toggle('hide', outcome !== 'Improved');
    });
    bindYn('d_bx2', y => $('#d_bx2w').classList.toggle('hide', !y));
    // one step at a time: العملية → التشخيص والتاريخ → الحالة عند الخروج → تأكيد
    const ST = [...document.querySelectorAll('#ov .dstep')].map(x => x.dataset.s);
    const STN = { op: 'العملية', dx: 'التشخيص والتاريخ', out: 'الحالة عند الخروج', end: 'تأكيد' };
    let si = 0;
    const show = () => {
      document.querySelectorAll('#ov .dstep').forEach(x => x.classList.toggle('hide', x.dataset.s !== ST[si]));
      $('#d_steps').innerHTML = ST.map((k, i) => `<span class="${i === si ? 'on' : i < si ? 'done' : ''}">${i < si ? '✓' : i + 1} ${STN[k]}</span>`).join('');
      $('#d_back').classList.toggle('hide', si === 0); $('#d_next').classList.toggle('hide', si === ST.length - 1); $('#d_save').classList.toggle('hide', si !== ST.length - 1);
      if ($('#d_cancadm')) $('#d_cancadm').classList.toggle('hide', si !== 0);
      if (ST[si] === 'end') { const o = OUTCOMES.find(x => x.v === outcome);
        $('#d_review').innerHTML = `<b>الخروج</b><div>${esc(isoToDmy(val('d_dd')))} · ${esc(o ? o.t : '')}${val('d_ref') ? ' → ' + esc(val('d_ref')) : ''}</div><div class="ltr" style="margin-top:4px">${esc(($('#d_dxch').checked || !dxIsCoded(p.cells[K.DX])) && val('d_dx') ? val('d_dx') : p.cells[K.DX])}</div>`; }
      $('#ov .sheet').scrollTop = 0;
    };
    const stepOk = k => {
      if (k === 'op') {
        if (needOp) return mode === 'done' ? !!getOp() : needAll([['d_reason', 'اكتب السبب']]);
        if (askOp) { $('#d_hadop_e').textContent = 'جاوب: انعملت عملية ولا لأ'; $('#d_hadop_e').classList.toggle('hide', hadOp !== null); if (hadOp === null) return false; return hadOp ? !!getOp() : true; }
        return true;
      }
      if (k === 'dx') {
        let ok = needAll([['d_dd', 'اختار تاريخ الخروج']]); const dd = pd(isoToDmy(val('d_dd'))), doa = pd(p.cells[K.DOA]);
        $('#d_dd_e').classList.add('hide');
        if (dd && dd > today()) { $('#d_dd_e').textContent = 'التاريخ بالمستقبل'; $('#d_dd_e').classList.remove('hide'); ok = false; }
        if (dd && doa && dd < doa) { $('#d_dd_e').textContent = 'قبل تاريخ الدخول'; $('#d_dd_e').classList.remove('hide'); ok = false; }
        if (($('#d_dxch').checked || !dxIsCoded(p.cells[K.DX])) && !needAll([['d_dx', 'اختار التشخيص النهائي من القائمة المعتمدة']])) ok = false;
        return ok;
      }
      if (k === 'out') { $('#d_out_e').classList.toggle('hide', !!outcome); if (!outcome) return false; const o = OUTCOMES.find(x => x.v === outcome); return !(o && o.needs && !needAll([['d_ref', 'اكتب لوين']])); }
      return true;
    };
    $('#d_next').onclick = () => { if (!stepOk(ST[si])) { const er = document.querySelector('#ov .errt:not(.hide)'); er && er.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; } si = Math.min(si + 1, ST.length - 1); show(); };
    $('#d_back').onclick = () => { si = Math.max(0, si - 1); show(); };
    show();
    const late = () => { const d = pd(isoToDmy(val('d_dd'))), t = today(); const el = $('#d_late'); if (d && d < t) { el.textContent = 'المريض خرج ' + fmt(d) + ' وإنت بتسجل الخروج اليوم ' + fmt(t) + '. بنحط ' + fmt(d) + ' بالشيت.'; el.classList.remove('hide'); } else el.classList.add('hide'); };
    $('#d_dd').onchange = late;
    $('#d_save').onclick = async e => {
      for (let i = 0; i < ST.length; i++) if (!stepOk(ST[i])) { si = i; show(); return; }
      let ok = needAll([['d_dd', 'اختار تاريخ الخروج']]);
      const dd = pd(isoToDmy(val('d_dd'))), doa = pd(p.cells[K.DOA]);
      if (dd && dd > today()) { $('#d_dd_e').textContent = 'التاريخ بالمستقبل'; $('#d_dd_e').classList.remove('hide'); ok = false; }
      if (dd && doa && dd < doa) { $('#d_dd_e').textContent = 'قبل تاريخ الدخول'; $('#d_dd_e').classList.remove('hide'); ok = false; }
      $('#d_out_e').classList.toggle('hide', !!outcome); if (!outcome) ok = false;
      const dxChanged = $('#d_dxch').checked || !dxIsCoded(p.cells[K.DX]);
      if (dxChanged && !needAll([['d_dx', 'اختار التشخيص النهائي من القائمة المعتمدة']])) ok = false;
      const o = OUTCOMES.find(x => x.v === outcome);
      if (o && o.needs && !needAll([['d_ref', 'اكتب لوين']])) ok = false;
      let op = null, cancel = null;
      if (needOp && outcome !== 'Death') {
        if (mode === 'done') { op = getOp(); if (!op) ok = false; }
        else { if (!needAll([['d_reason', 'اكتب السبب']])) ok = false; else cancel = val('d_reason'); }
      }
      if (askOp) {
        $('#d_hadop_e').textContent = 'جاوب: انعملت عملية ولا لأ'; $('#d_hadop_e').classList.toggle('hide', hadOp !== null);
        if (hadOp === null) ok = false;
        else if (hadOp) { op = getOp(); if (!op) ok = false; }
      }
      let bx = null;
      if (!bxAnswered && !needOp && !(askOp && hadOp)) { bx = ynVal('d_bx2'); $('#d_bx2_e').textContent = 'جاوب على سؤال الـ Biopsy'; $('#d_bx2_e').classList.toggle('hide', bx !== null); if (bx === null) ok = false; if (bx && !needAll([['d_spec2', 'اكتب العينة']])) ok = false; }
      if (!ok) { const er = document.querySelector('.errt:not(.hide)'); er && er.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
      await run(e.currentTarget, async () => {
        if (op) await api('operation', Object.assign({ id: p.id }, op));
        if (cancel) await api('operation', { id: p.id, cancelled: true, reason: cancel, date: isoToDmy(val('d_dd')) });
        const r = await api('discharge', { id: p.id, date: isoToDmy(val('d_dd')), outcome, referredTo: val('d_ref'), disTo: val('d_to'), hadOp: needOp ? !cancel : askOp ? hadOp : true, biopsy: op ? op.biopsy : bx, specimen: val('d_spec2'), biopsyProc: val('d_proc2'), summary: val('d_sum'), category: val('d_cat'), finalDx: dxChanged && val('d_dx') !== p.cells[K.DX] ? val('d_dx') : '' });
        closeModal();
        toast('طلع المريض وانتقل للأرشيف (صف ' + r.dbRow + ')');
        if (r.previous && r.previous.length) setTimeout(() => toast('انتبه: إله ' + r.previous.length + ' دخول سابق بالأرشيف'), 2700);
        S.db = null; await loadWard(true); location.hash = '#ward';
      });
    };
  });
}
/* Cancel an admission that never happened (scheduled case that did not come). Not a discharge: nothing goes to
   the archive; the row is backed up and removed, and the waitlist keeps the case (new date or no date). */
const CANCEL_REASONS = ['المريض ما إجا', 'المريض رافض / غيّر رأيه', 'تأجلت العملية', 'الجراح/الوفد ألغى', 'مش جاهز (تحاليل / مرض)', 'انسجل بالغلط', 'سبب آخر'];
function cancelAdmSheet(p, o = {}) {
  const surg = ['ops', 'wafd'].includes(p.section) && !o.fromPostpone;
  const planned = (p.meta && p.meta.opPlanned && p.meta.opPlanned.date) || '';
  modal(`<h2>إلغاء دخول: ${esc(p.cells[K.NAME])}</h2>
    <div class="banner amb" style="font-size:12.5px">للحالات اللي انسجلت (مجدولة) بس ما دخلت فعلاً. ما بتروح على الأرشيف لأنه ما صار دخول، والبيانات بتنحفظ نسخة منها بسجل البرنامج.${planned ? '<br>موعد العملية كان: <b>' + esc(planned) + '</b>' : ''}</div>
    <div class="lab">السبب<span class="req">*</span></div>
    <div class="chk" id="c_rs">${CANCEL_REASONS.map(r => `<button type="button" class="chip ar" data-cr="${esc(r)}">${esc(r)}</button>`).join('')}</div>
    <div class="errt hide" id="c_rs_e">اختار السبب</div>
    <div id="c_otw" class="hide">${field('اكتب السبب', 'c_other', { req: true })}</div>
    ${field('تفاصيل (اختياري)', 'c_det', { ph: 'مثلاً: اتصلنا عليه ما رد / عنده رشح' })}
    ${surg ? `<div class="lab">قائمة الانتظار<span class="req">*</span></div>
      <div class="seg" id="c_wl"><button type="button" data-w="nodate" class="on">يضل بالقائمة بدون موعد</button><button type="button" data-w="date">موعد جديد</button></div>
      <div class="mut" style="font-size:11.5px;margin-top:4px">${p.section === 'wafd' ? 'حالة وفد بدون موعد بتطلع أول القائمة (⚠ PRIORITY next وفد).' : 'بيضل اسمه بقائمة الانتظار.'}</div>
      <div id="c_ndw" class="hide">${field('الموعد الجديد', 'c_nd', { type: 'date', req: true })}</div>` : ''}
    <div class="foot"><button class="btn b-red" style="width:100%" id="c_save">تأكيد إلغاء الدخول</button></div>`, () => {
    let reason = '', wl = surg ? 'nodate' : 'none';
    document.querySelectorAll('[data-cr]').forEach(b => b.onclick = () => { reason = b.dataset.cr; document.querySelectorAll('[data-cr]').forEach(x => x.classList.toggle('on', x === b)); $('#c_otw').classList.toggle('hide', reason !== 'سبب آخر'); $('#c_rs_e').classList.add('hide'); });
    document.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { wl = b.dataset.w; document.querySelectorAll('[data-w]').forEach(x => x.classList.toggle('on', x === b)); $('#c_ndw').classList.toggle('hide', wl !== 'date'); });
    $('#c_save').onclick = async e => {
      let ok = true;
      if (!reason) { $('#c_rs_e').classList.remove('hide'); ok = false; }
      if (reason === 'سبب آخر' && !needAll([['c_other', 'اكتب السبب']])) ok = false;
      if (wl === 'date') { if (!needAll([['c_nd', 'اختار الموعد']])) ok = false; else { const nd = pd(isoToDmy(val('c_nd'))); if (nd && nd < today()) { toast('الموعد الجديد بالماضي', true); ok = false; } } }
      if (!ok) return;
      const why = (reason === 'سبب آخر' ? val('c_other') : reason) + (val('c_det') ? ' - ' + val('c_det') : '');
      await run(e.currentTarget, async () => {
        const r = await api('cancelAdmission', { id: p.id, reason: why, waitlist: wl, newDate: wl === 'date' ? isoToDmy(val('c_nd')) : '' });
        closeModal();
        toast('انلغى الدخول' + (r.waitlist ? (/^NOT/.test(r.waitlist) ? '، بس ما قدرت أرجعه لقائمة الانتظار، ضيفه من صفحة العمليات' : wl === 'date' ? '، وانحط موعد جديد بقائمة الانتظار' : '، وضل بقائمة الانتظار') : ''));
        S.wl = null; await loadWard(true); location.hash = '#ward';
      });
    };
  });
}
function categories() {
  const s = new Set();
  if (S.db) S.db.rows.forEach(r => { if (r.c[DB.CATEGORY]) s.add(r.c[DB.CATEGORY]); });
  return [...s].sort();
}

/* ----------------------------------------------------------- admission */
const ADM = { step: 1, d: {} };
// A department admission typed before 10 AM is usually last night's patient (Hanan Abu Zaid, 25/12): default DOA to yesterday.
function earlyNew(d) { return !['ops', 'wafd', 'trach'].includes(d.section) && new Date().getHours() < 10; }
function defaultDoa(d) {
  if (!earlyNew(d)) return todayStr();
  const y = today(); y.setDate(y.getDate() - 1); return fmt(y);
}
function viewAdmit() {
  if (!S.ward) { loadWard().then(viewAdmit).catch(e => toast(e.message, true)); shell('ward', '<div class="spin"></div>'); return; }
  const d = ADM.d, st = ADM.step;
  const bar = [1, 2, 3, 4].map(i => `<i style="width:28px;height:5px;border-radius:3px;display:inline-block;background:${i < st ? 'var(--green)' : i === st ? 'var(--pri)' : '#d4dbe6'}"></i>`).join(' ');
  let body = '';
  if (st === 1) {
    body = `<button class="card" id="wlbtn" style="width:100%;padding:12px;display:flex;align-items:center;gap:10px;border-style:dashed;border-color:#93c5fd;background:#f8fbff;text-align:right">
        <span style="font-size:18px">🔎</span><span class="grow"><b>جاي من قائمة الانتظار؟</b><div class="mut" style="font-size:11.5px">ابحث بالاسم وبتتعبى البيانات لحالها</div></span></button>
      <div class="lab">نوع الدخول<span class="req">*</span></div>
      <div class="seg" id="a_sec">${[['new', 'دخول للقسم'], ['ops', 'دخول لعملية'], ['wafd', 'وفد'], ['shared', 'حالة مشتركة'], ['trach', 'Tracheostomy']].map(([k, t]) => `<button type="button" data-s="${k}" class="${(d.section || 'new') === k ? 'on' : ''}">${t}</button>`).join('')}</div>
      ${field('اسم المريض الرباعي', 'a_name', { req: true, value: d.name })}
      <div id="a_prev"></div>
      <div class="two">${field('العمر', 'a_age', { req: true, value: d.age, mode: 'numeric' })}${field('الجنس', 'a_gender', { type: 'select', options: [['', '—'], ['Male', 'ذكر'], ['Female', 'أنثى']], value: d.gender })}</div>
      <div class="two">${field('رقم الهوية', 'a_nid', { value: d.nid, mode: 'numeric', req: true })}${field('الجوال', 'a_mobile', { value: d.mobile, mode: 'tel', req: true })}</div>
      <div class="two">${field('تاريخ الميلاد', 'a_dob', { value: d.dob, ph: 'سنة أو تاريخ' })}${field('القسم / الغرفة', 'a_ward', { req: true, value: d.ward, list: 'wards' })}</div>
      <datalist id="wards">${[...new Set(S.ward.patients.map(p => p.cells[K.WARD]).filter(Boolean).concat(['جراحة رجال', 'جراحة حريم', 'جراحة ميداني', 'أطفال', 'ICU', 'عناية متوسطة', 'PICU', 'NICU']))].map(w => `<option value="${esc(w)}">`).join('')}</datalist>
      <div class="two">${field('تاريخ الدخول', 'a_doa', { type: 'date', value: dmyToIso(d.doa || defaultDoa(d)), req: true })}${docPicker('أدخله', 'a_by', { value: d.admittedBy || (S.me && S.me.name), req: true })}</div>
      ${!d.doa && new Date().getHours() < 10 ? '<div id="a_doahint" class="muted small' + (earlyNew(d) ? '' : ' hide') + '">قبل الساعة 10 الصبح: تاريخ الدخول مكتوب امبارح، لأنه غالباً المريض دخل بالليل. إذا دخل اليوم الصبح، غيّره.</div>' : ''}
      <div id="a_opw" class="${['ops', 'wafd'].includes(d.section) ? '' : 'hide'}"><div class="two">${field('تاريخ العملية', 'a_opdate', { type: 'date', value: dmyToIso(d.opDate || ''), req: true })}${field('العملية', 'a_opname', { ltr: true, value: d.opName, req: true, ph: 'FESS' })}</div></div>`;
  } else if (st === 2) {
    body = `<div class="stephead">① البيانات السريرية</div>
      ${dxPicker('a_dx', d.dx)}
      ${field('HISTORY', 'a_hx', { type: 'textarea', ltr: true, value: d.hx, rows: 4, ph: 'xx y/o male, no CMI, no drug allergy, c/o ... since ...' })}
      ${field('EXAMINATION', 'a_exam', { type: 'textarea', ltr: true, value: d.exam, rows: 3, ph: 'O/E: vitally stable, ... ' })}
      <div class="two">${field('LABS', 'a_labs', { ltr: true, value: d.labs, ph: 'WBC 9, Hb 13, PLT 250' })}${field('IMAGING', 'a_imaging', { ltr: true, value: d.imaging, ph: 'CT neck: ... (فاضي إذا لسا)' })}</div>
      <div class="two">${field('CULTURE', 'a_culture', { ltr: true, value: d.culture, ph: 'Pus culture sent' })}${field('BIOPSY (إذا انبعتت)', 'a_biopsy', { ltr: true, value: d.biopsy, ph: 'e.g. Lt neck node excision' })}</div>
      ${field('OTHERS', 'a_other', { ltr: true, value: d.other, ph: 'e.g. IV fluids, O2, consultations' })}
      ${field('تصنيف (اختياري، للأبحاث)', 'a_cat', { value: d.category, list: 'cats' })}
      <datalist id="cats">${categories().map(c => `<option value="${esc(c)}">`).join('')}</datalist>`;
  } else if (st === 3) {
    body = `<div class="stephead">② المانجمنت</div>
      ${field('MEDICATIONS (كل دواء بسطر)', 'a_meds', { type: 'textarea', ltr: true, req: true, value: d.meds, rows: 5, ph: 'Rocephin 1 g IV q12h\nFlagyl 500 mg q8h' })}
      ${field('MAIN PLAN', 'a_plan', { req: true, ltr: true, value: d.plan, ph: 'IV antibiotics, CT neck tomorrow / FESS ...' })}`;
  } else {
    const rows = [['النوع', SECTION_NAMES[d.section || 'new']], ['الاسم', d.name], ['العمر', d.age], ['الجنس', d.gender], ['الهوية', d.nid], ['الجوال', d.mobile], ['القسم / الغرفة', d.ward], ['تاريخ الدخول', d.doa], ['أدخله', d.admittedBy],
      ['DIAGNOSIS', d.dx], ['History', d.hx], ['Examination', d.exam], ['Labs', d.labs], ['Imaging', d.imaging], ['Culture', d.culture], ['Biopsy', d.biopsy], ['Others', d.other], ['Medications', d.meds], ['MAIN PLAN', d.plan], ['العملية', d.opDate ? d.opDate + ' · ' + d.opName : '']];
    body = `<div class="card blk"><table class="fieldtbl">${rows.filter(r => r[1]).map(r => `<tr><td>${esc(r[0])}</td><td class="v">${esc(r[1])}</td></tr>`).join('')}</table></div>
      <div class="banner grn">✓ كل الحقول الإجبارية تعبّت. بعد الحفظ بينضاف صف جديد بالشيت تحت "${esc(SECTION_NAMES[d.section || 'new'])}".</div>`;
  }
  const html = `<div class="top"><div class="grow"><a class="k" href="#ward" id="a_x">‹ إلغاء</a><h1>دخول جديد</h1></div><div style="text-align:left"><div class="mut" style="font-size:11.5px">خطوة ${st} من 4</div>${bar}</div></div>
    <div class="pad" style="max-width:640px">${body}<div class="missing errt hide" id="a_miss" style="text-align:center;margin-top:14px;font-size:12.5px"></div>
    <div class="two" style="margin-top:16px">${st > 1 ? '<button class="btn b-ghost" id="a_back">رجوع</button>' : ''}<button class="btn b-pri" id="a_next">${st === 4 ? 'حفظ الدخول' : 'التالي'}</button></div><div style="height:30px"></div></div>`;
  shell('ward', html);
  if ($('#a_dx_q')) bindDxPicker('a_dx', d.dx);
  const collect = () => {
    const g = id => { const el = document.getElementById(id); return el ? el.value.trim() : undefined; };
    const map = { a_name: 'name', a_age: 'age', a_gender: 'gender', a_nid: 'nid', a_mobile: 'mobile', a_dob: 'dob', a_ward: 'ward', a_by: 'admittedBy', a_opname: 'opName', a_dx: 'dx', a_hx: 'hx', a_exam: 'exam', a_labs: 'labs', a_imaging: 'imaging', a_meds: 'meds', a_plan: 'plan', a_culture: 'culture', a_biopsy: 'biopsy', a_other: 'other', a_cat: 'category' };
    Object.keys(map).forEach(id => { const v = g(id); if (v === undefined) return; if (id === 'a_dx' && !v && d.dx && !dxIsCoded(d.dx)) return; d[map[id]] = v; });
    if (g('a_doa') !== undefined) d.doa = isoToDmy(g('a_doa'));
    if (g('a_opdate') !== undefined) d.opDate = g('a_opdate') ? isoToDmy(g('a_opdate')) : '';
  };
  document.querySelectorAll('#a_sec [data-s]').forEach(b => b.onclick = () => { collect(); const auto = !d.doaTouched && $('#a_doa') && isoToDmy($('#a_doa').value) === defaultDoa(d); d.section = b.dataset.s; if (auto) { $('#a_doa').value = dmyToIso(defaultDoa(d)); d.doa = defaultDoa(d); } if ($('#a_doahint')) $('#a_doahint').classList.toggle('hide', !earlyNew(d)); document.querySelectorAll('#a_sec [data-s]').forEach(x => x.classList.toggle('on', x === b)); $('#a_opw').classList.toggle('hide', !['ops', 'wafd'].includes(d.section)); });
  if ($('#wlbtn')) $('#wlbtn').onclick = () => { collect(); waitlistPicker(); };
  if ($('#a_name')) $('#a_name').onblur = () => checkPrevious(val('a_name'), val('a_nid'));
  $('#a_x').onclick = () => { ADM.step = 1; ADM.d = {}; };
  if ($('#a_back')) $('#a_back').onclick = () => { collect(); ADM.step--; viewAdmit(); };
  $('#a_next').onclick = async e => {
    collect();
    let req = [];
    if (st === 1) { req = [['a_name', 'الاسم إجباري'], ['a_age', 'العمر إجباري'], ['a_ward', 'لازم تختار وين المريض نايم'], ['a_nid', 'رقم الهوية إجباري'], ['a_mobile', 'رقم الجوال إجباري'], ['a_doa', 'تاريخ الدخول'], ['a_by', 'مين أدخله']]; if (['ops', 'wafd'].includes(d.section)) req.push(['a_opdate', 'تاريخ العملية إجباري'], ['a_opname', 'اكتب العملية']); }
    if (st === 2) req = [['a_dx', 'اختار التشخيص من القائمة المعتمدة'], ['a_hx', 'الـ History إجباري'], ['a_exam', 'الـ Examination إجباري']];
    if (st === 3) req = [['a_meds', 'العلاج إجباري'], ['a_plan', 'الخطة إجبارية']];
    if (!needAll(req)) { const m = $('#a_miss'); const T = x => window.ENT_I18N ? ENT_I18N.tr(x) : x; const en = window.ENT_I18N && ENT_I18N.lang() === 'en';
      m.textContent = T('ناقص:') + ' ' + req.filter(([id]) => !val(id)).map(r => T(r[1].replace(/ إجباري[ة]?|لازم |اكتب /g, ''))).join(en ? ', ' : '، '); m.classList.remove('hide'); return; }
    if (st === 1) {
      const bad = admitFormatErrors(d);
      bad.forEach(([id, msg]) => { const el = document.getElementById(id), er = document.getElementById(id + '_e'); if (el) el.classList.add('err'); if (er) { er.textContent = msg; er.classList.remove('hide'); } });
      if (bad.length) { const m = $('#a_miss'); m.textContent = bad.map(b => b[1]).join(' · '); m.classList.remove('hide'); return; }
      if (S.ward && S.ward.patients.some(p => (d.nid && String(p.cells[K.ID]).replace(/\D/g, '') === d.nid.replace(/\D/g, '')) || norm(p.cells[0]) === norm(d.name))) {
        const m = $('#a_miss'); m.textContent = 'هاد المريض موجود بالقسم أصلاً. افتح ملفه بدل ما تدخله مرة تانية.'; m.classList.remove('hide'); return;
      }
    }
    if (st < 4) { ADM.step++; viewAdmit(); window.scrollTo(0, 0); return; }
    const r = await run(e.currentTarget, () => api('admit', Object.assign({}, d, { section: d.section || 'new' })));
    ADM.step = 1; ADM.d = {};
    toast('انضاف المريض'); await loadWard(true); location.hash = '#p/' + r.id;
  };
}
/** Same checks as the server (admit_): ID 9 digits, mobile 9-10 digits, dates in order. */
function nidOk(v) { return /^\d{9}$/.test(String(v || '').replace(/[\s-]/g, '')); }
function mobileOk(v) {
  const parts = String(v || '').split(/[\/,،;]|\s{2,}| - /).map(x => x.replace(/[\s-]/g, '').replace(/^(\+|00)?97[02]/, '0')).filter(Boolean);
  return parts.length > 0 && parts.every(x => /^\d{9,10}$/.test(x));
}
function admitFormatErrors(d) {
  const out = [], t = pd(todayStr());
  if (d.nid && !nidOk(d.nid)) out.push(['a_nid', 'رقم الهوية لازم يكون 9 أرقام']);
  if (d.mobile && !mobileOk(d.mobile)) out.push(['a_mobile', 'رقم الجوال لازم يكون 10 أرقام (مثلاً 0599123456)، ولو أكتر من رقم افصل بينهم بـ /']);
  if (d.age && !/^\d{1,3}(\.\d)?\s*(y|yr|yrs|years?|m|mo|months?|d|days?|سنة|سنوات|شهر|شهور|أشهر|يوم|أيام)?$/i.test(String(d.age).trim())) out.push(['a_age', 'العمر رقم (ولو طفل اكتب مثلاً 8 months)']);
  const doa = pd(d.doa), op = pd(d.opDate);
  const opSec = ['ops', 'wafd'].includes(d.section);
  if (doa && t && doa > t && !opSec) out.push(['a_doa', 'تاريخ الدخول ما بصير يكون بالمستقبل. إذا المريض جاي لعملية بكرة، اختار نوع الدخول "حالات العمليات" أو "الوفد" فوق']);
  if (doa && op && opSec && doa > op) out.push(['a_doa', 'تاريخ الدخول بعد تاريخ العملية']);
  if (op && doa && op < doa) out.push(['a_opdate', 'تاريخ العملية قبل تاريخ الدخول']);
  return out;
}
async function checkPrevious(name, nid) {
  const box = $('#a_prev'); if (!box || !name || name.length < 5) return;
  try {
    if (!S.db) S.db = await api('database');
    const n = norm(name), id = String(nid || '').replace(/\D/g, '');
    const hits = S.db.rows.filter(r => norm(r.c[0]) === n || (id.length >= 6 && String(r.c[DB.ID]).replace(/\D/g, '') === id));
    const inWard = S.ward.patients.filter(p => norm(p.cells[0]) === n);
    box.innerHTML = (inWard.length ? `<div class="banner red">المريض موجود بالقسم حالياً! <a href="#p/${inWard[0].id}">افتح ملفه</a></div>` : '') +
      (hits.length ? `<div class="banner amb">إله ${hits.length} دخول سابق بالأرشيف: ${hits.slice(-3).map(h => esc(h.c[DB.DOA] || '?') + ' (' + esc(h.c[DB.DX] || '').slice(0, 30) + ')').join('، ')}</div>` : '');
  } catch (e) {}
}
async function waitlistPicker() {
  modal(`<h2>من قائمة الانتظار</h2><div class="search" style="margin-top:10px">${ICON.search}<input class="inp" id="wl_q" placeholder="اسم أو رقم هوية"></div><div id="wl_list"><div class="spin"></div></div>`, async () => {
    try { if (!S.wl) S.wl = await api('waitlist'); } catch (e) { $('#wl_list').innerHTML = `<div class="empty">${esc(e.message)}</div>`; return; }
    const draw = () => {
      const q = norm(val('wl_q'));
      const list = S.wl.filter(x => x.status !== 'done' && (!q || norm(x.name + ' ' + x.nid + ' ' + x.dx).includes(q)))
        .sort((a, b) => (a.status === 'scheduled' ? 0 : 1) - (b.status === 'scheduled' ? 0 : 1)).slice(0, 60);
      $('#wl_list').innerHTML = list.map((x, i) => `<div class="dbrow" data-wl="${x.row}"><div class="grow"><b>${esc(x.name)}</b> <span class="mut">${esc(x.age)}</span>
        <div class="dx" style="text-align:left">${esc(x.dx)} → ${esc(x.surgery)}</div>
        <div class="pills">${x.status === 'scheduled' ? `<span class="pill p-vio">مجدولة ${esc(x.date)}</span>` : '<span class="pill p-gry">Pending</span>'}${x.wafd ? '<span class="pill p-pnk">وفد</span>' : ''}</div></div></div>`).join('') || '<div class="empty">ما في نتائج</div>';
      document.querySelectorAll('[data-wl]').forEach(el => el.onclick = () => {
        const x = S.wl.find(w => String(w.row) === el.dataset.wl);
        Object.assign(ADM.d, { name: x.name.trim(), age: x.age && x.age !== '0' ? x.age : '', nid: x.nid && x.nid !== '0' ? x.nid : '', mobile: x.mobile, dx: x.dx, plan: x.surgery + (x.date ? ' ' + x.date.split('/').slice(0, 2).join('/') : ''),
          opName: x.surgery, opDate: x.date || '', section: x.wafd ? 'wafd' : 'ops', waitlistRow: x.row, hx: x.notes ? 'Notes: ' + x.notes : '' });
        closeModal(); viewAdmit();
      });
    };
    $('#wl_q').oninput = draw; draw();
  });
}

/* ----------------------------------------------------------------- images */
function thumbHtml(im) {
  if (im.kind === 'video') return `<div class="thumb vid" data-vid="${im.id}"><div class="play">▶</div><span>${esc(im.caption || 'Video')}${im.date ? ' · ' + esc(String(im.date).split('/').slice(0, 2).join('/')) : ''}</span></div>`;
  return `<div class="thumb" data-img="${im.id}"><img alt="" data-src="${im.id}"><span>${esc(im.caption || im.kind || '')}${im.date ? ' · ' + esc(String(im.date).split('/').slice(0, 2).join('/')) : ''}</span></div>`;
}
async function loadVideo(id, onProg) {
  if (S.imgCache[id]) return S.imgCache[id];
  const first = await api('image', { id, part: 0 });
  const chunks = [first.data];
  for (let k = 1; k < first.parts; k++) { onProg && onProg(k / first.parts); chunks.push((await api('image', { id, part: k })).data); }
  const bufs = chunks.map(b64 => { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; });
  const url = URL.createObjectURL(new Blob(bufs, { type: first.mime || 'video/mp4' }));
  S.imgCache[id] = url; return url;
}
async function loadImg(id) {
  if (S.imgCache[id]) return S.imgCache[id];
  const r = await api('image', { id }); S.imgCache[id] = r.data; return r.data;
}
function bindThumbs(root) {
  (root || document).querySelectorAll('img[data-src]').forEach(async img => { try { img.src = await loadImg(img.dataset.src); } catch (e) {} });
  (root || document).querySelectorAll('[data-img]').forEach(el => el.onclick = async () => {
    const src = await loadImg(el.dataset.img);
    const lb = document.createElement('div'); lb.className = 'lightbox'; lb.innerHTML = `<img src="${src}"><div class="cap">${esc(el.querySelector('span') ? el.querySelector('span').textContent : '')} · اضغط للإغلاق</div>`;
    lb.onclick = () => lb.remove(); document.body.appendChild(lb);
  });
  (root || document).querySelectorAll('[data-vid]').forEach(el => el.onclick = async () => {
    const lb = document.createElement('div'); lb.className = 'lightbox';
    lb.innerHTML = `<div class="spin"></div><div class="cap" id="vprog">بيحمّل الفيديو…</div>`;
    document.body.appendChild(lb);
    lb.onclick = e => { if (e.target === lb) { const v = lb.querySelector('video'); if (v) v.pause(); lb.remove(); } };
    try {
      const url = await loadVideo(el.dataset.vid, f => { const c = lb.querySelector('#vprog'); if (c) c.textContent = 'بيحمّل الفيديو… ' + Math.round(f * 100) + '%'; });
      lb.innerHTML = `<video src="${url}" controls autoplay playsinline style="max-width:96vw;max-height:84vh"></video><div class="cap">${esc(el.querySelector('span') ? el.querySelector('span').textContent : '')} · اضغط برا الفيديو للإغلاق</div>`;
    } catch (e) { lb.innerHTML = `<div class="cap">ما قدرت أفتح الفيديو: ${esc(e.message)}</div>`; }
  });
}
function b64OfBuf(buf) { let s = ''; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); }
async function uploadVideo(file, onProg) {
  const CH = 3 * 1024 * 1024, parts = Math.ceil(file.size / CH), uid = Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
  for (let i = 0; i < parts; i++) {
    onProg(i / parts);
    const buf = await file.slice(i * CH, (i + 1) * CH).arrayBuffer();
    let tries = 0;
    for (;;) { try { await api('uploadPart', { uid, i, data: b64OfBuf(buf) }); break; } catch (e) { if (++tries >= 3) throw e; await new Promise(r => setTimeout(r, 1500)); } }
  }
  onProg(1);
  return { uid, parts };
}
function compress(file) {
  return new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onload = () => { const im = new Image(); im.onload = () => { const m = 1600, sc = Math.min(1, m / Math.max(im.width, im.height)); const cv = document.createElement('canvas'); cv.width = Math.round(im.width * sc); cv.height = Math.round(im.height * sc); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); res(cv.toDataURL('image/jpeg', 0.82)); }; im.onerror = rej; im.src = fr.result; };
    fr.onerror = rej; fr.readAsDataURL(file);
  });
}
function uploadFlow(file, p, done, kind) {
  if (!file) return;
  const isVid = /^video\//.test(file.type) || /\.(mp4|mov|webm|3gp|mkv)$/i.test(file.name || '');
  if (!isVid && !/^image\//.test(file.type) && !/\.(jpe?g|png|webp|heic|gif|bmp)$/i.test(file.name || '')) { toast('اختار صورة أو فيديو', true); return; }
  if (isVid && file.size > 50 * 1024 * 1024) { toast('الفيديو أكبر من 50 ميغا. قصّه وجرب كمان مرة.', true); return; }
  const what = isVid ? 'الفيديو' : 'الصورة';
  modal(`<h2>${ICON.cam} إضافة ${isVid ? 'فيديو' : 'صورة'}</h2><div id="up_prev" style="margin-top:10px;border-radius:14px;overflow:hidden;background:#0f172a;text-align:center"><div class="spin"></div></div>
    ${isVid ? `<div class="mut" style="font-size:12px;margin-top:6px">${(file.size / 1048576).toFixed(1)} ميغا</div>` : ''}
    <div class="lab">النوع</div><div class="chk" id="up_k">${['CT', 'MRI', 'X-ray', 'Endoscopy', 'Laryngoscopy', 'Clinical photo', 'Intra-op', 'Biopsy result', 'Other'].map(x => `<button type="button" class="chip" data-k="${x}">${x}</button>`).join('')}</div>
    ${field('وصف (اختياري)', 'up_cap', { ltr: true, ph: isVid ? 'e.g. Flexible laryngoscopy' : 'e.g. CT sinus coronal' })}
    <div class="foot"><button class="btn b-pri" style="width:100%" id="up_save">رفع ${what}</button></div>`, async () => {
    let data = null, k = kind || '';
    document.querySelectorAll('#up_k [data-k]').forEach(b => { if (b.dataset.k === k) b.classList.add('on'); b.onclick = () => { k = b.dataset.k; document.querySelectorAll('#up_k [data-k]').forEach(x => x.classList.toggle('on', x === b)); }; });
    if (isVid) { $('#up_prev').innerHTML = `<video src="${URL.createObjectURL(file)}" controls playsinline style="max-width:100%;max-height:300px"></video>`; data = true; }
    else { try { data = await compress(file); $('#up_prev').innerHTML = `<img src="${data}" style="max-width:100%;max-height:300px">`; } catch (e) { $('#up_prev').innerHTML = '<div class="empty" style="color:#fff">ما قدرت أقرأ الصورة</div>'; } }
    $('#up_save').onclick = async e => {
      if (!data) return;
      const btn = e.currentTarget, base = { patient: p.id || p.key, patientName: p.cells ? p.cells[0] : (p.c ? p.c[0] : ''), caption: [k, val('up_cap')].filter(Boolean).join(': '), kind: k };
      const r = await run(btn, async () => {
        if (!isVid) return api('uploadImage', Object.assign(base, { data }));
        const up = await uploadVideo(file, f => { btn.textContent = 'بيرفع ' + Math.round(f * 100) + '%'; });
        btn.textContent = 'بيحفظ…';
        return api('uploadImage', Object.assign(base, up, { mime: file.type || 'video/mp4' }));
      });
      if (!r) return;
      if (!isVid) S.imgCache[r.id] = data;
      closeModal(); toast(isVid ? 'انرفع الفيديو' : 'انرفعت الصورة');
      if (S.ward && p.cells) await loadWard(true);
      done && done(r);
    };
  });
}

/* ---------------------------------------------------------------- meeting */
function meetingOrder() {
  const gr = grouped(S.ward.patients);
  const out = [];
  [['new', 'دخول جديد'], ['done', 'حالات منجزة'], ['dept', 'حالات القسم'], ['shared', 'حالات مشتركة'], ['ops', 'عمليات مجدولة'], ['trach', 'Tracheostomy']].forEach(([k, t]) => (gr[k] || []).forEach(p => out.push({ p, g: k, gt: t })));
  return out;
}
async function viewMeeting() {
  shell('meeting', '<div class="spin"></div>');
  try { await loadWard(true); } catch (e) { shell('meeting', `<div class="empty">${esc(e.message)}</div>`); return; }
  S.meetIdx = Math.min(S.meetIdx, Math.max(0, meetingOrder().length - 1));
  renderMeeting();
  // whoever starts the meeting marks attendance first (Dr. Abood 19/12); asked once a day per device session
  S.attAsked = S.attAsked || {};
  if (!S.attAsked[S.ward.today]) {
    S.attAsked[S.ward.today] = 1;
    try { const a = await api('attendGet', { date: S.ward.today }); if (!a.recorded && $('#meet')) attendSheet(a, true); } catch (e) {}
  }
}
function renderMeeting() {
  const list = meetingOrder();
  if (!list.length) { shell('meeting', '<div class="empty">ما في مرضى</div>'); return; }
  const i = S.meetIdx, cur = list[i], p = cur.p, c = p.cells, day = dayOfStay(p), al = alertsOf(p);
  const notes = notesOf(c[K.PROGRESS]);
  const op = (p.meta.ops || []).slice(-1)[0];
  const opLine = op ? `${op.date} Done: ${op.procedures.join(', ')} · Surgeon: ${op.surgeon}` : (p.opDone ? 'Operated ' + p.opDone + ': ' + lastLine(c[K.SURG]) : '');
  const imgs = p.images;
  const isNewAdm = cur.g === 'new' || (day !== null && day <= 2);
  let lastG = '';
  const side = list.map((x, j) => { const head = x.g !== lastG ? `<div class="g">${x.gt}</div>` : ''; lastG = x.g; return head + `<button data-mi="${j}" class="${j === i ? 'on' : ''}"><span class="dot" style="background:${AV_COLORS[x.g]}"></span>${esc(x.p.cells[0])}</button>`; }).join('');
  const html = `<div class="meet" id="meet">
    <div class="bar"><a href="#ward" style="color:#fff;font-size:20px">✕</a><div class="grow"><div style="font-size:12px;opacity:.6">${esc(dayName(today()))} ${esc(S.ward.today)} · اجتماع الصبح</div><b style="font-size:16px">${esc(cur.gt)}</b></div><button class="btn sm" id="m_att" style="background:rgba(255,255,255,.15);color:#fff;height:32px;margin-inline-end:8px">👥 الحضور</button><div style="font:600 14px Inter;opacity:.85">${i + 1} / ${list.length}</div></div>
    <div class="prog">${list.map((x, j) => `<i class="${j <= i ? 'on' : ''}"></i>`).join('')}</div>
    <div class="body"><div class="list">${side}</div>
    <div class="mcard" id="mcard">
      <div class="row" style="align-items:flex-start"><div class="av" style="background:${AV_COLORS[cur.g]};width:50px;height:50px;font-size:20px">${esc(initial(c[0]))}</div>
        <div class="grow"><div class="nm">${esc(c[0])}</div><div class="mut" style="font-size:13px">${esc([c[K.GENDER], c[K.AGE] ? c[K.AGE] + ' سنة' : '', c[K.WARD], c[K.DOA] ? 'دخل ' + c[K.DOA] : '', p.opDone ? 'Post-op day ' + daysBetween(pd(p.opDone), today()) : ''].filter(Boolean).join(' · '))}</div></div>
        ${day ? `<div style="text-align:center;background:#f1f5f9;border-radius:14px;padding:8px 14px"><div style="font:700 24px Inter">${day}</div><div class="mut" style="font-size:11px">يوم إقامة</div></div>` : ''}</div>
      <div class="dxl">${esc(c[K.DX])}</div>
      ${opLine ? `<div class="opbox">${esc(opLine)}</div>` : ''}
      <div class="mp">MAIN PLAN: ${esc(mainPlan(c[K.PLAN]))}</div>
      ${planUpdates(c[K.PLAN]).slice(-2).map(x => `<div class="ltr mut" style="font-size:13px;margin-top:3px;padding-left:14px">${esc(x)}</div>`).join('')}
      <div class="cols">
        <div>
          ${meetHx(c[K.HX], isNewAdm)}
          ${notes.length ? `<div class="mlab">DAILY PROGRESS</div>
            <div class="note ltr" style="margin-top:4px">${esc(notes[0])}</div>
            ${notes[1] ? `<div class="note ltr old" style="margin-top:8px">${esc(notes[1].slice(0, 300))}${notes[1].length > 300 ? '…' : ''}</div>` : ''}` : ''}
          ${al.length ? `<div class="pills" style="margin-top:12px">${al.map(a => `<span class="pill ${a.c}" style="font-size:12.5px">${esc(a.t)}</span>`).join('')}</div>` : ''}
          <div class="mblks">${[['surg', 'SURGERIES', c[K.SURG]], ['labs', 'LABS', c[K.LABS]], ['img', 'IMAGING', c[K.IMAGING]], ['cul', 'CULTURE / ABX', c[K.CULTURE]], ['bx', 'BIOPSY', [c[K.BIOPSY], c[K.RESULT] ? 'Result: ' + c[K.RESULT] : ''].filter(x => String(x || '').trim()).join('\n')]]
            .map(([k, t, v]) => meetBlock(k, t, v)).join('')}</div>
          <div class="ltr meetinfo" style="font-size:13px;margin-top:10px;line-height:1.7">${[['Meds', activeMeds(c[K.MEDS]).join(' · ')], ['Stopped / changed', String(c[K.MEDS] || '').split('\n').filter(x => /\((stopped|changed to)/i.test(x)).map(x => x.replace(/^\s*-\s*/, '').trim()).join(' · ')], ['Other tx', c[K.OTHER]], ['Notes', c[K.NOTES]]]
            .filter(x => String(x[1] || '').trim()).map(x => `<div style="margin-top:4px"><b>${x[0]}:</b> <span style="white-space:pre-line">${esc(String(x[1]).trim())}</span></div>`).join('')}</div>
        </div>
        <div>
          <div class="row" style="justify-content:space-between;margin-top:14px"><span class="mut" style="font-size:11.5px;font-weight:700">الصور والفيديو (${imgs.length})</span><label class="btn sm b-soft" style="height:32px">＋ إضافة صورة<input type="file" accept="image/*,video/*" id="m_img" hidden></label></div>
          ${imgs.length ? `<div class="bigimg ${imgs[0].kind === 'video' ? 'vid' : ''}" ${imgs[0].kind === 'video' ? `data-vid="${imgs[0].id}"` : `data-img="${imgs[0].id}"`} style="margin-top:8px">${imgs[0].kind === 'video' ? '<div class="play">▶</div>' : `<img data-src="${imgs[0].id}" alt="">`}<span class="pill" style="position:absolute;bottom:8px;right:8px;background:rgba(0,0,0,.6);color:#fff">${esc(imgs[0].caption || '')}</span></div>
            <div class="thumbs" style="margin-top:8px">${imgs.slice(1).map(thumbHtml).join('')}</div>` : `<div class="empty" style="border:1.5px dashed #cbd5e1;border-radius:14px;margin-top:8px">ما في صور. أضف CT أو Endoscopy (صورة أو فيديو) من الزر.</div>`}
        </div>
      </div>
      <div class="row wrap" style="margin-top:18px;gap:8px"><button class="btn sm b-ghost" id="m_dec">✎ قرار الاجتماع</button><button class="btn sm b-ghost" id="m_task">☑ مهمة لمقيم</button><button class="btn sm b-ghost" id="m_note">ملاحظة</button><a class="btn sm b-ghost" href="#p/${p.id}">فتح الملف</a></div>
    </div></div>
    <div class="nav"><button class="btn b-soft" id="m_prev" style="flex:1;background:rgba(255,255,255,.12);color:#fff" ${i === 0 ? 'disabled' : ''}>→ السابق</button><button class="btn b-pri" id="m_next" style="flex:2">${i === list.length - 1 ? 'خلص الاجتماع ✓' : 'التالي ←'}</button></div>
  </div>`;
  shell('meeting', '', { after: html });
  const go = j => { if (j < 0 || j >= list.length) { if (j >= list.length) { toast('خلص الاجتماع. بعد 9:30 الحالات بتنتقل لحالها.'); location.hash = '#ward'; } return; } S.meetIdx = j; renderMeeting(); };
  $('#m_prev').onclick = () => go(i - 1); $('#m_next').onclick = () => go(i + 1);
  document.querySelectorAll('[data-mi]').forEach(b => b.onclick = () => go(+b.dataset.mi));
  $('#m_dec').onclick = () => decisionSheet(p);
  $('#m_att').onclick = async e => { const a = await run(e.currentTarget, () => api('attendGet', { date: S.ward.today })); attendSheet(a); };
  $('#m_task').onclick = () => taskSheet(p);
  $('#m_note').onclick = () => noteSheet(p);
  $('#m_img').onchange = e => uploadFlow(e.target.files[0], p, () => renderMeeting());
  bindThumbs($('#meet'));
  document.onkeydown = e => { if (!$('#meet') || S.modal || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return; if (e.key === 'ArrowLeft') go(i + 1); if (e.key === 'ArrowRight') go(i - 1); if (e.key === 'Escape') location.hash = '#ward'; };
  let sx = null; const mc = $('#mcard');
  mc.ontouchstart = e => { sx = e.touches[0].clientX; };
  mc.ontouchend = e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 70) go(dx > 0 ? i + 1 : i - 1); sx = null; };
}
function meetHx(hx, full) {
  hx = String(hx || '').trim();
  if (!hx) return `<div class="mlab">HISTORY & EXAMINATION</div><div class="mut ltr" style="margin-top:4px">—</div>`;
  if (full || hx.length <= 260) return `<div class="mlab">HISTORY & EXAMINATION${full ? ' <span class="pill" style="font-size:10.5px;background:#dbeafe;color:#1e40af">دخول جديد</span>' : ''}</div><div class="note ltr mhx">${esc(hx)}</div>`;
  return `<div class="mlab">HISTORY & EXAMINATION <span class="mut" style="font-weight:400">(مختصر)</span></div><details class="mhxd"><summary class="note ltr mhx">${esc(hx.slice(0, 240).replace(/\s+\S*$/, ''))}… <b class="more">عرض الكل</b></summary><div class="note ltr mhx">${esc(hx)}</div></details>`;
}
function meetBlock(k, title, v) {
  const lines = String(v || '').split('\n').map(x => x.trim()).filter(Boolean);
  if (!lines.length) return `<div class="mblk ${k} empty"><div class="t">${title}</div><div class="v mut">—</div></div>`;
  const show = lines.slice(-4), restN = lines.length - show.length;
  return `<div class="mblk ${k}"><div class="t">${title}</div>${restN ? `<details><summary class="mut" style="font-size:12px">+ ${restN} أقدم</summary><div class="v">${esc(lines.slice(0, restN).join('\n'))}</div></details>` : ''}<div class="v">${esc(show.join('\n'))}</div></div>`;
}
function decisionSheet(p) {
  modal(`<h2>قرار الاجتماع</h2><div class="mut" style="font-size:12.5px">${esc(p.cells[0])} · بينضاف لخطة المريض بتاريخ اليوم</div>
    ${field('القرار', 'dc_t', { type: 'textarea', ltr: true, req: true, rows: 3, ph: 'e.g. For FESS next week; repeat CT' })}
    <label class="row" style="margin-top:10px;font-size:13px"><input type="checkbox" id="dc_main"> هذا القرار بيصير الـ MAIN PLAN</label>
    <div class="foot"><button class="btn b-pri" style="width:100%" id="dc_s">حفظ</button></div>`, () => {
    $('#dc_s').onclick = async e => {
      if (!needAll([['dc_t', 'اكتب القرار']])) return;
      await run(e.currentTarget, () => api('plan', $('#dc_main').checked ? { id: p.id, main: val('dc_t'), update: 'Meeting: ' + val('dc_t') } : { id: p.id, update: 'Meeting: ' + val('dc_t') }));
      closeModal(); toast('انحفظ القرار'); await loadWard(true); renderMeeting();
    };
  });
}

/* --------------------------------------------------------------- operations */
async function viewOps() {
  shell('ops', '<div class="spin"></div>');
  try { await loadWard(); if (!S.wl) S.wl = await api('waitlist').catch(() => []); } catch (e) { shell('ops', `<div class="empty">${esc(e.message)}</div>`); return; }
  const t = today(), tab = S.opsTab;
  const pts = S.ward.patients.filter(p => p.section === 'ops' || p.section === 'wafd' || p.opDone);
  const yest = new Date(t.getTime() - 86400000), tom = new Date(t.getTime() + 86400000);
  const same = (a, b) => a && b && a.toDateString() === b.toDateString();
  let list = [], wl = [];
  if (tab === 'done') list = pts.filter(p => p.opDone);
  if (tab === 'today') list = pts.filter(p => !p.opDone && (same(scheduledOpDate(p), t) || (scheduledOpDate(p) && scheduledOpDate(p) < t)));
  if (tab === 'tomorrow') { list = pts.filter(p => !p.opDone && same(scheduledOpDate(p), tom)); }
  if (tab === 'later') list = pts.filter(p => !p.opDone && (!scheduledOpDate(p) || scheduledOpDate(p) > tom));
  const target = tab === 'tomorrow' ? tom : tab === 'today' ? t : null;
  if (target) wl = S.wl.filter(w => w.status === 'scheduled' && same(pd(w.date), target) && !S.ward.patients.some(p => norm(p.cells[0]) === norm(w.name)));
  if (tab === 'later') wl = S.wl.filter(w => w.status === 'scheduled' && pd(w.date) > tom && !S.ward.patients.some(p => norm(p.cells[0]) === norm(w.name))).sort((a, b) => pd(a.date) - pd(b.date));
  if (tab === 'wl') {
    const q = norm(S.wlq || '');
    wl = S.wl.filter(w => (w.status === 'pending' || w.status === 'scheduled') && !S.ward.patients.some(p => norm(p.cells[0]) === norm(w.name)))
      .filter(w => !q || norm(w.name + ' ' + w.nid + ' ' + w.dx + ' ' + w.surgery + ' ' + w.by + ' ' + w.mobile).includes(q))
      .sort((a, b) => (a.status === 'scheduled' ? 0 : 1) - (b.status === 'scheduled' ? 0 : 1) || (pd(a.date) || 0) - (pd(b.date) || 0));
  }
  const missing = pts.filter(p => alertsOf(p).some(a => a.k === 'op'));
  const html = `<div class="top"><div class="grow"><div class="k">مربوطة مع شيت قائمة الانتظار</div><h1>العمليات</h1></div></div>
    <div class="pad">
    ${missing.length ? `<div class="banner red"><b>⛔ ${missing.length} عملية ما انسجلت</b><div style="font-size:12.5px">${missing.map(p => esc(p.cells[0])).join('، ')}. انعملت؟ سجلها أو سجل إنها تأجلت.</div></div>` : ''}
    <div class="seg" style="margin-top:10px">${[['done', 'انعملت'], ['today', 'اليوم'], ['tomorrow', 'بكرة'], ['later', 'بعدين'], ['wl', 'قائمة الانتظار']].map(([k, tt]) => `<button data-ot="${k}" class="${tab === k ? 'on' : ''}">${tt}</button>`).join('')}</div>
    ${tab === 'wl' ? `<div class="row" style="gap:8px;margin-top:12px"><div class="search grow">${ICON.search}<input class="inp" id="wl_q2" placeholder="اسم، هوية، تشخيص، عملية، جراح" value="${esc(S.wlq || '')}"></div><button class="btn b-pri" id="wl_new">+ حجز عملية</button></div>` : ''}
    ${tab !== 'wl' ? `<div class="grid2" style="margin-top:12px">${list.map(p => opCard(p)).join('') || (wl.length ? '' : '<div class="empty">لا يوجد</div>')}</div>` : ''}
    ${wl.length ? `<div class="secH"><b><span class="dot" style="background:var(--wafd)"></span>${tab === 'wl' ? 'كل قائمة الانتظار (المجدولين أول)' : 'من قائمة الانتظار (لسا ما دخلوا)'}</b><span class="cnt">${wl.length}</span></div>
      <div class="grid2">${wl.slice(0, tab === 'wl' ? 80 : 200).map(wlCard).join('')}</div>` : (tab === 'wl' ? '<div class="empty">لا يوجد</div>' : '')}
    </div>`;
  shell('ops', html);
  document.querySelectorAll('[data-ot]').forEach(b => b.onclick = () => { S.opsTab = b.dataset.ot; viewOps(); });
  document.querySelectorAll('[data-opdone]').forEach(b => b.onclick = e => { e.stopPropagation(); opSheet(P(b.dataset.opdone)); });
  document.querySelectorAll('[data-opno]').forEach(b => b.onclick = e => { e.stopPropagation(); cancelOpSheet(P(b.dataset.opno)); });
  if ($('#wl_q2')) { const q = $('#wl_q2'); q.oninput = debounce(() => { S.wlq = q.value; viewOps().then(() => { const n = $('#wl_q2'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }); }, 350); }
  if ($('#wl_new')) $('#wl_new').onclick = () => wlBookSheet();
  document.querySelectorAll('[data-wlact]').forEach(b => b.onclick = () => wlActionSheet(S.wl.find(w => String(w.row) === b.dataset.wlrow), b.dataset.wlact));
  document.querySelectorAll('[data-adm]').forEach(b => b.onclick = () => {
    const x = S.wl.find(w => String(w.row) === b.dataset.adm);
    ADM.step = 1; ADM.d = { name: x.name.trim(), age: x.age && x.age !== '0' ? x.age : '', nid: x.nid && x.nid !== '0' ? x.nid : '', mobile: x.mobile, dx: x.dx, plan: x.surgery, opName: x.surgery, opDate: x.date, section: x.wafd ? 'wafd' : 'ops', waitlistRow: x.row, hx: x.notes ? 'Notes: ' + x.notes : '' };
    location.hash = '#admit';
  });
  bindCards();
}
function debounce(fn, ms) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; }
function wlCard(w) {
  const tel = String(w.mobile || '').split(/[\/,،\s]+/).find(x => /\d{9,}/.test(x));
  return `<div class="card pc"><div class="row" style="align-items:flex-start"><div class="av" style="background:${w.wafd ? '#db2777' : '#7c3aed'}">${esc(initial(w.name))}</div><div class="grow"><b>${esc(w.name)}</b> <span class="mut">${esc(w.age)}</span><span class="dx">${esc(w.dx)} → ${esc(w.surgery)}</span>
    <div class="pills">${w.date ? `<span class="pill p-vio">${esc(w.date)}</span>` : '<span class="pill p-gry">بدون موعد</span>'}${w.wafd ? '<span class="pill p-pnk">وفد</span>' : ''}${w.by ? `<span class="pill p-gry">${esc(w.by)}</span>` : ''}${/PRIORITY/.test(w.comments) ? '<span class="pill p-red">أولوية</span>' : ''}</div>
    ${w.comments ? `<div class="mut ltr" style="font-size:11.5px;margin-top:4px">${esc(String(w.comments).slice(-140))}</div>` : ''}
    <div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap">
      <button class="btn sm b-pri" data-adm="${w.row}">دخول</button>
      <button class="btn sm b-soft" data-wlact="reschedule" data-wlrow="${w.row}">${w.date ? 'تأجيل / موعد جديد' : 'إعطاء موعد'}</button>
      ${w.date ? `<button class="btn sm b-ghost" data-wlact="unschedule" data-wlrow="${w.row}">إلغاء الموعد</button>` : ''}
      <button class="btn sm b-ghost" data-wlact="remove" data-wlrow="${w.row}">شطب من القائمة</button>
      ${tel ? `<a class="btn sm b-ghost" href="tel:${esc(tel)}">📞 اتصال</a>` : ''}</div></div></div></div>`;
}
function wlActionSheet(w, act) {
  if (!w) return;
  const T = { reschedule: w.date ? 'تأجيل / موعد جديد' : 'إعطاء موعد', unschedule: 'إلغاء الموعد', remove: 'شطب من قائمة الانتظار' }[act];
  const help = { reschedule: 'بيتغيّر تاريخ العملية بقائمة الانتظار', unschedule: 'المريض بيضل بقائمة الانتظار بدون موعد' + (w.wafd ? '، وبيطلع أولوية للوفد الجاي' : ''), remove: 'المريض بيطلع من قائمة الانتظار (بيضل محفوظ بالشيت)' }[act];
  modal(`<h2>${T}</h2><div class="mut" style="font-size:12.5px">${esc(w.name)} · ${esc(w.surgery)}${w.date ? ' · موعده ' + esc(w.date) : ''}<br>${help}</div>
    ${act === 'reschedule' ? field('الموعد الجديد', 'wa_d', { type: 'date', req: true, value: dmyToIso(w.date) }) : ''}
    ${act === 'remove' ? `<div class="lab">السبب<span class="req">*</span></div><div class="chk" id="wa_rs">${['رافض العملية', 'ما عاد بحاجة للعملية', 'انعملت بمكان تاني', 'توفي', 'رقم غلط / ما بيرد'].map(x => `<button type="button" class="chip ar" data-rs="${x}">${x}</button>`).join('')}</div>` : ''}
    ${field(act === 'reschedule' ? 'السبب (اختياري)' : act === 'remove' ? 'تفاصيل (اختياري)' : 'السبب', 'wa_r', { req: act === 'unschedule', ph: act === 'unschedule' ? 'e.g. no beds / patient sick / وفد cancelled' : '' })}
    <div class="foot"><button class="btn ${act === 'remove' ? 'b-red' : 'b-pri'}" style="width:100%" id="wa_save">${T}</button></div>`, () => {
    let rs = '';
    document.querySelectorAll('[data-rs]').forEach(b => b.onclick = () => { rs = b.dataset.rs; document.querySelectorAll('[data-rs]').forEach(x => x.classList.toggle('on', x === b)); });
    $('#wa_save').onclick = async e => {
      const req = act === 'reschedule' ? [['wa_d', 'اختار الموعد']] : act === 'unschedule' ? [['wa_r', 'اكتب السبب']] : [];
      if (!needAll(req)) return;
      if (act === 'remove' && !rs) { toast('اختار السبب', true); return; }
      const reason = act === 'remove' ? rs + (val('wa_r') ? ' - ' + val('wa_r') : '') : val('wa_r');
      await run(e.currentTarget, () => api('wlAction', { action: act, row: w.row, name: w.name, nid: w.nid, newDate: act === 'reschedule' ? isoToDmy(val('wa_d')) : '', reason, refused: rs === 'رافض العملية' }));
      closeModal(); toast('انحفظ بقائمة الانتظار'); S.wl = null; viewOps();
    };
  });
}
function wlBookSheet() {
  modal(`<h2>حجز عملية</h2><div class="mut" style="font-size:12.5px">بينضاف لقائمة الانتظار بنفس شكل الفورم</div>
    ${field('الاسم', 'wb_n', { req: true })}<div class="two">${field('العمر', 'wb_a', { mode: 'numeric' })}${field('رقم الهوية', 'wb_id', { mode: 'numeric' })}</div>
    ${field('رقم الجوال', 'wb_m', { req: true, mode: 'tel' })}${field('التشخيص', 'wb_dx', { req: true, ltr: true })}${field('العملية', 'wb_s', { req: true, ltr: true, list: 'wb_procs' })}
    <datalist id="wb_procs">${[...Object.keys(window.ENT_PROC_CODE || {}), ...(window.ENT_PROC_ALL || []).flatMap(x => (x[1] || []).map(y => y[1]))].map(x => `<option value="${esc(x)}">`).join('')}</datalist>
    <div class="two">${docPicker('الجراح / الفريق', 'wb_by')}${field('موعد العملية (اختياري)', 'wb_d', { type: 'date' })}</div>
    <label class="row" style="gap:6px;margin-top:8px;font-size:13px"><input type="checkbox" id="wb_w"> وفد</label>
    ${field('ملاحظات', 'wb_nt', { type: 'textarea', rows: 2 })}
    <div class="foot"><button class="btn b-pri" style="width:100%" id="wb_save">حجز</button></div>`, () => {
    $('#wb_save').onclick = async e => {
      if (!needAll([['wb_n', 'الاسم'], ['wb_m', 'الجوال'], ['wb_dx', 'التشخيص'], ['wb_s', 'العملية']])) return;
      if (val('wb_id') && !nidOk(val('wb_id'))) { toast('رقم الهوية لازم يكون 9 أرقام', true); return; }
      if (!mobileOk(val('wb_m'))) { toast('رقم الجوال لازم يكون 10 أرقام', true); return; }
      await run(e.currentTarget, () => api('wlAdd', { name: val('wb_n'), age: val('wb_a'), nid: val('wb_id'), mobile: val('wb_m'), dx: val('wb_dx'), surgery: val('wb_s'), surgeon: val('wb_by'), date: val('wb_d') ? isoToDmy(val('wb_d')) : '', wafd: $('#wb_w').checked, notes: val('wb_nt') }));
      closeModal(); toast('انضاف لقائمة الانتظار'); S.wl = null; viewOps();
    };
  });
}
function opCard(p) {
  const c = p.cells, al = alertsOf(p);
  const op = (p.meta.ops || []).slice(-1)[0];
  return `<div class="card pc" data-p="${p.id}"><div class="row" style="align-items:flex-start"><div class="av" style="background:${AV_COLORS[p.section] || '#7c3aed'}">${esc(initial(c[0]))}</div>
    <div class="grow"><div class="row" style="justify-content:space-between"><span class="pname">${esc(c[0])}</span><span class="pill ${p.section === 'wafd' ? 'p-pnk' : 'p-vio'}">${p.section === 'wafd' ? 'وفد' : SECTION_NAMES[p.section]}</span></div>
    <span class="dx">${esc(c[K.DX])}</span><div class="ltr mut" style="font-size:12px">${esc(op ? op.procedures.join(', ') : mainPlan(c[K.PLAN]))}</div>
    <div class="pills">${p.opDone ? `<span class="pill p-grn">✓ انعملت ${esc(p.opDone)}</span>` : ''}${al.filter(a => a.k === 'op').map(a => `<span class="pill ${a.c}">${esc(a.t)}</span>`).join('')}</div>
    ${!p.opDone ? `<div class="two" style="margin-top:10px"><button class="btn sm b-grn" data-opdone="${p.id}">✓ انعملت</button><button class="btn sm b-ghost" data-opno="${p.id}">تأجلت / ألغيت</button></div>` : ''}</div></div></div>`;
}

/* ----------------------------------------------------------------- biopsy */
async function viewBiopsy() {
  shell('biopsy', '<div class="spin"></div>');
  try { S.bx = await api('biopsies'); } catch (e) { shell('biopsy', `<div class="empty">${esc(e.message)}</div>`); return; }
  renderBiopsy();
}
function renderBiopsy() {
  const tab = S.bxTab, q = norm(S.bxq);
  const pend = S.bx.filter(b => !/result/i.test(b.status)), res = S.bx.filter(b => /result/i.test(b.status));
  let list = (tab === 'pending' ? pend : res).filter(b => !q || norm(Object.values(b).join(' ')).includes(q));
  list = list.slice().sort((a, b) => (pd(tab === 'pending' ? a.sent : b.rdate) || 0) - (pd(tab === 'pending' ? b.sent : a.rdate) || 0));
  const t = today();
  const html = `<div class="top"><div class="grow"><div class="k">شيت PENDING BIOPSY</div><h1>Biopsy</h1></div><button class="btn sm b-ghost" id="bx_add">＋ Biopsy</button></div>
    <div class="pad"><div class="seg"><button data-bt="pending" class="${tab === 'pending' ? 'on' : ''}">Pending Biopsy (${pend.length})</button><button data-bt="results" class="${tab === 'results' ? 'on' : ''}">Biopsy Results (${res.length})</button></div>
    <div class="search" style="margin-top:10px">${ICON.search}<input class="inp" id="bx_q" placeholder="ابحث بالاسم، التشخيص، العينة، النتيجة" value="${esc(S.bxq)}"></div>
    <div style="margin-top:10px" class="grid2">${list.map(b => {
      const sd = pd(b.sent), wait = sd ? daysBetween(sd, t) : null;
      return `<div class="card pc" data-bx="${b.row}"><div class="row" style="justify-content:space-between"><span class="pname">${esc(b.name)}</span><span class="mut" style="font-size:11.5px">${esc(b.age)}</span></div>
      <span class="dx">${esc(b.dx)}</span><div class="ltr mut" style="font-size:12px">${esc(b.proc)} · ${esc(b.specimen)}</div>
      <div class="pills">${tab === 'pending' ? `<span class="pill ${wait > 21 ? 'p-red' : 'p-amb'}">انبعتت ${esc(b.sent)}${wait != null ? ' · ' + wait + ' يوم' : ''}</span>` : `<span class="pill p-grn">النتيجة ${esc(b.rdate)}</span>`}${b.image ? '<span class="pill p-gry">📷 صورة</span>' : ''}</div>
      ${tab === 'results' ? `<div class="ltr" style="font-size:13px;margin-top:6px;font-weight:600">${esc(b.result)}</div>` : ''}</div>`;
    }).join('') || '<div class="empty">لا يوجد</div>'}</div></div>`;
  shell('biopsy', html);
  document.querySelectorAll('[data-bt]').forEach(b => b.onclick = () => { S.bxTab = b.dataset.bt; renderBiopsy(); });
  $('#bx_q').oninput = e => { S.bxq = e.target.value; const pos = e.target.selectionStart; renderBiopsy(); const n = $('#bx_q'); n.focus(); n.setSelectionRange(pos, pos); };
  $('#bx_add').onclick = biopsyAddSheet;
  document.querySelectorAll('[data-bx]').forEach(el => el.onclick = () => biopsySheet(S.bx.find(b => String(b.row) === el.dataset.bx)));
}
function biopsySheet(b) {
  const done = /result/i.test(b.status);
  modal(`<h2>${esc(b.name)}</h2><div class="dx" style="text-align:left">${esc(b.dx)}</div>
    <div class="card blk"><table class="fieldtbl">${[['Procedure', b.proc], ['Specimen', b.specimen], ['Sent', b.sent], ['ID', b.nid], ['Mobile', b.mobile], ['Notes', b.notes]].filter(x => x[1]).map(x => `<tr><td>${x[0]}</td><td class="v">${esc(x[1])}</td></tr>`).join('')}</table></div>
    ${done ? `<div class="banner grn"><b>النتيجة (${esc(b.rdate)}):</b><div class="ltr" style="margin-top:4px">${esc(b.result)}</div></div>` : ''}
    ${b.image ? `<div class="thumbs" style="margin-top:10px">${thumbHtml({ id: b.image, caption: 'Biopsy result' })}</div>` : ''}
    <div class="lab" style="margin-top:16px">${done ? 'تعديل النتيجة' : 'تسجيل النتيجة'}</div>
    ${field('النتيجة (Histopathology)', 'br_t', { type: 'textarea', ltr: true, rows: 3, value: done ? b.result : '', ph: 'e.g. Squamous cell carcinoma, moderately differentiated' })}
    <div class="two">${field('تاريخ النتيجة', 'br_d', { type: 'date', value: dmyToIso(b.rdate || todayStr()) })}<div><div class="lab">صورة النتيجة</div><label class="btn b-ghost" style="width:100%">${ICON.cam} صورة<input type="file" accept="image/*" id="br_img" hidden></label></div></div>
    <div id="br_prev" class="mut" style="font-size:12px;margin-top:6px"></div>
    <div class="foot"><button class="btn b-grn" style="width:100%" id="br_s">حفظ النتيجة ونقلها لـ Biopsy Results</button></div>`, () => {
    bindThumbs($('#ov'));
    let img = null;
    $('#br_img').onchange = async e => { const f = e.target.files[0]; if (!f) return; img = await compress(f); $('#br_prev').innerHTML = `<img src="${img}" style="max-height:120px;border-radius:10px">`; };
    $('#br_s').onclick = async e => {
      if (!val('br_t') && !img) { $('#br_t_e').textContent = 'اكتب النتيجة أو ارفق صورتها'; $('#br_t_e').classList.remove('hide'); return; }
      await run(e.currentTarget, async () => {
        let imageId = '';
        if (img) { const r = await api('uploadImage', { patient: b.id || ('bx' + b.row), patientName: b.name, data: img, caption: 'Biopsy result', kind: 'Biopsy result' }); imageId = r.id; S.imgCache[r.id] = img; }
        await api('biopsyResult', { row: b.row, name: b.name, result: val('br_t'), date: isoToDmy(val('br_d')), imageId });
      });
      closeModal(); toast('انحفظت النتيجة'); S.bxTab = 'results'; S.db = null; viewBiopsy();
    };
  });
}
function biopsyAddSheet() {
  modal(`<h2>إضافة Biopsy</h2><div class="mut" style="font-size:12.5px">لمريض ما دخل القسم (مثلاً أخذنا العينة بالعيادة). بتنضاف على Pending Biopsy وبنتابع نتيجتها.</div>
    <div class="lab">من وين؟</div><div class="chk" id="ba_src">${['العيادة', 'الطوارئ', 'عمليات اليوم الواحد', 'قسم آخر'].map((x, i) => `<button type="button" class="chip ar ${i === 0 ? 'on' : ''}" data-src="${x}">${x}</button>`).join('')}</div>
    ${field('الاسم', 'ba_n', { req: true })}<div class="two">${field('العمر', 'ba_a', { mode: 'numeric' })}${field('الهوية', 'ba_id', { mode: 'numeric' })}</div>
    ${field('الجوال', 'ba_m', { mode: 'tel', ph: 'عشان نبلغه بالنتيجة' })}
    ${field('التشخيص', 'ba_dx', { ltr: true })}${field('الإجراء', 'ba_p', { ltr: true, ph: 'e.g. Punch biopsy in clinic' })}${field('العينة', 'ba_s', { ltr: true, req: true })}
    <div class="two">${field('تاريخ الإرسال', 'ba_d', { type: 'date', req: true, value: dmyToIso(todayStr()) })}${docPicker('مين أخذها', 'ba_by', { value: S.me ? S.me.name : '' })}</div>
    <div class="foot"><button class="btn b-pri" style="width:100%" id="ba_save">حفظ</button></div>`, () => {
    let src = 'العيادة';
    document.querySelectorAll('#ba_src [data-src]').forEach(b => b.onclick = () => { src = b.dataset.src; document.querySelectorAll('#ba_src [data-src]').forEach(x => x.classList.toggle('on', x === b)); });
    $('#ba_save').onclick = async e => {
      if (!needAll([['ba_n', 'الاسم'], ['ba_s', 'العينة'], ['ba_d', 'التاريخ']])) return;
      if (val('ba_id') && !nidOk(val('ba_id'))) { toast('رقم الهوية لازم يكون 9 أرقام', true); return; }
      if (val('ba_m') && !mobileOk(val('ba_m'))) { toast('رقم الجوال لازم يكون 10 أرقام', true); return; }
      await run(e.currentTarget, () => api('biopsyAdd', { name: val('ba_n'), age: val('ba_a'), nid: val('ba_id'), mobile: val('ba_m'), dx: val('ba_dx'), proc: val('ba_p'), specimen: val('ba_s'), sent: isoToDmy(val('ba_d')), source: src, by: val('ba_by') }));
      closeModal(); toast('انضافت على Pending Biopsy'); viewBiopsy();
    };
  });
}

/* --------------------------------------------------------------- database */
async function viewDb() {
  shell('db', '<div class="spin"></div>');
  if (!S.db) { const c = store.getItem('ent_c_database'); if (c) { try { S.db = JSON.parse(c); refreshBg('database'); } catch (e) {} } }
  try { if (!S.db) S.db = await api('database'); } catch (e) { shell('db', `<div class="empty">${esc(e.message)}</div>`); return; }
  renderDb();
}
/* Archive date used for sorting. Old rows have dates typed in many ways (14/5, 17/5/26, 1/21/2026, 9/8 for 9/2...).
   A row's date counts only when it is believable next to the rows around it; otherwise it takes the date of the
   row before it, because the archive is written in order. */
function dbDateRaw(v) {
  const s = String(v || '').trim(); let m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/);
  if (m) return pd(m[1] + '/' + m[2] + '/' + (m[3].length === 2 ? '20' + m[3] : m[3]));
  return null;
}
function dbEffDates() {
  if (S.db._eff) return S.db._eff;
  const eff = new Map(), now = today(); let prev = null;
  S.db.rows.slice().sort((a, b) => a.row - b.row).forEach(r => {
    let d = dbDateRaw(r.c[DB.DISDATE]) || dbDateRaw(r.c[DB.DOA]);
    if (d && (d > now || d.getFullYear() < 2024)) d = null;
    if (d && prev && (d - prev > 60 * 864e5 || prev - d > 120 * 864e5)) d = null;   // out of line with its neighbours
    if (d) prev = d;
    eff.set(r.row, d || prev);
  });
  return (S.db._eff = eff);
}
function dbDate(r) { return dbEffDates().get(r.row) || null; }
function dbDx(r) { return r.c[DB.DX] || r.c[DB.HX - 0] && '' || ''; }
/* An app-era archive row (has an APP ID) with no discharge date or outcome: usually a row cut from INPATIENT and
   pasted into the archive by hand instead of using "خروج". Shown so the team completes it here. */
const dbIncomplete = r => /^p[0-9a-z]{9,}$/.test(String(r.c[DB.APPID] || '').trim()) && (!String(r.c[DB.DISDATE] || '').trim() || !String(r.c[DB.OUTCOME] || '').trim());
function renderDb() {
  const Q = S.dbq, rows = S.db.rows;
  const nInc = rows.filter(dbIncomplete).length;
  const lists = {}; (S.db.lists || []).forEach(l => (lists[l.list] = lists[l.list] || []).push(l));
  const years = [...new Set(rows.map(r => { const d = dbDate(r); return d ? d.getFullYear() : null; }).filter(Boolean))].sort((a, b) => b - a);
  const cats = categories();
  const q = norm(Q.q), words = q.split(' ').filter(Boolean);
  if (!S.db._dx) S.db._dx = new Map(rows.map(r => [r, DXL.filter(d => d.al !== '' && dxMatches(d, r.c[DB.DX])).map(d => d.n)]));
  const dxCount = {}; S.db._dx.forEach(l => l.forEach(n => { dxCount[n] = (dxCount[n] || 0) + 1; }));
  let list = rows.filter(r => {
    if (Q.dx && !(S.db._dx.get(r) || []).includes(Q.dx)) return false;
    if (Q.list && !(lists[Q.list] || []).some(l => l.patient === r.key)) return false;
    if (Q.outcome && !String(r.c[DB.OUTCOME]).startsWith(Q.outcome)) return false;
    if (Q.cat && r.c[DB.CATEGORY] !== Q.cat) return false;
    if (Q.inc && !dbIncomplete(r)) return false;
    if (Q.year) { const d = dbDate(r); if (!d || String(d.getFullYear()) !== Q.year) return false; }
    if (Q.bx === 'yes' && !(r.c[DB.BXDONE] === 'Yes' || r.c[DB.BIOPSY] || r.c[DB.RESULT])) return false;
    if (Q.bx === 'surg' && !r.c[DB.SURG]) return false;
    if (words.length) { const hay = norm(r.c.join(' ')); if (!words.every(w => hay.includes(w))) return false; }
    return true;
  });
  const dxKey = r => norm(((S.db._dx.get(r) || [])[0]) || r.c[DB.DX] || r.c[DB.HX].slice(0, 60));
  if (Q.sort === 'date-desc') list.sort((a, b) => (dbDate(b) || 0) - (dbDate(a) || 0) || b.row - a.row);
  if (Q.sort === 'date-asc') list.sort((a, b) => (dbDate(a) || 0) - (dbDate(b) || 0) || a.row - b.row);
  if (Q.sort === 'dx') list.sort((a, b) => dxKey(a).localeCompare(dxKey(b)));
  if (Q.sort === 'cat') list.sort((a, b) => String(a.c[DB.CATEGORY] || 'zzz').localeCompare(String(b.c[DB.CATEGORY] || 'zzz')));
  if (Q.sort === 'name') list.sort((a, b) => norm(a.c[0]).localeCompare(norm(b.c[0]), 'ar'));
  const per = 50, pages = Math.max(1, Math.ceil(list.length / per)); Q.page = Math.min(Q.page, pages - 1);
  const shown = list.slice(Q.page * per, Q.page * per + per);
  const selN = Object.keys(Q.sel).length;
  const html = `<div class="top"><div class="grow"><div class="k">ENT DATABASE · ${rows.length} حالة</div><h1>الأرشيف والأبحاث</h1></div></div>
    <div class="pad">
    ${nInc ? `<div class="banner red" style="margin-bottom:10px"><b>⚠ ${nInc} حالات بالأرشيف بدون تاريخ خروج أو Outcome</b><div style="font-size:12px;margin-top:2px">غالباً انقلت باليد من الشيت بدل زر "خروج". افتح كل وحدة وكمّل بياناتها.</div>
      <button class="btn sm ${Q.inc ? 'b-pri' : 'b-ghost'}" style="margin-top:6px" id="db_inc">${Q.inc ? 'عرض الكل' : 'اعرضهم بس'}</button></div>` : ''}
    <div class="search">${ICON.search}<input class="inp" id="db_q" placeholder="ابحث بأي إشي: اسم، تشخيص، عملية، نتيجة… (كلمات متعددة)" value="${esc(Q.q)}"></div>
    <div class="toolbar" style="margin-top:8px">
      <select class="inp" id="db_sort">${[['date-desc', 'الأحدث أول'], ['date-asc', 'الأقدم أول'], ['dx', 'حسب التشخيص'], ['cat', 'حسب التصنيف'], ['name', 'حسب الاسم']].map(([k, t]) => `<option value="${k}" ${Q.sort === k ? 'selected' : ''}>${t}</option>`).join('')}</select>
      <select class="inp ltr" id="db_dx" style="grid-column:1/-1"><option value="">كل التشخيصات المعتمدة</option>${DXL.filter(d => dxCount[d.n]).sort((a, b) => a.n.localeCompare(b.n)).map(d => `<option value="${esc(d.n)}" ${Q.dx === d.n ? 'selected' : ''}>${esc(d.n)} — ${esc(d.i10)} (${dxCount[d.n]})</option>`).join('')}</select>
      <select class="inp" id="db_year"><option value="">كل السنين</option>${years.map(y => `<option ${Q.year === String(y) ? 'selected' : ''}>${y}</option>`).join('')}</select>
      <select class="inp" id="db_out"><option value="">كل الـ Outcomes</option>${OUTCOMES.map(o => `<option value="${o.v}" ${Q.outcome === o.v ? 'selected' : ''}>${o.v}</option>`).join('')}</select>
      <select class="inp" id="db_cat"><option value="">كل التصنيفات</option>${cats.map(c => `<option ${Q.cat === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>
      <select class="inp" id="db_bx"><option value="">الكل</option><option value="yes" ${Q.bx === 'yes' ? 'selected' : ''}>فيها Biopsy</option><option value="surg" ${Q.bx === 'surg' ? 'selected' : ''}>فيها عملية</option></select>
      <select class="inp" id="db_list"><option value="">كل الحالات</option>${Object.keys(lists).map(l => `<option ${Q.list === l ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>
    </div>
    <div class="row wrap" style="margin:10px 0;gap:8px"><b>${list.length} نتيجة</b><span class="grow"></span>
      ${selN ? `<button class="btn sm b-pri" id="db_tolist">＋ ${selN} لقائمة بحث</button><button class="btn sm b-ghost" id="db_clr">إلغاء التحديد</button>` : '<span class="mut" style="font-size:12px">حدد حالات لتجمعها بقائمة بحث</span>'}
      <button class="btn sm b-ghost" id="db_csv">⬇ Excel</button>${Q.list && S.me.role === 'admin' ? `<button class="btn sm b-ghost" id="db_dellist" style="color:#b91c1c">حذف القائمة</button>` : ''}</div>
    <div class="card" style="overflow:hidden">${shown.map(r => `<div class="dbrow" data-r="${r.row}"><input type="checkbox" data-sel="${r.key}" ${Q.sel[r.key] ? 'checked' : ''}>
      <div class="grow"><div class="row" style="justify-content:space-between"><b>${esc(r.c[0] || '—')}${dbIncomplete(r) ? ' <span class="pill p-red" style="font-size:10.5px">ناقص خروج</span>' : ''}</b><span class="mut" style="font-size:11.5px">${esc(r.c[DB.DOA] || '')}${r.c[DB.DISDATE] ? ' → ' + esc(r.c[DB.DISDATE]) : ''}</span></div>
      <span class="dx" style="text-align:left">${esc(r.c[DB.DX] || r.c[DB.HX].slice(0, 90))}</span>
      <div class="pills">${r.c[DB.CATEGORY] ? `<span class="pill p-blu">${esc(r.c[DB.CATEGORY])}</span>` : ''}${r.c[DB.OUTCOME] ? `<span class="pill ${/Death/.test(r.c[DB.OUTCOME]) ? 'p-red' : 'p-grn'}">${esc(r.c[DB.OUTCOME])}</span>` : ''}${r.c[DB.SURG] ? '<span class="pill p-vio">عملية</span>' : ''}${r.c[DB.BIOPSY] || r.c[DB.BXDONE] === 'Yes' ? '<span class="pill p-amb">Biopsy</span>' : ''}${r.c[DB.AGE] ? `<span class="pill p-gry">${esc(r.c[DB.AGE])}</span>` : ''}${r.images.length ? `<span class="pill p-gry">📷 ${r.images.length}</span>` : ''}</div></div></div>`).join('') || '<div class="empty">ما في نتائج</div>'}</div>
    ${pages > 1 ? `<div class="row" style="justify-content:center;margin:14px 0;gap:8px"><button class="btn sm b-ghost" id="db_pp" ${Q.page === 0 ? 'disabled' : ''}>→</button><span>${Q.page + 1} / ${pages}</span><button class="btn sm b-ghost" id="db_np" ${Q.page >= pages - 1 ? 'disabled' : ''}>←</button></div>` : ''}
    </div>`;
  shell('db', html);
  const set = (k, v) => { Q[k] = v; Q.page = 0; renderDb(); };
  $('#db_q').oninput = e => { clearTimeout(S._dbt); const v = e.target.value; S._dbt = setTimeout(() => { Q.q = v; Q.page = 0; renderDb(); const n = $('#db_q'); n.focus(); n.setSelectionRange(v.length, v.length); }, 250); };
  $('#db_sort').onchange = e => set('sort', e.target.value); $('#db_year').onchange = e => set('year', e.target.value);
  $('#db_out').onchange = e => set('outcome', e.target.value); $('#db_cat').onchange = e => set('cat', e.target.value);
  $('#db_dx').onchange = e => set('dx', e.target.value);
  $('#db_bx').onchange = e => set('bx', e.target.value); $('#db_list').onchange = e => set('list', e.target.value);
  if ($('#db_pp')) { $('#db_pp').onclick = () => { Q.page--; renderDb(); window.scrollTo(0, 0); }; $('#db_np').onclick = () => { Q.page++; renderDb(); window.scrollTo(0, 0); }; }
  document.querySelectorAll('[data-sel]').forEach(cb => { cb.onclick = e => e.stopPropagation(); cb.onchange = () => { if (cb.checked) Q.sel[cb.dataset.sel] = 1; else delete Q.sel[cb.dataset.sel]; renderDb(); }; });
  document.querySelectorAll('[data-r]').forEach(el => el.onclick = () => dbSheet(S.db.rows.find(r => String(r.row) === el.dataset.r)));
  if ($('#db_tolist')) $('#db_tolist').onclick = () => listSheet(Object.keys(Q.sel));
  if ($('#db_clr')) $('#db_clr').onclick = () => { Q.sel = {}; renderDb(); };
  if ($('#db_dellist')) $('#db_dellist').onclick = async e => { if (!confirmInline(e.currentTarget)) return; await run(e.currentTarget, () => api('listRemove', { list: Q.list })); S.db = await api('database'); Q.list = ''; renderDb(); };
  $('#db_csv').onclick = () => exportCsv(list, Q.list || 'ENT-database');
  if ($('#db_inc')) $('#db_inc').onclick = () => { Q.inc = !Q.inc; Q.page = 0; renderDb(); };
}
function confirmInline(btn) { if (btn.dataset.sure) return true; btn.dataset.sure = 1; btn.textContent = 'متأكد؟ اضغط كمان مرة'; return false; }
/* Undo a discharge done by mistake (patient still ours): back to INPATIENT with all notes, meds, ops and images. */
function undoable(c) { const d = pd(c[DB.DISDATE]); return !!String(c[0]).trim() && (!d || (Date.now() - d) / 864e5 <= 30); }
function undoDischargeSheet(r) {
  const c = r.c, secs = [['dept', 'حالات القسم'], ['shared', 'حالات مشتركة'], ['ops', 'حالات العمليات'], ['new', 'دخول جديد'], ['trach', 'Tracheostomy']];
  let sec = 'dept';
  modal(`<h2>↩ إلغاء الخروج</h2><div class="mut" style="font-size:13px"><b>${esc(c[0])}</b> بيرجع للقسم بكل ملاحظاته وأدويته وعملياته وصوره، وبينشال من الأرشيف. استخدمه بس إذا الخروج انعمل بالغلط والمريض لسا عنا.</div>
    <div class="banner" style="margin-top:8px;font-size:12.5px">الخروج المسجل: ${esc(c[DB.OUTCOME] || c[DB.DISTO] || '-')} · ${esc(c[DB.DISDATE] || '-')}</div>
    <div class="lab">يرجع على<span class="req">*</span></div><div class="chk" id="ud_sec">${secs.map(([k, t]) => `<button type="button" class="chip ar ${k === sec ? 'on' : ''}" data-us="${k}">${t}</button>`).join('')}</div>
    ${field('السبب', 'ud_r', { req: true, ph: 'مثلاً: انعمله تحويل بالغلط، المريض لسا عنا والوجه والفكين بتابعوه' })}
    <div class="foot"><button class="btn b-pri" style="width:100%" id="ud_s">رجّعه للقسم</button></div>`, () => {
    document.querySelectorAll('[data-us]').forEach(b => b.onclick = () => { sec = b.dataset.us; document.querySelectorAll('[data-us]').forEach(x => x.classList.toggle('on', x === b)); });
    $('#ud_s').onclick = async e => {
      if (!needAll([['ud_r', 'اكتب السبب']])) return;
      await run(e.currentTarget, async () => {
        const res = await api('undoDischarge', { id: /^p[0-9a-z]{9,}$/.test(c[DB.APPID]) ? c[DB.APPID] : '', row: r.row, name: c[0], section: sec, reason: val('ud_r') });
        closeModal(); toast('رجع المريض للقسم'); S.db = null; await loadWard(true); location.hash = '#p/' + res.id;
      });
    };
  });
}
function dbSheet(r) {
  const c = r.c;
  modal(`<h2>${esc(c[0])}</h2><div class="dx" style="text-align:left">${esc(c[DB.DX])}</div>
    <div class="mut" style="font-size:12px">صف ${r.row} بالـ ENT DATABASE</div>
    ${dbIncomplete(r) ? `<div class="banner red" style="margin-top:8px"><b>بيانات الخروج ناقصة</b><div style="font-size:12px">المريض انحط بالأرشيف بدون تاريخ خروج أو Outcome.</div>
      <div class="two">${field('تاريخ الخروج', 'dbx_d', { type: 'date', req: true, value: dmyToIso(c[DB.DISDATE] || '') })}${field('خرج إلى', 'dbx_to', { value: c[DB.DISTO] || 'Home' })}</div>
      <div class="lab">الـ Outcome<span class="req">*</span></div><div class="chk" id="dbx_out">${OUTCOMES.map(o => `<button type="button" class="chip ar ${String(c[DB.OUTCOME]).startsWith(o.v) ? 'on' : ''}" data-xo="${o.v}">${o.t}</button>`).join('')}</div>
      <div class="errt hide" id="dbx_out_e">اختار الـ Outcome</div>
      <button class="btn b-red" style="width:100%;margin-top:10px" id="dbx_save">حفظ بيانات الخروج</button></div>` : ''}
    <div class="two">${field('التصنيف', 'dbc', { value: c[DB.CATEGORY], list: 'cats' })}${field('Outcome', 'dbo', { value: c[DB.OUTCOME], list: 'outs' })}</div>
    <datalist id="cats">${categories().map(x => `<option value="${esc(x)}">`).join('')}</datalist><datalist id="outs">${OUTCOMES.map(o => `<option value="${o.v}">`).join('')}</datalist>
    <button class="btn sm b-pri" style="margin-top:8px" id="dbsave">حفظ التصنيف</button>
    <div class="thumbs" style="margin-top:12px">${r.images.map(thumbHtml).join('')}<label class="thumb add">＋<input type="file" accept="image/*,video/*" id="dbimg" hidden></label></div>
    <div class="card blk"><table class="fieldtbl">${DB_LABELS.map((l, i) => c[i] && i !== DB.APPID ? `<tr><td>${l}</td><td class="v">${esc(c[i])}</td></tr>` : '').join('')}</table></div>
    ${undoable(c) ? `<button class="btn b-soft" style="width:100%;margin-top:10px" id="db_undo">↩ إلغاء الخروج (رجّعه للقسم)</button>` : ''}`, () => {
    bindThumbs($('#ov'));
    if ($('#db_undo')) $('#db_undo').onclick = () => undoDischargeSheet(r);
    let xo = OUTCOMES.find(o => String(c[DB.OUTCOME]).startsWith(o.v)); xo = xo ? xo.v : '';
    document.querySelectorAll('[data-xo]').forEach(b => b.onclick = () => { xo = b.dataset.xo; document.querySelectorAll('[data-xo]').forEach(x => x.classList.toggle('on', x === b)); $('#dbx_out_e').classList.add('hide'); });
    if ($('#dbx_save')) $('#dbx_save').onclick = async e => {
      let ok = needAll([['dbx_d', 'اختار تاريخ الخروج']]);
      if (!xo) { $('#dbx_out_e').classList.remove('hide'); ok = false; }
      if (!ok) return;
      const dd = isoToDmy(val('dbx_d'));
      const res = await run(e.currentTarget, () => api('dbEdit', { row: r.row, name: c[0], fields: { disdate: dd, disto: val('dbx_to'), outcome: xo } }));
      c[DB.DISDATE] = dd; c[DB.DISTO] = val('dbx_to'); c[DB.OUTCOME] = xo; if (res.key && r.key !== res.key) { r.key = res.key; c[DB.APPID] = res.key; }
      toast('انحفظت بيانات الخروج'); closeModal(); renderDb();
    };
    $('#dbsave').onclick = async e => {
      const res = await run(e.currentTarget, () => api('dbEdit', { row: r.row, name: c[0], fields: { category: val('dbc'), outcome: val('dbo') } }));
      c[DB.CATEGORY] = val('dbc'); c[DB.OUTCOME] = val('dbo'); if (res.key && r.key !== res.key) { r.key = res.key; c[DB.APPID] = res.key; }
      toast('انحفظ'); closeModal(); renderDb();
    };
    $('#dbimg').onchange = async e => {
      let key = r.key;
      if (/^db\d+$/.test(key)) { const res = await api('dbEdit', { row: r.row, name: c[0], fields: {} }); key = r.key = res.key; }
      uploadFlow(e.target.files[0], { key, c }, rr => { r.images.push({ id: rr.id, caption: '', date: todayStr() }); dbSheet(r); });
    };
  });
}
function listSheet(keys) {
  const existing = [...new Set((S.db.lists || []).map(l => l.list))];
  modal(`<h2>قائمة بحث</h2><div class="mut" style="font-size:12.5px">${keys.length} حالة. اختار قائمة موجودة أو اكتب اسم جديد.</div>
    ${field('اسم القائمة', 'ls_n', { req: true, list: 'lsl', ph: 'مثلاً: Peritonsillar abscess 2026' })}<datalist id="lsl">${existing.map(x => `<option value="${esc(x)}">`).join('')}</datalist>
    ${field('ملاحظة (اختياري)', 'ls_note')}
    <div class="foot"><button class="btn b-pri" style="width:100%" id="ls_s">إضافة</button></div>`, () => {
    $('#ls_s').onclick = async e => {
      if (!needAll([['ls_n', 'اكتب اسم القائمة']])) return;
      const items = keys.map(k => { const r = S.db.rows.find(x => x.key === k); return { key: k, name: r ? r.c[0] : '' }; });
      await run(e.currentTarget, async () => {
        for (const it of items) if (/^db\d+$/.test(it.key)) { const r = S.db.rows.find(x => x.key === it.key); const res = await api('dbEdit', { row: r.row, name: r.c[0], fields: {} }); it.key = res.key; }
        await api('listAdd', { list: val('ls_n'), note: val('ls_note'), items });
      });
      S.db = await api('database'); S.dbq.sel = {}; S.dbq.list = val('ls_n'); closeModal(); toast('انضافوا للقائمة'); renderDb();
    };
  });
}
function exportCsv(list, name) {
  const head = DB_LABELS.filter((x, i) => i !== DB.APPID);
  const lines = [head].concat(list.map(r => r.c.filter((x, i) => i !== DB.APPID)));
  const csv = '﻿' + lines.map(l => l.map(v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"').join(',')).join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  a.download = name.replace(/[\\/:*?"<>|]/g, '-') + '-' + todayStr().replace(/\//g, '-') + '.csv'; a.click();
}

/* ------------------------------------------------------------------ tasks */
async function viewTasks() {
  shell('tasks', '<div class="spin"></div>');
  await loadWard(true);
  const ts = S.ward.tasks || [];
  const mine = ts.filter(t => !t.assignee || norm(t.assignee).includes(norm(S.me.name).replace(/^د\.?\s*/, '')) || norm(S.me.name).includes(norm(t.assignee).replace(/^د\.?\s*/, '')));
  const html = `<div class="top"><div class="grow"><h1>المهام المفتوحة</h1></div><button class="btn sm b-ghost" id="tk_new">＋ مهمة</button></div><div class="pad">
    ${[['مهامي', mine], ['كل المهام', ts]].map(([t, l]) => `<div class="secH"><b>${t}</b><span class="cnt">${l.length}</span></div>
    <div class="card" style="overflow:hidden">${l.map(x => `<div class="dbrow"><div class="grow"><b>${esc(x.text)}</b><div class="mut" style="font-size:12px">${x.name ? `<a href="#p/${x.patient}">${esc(x.name)}</a> · ` : ''}${esc(x.assignee || 'أي حدا')} · من ${esc(x.by)} · ${esc(x.created)}</div></div><button class="btn sm b-soft" data-done="${x.id}">✓ تم</button></div>`).join('') || '<div class="empty">ما في</div>'}</div>`).join('')}</div>`;
  shell('tasks', html);
  bindTasks(null);
  $('#tk_new').onclick = () => taskSheet(null);
}

/* ------------------------------------------------------------------ more */
/* ------------------------------------------------- meeting attendance (Dr. Abood 19/12) */
const ATT = [['present', '✓ حاضر'], ['late', '⏰ متأخر'], ['absent', '✕ غايب']];
function attendSheet(a, starting) {
  const people = a.people.map(x => ({ name: x.name, status: x.status }));
  const acts = (a.activities || []).map(x => Object.assign({}, x)), types = a.types || [];
  const drawActs = () => `<div class="chk" style="margin-top:4px"><span class="chip on" style="cursor:default">✓ Morning meeting</span>${types.map(t => `<button type="button" class="chip ${acts.some(x => x.type === t) ? 'on' : ''}" data-act="${esc(t)}">${acts.some(x => x.type === t) ? '✓ ' : '+ '}${esc(t)}</button>`).join('')}</div>
    ${acts.map((x, j) => `<div class="actrow"><b>${esc(x.type)}</b><input class="inp" data-ap="${j}" list="att_docs" placeholder="المقدّم *" value="${esc(x.presenter || '')}"><input class="inp ltr" data-at="${j}" placeholder="الموضوع (اختياري)" value="${esc(x.topic || '')}"></div>`).join('')}`;
  const draw = () => people.map((x, j) => `<div class="attrow"><b class="grow">${esc(x.name)}</b><div class="seg sm">${ATT.map(([k, t]) => `<button type="button" data-ai="${j}" data-as="${k}" class="${x.status === k ? 'on ' + k : ''}">${t}</button>`).join('')}</div></div>`).join('');
  const count = () => { const p = people.filter(x => x.status === 'present' || x.status === 'late').length; return `${p} حاضر · ${people.filter(x => x.status === 'absent').length} غايب${people.some(x => !x.status) ? ' · ' + people.filter(x => !x.status).length + ' مش معلّم' : ''}`; };
  modal(`<h2>👥 حضور الميتنج</h2><div class="mut" style="font-size:12.5px">${esc(dayName(pd(a.date)))} ${esc(a.date)}${a.recorded ? ' · سجّله ' + esc(a.by) : ' · كلهم معلّمين حاضر، شيل اللي مش موجود'}</div>
    <div class="lab" style="margin-top:10px">نشاط اليوم</div><div id="att_acts">${drawActs()}</div>
    <div class="lab" style="margin-top:12px">الحضور</div>
    <div class="banner" style="margin-top:4px;font-size:13px" id="att_cnt">${count()}</div>
    <div id="att_list" style="margin-top:6px">${draw()}</div>
    <div class="row" style="margin-top:10px;gap:8px"><input class="inp grow" id="att_new" list="att_docs" placeholder="＋ اسم مش بالقائمة (ضيف، طالب...)"><button class="btn sm b-soft" id="att_add">إضافة</button></div>
    <datalist id="att_docs">${((S.ward && S.ward.doctors) || []).map(n => `<option value="${esc(n)}">`).join('')}</datalist>
    <div class="foot"><button class="btn b-pri" style="width:100%" id="att_save">حفظ الحضور</button>
    ${starting ? `<button class="btn b-ghost" style="width:100%;margin-top:8px" id="att_skip">بعدين</button>` : ''}</div>`, () => {
    const bind = () => document.querySelectorAll('[data-ai]').forEach(b => b.onclick = () => { people[+b.dataset.ai].status = b.dataset.as; $('#att_list').innerHTML = draw(); $('#att_cnt').textContent = count(); bind(); });
    bind();
    const bindActs = () => {
      document.querySelectorAll('[data-act]').forEach(b => b.onclick = () => {
        const t = b.dataset.act;
        if (!t) acts.length = 0; else { const k = acts.findIndex(x => x.type === t); if (k >= 0) acts.splice(k, 1); else acts.push({ type: t, presenter: '', topic: '' }); }
        $('#att_acts').innerHTML = drawActs(); bindActs();
      });
      document.querySelectorAll('[data-ap]').forEach(i => i.oninput = () => { acts[+i.dataset.ap].presenter = i.value; });
      document.querySelectorAll('[data-at]').forEach(i => i.oninput = () => { acts[+i.dataset.at].topic = i.value; });
    };
    bindActs();
    $('#att_add').onclick = () => { const n = val('att_new').trim(); if (!n) return; if (!people.some(x => x.name.trim() === n)) people.push({ name: n, status: 'late' }); $('#att_new').value = ''; $('#att_list').innerHTML = draw(); $('#att_cnt').textContent = count(); bind(); };
    if ($('#att_skip')) $('#att_skip').onclick = () => closeModal();
    $('#att_save').onclick = async e => {
      const marked = people.filter(x => x.status);
      if (!marked.length) { toast('علّم الحضور أول'); return; }
      const miss = acts.find(x => !String(x.presenter).trim()); if (miss) { toast('اكتب اسم مقدّم الـ ' + miss.type, true); return; }
      await run(e.currentTarget, () => api('attendSave', { date: a.date, people: marked, activities: acts }));
      closeModal(); toast('انحفظ الحضور'); if (location.hash === '#attend') viewAttend();
    };
  });
}
async function viewAttend() {
  shell('more', '<div class="spin"></div>');
  S.attQ = S.attQ || { from: '', to: '' };
  let rep;
  try { rep = await api('attendReport', { from: S.attQ.from, to: S.attQ.to }); } catch (e) { shell('more', `<div class="empty">${esc(e.message)}</div>`); return; }
  const by = {}; rep.rows.forEach(r => { (by[r.name] = by[r.name] || { present: 0, late: 0, absent: 0, pres: 0 })[r.status]++; });
  const ACTS = rep.activities || {}, actTxt = d => ['Morning meeting'].concat((ACTS[d] || []).map(x => x.type + ': ' + x.presenter + (x.topic ? ' (' + x.topic + ')' : ''))).join(' + ');
  Object.keys(ACTS).forEach(d => ACTS[d].forEach(x => { const k = Object.keys(by).find(n => n.trim() === x.presenter.trim()); if (k) by[k].pres++; else by[x.presenter] = { present: 0, late: 0, absent: 0, pres: 1 }; }));
  const names = Object.keys(by).sort((x, y) => (by[y].present + by[y].late) - (by[x].present + by[x].late));
  const days = rep.days.slice().reverse();
  const html = `<div class="top"><div class="grow"><h1>حضور الميتنج</h1><div class="k">${rep.days.length} يوم مسجّل</div></div><button class="btn sm b-pri" id="att_today">👥 حضور اليوم</button></div>
    <div class="pad">
    <div class="two">${field('من', 'aq_from', { type: 'date', value: dmyToIso(S.attQ.from) })}${field('لـ', 'aq_to', { type: 'date', value: dmyToIso(S.attQ.to) })}</div>
    <div class="row" style="gap:8px;margin-top:8px;flex-wrap:wrap"><button class="btn sm b-soft" id="aq_go">عرض</button><button class="btn sm b-ghost" id="att_csv">⬇ Excel</button><button class="btn sm b-ghost" id="att_pdf">⬇ PDF</button></div>
    <div class="secH"><b>لكل طبيب</b><span class="cnt">${names.length}</span></div>
    <div class="card" style="overflow:auto"><table class="atttbl"><tr><th>الاسم</th><th>حاضر</th><th>متأخر</th><th>غايب</th><th>النسبة</th><th>قدّم</th></tr>
      ${names.map(n => { const x = by[n], t = x.present + x.late + x.absent; return `<tr><td>${esc(n)}</td><td>${x.present}</td><td>${x.late}</td><td>${x.absent}</td><td><b>${t ? Math.round((x.present + x.late) * 100 / t) + '%' : '-'}</b></td><td>${x.pres || ''}</td></tr>`; }).join('') || '<tr><td colspan="6" class="mut">لسا ما في حضور مسجّل</td></tr>'}</table></div>
    <div class="secH"><b>كل يوم</b></div>
    ${days.map(d => { const r = rep.rows.filter(x => x.date === d), ab = r.filter(x => x.status === 'absent'), lt = r.filter(x => x.status === 'late');
      return `<div class="card pc" data-ad="${esc(d)}" style="padding:12px;cursor:pointer"><div class="row"><b class="grow">${esc(dayName(pd(d)))} ${esc(d)}</b><span class="pill p-grn">${r.length - ab.length} حاضر</span>${ab.length ? ` <span class="pill p-red">${ab.length} غايب</span>` : ''}</div>
        <div class="ltr" style="font-size:12.5px;margin-top:4px;color:var(--pri)">${esc(actTxt(d))}</div>
        ${ab.length ? `<div class="mut" style="font-size:12.5px;margin-top:4px">غايب: ${esc(ab.map(x => x.name).join('، '))}</div>` : ''}${lt.length ? `<div class="mut" style="font-size:12.5px">متأخر: ${esc(lt.map(x => x.name).join('، '))}</div>` : ''}</div>`; }).join('')}
    </div>`;
  shell('more', html);
  $('#aq_go').onclick = () => { S.attQ = { from: val('aq_from') ? isoToDmy(val('aq_from')) : '', to: val('aq_to') ? isoToDmy(val('aq_to')) : '' }; viewAttend(); };
  $('#att_today').onclick = async e => { const a = await run(e.currentTarget, () => api('attendGet', { date: todayStr() })); attendSheet(a); };
  document.querySelectorAll('[data-ad]').forEach(c => c.onclick = async () => { const a = await api('attendGet', { date: c.dataset.ad }); attendSheet(a); });
  const T = { present: 'Present', late: 'Late', absent: 'Absent' };
  $('#att_csv').onclick = () => {
    const head = ['Name'].concat(rep.days, ['Present', 'Late', 'Absent', '%', 'Presented']);
    const lines = [head, ['Activity'].concat(rep.days.map(actTxt))].concat(names.map(n => { const x = by[n], t = x.present + x.late + x.absent; return [n].concat(rep.days.map(d => { const r = rep.rows.find(y => y.date === d && y.name === n); return r ? T[r.status] : ''; }), [x.present, x.late, x.absent, t ? Math.round((x.present + x.late) * 100 / t) + '%' : '', x.pres || '']); }));
    const csv = '\ufeff' + lines.map(l => l.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = 'meeting-attendance-' + todayStr().replace(/\//g, '-') + '.csv'; a.click();
  };
  $('#att_pdf').onclick = () => {
    const w = window.open('', '_blank'); if (!w) { toast('اسمح بفتح النوافذ عشان الـ PDF'); return; }
    const sum = names.map(n => { const x = by[n], t = x.present + x.late + x.absent; return `<tr><td>${esc(n)}</td><td>${x.present}</td><td>${x.late}</td><td>${x.absent}</td><td>${t ? Math.round((x.present + x.late) * 100 / t) + '%' : '-'}</td><td>${x.pres || ''}</td></tr>`; }).join('');
    const per = days.map(d => { const r = rep.rows.filter(x => x.date === d); return `<tr><td>${esc(d)}</td><td dir="ltr">${esc(actTxt(d))}</td><td>${esc(r.filter(x => x.status !== 'absent').map(x => x.name + (x.status === 'late' ? ' (late)' : '')).join('، '))}</td><td>${esc(r.filter(x => x.status === 'absent').map(x => x.name).join('، '))}</td></tr>`; }).join('');
    w.document.write(`<!doctype html><html dir="rtl"><head><meta charset="utf-8"><title>حضور الميتنج</title><style>body{font:13px sans-serif;margin:24px}table{border-collapse:collapse;width:100%;margin:10px 0 24px}td,th{border:1px solid #999;padding:5px 8px;text-align:right}th{background:#eef}</style></head><body>
      <h2>قسم الأنف والأذن والحنجرة · حضور الميتنج</h2><div>${esc(rep.days[0] || '')} – ${esc(rep.days[rep.days.length - 1] || '')} · ${rep.days.length} يوم</div>
      <table><tr><th>الاسم</th><th>حاضر</th><th>متأخر</th><th>غايب</th><th>النسبة</th><th>قدّم</th></tr>${sum}</table>
      <table><tr><th>اليوم</th><th>النشاط والمقدّم</th><th>حاضرين</th><th>غايبين</th></tr>${per}</table><script>setTimeout(function(){print()},300)<\/script></body></html>`);
    w.document.close();
  };
}
// Admin-only: recording mistakes per resident (Dr. Abood 25/12)
async function viewMistakes() {
  shell('more', '<div class="spin"></div>');
  S.misQ = S.misQ || { from: '', to: '' };
  let rep;
  try { rep = await api('mistakes', { from: S.misQ.from, to: S.misQ.to }); } catch (e) { shell('more', `<div class="empty">${esc(e.message)}</div>`); return; }
  const by = {}; rep.rows.forEach(r => { const x = by[r.resident] = by[r.resident] || { n: 0, t: {} }; x.n++; x.t[r.type] = (x.t[r.type] || 0) + 1; });
  const names = Object.keys(by).sort((a, b) => by[b].n - by[a].n);
  const pts = [...new Set(((S.ward && S.ward.patients) || []).map(p => p.cells[0]).filter(Boolean))];
  const html = `<div class="top"><div class="grow"><h1>أغلاط التسجيل</h1><div class="k">للإدارة بس · ${rep.rows.length} غلط</div></div></div>
    <div class="pad">
    <div class="card" style="padding:12px"><b>+ سجّل غلط</b>
      <div class="two">${field('المقيم', 'mi_res', { type: 'select', options: [['', '—']].concat(rep.residents.map(n => [n, n])), req: true })}${field('التاريخ', 'mi_date', { type: 'date', value: dmyToIso(todayStr()), req: true })}</div>
      <div class="two">${field('المريض', 'mi_pt', { list: 'mi_pts', ph: 'اختياري' })}${field('نوع الغلط', 'mi_type', { type: 'select', options: [['', '—']].concat(rep.types.map(n => [n, n])), req: true })}</div>
      <datalist id="mi_pts">${pts.map(n => `<option value="${esc(n)}">`).join('')}</datalist>
      ${field('التفاصيل', 'mi_det', { type: 'textarea', ph: 'شو صار بالزبط' })}
      <button class="btn b-pri" id="mi_save" style="margin-top:8px">حفظ</button></div>
    <div class="two" style="margin-top:12px">${field('من', 'mq_from', { type: 'date', value: dmyToIso(S.misQ.from) })}${field('لـ', 'mq_to', { type: 'date', value: dmyToIso(S.misQ.to) })}</div>
    <div class="row" style="gap:8px;margin-top:8px;flex-wrap:wrap"><button class="btn sm b-soft" id="mq_go">عرض</button><button class="btn sm b-ghost" id="mi_csv">⬇ Excel</button></div>
    <div class="secH"><b>لكل مقيم</b><span class="cnt">${names.length}</span></div>
    ${names.length ? `<div class="card" style="overflow:auto"><table class="atttbl"><tr><th>المقيم</th><th>العدد</th><th>الأنواع</th></tr>
      ${names.map(n => `<tr><td>${esc(n)}</td><td><b>${by[n].n}</b></td><td style="font-size:12.5px">${esc(Object.keys(by[n].t).map(k => k + (by[n].t[k] > 1 ? ' ×' + by[n].t[k] : '')).join('، '))}</td></tr>`).join('')}</table></div>` : '<div class="empty">ما في أغلاط مسجلة بهالفترة</div>'}
    <div class="secH"><b>كل الأغلاط</b></div>
    ${rep.rows.map(r => `<div class="card" style="padding:12px"><div class="row"><b class="grow">${esc(r.resident)}</b><span class="pill p-red">${esc(r.type)}</span></div>
      <div class="mut" style="font-size:12.5px;margin-top:4px">${esc(dayName(pd(r.date)))} ${esc(r.date)}${r.patient ? ' · ' + esc(r.patient) : ''} · سجّله ${esc(r.by)}</div>
      ${r.details ? `<div style="font-size:13px;margin-top:4px">${esc(r.details)}</div>` : ''}
      <button class="btn sm b-ghost" data-mdel="${esc(r.id)}" style="color:#b91c1c;margin-top:6px">حذف</button></div>`).join('')}
    </div>`;
  shell('more', html);
  $('#mq_go').onclick = () => { S.misQ = { from: val('mq_from') ? isoToDmy(val('mq_from')) : '', to: val('mq_to') ? isoToDmy(val('mq_to')) : '' }; viewMistakes(); };
  $('#mi_save').onclick = async e => {
    if (!val('mi_res') || !val('mi_type')) { toast('اختار المقيم ونوع الغلط'); return; }
    await run(e.currentTarget, () => api('mistakeAdd', { resident: val('mi_res'), date: isoToDmy(val('mi_date')), patient: val('mi_pt'), type: val('mi_type'), details: val('mi_det') }));
    toast('انسجل'); viewMistakes();
  };
  document.querySelectorAll('[data-mdel]').forEach(b => b.onclick = async e => {
    if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'متأكد؟ اضغط كمان مرة'; return; }
    await run(e.currentTarget, () => api('mistakeDel', { id: b.dataset.mdel })); toast('انحذف'); viewMistakes();
  });
  $('#mi_csv').onclick = () => {
    const lines = [['Date', 'Resident', 'Patient', 'Mistake', 'Details', 'Recorded by']].concat(rep.rows.map(r => [r.date, r.resident, r.patient, r.type, r.details, r.by]));
    const csv = '\ufeff' + lines.map(l => l.map(v => '"' + String(v || '').replace(/"/g, '""') + '"').join(',')).join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = 'recording-mistakes-' + todayStr().replace(/\//g, '-') + '.csv'; a.click();
  };
}
/* iPhone users (old iOS especially) keep losing the session: a personal link with the code inside opens the app signed in.
   Opened in Safari and saved with "Add to Home Screen", the icon keeps that link (25/12). */
function viewMyLink() {
  const base = String(window.ENT_URL || '').indexOf('http') === 0 ? window.ENT_URL : location.href.split(/[?#]/)[0];
  const link = base + '?t=' + encodeURIComponent(S.token || '');
  shell('more', `<div class="top"><h1>رابطي الشخصي</h1></div><div class="pad">
    <div class="card" style="padding:14px;line-height:1.9;font-size:14px">
      <b>إذا الآيفون بيطلب الكود كل مرة:</b><br>
      1. امسح أيقونة البرنامج القديمة عن الشاشة الرئيسية، إذا في.<br>
      2. انسخ الرابط تحت، والصقه بـ <b>Safari</b> نفسه (مش جوا الواتساب)، وافتحه.<br>
      3. بيفتح البرنامج بدون كود. اضغط زر المشاركة <b>⬆︎</b> ← <b>"إضافة إلى الشاشة الرئيسية"</b>.<br>
      4. من هلأ افتح البرنامج من هاي الأيقونة بس.</div>
    <div class="card" style="padding:14px"><div class="ltr" id="ml_link" style="font-size:12px;word-break:break-all;user-select:all">${esc(link)}</div>
      <button class="btn b-pri" style="width:100%;margin-top:10px" id="ml_copy">📋 نسخ الرابط</button></div>
    <div class="banner amb" style="font-size:12.5px">الرابط فيه كود دخولك. لا تبعته لحدا، وإذا انبعت بالغلط اطلب من الأدمن كود جديد.</div></div>`);
  $('#ml_copy').onclick = async () => {
    try { await navigator.clipboard.writeText(link); toast('انتسخ الرابط'); }
    catch (e) { const r = document.createRange(); r.selectNodeContents($('#ml_link')); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); try { document.execCommand('copy'); toast('انتسخ الرابط'); } catch (e2) { toast('اضغط مطوّل على الرابط وانسخه', true); } }
  };
}
function viewMore() {
  shell('more', `<div class="top"><h1>المزيد</h1></div><div class="pad">
    ${[['#db', ICON.db, 'الأرشيف والأبحاث', 'بحث، ترتيب، تصنيف، قوائم دراسات، تنزيل Excel'], ['#tasks', ICON.task, 'المهام', 'مهام الاجتماع للمقيمين'], ['#attend', ICON.meet, 'حضور الميتنج', 'مين حضر كل يوم، تعديل، تنزيل Excel و PDF'], ['#admit', ICON.pts, 'دخول جديد', ''],
      ['#mylink', ICON.admin, 'رابطي الشخصي (للآيفون)', 'رابط بيفتح البرنامج بدون كود، للأيقونة على الشاشة الرئيسية'],
      ...(S.me.role === 'admin' ? [['#mistakes', ICON.admin, 'أغلاط التسجيل', 'مين غلط بإيش، للإدارة بس'], ['#admin', ICON.admin, 'الإدارة', 'أكواد الدخول وسجل التعديلات']] : []), ['#logout', ICON.admin, 'تسجيل خروج', S.me.name]]
      .map(([h, i, t, s]) => `<a class="card pc row" href="${h}" style="color:var(--ink)"><span style="color:var(--pri)">${i}</span><div class="grow"><b>${t}</b><div class="mut" style="font-size:12px">${esc(s)}</div></div><span class="mut">${document.documentElement.dir === 'ltr' ? '›' : '‹'}</span></a>`).join('')}
    <div class="card" style="padding:14px"><b>اللغة</b> <span class="mut" style="font-size:12px">· Language</span>${langSwitch()}</div></div>`);
  bindLang();
}

/* ------------------------------------------------------------------ admin */
async function viewAdmin() {
  if (!S.me || S.me.role !== 'admin') { location.hash = '#ward'; return; }
  shell('admin', '<div class="spin"></div>');
  let users, log;
  try { [users, log] = await Promise.all([api('users'), api('log')]); } catch (e) { shell('admin', `<div class="empty">${esc(e.message)}</div>`); return; }
  const roleT = { admin: 'مسؤول', specialist: 'أخصائي', resident: 'مقيم' };
  const html = `<div class="top"><div class="grow"><h1>الإدارة</h1><div class="k">بس أعضاء القسم اللي إلهم كود بيقدروا يدخلوا</div></div><button class="btn sm b-pri" id="u_new">＋ عضو جديد</button></div>
    <div class="pad"><div class="secH"><b>الأعضاء</b><span class="cnt">${users.filter(u => u.active).length} فعّال</span></div>
    <div class="card" style="overflow:hidden">${users.map(u => `<div class="dbrow" style="cursor:default"><div class="av" style="background:${u.active ? '#2563eb' : '#94a3b8'};width:36px;height:36px;font-size:14px">${esc(initial(u.name))}</div>
      <div class="grow"><b>${esc(u.name)}</b> <span class="pill ${u.role === 'admin' ? 'p-red' : u.role === 'specialist' ? 'p-vio' : 'p-blu'}">${roleT[u.role] || u.role}</span>${u.active ? '' : ' <span class="pill p-gry">موقوف</span>'}
      <div class="mut" style="font-size:11.5px">آخر دخول: ${esc(u.lastSeen || '—')}</div></div>
      <button class="btn sm b-soft" data-reset="${u.id}">كود جديد</button>${u.id !== S.me.id ? `<button class="btn sm b-ghost" data-act="${u.id}" data-on="${u.active ? 0 : 1}">${u.active ? 'إيقاف' : 'تفعيل'}</button>` : ''}</div>`).join('')}</div>
    <div class="row" style="margin-top:14px;gap:8px"><button class="btn sm b-ghost" id="u_roll">تشغيل نقل الحالات الآن</button><span class="mut" style="font-size:12px">بيصير لحاله كل يوم اجتماع بعد 9:30</span></div>
    <div class="row" style="margin-top:8px;gap:8px"><button class="btn sm b-ghost" id="u_wafd">مزامنة الوفد الآن</button><span class="mut" style="font-size:12px">من شيت د. زقوت: المواعيد، التأجيل، والحالات المنجزة. بتصير لحالها كل 20 دقيقة</span></div>
    <div class="secH"><b>سجل التعديلات</b><span class="cnt">آخر ${log.length}</span></div>
    <div class="card" style="overflow:hidden">${log.map(l => `<div class="dbrow" style="cursor:default;font-size:12.5px"><div class="grow"><b>${esc(l.user)}</b> · ${esc(l.action)} ${l.patient ? '· ' + esc(l.patient) : ''}<div class="mut ltr" style="font-size:11.5px">${esc(l.details)}</div></div><span class="mut" style="font-size:11px;white-space:nowrap">${esc(l.time)}</span></div>`).join('')}</div></div>`;
  shell('admin', html);
  $('#u_new').onclick = () => modal(`<h2>عضو جديد</h2>${field('الاسم', 'un', { req: true, ph: 'د. ...' })}${field('الصفة', 'ur', { type: 'select', options: [['resident', 'مقيم'], ['specialist', 'أخصائي'], ['admin', 'مسؤول']], value: 'resident' })}
    <div class="foot"><button class="btn b-pri" style="width:100%" id="us">إنشاء كود</button></div>`, () => {
    $('#us').onclick = async e => { if (!needAll([['un', 'اكتب الاسم']])) return; const r = await run(e.currentTarget, () => api('userAdd', { name: val('un'), role: val('ur') })); showCode(val('un'), r.code); };
  });
  document.querySelectorAll('[data-reset]').forEach(b => b.onclick = async () => { if (!confirmInline(b)) return; const u = users.find(x => x.id === b.dataset.reset); const r = await run(b, () => api('userReset', { id: u.id })); showCode(u.name, r.code); });
  document.querySelectorAll('[data-act]').forEach(b => b.onclick = async () => { await run(b, () => api('userActive', { id: b.dataset.act, active: b.dataset.on === '1' })); viewAdmin(); });
  $('#u_wafd').onclick = async e => { const r = await run(e.currentTarget, () => api('syncWafd')); const n = r.admitted.length + r.moved.length + r.waitlist.length + r.done.length;
    toast(n ? [r.admitted.length && 'انضاف للقسم: ' + r.admitted.join('، '), r.moved.length && 'تأجل: ' + r.moved.join('، '), r.waitlist.length && 'قائمة الانتظار: ' + r.waitlist.length, r.done.length && 'منجزة: ' + r.done.length].filter(Boolean).join(' · ') : 'كل إشي مطابق لشيت د. زقوت'); S.ward = null; S.wl = null; };
  $('#u_roll').onclick = async e => { const r = await run(e.currentTarget, () => api('rollover')); toast(r.moved.length ? 'انتقل: ' + r.moved.length : 'ما في حالات للنقل'); S.ward = null; };
}
function showCode(name, code) {
  modal(`<h2>كود ${esc(name)}</h2><div class="mut" style="font-size:12.5px">ابعتله الكود. ما بيظهر مرة تانية (بتقدر تعمل كود جديد بأي وقت).</div>
    <div class="code-show">${esc(code)}</div>
    <div class="two"><button class="btn b-ghost" id="cp">نسخ</button><a class="btn b-grn" target="_blank" href="https://wa.me/?text=${encodeURIComponent('برنامج قسم الأنف والأذن والحنجرة\n' + (window.ENT_URL || (location.origin + location.pathname)) + '\nكود الدخول تبعك: ' + code + '\n(شخصي، ما تشاركه)')}">واتساب</a></div>
    <div class="foot"><button class="btn b-pri" style="width:100%" id="okc">تمام</button></div>`, () => {
    $('#cp').onclick = () => { navigator.clipboard && navigator.clipboard.writeText(code); toast('انسخ'); };
    $('#okc').onclick = () => { closeModal(); viewAdmin(); };
  });
}

/* ------------------------------------------------------------------ router */
function route() {
  document.onkeydown = null;
  if (!S.token) return viewLogin();
  const h = location.hash.replace(/^#/, '') || 'ward';
  const [v, a, b] = h.split('/');
  closeModal();
  if (v === 'ward') return viewWard();
  if (v === 'p') return viewPatient(a, b);
  if (v === 'admit') return viewAdmit();
  if (v === 'meeting') return viewMeeting();
  if (v === 'ops') return viewOps();
  if (v === 'biopsy') return viewBiopsy();
  if (v === 'db') return viewDb();
  if (v === 'tasks') return viewTasks();
  if (v === 'attend') return viewAttend();
  if (v === 'mistakes') return viewMistakes();
  if (v === 'mylink') return viewMyLink();
  if (v === 'admin') return viewAdmin();
  if (v === 'more') return viewMore();
  if (v === 'logout') return logout();
  viewWard();
}
window.addEventListener('hashchange', route);
// keep the ward fresh (sheet edits by others show up)
setInterval(async () => {
  if (!S.token || document.hidden || S.modal) return;
  const h = location.hash || '#ward';
  if (!/^#(ward)?$/.test(h)) return;
  try { await loadWard(true); if (/^#(ward)?$/.test(location.hash || '#ward') && !S.modal && !(document.activeElement && document.activeElement.id === 'wq')) renderWard(); } catch (e) {}
}, 60000);
if (!GAS && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
offBar(); flushQueue();
/* iPhone Safari wipes the storage of the Apps Script frame, so the code was asked on every open (19/12). After login the
   session also goes into the page address (?t=...): bookmarking / "Add to Home Screen" keeps the doctor signed in. */
function pinSession() { try { if (GAS && google.script.history) google.script.history.replace(null, S.token ? { t: S.token } : {}); } catch (e) {} }
if (GAS && google.script.url && !S.token) {
  google.script.url.getLocation(async loc => {
    const t = loc && loc.parameter && loc.parameter.t;
    if (t) { S.token = t; store.setItem('ent_token', t); try { await loadWard(true); } catch (e) {} }
    route();
  });
} else { route(); if (S.token) pinSession(); }
})();

//# sourceURL=app.js