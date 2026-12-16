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
  'من القائمة المعتمدة (ICD-10 / ICD-9)': 'from the approved list (ICD-10 / ICD-9)',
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
