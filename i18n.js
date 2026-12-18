/* =========================================================================
   Drosos / Ahl Masr — whole-app language layer
   One switch drives the entire interface: every screen, label, chart,
   filter, sheet and the report, plus the document direction.
   Arabic is the default. The choice is kept in localStorage and ?lang= wins.
   ========================================================================= */
window.I18N = (function () {
  const KEY = 'drosos.lang';
  const SUPPORTED = ['ar', 'en'];

  const DICT = {
    'doc.title': ['مشروع الناجين من الحروق · لوحة المتابعة', 'Burn Survivors Project · Monitoring Dashboard'],
    'brand.title': ['مشروع إعادة تأهيل الناجين من الحروق', 'Burn Survivors Rehabilitation Project'],
    'brand.sub': ['مؤسسة أهل مصر · بدعم Drosos', 'Ahl Masr Foundation · supported by Drosos'],

    'period.day': ['يومي', 'Daily'],
    'period.week': ['أسبوعي', 'Weekly'],
    'period.month': ['شهري', 'Monthly'],
    'period.quarter': ['ربع', 'Quarter'],
    'period.half': ['نصف', 'Half'],
    'period.year': ['سنة', 'Year'],
    'period.custom': ['مخصص', 'Custom'],
    'nav.prev': ['الفترة السابقة', 'Previous period'],
    'nav.next': ['الفترة التالية', 'Next period'],
    'custom.from': ['من', 'From'],
    'custom.to': ['إلى', 'To'],

    'filters.open': ['الفلاتر', 'Filters'],
    'filters.clear': ['مسح', 'Clear'],

    'dash.trend': ['الحركة عبر الوقت', 'Activity over time'],
    'dash.cat': ['التوزيع حسب فئة المشروع', 'Distribution by project category'],
    'dash.targets': ['المستهدف مقابل المُنفَّذ', 'Target vs delivered'],
    'dash.targetsHint': ['أهداف غير مؤكدة', 'Targets not confirmed'],
    'dash.targetsFoot': [
      'الأهداف المعتمدة: 900 / 900 / 500 / 200. الرقم على كل شريط = ناجون + مرافقون (مثال 380+18) حتى نهاية الفترة المختارة؛ المرافقون محتسبون داخل الهدف ومميّزون في العرض.',
      'Approved targets: 900 / 900 / 500 / 200. Each bar figure is survivors + companions (for example 380+18) up to the end of the selected period; companions count toward the target and are shown separately.'
    ],
    'dash.recordsHint': ['سجلات الحضور', 'Attendance records'],
    'dash.demo': ['الجنس والفئة العمرية', 'Gender and age group'],
    'dash.types': ['أنواع الأنشطة الأكثر تنفيذًا', 'Most frequent activity types'],
    'dash.gov': ['المحافظات', 'Governorates'],
    'dash.health': ['حالة الإدخال', 'Data-entry health'],

    'report.card': ['تقرير جاهز', 'Ready report'],
    'report.cardHint': ['من نفس البيانات والفلاتر', 'From the same data and filters'],
    'report.copy': ['نسخ النص', 'Copy text'],
    'report.print': ['طباعة / PDF', 'Print / PDF'],

    'tab.dash': ['اللوحة', 'Dashboard'],
    'tab.reports': ['التقارير', 'Reports'],
    'tab.indicators': ['المؤشرات', 'Indicators'],

    'sheet.filters': ['الفلاتر', 'Filters'],
    'sheet.done': ['تم', 'Done'],
    'sheet.clearAll': ['مسح الكل', 'Clear all'],
    'sheet.traceTitle': ['من أين جاء الرقم', 'Where the number came from'],
    'sheet.close': ['إغلاق', 'Close'],

    'gate.title': ['متابعة مشروع الناجين من الحروق', 'Burn Survivors Project Monitoring'],
    'gate.sub': ['مؤسسة أهل مصر · بدعم Drosos', 'Ahl Masr Foundation · supported by Drosos'],
    'gate.key': ['مفتاح الدخول', 'Access key'],
    'gate.go': ['دخول', 'Enter'],
    'gate.opening': ['جارٍ الفتح…', 'Opening…'],
    'gate.error': ['المفتاح غير صحيح. جرّب مرة أخرى.', 'Wrong key. Try again.'],
    'gate.foot': ['الدخول بالمفتاح فقط، والبيانات تُقرأ مباشرة من الشيت.', 'Key-only access. The data is read live from the sheet.']
  };

  /* Arabic wording for the methodology lines that ship in indicators.js in English */
  const HOW_AR = {
    'Cannot be derived from the activities data (survey, assessment, income, platform or partnership record). Enter the value':
      'لا يمكن حسابها من بيانات الأنشطة (تحتاج استبيانًا أو تقييمًا أو سجل دخل أو منصة أو سجل شراكة). أدخل القيمة يدويًا',
    'Unique survivors with Group therapy, One-to-One or Monthly support group records (Assessment excluded)':
      'ناجون فريدون لديهم سجلات في الجلسات الجماعية أو الفردية أو مجموعة الدعم الشهرية (باستثناء التقييم)',
    'Distinct therapy groups: GT-1, GT-2 ... plus GT-Parents groups (Session Num / Activity name)':
      'مجموعات علاجية مختلفة: GT-1 وGT-2 … بالإضافة إلى مجموعات GT-Parents (من رقم الجلسة / اسم النشاط)',
    'Unique survivors with One-to-One records (type One-to-One, includes follow-up sessions)':
      'ناجون فريدون لديهم سجلات جلسات فردية (النوع: فردية، وتشمل جلسات المتابعة)',
    'Unique survivors with Group therapy records': 'ناجون فريدون لديهم سجلات جلسات جماعية',
    'Count of One-to-One records (one record = one session attended)':
      'عدد سجلات الجلسات الفردية (كل سجل = جلسة حضور واحدة)',
    'Family-member attendance records (Type = Accompanying person) in ER1 activities and family types. Families are not uniquely identifiable in the data':
      'سجلات حضور أفراد الأسرة (النوع: مرافق) في أنشطة ER1 والأنشطة الأسرية. لا يمكن تمييز الأسر بشكل فريد في البيانات',
    'No distribution log in the data. Enter materials distributed':
      'لا يوجد سجل توزيع في البيانات. أدخل عدد المواد الموزَّعة',
    'Distinct activities under type: Conduct awareness sessions in schools and universities':
      'أنشطة مختلفة من نوع: جلسات توعية بالمدارس والجامعات',
    'Distinct activities under type: Organize corporate inclusion programs':
      'أنشطة مختلفة من نوع: برامج دمج بالشركات',
    'Unique people (survivors) with records under awareness types and Events. Note: the coding course is currently coded under Develop and distribute awareness materials':
      'أشخاص (ناجون) فريدون لديهم سجلات في أنشطة التوعية والفعاليات. ملاحظة: دورة البرمجة مسجّلة حاليًا تحت «مواد توعوية»',
    'Distinct activities under Monthly support group / Establish support group sessions':
      'أنشطة مختلفة تحت: مجموعة الدعم الشهرية / إنشاء جلسات مجموعات الدعم',
    'Unique survivors under Monthly support group / Establish support group sessions':
      'ناجون فريدون تحت: مجموعة الدعم الشهرية / إنشاء جلسات مجموعات الدعم',
    'Distinct activities under type: Peer-to-Peer Mentorship': 'أنشطة مختلفة من نوع: إرشاد الأقران',
    'Distinct activities under type: Monthly resilience workshops': 'أنشطة مختلفة من نوع: ورش المرونة النفسية الشهرية',
    'Distinct activities under type: Trips': 'أنشطة مختلفة من نوع: الرحلات',
    'Distinct activities under type: Camps': 'أنشطة مختلفة من نوع: المعسكرات',
    'Distinct activities under Events, Social gathering, Social Reintegration Activity, Recreational and cultural activities':
      'أنشطة مختلفة تحت: الفعاليات، اللقاءات الاجتماعية، أنشطة الإدماج الاجتماعي، الأنشطة الترفيهية والثقافية',
    'Unique survivors under Trips, Camps, Events, Social gathering, Social Reintegration, Recreational activities':
      'ناجون فريدون تحت: الرحلات، المعسكرات، الفعاليات، اللقاءات الاجتماعية، الإدماج الاجتماعي، الأنشطة الترفيهية',
    'Family-member attendance records (Accompanying person) under the same types':
      'سجلات حضور أفراد الأسرة (مرافق) تحت نفس الأنواع',
    'Unique survivors with any ER6 Skills Development record': 'ناجون فريدون لديهم أي سجل في ER6 تنمية المهارات',
    'Distinct programs/workshops in ER6 (course name without session number)':
      'برامج وورش مختلفة في ER6 (اسم الدورة دون رقم الجلسة)',
    'Unique participants in Career Readiness Camps, Employability skills training, Other Professional trainings (completion is not recorded, so this is participation)':
      'مشاركون فريدون في معسكرات التأهيل المهني وتدريب مهارات التوظيف والتدريبات المهنية الأخرى (الإتمام غير مسجَّل، فالرقم يعبّر عن المشاركة)',
    'Unique survivors under Vocational Training': 'ناجون فريدون تحت: التدريب المهني',
    'Unique participants under Digital Literacy (completion is not recorded). The coding course is now coded under ER4,5 so it is not counted here':
      'مشاركون فريدون تحت: محو الأمية الرقمية (الإتمام غير مسجَّل). دورة البرمجة مسجّلة الآن تحت ER4,5 لذلك لا تُحتسب هنا',
    'Unique survivors under Job Placement': 'ناجون فريدون تحت: التوظيف',
    'Unique survivors under Job interviews': 'ناجون فريدون تحت: مقابلات العمل',
    'Unique survivors under Entrepreneurship Training': 'ناجون فريدون تحت: تدريب ريادة الأعمال',
    'Completion is not recorded in the data. Enter completers': 'الإتمام غير مسجَّل في البيانات. أدخل عدد المتمّمين',
    'Unique survivors under Business plan submission': 'ناجون فريدون تحت: تقديم خطط الأعمال'
  };

  function readParam() {
    try {
      const q = new URLSearchParams(location.search).get('lang');
      if (q) return q;
      const h = (location.hash || '').replace(/^#/, '');
      const hm = h.match(/(?:^|&)lang=([A-Za-z-]+)/);
      if (hm) return hm[1];
    } catch (e) {}
    return null;
  }

  function normalize(v) {
    if (!v) return null;
    const s = String(v).toLowerCase();
    if (s.indexOf('en') === 0) return 'en';
    if (s.indexOf('ar') === 0) return 'ar';
    return null;
  }

  function readStored() {
    try { return normalize(localStorage.getItem(KEY)); } catch (e) { return null; }
  }

  let current = normalize(readParam()) || readStored() || 'ar';

  function t(key, lang) {
    const row = DICT[key];
    if (!row) return '';
    return (lang || current) === 'en' ? row[1] : row[0];
  }

  function isEn() { return current === 'en'; }
  function lang() { return current; }
  function dir() { return isEn() ? 'ltr' : 'rtl'; }
  function howAr(s) { return HOW_AR[s] || s; }

  function applyStatic() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const v = t(el.dataset.i18n);
      if (v) el.textContent = v;
    });
    document.querySelectorAll('[data-i18n-ph]').forEach(el => {
      const v = t(el.dataset.i18nPh);
      if (v) el.setAttribute('placeholder', v);
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(el => {
      const v = t(el.dataset.i18nAria);
      if (v) el.setAttribute('aria-label', v);
    });
    document.querySelectorAll('[data-lang-btn]').forEach(b => {
      b.classList.toggle('on', b.dataset.langBtn === current);
    });
    document.title = t('doc.title');
    const mt = document.querySelector('meta[name="apple-mobile-web-app-title"]');
    if (mt) mt.setAttribute('content', isEn() ? 'Project' : 'المشروع');
  }

  function apply() {
    document.documentElement.lang = current;
    document.documentElement.dir = dir();
    applyStatic();
  }

  function setLang(l) {
    const next = normalize(l) || 'ar';
    const changed = next !== current;
    current = next;
    try { localStorage.setItem(KEY, current); } catch (e) {}
    apply();
    if (!changed) return;
    document.dispatchEvent(new CustomEvent('drosos:lang', { detail: { lang: current } }));
  }

  function wire() {
    document.querySelectorAll('[data-lang-btn]').forEach(b => {
      b.onclick = () => setLang(b.dataset.langBtn);
    });
    apply();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', wire);
  } else {
    wire();
  }

  return { t, lang, dir, isEn, setLang, apply, howAr, KEY, normalize };
})();
