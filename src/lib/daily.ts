/**
 * Daily development ("يوميات التطوير") — a short, bilingual (EN/AR) micro-lesson
 * delivered to each employee every day, tailored to their company's field:
 * contracting, engineering consultancy, or logistics (with a general pool that
 * applies to everyone).
 *
 * Pure and deterministic: the "tip of the day" is chosen by the calendar day so
 * everyone in the same field sees the same item each day, and it rotates daily.
 * No DB or network here — the page/dashboard read `pickDailyTip` directly, and
 * a tiny `DailyCompletion` table (see schema) records a per-employee streak.
 */

export type DailyTrack = "construction" | "engineering" | "logistics" | "general";

export interface DailyCheckOption {
  text: string;
  textAr: string;
  correct?: boolean;
}

export interface DailyCheck {
  question: string;
  questionAr: string;
  options: DailyCheckOption[];
}

export interface DailyTip {
  /** Stable unique id. */
  id: string;
  track: DailyTrack;
  title: string;
  titleAr: string;
  /** 2–3 short sentences (Markdown allowed). */
  body: string;
  bodyAr: string;
  takeaway: string;
  takeawayAr: string;
  /** A one-question self-check. */
  check: DailyCheck;
}

/** Map a department's training-track category to a daily field. */
export function trackForCategory(category: string | null | undefined): DailyTrack {
  switch (category) {
    case "Construction & Contracting":
      return "construction";
    case "Engineering & Design":
      return "engineering";
    case "Logistics & Transportation":
      return "logistics";
    default:
      return "general";
  }
}

export const DAILY_TRACK_LABELS: Record<DailyTrack, { en: string; ar: string }> = {
  construction: { en: "Contracting", ar: "المقاولات" },
  engineering: { en: "Engineering consultancy", ar: "الاستشارات الهندسية" },
  logistics: { en: "Logistics", ar: "الخدمات اللوجستية" },
  general: { en: "Professional", ar: "عام" },
};

// ---------------------------------------------------------------------------
// Content
// ---------------------------------------------------------------------------

export const DAILY_TIPS: DailyTip[] = [
  // ===== CONSTRUCTION & CONTRACTING =======================================
  {
    id: "con-permit",
    track: "construction",
    title: "No permit, no work",
    titleAr: "لا تصريح، لا عمل",
    body: "High-risk tasks — hot work, confined spaces, excavation, work at height — must have an approved **permit-to-work** confirming the hazards are controlled *before* anyone starts.",
    bodyAr: "الأعمال عالية الخطورة — العمل الساخن والأماكن المحصورة والحفر والعمل على ارتفاع — يجب أن يكون لها **تصريح عمل** معتمد يؤكّد ضبط المخاطر *قبل* أن يبدأ أحد.",
    takeaway: "Before a high-risk task, ask: is there a valid permit?",
    takeawayAr: "قبل أي مهمة عالية الخطورة اسأل: هل يوجد تصريح ساري؟",
    check: {
      question: "Which task needs a permit-to-work?",
      questionAr: "أي مهمة تحتاج تصريح عمل؟",
      options: [
        { text: "Excavation near buried services", textAr: "الحفر قرب الخدمات المدفونة", correct: true },
        { text: "Reading a drawing in the office", textAr: "قراءة مخطط في المكتب" },
        { text: "Attending a progress meeting", textAr: "حضور اجتماع متابعة" },
      ],
    },
  },
  {
    id: "con-rfi",
    track: "construction",
    title: "Inspect before you cover",
    titleAr: "افحص قبل التغطية",
    body: "Raise a **Request for Inspection (RFI)** so work (rebar, waterproofing) is approved *before* it is covered up. A defect found early costs little; found after handover it is expensive.",
    bodyAr: "ارفع **طلب فحص (RFI)** ليُعتمَد العمل (التسليح، العزل) *قبل* تغطيته. العيب المكتشَف مبكرًا يكلّف قليلًا؛ وبعد التسليم يكون مكلفًا.",
    takeaway: "Get critical work inspected before it disappears under the next layer.",
    takeawayAr: "افحص الأعمال الحرجة قبل أن تختفي تحت الطبقة التالية.",
    check: {
      question: "When should an RFI be raised?",
      questionAr: "متى يُرفع طلب الفحص؟",
      options: [
        { text: "Before the work is covered up", textAr: "قبل تغطية العمل", correct: true },
        { text: "Only after handover", textAr: "بعد التسليم فقط" },
        { text: "At the end of the project", textAr: "في نهاية المشروع" },
      ],
    },
  },
  {
    id: "con-variation",
    track: "construction",
    title: "Price the change before you build it",
    titleAr: "سعّر التغيير قبل تنفيذه",
    body: "A **variation** (instructed change to scope) should be valued and agreed *before* the work is done. Unpriced variations are how contractors end up funding projects from their own pocket.",
    bodyAr: "**التغيير** (تعديل مُوجَّه للنطاق) يجب تقييمه والاتفاق عليه *قبل* التنفيذ. فالتغييرات غير المسعّرة هي كيف يموّل المقاولون المشاريع من جيوبهم.",
    takeaway: "No approved variation? Flag it before doing the extra work.",
    takeawayAr: "لا تغيير معتمد؟ نبّه قبل تنفيذ العمل الإضافي.",
    check: {
      question: "A variation should ideally be agreed:",
      questionAr: "يُفضَّل الاتفاق على التغيير:",
      options: [
        { text: "Before the extra work is done", textAr: "قبل تنفيذ العمل الإضافي", correct: true },
        { text: "After the final invoice", textAr: "بعد الفاتورة النهائية" },
        { text: "Never — just absorb it", textAr: "أبدًا — فقط تحمّله" },
      ],
    },
  },
  {
    id: "con-critical-path",
    track: "construction",
    title: "Protect the critical path",
    titleAr: "احمِ المسار الحرج",
    body: "The **critical path** is the longest chain of dependent activities; a day lost here is a day lost on the whole project. Watch it weekly and raise early warnings the moment it is threatened.",
    bodyAr: "**المسار الحرج** هو أطول سلسلة أنشطة مترابطة؛ ويومٌ يُفقَد فيه يومٌ يُفقَد من المشروع كله. راقبه أسبوعيًا وأطلِق إنذارًا مبكرًا فور تهديده.",
    takeaway: "Know which activities are on the critical path — protect those first.",
    takeawayAr: "اعرف الأنشطة على المسار الحرج — واحمِها أولًا.",
    check: {
      question: "A delay on the critical path delays:",
      questionAr: "التأخير على المسار الحرج يؤخّر:",
      options: [
        { text: "The whole project", textAr: "المشروع كله", correct: true },
        { text: "Nothing at all", textAr: "لا شيء إطلاقًا" },
        { text: "Only the site office", textAr: "مكتب الموقع فقط" },
      ],
    },
  },
  {
    id: "con-5s-housekeeping",
    track: "construction",
    title: "A tidy site is a safe, fast site",
    titleAr: "الموقع المرتّب موقع آمن وسريع",
    body: "Clear access routes, materials stored in marked areas, and spills cleaned immediately cut trips, falls and search time. Housekeeping is not cosmetic — it is productivity and safety.",
    bodyAr: "مسارات وصول خالية، ومواد مخزّنة في مناطق مُعلَّمة، وتنظيف فوري للانسكاب — تقلّل التعثّر والسقوط ووقت البحث. الترتيب ليس شكليًا — بل إنتاجية وسلامة.",
    takeaway: "Leave your work area cleaner than you found it.",
    takeawayAr: "اترك منطقة عملك أنظف مما وجدتها.",
    check: {
      question: "Good site housekeeping mainly reduces:",
      questionAr: "ترتيب الموقع الجيد يقلّل أساسًا:",
      options: [
        { text: "Trips, falls and wasted search time", textAr: "التعثّر والسقوط ووقت البحث الضائع", correct: true },
        { text: "The need for drawings", textAr: "الحاجة للمخططات" },
        { text: "The project budget approval", textAr: "اعتماد ميزانية المشروع" },
      ],
    },
  },
  {
    id: "con-near-miss",
    track: "construction",
    title: "Report the near-miss",
    titleAr: "أبلِغ عن الحادث الوشيك",
    body: "A **near-miss** is a free warning — an event that could have hurt someone but didn't. Reporting it and fixing the cause prevents the next real injury. A hidden near-miss is an accident waiting to happen.",
    bodyAr: "**الحادث الوشيك** تحذير مجاني — حدث كاد يؤذي أحدًا لكنه لم يفعل. والإبلاغ عنه ومعالجة سببه يمنعان الإصابة الحقيقية التالية. والحادث الوشيك المخفيّ حادث ينتظر الوقوع.",
    takeaway: "Saw something that nearly went wrong? Report it today.",
    takeawayAr: "رأيت ما كاد يسوء؟ أبلِغ عنه اليوم.",
    check: {
      question: "Why report a near-miss that caused no injury?",
      questionAr: "لماذا الإبلاغ عن حادث وشيك لم يسبّب إصابة؟",
      options: [
        { text: "To fix the hazard and prevent a real injury next time", textAr: "لمعالجة الخطر ومنع إصابة حقيقية لاحقًا", correct: true },
        { text: "To punish a worker", textAr: "لمعاقبة عامل" },
        { text: "There is no reason", textAr: "لا سبب" },
      ],
    },
  },

  // ===== ENGINEERING CONSULTANCY ==========================================
  {
    id: "eng-check",
    track: "engineering",
    title: "The author is never the checker",
    titleAr: "المؤلّف ليس المدقّق أبدًا",
    body: "Every design must be checked by a *different* engineer. We are too close to our own assumptions to catch our own errors reliably. Independent checking is a safeguard, not a personal insult.",
    bodyAr: "كل تصميم يجب أن يدقّقه مهندس *آخر*. فنحن أقرب من أن نكتشف أخطاء افتراضاتنا بموثوقية. والتدقيق المستقل ضمانة لا إهانة شخصية.",
    takeaway: "Get a peer to check your design before it is issued.",
    takeawayAr: "اجعل زميلًا يدقّق تصميمك قبل إصداره.",
    check: {
      question: "Independent checking means:",
      questionAr: "التدقيق المستقل يعني:",
      options: [
        { text: "A different engineer verifies the design", textAr: "مهندس مختلف يتحقّق من التصميم", correct: true },
        { text: "The author checks it twice", textAr: "يدقّقه المؤلّف مرتين" },
        { text: "The client approves the budget", textAr: "يعتمد العميل الميزانية" },
      ],
    },
  },
  {
    id: "eng-codes",
    track: "engineering",
    title: "Design to the code, not to taste",
    titleAr: "صمّم وفق الكود لا الذوق",
    body: "Codes and standards (e.g. the **Saudi Building Code**) encode hard-won safety lessons. An elegant design that ignores the applicable code or the client's brief is a failed design.",
    bodyAr: "الأكواد والمعايير (مثل **كود البناء السعودي**) تختزن دروس سلامة مكلفة. والتصميم الأنيق الذي يتجاهل الكود المعمول به أو متطلبات العميل تصميم فاشل.",
    takeaway: "Cite the code clause your design relies on.",
    takeawayAr: "استشهد ببند الكود الذي يستند إليه تصميمك.",
    check: {
      question: "Codes and standards mainly exist to:",
      questionAr: "الأكواد والمعايير موجودة أساسًا لـ:",
      options: [
        { text: "Encode required safety and performance standards", textAr: "تقنين معايير السلامة والأداء المطلوبة", correct: true },
        { text: "Set the engineer's salary", textAr: "تحديد راتب المهندس" },
        { text: "Decide the render colour", textAr: "تحديد لون الإخراج" },
      ],
    },
  },
  {
    id: "eng-factor-safety",
    track: "engineering",
    title: "The factor of safety is the margin",
    titleAr: "معامل الأمان هو الهامش",
    body: "We design capacity above the expected load on purpose, to cover real uncertainty — variable materials, heavier-than-expected loads, construction tolerances. Safety factors are not waste; they are the margin between standing up and falling down.",
    bodyAr: "نصمّم السعة فوق الحمل المتوقَّع عمدًا لتغطية عدم اليقين — تباين المواد وأحمال أثقل من المتوقَّع وتفاوتات التنفيذ. معاملات الأمان ليست هدرًا؛ بل الهامش بين الصمود والانهيار.",
    takeaway: "Never quietly erode a safety margin to make numbers work.",
    takeawayAr: "لا تقلّص هامش أمان بصمت لتتوافق الأرقام.",
    check: {
      question: "A factor of safety covers:",
      questionAr: "معامل الأمان يغطّي:",
      options: [
        { text: "Real-world uncertainty in loads and materials", textAr: "عدم اليقين الواقعي في الأحمال والمواد", correct: true },
        { text: "The project's profit", textAr: "ربح المشروع" },
        { text: "The drawing's file size", textAr: "حجم ملف المخطط" },
      ],
    },
  },
  {
    id: "eng-clash",
    track: "engineering",
    title: "Resolve the clash in the model",
    titleAr: "حُلّ التعارض في النموذج",
    body: "A **clash** — two elements in the same space, like a duct through a beam — costs minutes to fix in a BIM model and days to fix on site. Coordinate in the model, not in concrete.",
    bodyAr: "**التعارض** — عنصران في الحيّز نفسه، كمجرى يخترق جسرًا — يكلّف دقائق في نموذج BIM وأيامًا في الموقع. نسّق في النموذج لا في الخرسانة.",
    takeaway: "Run clash detection before drawings go to site.",
    takeawayAr: "شغّل كشف التعارضات قبل إرسال المخططات للموقع.",
    check: {
      question: "The cheapest place to catch a clash is:",
      questionAr: "أرخص مكان لاكتشاف التعارض هو:",
      options: [
        { text: "In the model, before site", textAr: "في النموذج، قبل الموقع", correct: true },
        { text: "After it is built", textAr: "بعد تنفيذه" },
        { text: "During the warranty period", textAr: "خلال فترة الضمان" },
      ],
    },
  },
  {
    id: "eng-revision",
    track: "engineering",
    title: "Control the revision",
    titleAr: "اضبط التعديل",
    body: "When a requirement changes, update the design basis, re-check the affected calculations, and **re-issue with a clear revision**. Superseded drawings must be withdrawn so nobody builds from an old copy.",
    bodyAr: "عند تغيّر أي متطلب، حدّث أساس التصميم، وأعِد تدقيق الحسابات المتأثّرة، و**أعِد الإصدار بترقيم تعديل واضح**. والمخططات المُلغاة تُسحَب كي لا يبني أحد من نسخة قديمة.",
    takeaway: "Make sure the site is building from the latest revision.",
    takeawayAr: "تأكّد أن الموقع ينفّذ من أحدث تعديل.",
    check: {
      question: "Uncontrolled drawing revisions risk:",
      questionAr: "التعديلات غير المنضبطة للمخططات تخاطر بـ:",
      options: [
        { text: "Someone building from an outdated drawing", textAr: "بناء أحدهم من مخطط قديم", correct: true },
        { text: "Faster delivery", textAr: "تسليم أسرع" },
        { text: "Lower material cost", textAr: "تكلفة مواد أقل" },
      ],
    },
  },
  {
    id: "eng-ethics",
    track: "engineering",
    title: "Public safety comes first",
    titleAr: "سلامة الجمهور أولًا",
    body: "An engineer's first duty is the safety and welfare of the public — above schedule or cost. You may be overruled on time or money, but never on safety; if pressured to cut a safety margin, escalate in writing.",
    bodyAr: "الواجب الأول للمهندس هو سلامة الجمهور ورفاهه — فوق الجدول أو التكلفة. قد يُتجاوَز رأيك في الوقت أو المال، لكن ليس في السلامة؛ وإن ضُغِط عليك لخفض هامش أمان فصعّد الأمر كتابةً.",
    takeaway: "If it isn't safe, say so — in writing.",
    takeawayAr: "إن لم يكن آمنًا فقل ذلك — كتابةً.",
    check: {
      question: "An engineer's first professional duty is to:",
      questionAr: "الواجب المهني الأول للمهندس هو:",
      options: [
        { text: "The safety and welfare of the public", textAr: "سلامة الجمهور ورفاهه", correct: true },
        { text: "Finishing early at any cost", textAr: "الإنهاء مبكرًا بأي ثمن" },
        { text: "Using the newest software", textAr: "استخدام أحدث برنامج" },
      ],
    },
  },

  // ===== LOGISTICS ========================================================
  {
    id: "log-otif",
    track: "logistics",
    title: "On-time AND in-full",
    titleAr: "في الوقت وبالكامل",
    body: "**OTIF** means delivered on time *and* complete and undamaged. On-time-but-wrong is still a failed delivery. It is the one service number the customer actually feels.",
    bodyAr: "**OTIF** تعني التسليم في الوقت *و* كاملًا وسليمًا. والتسليم في الوقت لكنه خاطئ يظل تسليمًا فاشلًا. وهو مقياس الخدمة الوحيد الذي يشعر به العميل فعلًا.",
    takeaway: "Check the order is complete and undamaged, not just on time.",
    takeawayAr: "تأكّد أن الطلب كامل وسليم لا في الوقت فقط.",
    check: {
      question: "OTIF requires a delivery to be:",
      questionAr: "يتطلّب OTIF أن يكون التسليم:",
      options: [
        { text: "On time, complete and undamaged", textAr: "في الوقت وكاملًا وسليمًا", correct: true },
        { text: "On time only", textAr: "في الوقت فقط" },
        { text: "Cheapest only", textAr: "الأرخص فقط" },
      ],
    },
  },
  {
    id: "log-cycle-count",
    track: "logistics",
    title: "Count a little, often",
    titleAr: "عُدّ قليلًا وبانتظام",
    body: "**Cycle counting** — regularly counting a subset of stock — keeps inventory accurate without a disruptive annual count. If the system says 100 and the shelf has 90, every plan built on that number is wrong.",
    bodyAr: "**الجرد الدوري** — عدّ مجموعة فرعية من المخزون بانتظام — يبقي المخزون دقيقًا دون جرد سنوي معطِّل. فإذا قال النظام ١٠٠ وعلى الرف ٩٠، فكل خطة مبنية على ذلك الرقم خاطئة.",
    takeaway: "Accurate stock beats a big year-end scramble.",
    takeawayAr: "المخزون الدقيق خير من فوضى نهاية العام.",
    check: {
      question: "Cycle counting is:",
      questionAr: "الجرد الدوري هو:",
      options: [
        { text: "Counting a subset of stock regularly", textAr: "عدّ مجموعة فرعية بانتظام", correct: true },
        { text: "Counting everything once a year only", textAr: "عدّ كل شيء مرة سنويًا فقط" },
        { text: "Never counting", textAr: "عدم العدّ أبدًا" },
      ],
    },
  },
  {
    id: "log-incoterms",
    track: "logistics",
    title: "Agree the Incoterm in writing",
    titleAr: "اتّفق على إنكوترمز كتابةً",
    body: "**Incoterms** define exactly where the seller's responsibility ends and the buyer's begins — cost, risk and insurance. Most freight disputes are really arguments about who owned the risk when something went wrong.",
    bodyAr: "**إنكوترمز** تحدّد أين تنتهي مسؤولية البائع وأين تبدأ مسؤولية المشتري — التكلفة والمخاطرة والتأمين. ومعظم نزاعات الشحن خلاف حول من كان يملك المخاطرة عند حدوث الخطأ.",
    takeaway: "Confirm the Incoterm before the shipment moves.",
    takeawayAr: "أكّد شرط إنكوترمز قبل تحرّك الشحنة.",
    check: {
      question: "Incoterms mainly define:",
      questionAr: "تحدّد إنكوترمز أساسًا:",
      options: [
        { text: "Where seller risk/cost ends and buyer's begins", textAr: "أين تنتهي مخاطرة/تكلفة البائع وتبدأ المشتري", correct: true },
        { text: "The truck's colour", textAr: "لون الشاحنة" },
        { text: "The driver's salary", textAr: "راتب السائق" },
      ],
    },
  },
  {
    id: "log-customs-docs",
    track: "logistics",
    title: "Customs delays are usually document delays",
    titleAr: "تأخيرات الجمارك غالبًا تأخيرات مستندات",
    body: "Clearance through **FASAH** stalls on wrong HS codes or missing approvals (e.g. SFDA, SABER) — not on the customs process itself. Prepare documents before arrival so clearance starts immediately and you avoid demurrage.",
    bodyAr: "يتعثّر التخليص عبر **فسح** بسبب رموز HS الخاطئة أو نقص الاعتمادات (مثل الغذاء والدواء وسابر) — لا بسبب عملية الجمارك ذاتها. جهّز المستندات قبل الوصول ليبدأ التخليص فورًا وتتفادى أرضيات التأخير.",
    takeaway: "Get the HS code and approvals right before the goods arrive.",
    takeawayAr: "اضبط رمز HS والاعتمادات قبل وصول البضائع.",
    check: {
      question: "The most common cause of customs delay is:",
      questionAr: "أكثر أسباب تأخير الجمارك شيوعًا:",
      options: [
        { text: "Incorrect declarations or missing documents", textAr: "إقرارات خاطئة أو مستندات ناقصة", correct: true },
        { text: "Using the FASAH platform", textAr: "استخدام منصّة فسح" },
        { text: "Paying VAT on import", textAr: "سداد الضريبة عند الاستيراد" },
      ],
    },
  },
  {
    id: "log-consolidate",
    track: "logistics",
    title: "Fill the vehicle, cut the cost",
    titleAr: "املأ المركبة واخفض التكلفة",
    body: "**Consolidating** loads and minimizing empty running lowers cost per delivery. The return leg still burns fuel and hours — plan routes that don't travel empty.",
    bodyAr: "**دمج** الأحمال وتقليل التشغيل الفارغ يخفض التكلفة لكل تسليم. فرحلة العودة تظل تستهلك وقودًا وساعات — خطّط مسارات لا تسير فارغة.",
    takeaway: "Before dispatch, ask: can this trip carry more or backhaul?",
    takeawayAr: "قبل الإرسال اسأل: هل يمكن لهذه الرحلة حمل المزيد أو حمولة عودة؟",
    check: {
      question: "Minimizing empty running mainly:",
      questionAr: "تقليل التشغيل الفارغ أساسًا:",
      options: [
        { text: "Lowers cost per delivery", textAr: "يخفض التكلفة لكل تسليم", correct: true },
        { text: "Raises fuel use", textAr: "يرفع استهلاك الوقود" },
        { text: "Has no effect", textAr: "بلا أثر" },
      ],
    },
  },
  {
    id: "log-cold-chain",
    track: "logistics",
    title: "The cold chain breaks at the weakest link",
    titleAr: "سلسلة التبريد تنكسر عند أضعف حلقة",
    body: "Temperature-sensitive goods must stay in range from origin to delivery — storage, loading, transit and last mile. One unmonitored hour on a hot loading bay can spoil a whole shipment. Pre-cool, and prove it with a continuous record.",
    bodyAr: "البضائع الحسّاسة للحرارة يجب أن تبقى ضمن النطاق من المصدر حتى التسليم — تخزينًا وتحميلًا ونقلًا وميلًا أخيرًا. وساعة غير مراقَبة على رصيف حار قد تُفسد شحنة كاملة. برّد مسبقًا وأثبِت بسجل مستمر.",
    takeaway: "Don't break the chain at loading — pre-cool and log the temperature.",
    takeawayAr: "لا تكسر السلسلة عند التحميل — برّد مسبقًا وسجّل الحرارة.",
    check: {
      question: "A 'broken cold chain' means:",
      questionAr: "'سلسلة تبريد مكسورة' تعني:",
      options: [
        { text: "Temperature left the required range at some point", textAr: "خروج الحرارة عن النطاق المطلوب في مرحلة ما", correct: true },
        { text: "A late invoice", textAr: "فاتورة متأخرة" },
        { text: "A flat tyre", textAr: "إطار مثقوب" },
      ],
    },
  },

  // ===== GENERAL (applies to everyone) ====================================
  {
    id: "gen-email",
    track: "general",
    title: "Lead with the point",
    titleAr: "ابدأ بالخلاصة",
    body: "In a work message, put the ask or conclusion first, then the details. Name the action and the deadline explicitly. A clear subject and a clear ask save a dozen follow-up replies.",
    bodyAr: "في رسالة العمل، ضع الطلب أو الخلاصة أولًا ثم التفاصيل. وحدّد الإجراء والموعد صراحةً. فعنوان واضح وطلب واضح يوفّران عشرات الردود.",
    takeaway: "Before sending, ask: is the action and deadline obvious?",
    takeawayAr: "قبل الإرسال اسأل: هل الإجراء والموعد واضحان؟",
    check: {
      question: "A good work email should:",
      questionAr: "ينبغي للبريد المهني الجيد أن:",
      options: [
        { text: "Lead with the point and name the action/deadline", textAr: "يبدأ بالخلاصة ويحدّد الإجراء/الموعد", correct: true },
        { text: "Hide the request at the end", textAr: "يخفي الطلب في النهاية" },
        { text: "Cover five unrelated topics", textAr: "يغطّي خمسة مواضيع غير مرتبطة" },
      ],
    },
  },
  {
    id: "gen-feedback",
    track: "general",
    title: "Feedback is about behaviour, not personality",
    titleAr: "الملاحظات عن السلوك لا الشخصية",
    body: "Good feedback is specific, timely, and describes the behaviour you saw and its impact — not a judgement of the person. Recognize what works too; people repeat what gets noticed.",
    bodyAr: "الملاحظة الجيدة محدّدة وفي وقتها وتصف السلوك الذي رأيته وأثره — لا حكمًا على الشخص. وأقرّ بما ينجح أيضًا؛ فالناس يكرّرون ما يُلاحَظ.",
    takeaway: "Describe the behaviour and its impact — then agree a next step.",
    takeawayAr: "صِف السلوك وأثره — ثم اتّفق على خطوة تالية.",
    check: {
      question: "Good feedback focuses on:",
      questionAr: "الملاحظة الجيدة تركّز على:",
      options: [
        { text: "Specific behaviour and its impact", textAr: "سلوك محدّد وأثره", correct: true },
        { text: "The person's character", textAr: "شخصية الفرد" },
        { text: "Vague, delayed comments", textAr: "تعليقات غامضة ومتأخرة" },
      ],
    },
  },
  {
    id: "gen-meeting",
    track: "general",
    title: "No agenda, no actions, no meeting",
    titleAr: "لا جدول ولا إجراءات ولا اجتماع",
    body: "A useful meeting has a purpose, the right people, and ends with actions — who does what by when. If there is no decision to make, an email may do the job.",
    bodyAr: "الاجتماع المفيد له غرض وأشخاص مناسبون وينتهي بإجراءات — من يفعل ماذا ومتى. وإن لم يكن هناك قرار يُتّخذ، فقد يكفي بريد.",
    takeaway: "End every meeting with clear owners and deadlines.",
    takeawayAr: "اختِم كل اجتماع بمسؤولين ومواعيد واضحة.",
    check: {
      question: "A productive meeting ends with:",
      questionAr: "الاجتماع المنتِج ينتهي بـ:",
      options: [
        { text: "Clear actions: who does what by when", textAr: "إجراءات واضحة: من يفعل ماذا ومتى", correct: true },
        { text: "No notes at all", textAr: "لا تدوين إطلاقًا" },
        { text: "As many attendees as possible", textAr: "أكبر عدد من الحضور" },
      ],
    },
  },
  {
    id: "gen-root-cause",
    track: "general",
    title: "Fix the cause, not the symptom",
    titleAr: "عالِج السبب لا العرَض",
    body: "When the same problem keeps coming back, you treated the symptom. Ask 'why' a few times to find the real cause, then change the process — not just patch today's instance.",
    bodyAr: "حين تعود المشكلة نفسها مرارًا، تكون قد عالجت العرَض. اسأل 'لماذا' عدة مرات لإيجاد السبب الحقيقي ثم غيّر العملية — لا أن ترقّع حالة اليوم فقط.",
    takeaway: "Recurring issue? Ask 'why' until you reach the real cause.",
    takeawayAr: "مشكلة متكرّرة؟ اسأل 'لماذا' حتى تصل للسبب الحقيقي.",
    check: {
      question: "A problem that keeps recurring usually means:",
      questionAr: "المشكلة التي تتكرّر عادةً تعني:",
      options: [
        { text: "Only the symptom was treated, not the root cause", textAr: "عولج العرَض فقط لا السبب الجذري", correct: true },
        { text: "It is unsolvable", textAr: "أنها غير قابلة للحل" },
        { text: "It should be ignored", textAr: "أنه ينبغي تجاهلها" },
      ],
    },
  },
  {
    id: "gen-ppe",
    track: "general",
    title: "PPE is the last line, not the plan",
    titleAr: "معدّات الوقاية خط أخير لا خطة",
    body: "Always eliminate or control a hazard first; personal protective equipment protects one person only if everything else fails. Use it correctly and in good condition — but fix the hazard, don't rely on the helmet.",
    bodyAr: "أزِل الخطر أو اضبطه أولًا دائمًا؛ فمعدّات الوقاية الشخصية تحمي شخصًا واحدًا فقط إن فشل كل شيء آخر. استخدمها بشكل صحيح وبحالة جيدة — لكن عالِج الخطر ولا تعتمد على الخوذة.",
    takeaway: "Control the hazard first; wear PPE as the backup.",
    takeawayAr: "اضبط الخطر أولًا؛ والبس معدّات الوقاية كاحتياط.",
    check: {
      question: "In the hierarchy of control, PPE is:",
      questionAr: "في هرم التحكّم، معدّات الوقاية هي:",
      options: [
        { text: "The last line of defence", textAr: "خط الدفاع الأخير", correct: true },
        { text: "The first and only control", textAr: "الضابط الأول والوحيد" },
        { text: "Optional everywhere", textAr: "اختيارية في كل مكان" },
      ],
    },
  },
  {
    id: "gen-learning",
    track: "general",
    title: "Small daily learning compounds",
    titleAr: "التعلّم اليومي الصغير يتراكم",
    body: "A few minutes of focused development each day beats a rare all-day course you forget. Apply one idea from today on a real task — that is how a skill actually sticks.",
    bodyAr: "دقائق قليلة من التطوير المركّز كل يوم خير من دورة نادرة ليوم كامل تنساها. طبّق فكرة واحدة من اليوم على مهمة حقيقية — هكذا تترسّخ المهارة فعلًا.",
    takeaway: "Pick one idea from today and use it on a real task.",
    takeawayAr: "اختر فكرة واحدة من اليوم واستخدمها في مهمة حقيقية.",
    check: {
      question: "Skills stick best when you:",
      questionAr: "تترسّخ المهارات أكثر عندما:",
      options: [
        { text: "Apply a little, consistently, on real work", textAr: "تطبّق قليلًا بانتظام على عمل حقيقي", correct: true },
        { text: "Cram once and never practise", textAr: "تحشو مرة ولا تمارس" },
        { text: "Only read, never apply", textAr: "تقرأ فقط دون تطبيق" },
      ],
    },
  },

  // ===== CONSTRUCTION & CONTRACTING (more) ================================
  {
    id: "con-toolbox",
    track: "construction",
    title: "Start the day with a toolbox talk",
    titleAr: "ابدأ اليوم بمحادثة سلامة",
    body: "A short daily **toolbox talk** briefs the crew on today's specific hazards and controls. Five minutes before work prevents the incident nobody saw coming.",
    bodyAr: "**محادثة السلامة** اليومية القصيرة تُطلِع الطاقم على مخاطر اليوم وضوابطه. خمس دقائق قبل العمل تمنع الحادث الذي لم يتوقّعه أحد.",
    takeaway: "Brief the team on today's hazards before work starts.",
    takeawayAr: "أطلِع الفريق على مخاطر اليوم قبل بدء العمل.",
    check: {
      question: "A toolbox talk is best held:",
      questionAr: "يُفضَّل عقد محادثة السلامة:",
      options: [
        { text: "Briefly, before the day's work begins", textAr: "باختصار قبل بدء عمل اليوم", correct: true },
        { text: "Only after an accident", textAr: "بعد الحادث فقط" },
        { text: "Once a year", textAr: "مرة في السنة" },
      ],
    },
  },
  {
    id: "con-scaffold-tag",
    track: "construction",
    title: "Never use an untagged scaffold",
    titleAr: "لا تستخدم سقالة بلا بطاقة",
    body: "Scaffolds must be inspected and **tagged** before use; a missing or red tag means do not climb. Edge protection and safe access are not optional.",
    bodyAr: "السقالات تُفحَص و**تُوسَم** قبل الاستخدام؛ وغياب البطاقة أو البطاقة الحمراء تعني لا تصعد. وحماية الحواف والوصول الآمن ليسا اختياريين.",
    takeaway: "Check the scaffold tag before you climb.",
    takeawayAr: "تحقّق من بطاقة السقالة قبل الصعود.",
    check: {
      question: "A red/missing scaffold tag means:",
      questionAr: "البطاقة الحمراء/المفقودة للسقالة تعني:",
      options: [
        { text: "Do not use it", textAr: "لا تستخدمها", correct: true },
        { text: "Use it faster", textAr: "استخدمها أسرع" },
        { text: "Paint it", textAr: "ادهنها" },
      ],
    },
  },
  {
    id: "con-concrete-cure",
    track: "construction",
    title: "Curing is part of the pour",
    titleAr: "المعالجة جزء من الصبّ",
    body: "Fresh concrete needs **curing** — kept moist and protected — to reach its design strength. Skipping it in hot weather gives weak, cracked concrete no matter how good the mix was.",
    bodyAr: "الخرسانة الطازجة تحتاج **معالجة** — إبقاؤها رطبة ومحميّة — لتبلغ مقاومتها التصميمية. وإهمالها في الطقس الحار يعطي خرسانة ضعيفة متشقّقة مهما كانت الخلطة جيدة.",
    takeaway: "Plan curing before the pour, especially in heat.",
    takeawayAr: "خطّط للمعالجة قبل الصبّ، خاصةً في الحر.",
    check: {
      question: "Poor curing of concrete leads to:",
      questionAr: "سوء معالجة الخرسانة يؤدّي إلى:",
      options: [
        { text: "Weaker, cracked concrete", textAr: "خرسانة أضعف ومتشقّقة", correct: true },
        { text: "Stronger concrete", textAr: "خرسانة أقوى" },
        { text: "No effect at all", textAr: "لا أثر إطلاقًا" },
      ],
    },
  },
  {
    id: "con-setting-out",
    track: "construction",
    title: "Check the setting-out twice",
    titleAr: "تحقّق من التوقيع مرتين",
    body: "A survey/setting-out error moves the whole structure. Independently verify levels and grid lines **before** concrete is poured — correcting it on paper is free; correcting it in concrete is not.",
    bodyAr: "خطأ المساحة/التوقيع يزيح المنشأة كلها. تحقّق بشكل مستقل من المناسيب وخطوط الشبكة **قبل** صبّ الخرسانة — فتصحيحه على الورق مجاني؛ وفي الخرسانة ليس كذلك.",
    takeaway: "Verify levels and grids before pouring.",
    takeawayAr: "تحقّق من المناسيب والشبكات قبل الصبّ.",
    check: {
      question: "Setting-out should be verified:",
      questionAr: "ينبغي التحقّق من التوقيع:",
      options: [
        { text: "Before the concrete is poured", textAr: "قبل صبّ الخرسانة", correct: true },
        { text: "After handover", textAr: "بعد التسليم" },
        { text: "Never", textAr: "أبدًا" },
      ],
    },
  },
  {
    id: "con-material-approval",
    track: "construction",
    title: "Approve materials before ordering in bulk",
    titleAr: "اعتمد المواد قبل الطلب بكميات",
    body: "Submit samples and data sheets for **material approval** before placing a large order. Discovering a non-compliant material after it is installed is costly rework.",
    bodyAr: "قدّم العيّنات وبيانات المواد لـ**اعتماد المواد** قبل طلب كمية كبيرة. فاكتشاف مادة غير مطابقة بعد تركيبها إعادة عمل مكلفة.",
    takeaway: "Get material approval before the bulk order.",
    takeawayAr: "احصل على اعتماد المادة قبل الطلب الكبير.",
    check: {
      question: "Material approval should happen:",
      questionAr: "ينبغي أن يتمّ اعتماد المواد:",
      options: [
        { text: "Before ordering in bulk / installing", textAr: "قبل الطلب بكميات / التركيب", correct: true },
        { text: "After it is installed", textAr: "بعد تركيبها" },
        { text: "Only if the client asks twice", textAr: "فقط إن طلب العميل مرتين" },
      ],
    },
  },
  {
    id: "con-progress-record",
    track: "construction",
    title: "Keep dated site records",
    titleAr: "احتفظ بسجلات موقع مؤرَّخة",
    body: "Daily records, photos and site diaries are the evidence that turns a delay argument into a valid claim. Records cost minutes now and are worth a fortune in a dispute.",
    bodyAr: "السجلات اليومية والصور ويوميات الموقع هي الدليل الذي يحوّل جدال التأخير إلى مطالبة صحيحة. وتكلّف السجلات دقائق الآن وتساوي الكثير في النزاع.",
    takeaway: "Photograph and log progress and events daily.",
    takeawayAr: "صوّر وسجّل التقدّم والأحداث يوميًا.",
    check: {
      question: "Dated site records are most valuable for:",
      questionAr: "السجلات المؤرَّخة أثمن ما تكون في:",
      options: [
        { text: "Proving cause and effect in a claim", textAr: "إثبات السبب والأثر في مطالبة", correct: true },
        { text: "Decorating the office", textAr: "تزيين المكتب" },
        { text: "Nothing useful", textAr: "لا شيء مفيد" },
      ],
    },
  },

  // ===== ENGINEERING CONSULTANCY (more) ==================================
  {
    id: "eng-assumptions",
    track: "engineering",
    title: "State your assumptions",
    titleAr: "دوّن افتراضاتك",
    body: "Every calculation rests on assumptions — loads, soil, materials. Write them down so a checker (and future-you) can see what the design depends on. Hidden assumptions are hidden risks.",
    bodyAr: "كل حساب يقوم على افتراضات — الأحمال والتربة والمواد. دوّنها ليرى المدقّق (وأنتَ لاحقًا) على ماذا يعتمد التصميم. فالافتراضات الخفيّة مخاطر خفيّة.",
    takeaway: "Make your assumptions explicit in the calc.",
    takeawayAr: "اجعل افتراضاتك صريحة في الحساب.",
    check: {
      question: "Why write down design assumptions?",
      questionAr: "لماذا تدوين افتراضات التصميم؟",
      options: [
        { text: "So the design's basis is visible and checkable", textAr: "ليكون أساس التصميم ظاهرًا وقابلًا للتدقيق", correct: true },
        { text: "To make the report longer", textAr: "لإطالة التقرير" },
        { text: "No reason", textAr: "لا سبب" },
      ],
    },
  },
  {
    id: "eng-units",
    track: "engineering",
    title: "Mind the units",
    titleAr: "انتبه للوحدات",
    body: "A units slip (kN vs N, mm vs m) has sunk real projects. Carry units through every calculation and sanity-check the magnitude of the result — does the number make physical sense?",
    bodyAr: "خطأ في الوحدات (kN مقابل N، mm مقابل m) أغرق مشاريع حقيقية. احمِل الوحدات عبر كل حساب وافحص منطقية حجم الناتج — هل الرقم منطقيّ فيزيائيًا؟",
    takeaway: "Track units and sanity-check the order of magnitude.",
    takeawayAr: "تتبّع الوحدات وافحص رتبة المقدار.",
    check: {
      question: "A good defence against unit errors is to:",
      questionAr: "من أفضل الحماية من أخطاء الوحدات:",
      options: [
        { text: "Carry units through and sanity-check magnitude", textAr: "حمل الوحدات وفحص منطقية المقدار", correct: true },
        { text: "Ignore units entirely", textAr: "تجاهل الوحدات تمامًا" },
        { text: "Round everything to zero", textAr: "تقريب كل شيء للصفر" },
      ],
    },
  },
  {
    id: "eng-constructability",
    track: "engineering",
    title: "Design for how it will be built",
    titleAr: "صمّم بما يناسب التنفيذ",
    body: "A design that is elegant on paper but impossible (or dangerous) to build is a poor design. Ask early: can this be constructed safely with the available access, plant and sequence?",
    bodyAr: "التصميم الأنيق على الورق لكن يستحيل (أو يخطر) تنفيذه تصميم رديء. اسأل مبكرًا: هل يمكن تنفيذ هذا بأمان بالوصول والمعدات والتسلسل المتاح؟",
    takeaway: "Check constructability, not just the calculation.",
    takeawayAr: "تحقّق من قابلية التنفيذ لا الحساب فقط.",
    check: {
      question: "'Constructability' asks whether a design:",
      questionAr: "'قابلية التنفيذ' تسأل هل التصميم:",
      options: [
        { text: "Can actually be built safely and practically", textAr: "يمكن تنفيذه فعلًا بأمان وعمليًا", correct: true },
        { text: "Looks good in renders", textAr: "يبدو جميلًا في الإخراج" },
        { text: "Uses the newest software", textAr: "يستخدم أحدث برنامج" },
      ],
    },
  },
  {
    id: "eng-cde",
    track: "engineering",
    title: "Work from the controlled copy",
    titleAr: "اعمل من النسخة المضبوطة",
    body: "Use the **Common Data Environment** as the single source of truth. Designing or building from a file on someone's desktop is how old, superseded information reaches site.",
    bodyAr: "استخدم **بيئة البيانات المشتركة** كمصدر حقيقة واحد. فالتصميم أو التنفيذ من ملف على سطح مكتب أحدهم هو كيف تصل معلومات قديمة مُلغاة إلى الموقع.",
    takeaway: "Pull the latest file from the CDE, not a local copy.",
    takeawayAr: "اسحب أحدث ملف من بيئة البيانات لا نسخة محلية.",
    check: {
      question: "The single source of truth for project info is:",
      questionAr: "مصدر الحقيقة الواحد لمعلومات المشروع هو:",
      options: [
        { text: "The common data environment (CDE)", textAr: "بيئة البيانات المشتركة (CDE)", correct: true },
        { text: "A file on someone's laptop", textAr: "ملف على حاسب أحدهم" },
        { text: "A printout from last month", textAr: "نسخة مطبوعة من الشهر الماضي" },
      ],
    },
  },
  {
    id: "eng-tolerances",
    track: "engineering",
    title: "Specify tolerances",
    titleAr: "حدّد التفاوتات",
    body: "Nothing is built to an exact dimension. State the allowable **tolerance** so parts fit and perform. 'As drawn' without a tolerance invites disputes on site.",
    bodyAr: "لا شيء يُبنى بأبعاد دقيقة تمامًا. حدّد **التفاوت** المسموح لتتناسب الأجزاء وتؤدّي وظيفتها. و'كما هو مرسوم' دون تفاوت يستدعي نزاعات في الموقع.",
    takeaway: "Give critical dimensions a stated tolerance.",
    takeawayAr: "امنح الأبعاد الحرجة تفاوتًا محدّدًا.",
    check: {
      question: "A tolerance tells the builder:",
      questionAr: "التفاوت يخبر المنفّذ:",
      options: [
        { text: "The allowable range around a dimension", textAr: "المدى المسموح حول البُعد", correct: true },
        { text: "The project's price", textAr: "سعر المشروع" },
        { text: "The site address", textAr: "عنوان الموقع" },
      ],
    },
  },
  {
    id: "eng-site-query",
    track: "engineering",
    title: "Answer site queries fast and in writing",
    titleAr: "أجِب استفسارات الموقع بسرعة وكتابةً",
    body: "A site query (RFI) with no timely answer stops work or invites a guess. Respond promptly and in writing; a verbal instruction on site is a dispute waiting to happen.",
    bodyAr: "استفسار الموقع (RFI) دون إجابة في وقتها يوقِف العمل أو يدعو للتخمين. أجِب فورًا وكتابةً؛ فالتعليمات الشفهية في الموقع نزاع ينتظر الوقوع.",
    takeaway: "Reply to RFIs quickly and keep it in writing.",
    takeawayAr: "ردّ على الاستفسارات بسرعة واجعلها كتابةً.",
    check: {
      question: "A site instruction should be:",
      questionAr: "تعليمات الموقع ينبغي أن تكون:",
      options: [
        { text: "In writing, promptly", textAr: "كتابةً وفورًا", correct: true },
        { text: "Verbal and undated", textAr: "شفهية وغير مؤرَّخة" },
        { text: "Delayed for weeks", textAr: "مؤجَّلة أسابيع" },
      ],
    },
  },

  // ===== LOGISTICS (more) =================================================
  {
    id: "log-pod",
    track: "logistics",
    title: "No proof of delivery, no delivery",
    titleAr: "لا إثبات تسليم، لا تسليم",
    body: "A signed **Proof of Delivery (POD)** confirms the customer received the goods in good order. Without it, a 'lost' or 'damaged' claim is your word against theirs.",
    bodyAr: "**إثبات التسليم (POD)** الموقَّع يؤكّد استلام العميل البضاعة سليمة. وبدونه تصبح دعوى 'الفقد' أو 'التلف' كلمتك مقابل كلمته.",
    takeaway: "Capture a clean, signed POD for every delivery.",
    takeawayAr: "احصل على إثبات تسليم موقَّع وسليم لكل شحنة.",
    check: {
      question: "A Proof of Delivery (POD) protects against:",
      questionAr: "إثبات التسليم يحمي من:",
      options: [
        { text: "Disputes over receipt and condition", textAr: "نزاعات الاستلام والحالة", correct: true },
        { text: "High fuel prices", textAr: "ارتفاع أسعار الوقود" },
        { text: "Traffic jams", textAr: "الازدحام المروري" },
      ],
    },
  },
  {
    id: "log-safety-stock",
    track: "logistics",
    title: "Safety stock absorbs the wobble",
    titleAr: "المخزون الأماني يمتصّ التذبذب",
    body: "**Safety stock** is a buffer for normal variability in demand and lead time, so an ordinary fluctuation doesn't cause a stockout. Too little risks stockouts; too much ties up cash.",
    bodyAr: "**المخزون الأماني** مخزون احتياطي لتقلّب الطلب ومدة التوريد العادي، كي لا يسبّب تذبذب عادي نفادًا. فالقليل يخاطر بالنفاد؛ والكثير يجمّد النقد.",
    takeaway: "Set safety stock to the variability, not to a guess.",
    takeawayAr: "اضبط المخزون الأماني وفق التقلّب لا التخمين.",
    check: {
      question: "Safety stock mainly buffers against:",
      questionAr: "المخزون الأماني يمتصّ أساسًا:",
      options: [
        { text: "Variability in demand and lead time", textAr: "تقلّب الطلب ومدة التوريد", correct: true },
        { text: "The driver's schedule", textAr: "جدول السائق" },
        { text: "The warehouse colour", textAr: "لون المستودع" },
      ],
    },
  },
  {
    id: "log-delivery-window",
    track: "logistics",
    title: "Respect the delivery window",
    titleAr: "احترم نافذة التسليم",
    body: "Many customers and sites only accept goods in a set **time window**. Plan routes around windows, traffic and drive-time rules — arriving outside the window can mean a wasted trip.",
    bodyAr: "كثير من العملاء والمواقع يستقبلون البضائع في **نافذة زمنية** محدّدة. خطّط المسارات حول النوافذ والازدحام وساعات القيادة — فالوصول خارج النافذة قد يعني رحلة ضائعة.",
    takeaway: "Plan the route to hit each delivery window.",
    takeawayAr: "خطّط المسار لتصيب كل نافذة تسليم.",
    check: {
      question: "Arriving outside a delivery window can cause:",
      questionAr: "الوصول خارج نافذة التسليم قد يسبّب:",
      options: [
        { text: "A refused delivery / wasted trip", textAr: "رفض التسليم / رحلة ضائعة", correct: true },
        { text: "A lower fuel bill", textAr: "فاتورة وقود أقل" },
        { text: "Nothing ever", textAr: "لا شيء أبدًا" },
      ],
    },
  },
  {
    id: "log-dg-segregation",
    track: "logistics",
    title: "Keep incompatible dangerous goods apart",
    titleAr: "افصِل البضائع الخطرة غير المتوافقة",
    body: "**Dangerous goods** have hazard classes; incompatible ones (e.g. oxidizers and flammables) must be **segregated**. Only trained staff may handle them, with the correct documents and packaging.",
    bodyAr: "**البضائع الخطرة** لها فئات خطورة؛ وغير المتوافقة (مثل المؤكسِدات والمواد القابلة للاشتعال) يجب **فصلها**. ولا يناوِلها إلا موظفون مدرَّبون بالمستندات والتغليف الصحيح.",
    takeaway: "Check DG class and segregation before loading.",
    takeawayAr: "تحقّق من فئة الخطر والفصل قبل التحميل.",
    check: {
      question: "Incompatible dangerous goods must be:",
      questionAr: "البضائع الخطرة غير المتوافقة يجب:",
      options: [
        { text: "Segregated (kept apart)", textAr: "فصلها (إبقاؤها متباعدة)", correct: true },
        { text: "Packed together to save space", textAr: "تعبئتها معًا لتوفير الحيّز" },
        { text: "Left unlabeled", textAr: "تركها دون وسم" },
      ],
    },
  },
  {
    id: "log-fleet-maintenance",
    track: "logistics",
    title: "Preventive maintenance beats breakdowns",
    titleAr: "الصيانة الوقائية خير من الأعطال",
    body: "Servicing vehicles on a schedule keeps the fleet running and loads moving. A breakdown strands a shipment, misses a window and costs far more than the service would have.",
    bodyAr: "صيانة المركبات وفق جدول تُبقي الأسطول يعمل والأحمال تتحرّك. فالعطل يُعطّل شحنة ويفوّت نافذة ويكلّف أكثر بكثير مما كانت الصيانة ستكلّف.",
    takeaway: "Service on schedule — don't wait for a breakdown.",
    takeawayAr: "صِن وفق الجدول — لا تنتظر العطل.",
    check: {
      question: "Preventive maintenance mainly aims to:",
      questionAr: "الصيانة الوقائية تهدف أساسًا إلى:",
      options: [
        { text: "Avoid breakdowns that strand loads", textAr: "تفادي الأعطال التي تُعطّل الأحمال", correct: true },
        { text: "Increase fuel use", textAr: "زيادة استهلاك الوقود" },
        { text: "Slow deliveries down", textAr: "إبطاء التسليم" },
      ],
    },
  },
  {
    id: "log-handling-damage",
    track: "logistics",
    title: "Most damage happens in handling",
    titleAr: "معظم التلف يحدث في المناولة",
    body: "Goods are most at risk during loading, unloading and transfers — not on the road. Correct stacking, securing loads and careful handling cut damage, returns and claims.",
    bodyAr: "البضائع أكثر عرضةً للخطر أثناء التحميل والتفريغ والمناولة — لا على الطريق. فالتستيف الصحيح وتأمين الأحمال والمناولة بعناية تقلّل التلف والمرتجعات والمطالبات.",
    takeaway: "Handle, stack and secure loads with care.",
    takeawayAr: "ناوِل وستّف وأمّن الأحمال بعناية.",
    check: {
      question: "Cargo damage most often occurs:",
      questionAr: "تلف البضائع يحدث غالبًا:",
      options: [
        { text: "During handling (loading / unloading / transfers)", textAr: "أثناء المناولة (التحميل/التفريغ/النقل)", correct: true },
        { text: "Only on the highway", textAr: "على الطريق السريع فقط" },
        { text: "Never", textAr: "أبدًا" },
      ],
    },
  },

  // ===== GENERAL (more) ===================================================
  {
    id: "gen-prioritize",
    track: "general",
    title: "Do the important before the urgent",
    titleAr: "قدّم المهم على العاجل",
    body: "Not everything urgent is important. Each morning, pick the one or two tasks that truly move things forward and protect time for them before the inbox takes over.",
    bodyAr: "ليس كل عاجل مهمًّا. كل صباح، اختر المهمة أو المهمتين اللتين تُحرّكان الأمور فعلًا واحمِ وقتهما قبل أن يسيطر البريد.",
    takeaway: "Name your top task today and do it first.",
    takeawayAr: "سمِّ أهم مهمة اليوم ونفّذها أولًا.",
    check: {
      question: "A good daily habit is to:",
      questionAr: "من العادات اليومية الجيدة:",
      options: [
        { text: "Tackle the most important task first", textAr: "إنجاز أهم مهمة أولًا", correct: true },
        { text: "Only react to whatever is loudest", textAr: "التفاعل مع الأعلى صوتًا فقط" },
        { text: "Avoid planning", textAr: "تجنّب التخطيط" },
      ],
    },
  },
  {
    id: "gen-listen",
    track: "general",
    title: "Listen to understand, not to reply",
    titleAr: "استمع لتفهم لا لتردّ",
    body: "Let the other person finish, then check you understood by summarizing back. Most workplace friction is a misunderstanding that a few seconds of real listening would have prevented.",
    bodyAr: "دع الطرف الآخر يُنهي، ثم تأكّد أنك فهمت بتلخيص ما قاله. فمعظم الاحتكاك في العمل سوء فهم كانت ثوانٍ من الإنصات الحقيقي ستمنعه.",
    takeaway: "Summarize back what you heard before responding.",
    takeawayAr: "لخّص ما سمعته قبل أن تردّ.",
    check: {
      question: "Active listening includes:",
      questionAr: "الإنصات الفعّال يشمل:",
      options: [
        { text: "Summarizing back to confirm understanding", textAr: "تلخيص ما قيل لتأكيد الفهم", correct: true },
        { text: "Interrupting with your reply", textAr: "المقاطعة بردّك" },
        { text: "Checking your phone", textAr: "النظر في هاتفك" },
      ],
    },
  },
  {
    id: "gen-checklist",
    track: "general",
    title: "Use a checklist for critical steps",
    titleAr: "استخدم قائمة تحقّق للخطوات الحرجة",
    body: "Even experts skip steps under pressure. A short **checklist** for critical, repeatable tasks catches the one thing you'd otherwise forget — pilots and surgeons rely on them for a reason.",
    bodyAr: "حتى الخبراء يتخطّون خطوات تحت الضغط. **قائمة تحقّق** قصيرة للمهام الحرجة المتكرّرة تمسك الشيء الذي كنت ستنساه — ويعتمد عليها الطيارون والجرّاحون لسبب.",
    takeaway: "Turn a critical routine into a short checklist.",
    takeawayAr: "حوّل روتينًا حرجًا إلى قائمة تحقّق قصيرة.",
    check: {
      question: "A checklist is most useful for:",
      questionAr: "قائمة التحقّق أنفع ما تكون في:",
      options: [
        { text: "Critical, repeatable steps you might skip under pressure", textAr: "خطوات حرجة متكرّرة قد تتخطّاها تحت الضغط", correct: true },
        { text: "Replacing all judgement", textAr: "استبدال كل الحكم" },
        { text: "Nothing at work", textAr: "لا شيء في العمل" },
      ],
    },
  },
  {
    id: "gen-ask-help",
    track: "general",
    title: "Ask early, not after it breaks",
    titleAr: "اسأل مبكرًا لا بعد أن ينكسر",
    body: "Being stuck for an hour on something a colleague could answer in two minutes isn't persistence — it's waste. Ask a focused question early; good teams prefer it to a late surprise.",
    bodyAr: "البقاء عالقًا ساعة في أمر يجيب عنه زميل في دقيقتين ليس مثابرة — بل هدر. اطرح سؤالًا مركّزًا مبكرًا؛ فالفرق الجيدة تفضّله على مفاجأة متأخرة.",
    takeaway: "Stuck? Ask a clear question before you lose the day.",
    takeawayAr: "عالق؟ اطرح سؤالًا واضحًا قبل أن تخسر اليوم.",
    check: {
      question: "When you're genuinely stuck, it's best to:",
      questionAr: "عندما تكون عالقًا فعلًا، الأفضل أن:",
      options: [
        { text: "Ask a focused question early", textAr: "تطرح سؤالًا مركّزًا مبكرًا", correct: true },
        { text: "Hide it until the deadline", textAr: "تخفيه حتى الموعد النهائي" },
        { text: "Guess and hope", textAr: "تخمّن وتأمل" },
      ],
    },
  },
];

// ---------------------------------------------------------------------------
// Selection (pure, deterministic by calendar day)
// ---------------------------------------------------------------------------

/** Whole days since the Unix epoch, in UTC (stable, timezone-independent key). */
export function dayNumber(date: Date): number {
  return Math.floor(date.getTime() / 86_400_000);
}

/** "YYYY-MM-DD" in UTC — the key used to record a daily completion. */
export function dayKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** The pool of tips for a field: its own tips plus the general ones. */
export function tipPool(track: DailyTrack, tips: DailyTip[] = DAILY_TIPS): DailyTip[] {
  if (track === "general") return tips.filter((t) => t.track === "general");
  return tips.filter((t) => t.track === track || t.track === "general");
}

/** The tip for a given field on a given day. Same for everyone, rotates daily. */
export function pickDailyTip(
  track: DailyTrack,
  date: Date,
  tips: DailyTip[] = DAILY_TIPS
): DailyTip | null {
  const pool = tipPool(track, tips);
  if (pool.length === 0) return null;
  const n = pool.length;
  const idx = ((dayNumber(date) % n) + n) % n;
  return pool[idx];
}

/** The next `count` days' tips (for a "coming up" strip). */
export function upcomingTips(
  track: DailyTrack,
  date: Date,
  count: number,
  tips: DailyTip[] = DAILY_TIPS
): { date: Date; tip: DailyTip }[] {
  const out: { date: Date; tip: DailyTip }[] = [];
  for (let i = 1; i <= count; i++) {
    const d = new Date(date.getTime() + i * 86_400_000);
    const tip = pickDailyTip(track, d, tips);
    if (tip) out.push({ date: d, tip });
  }
  return out;
}

/**
 * Pure: current streak of consecutive completed days ending today (or yesterday
 * if today is not yet done, so the streak only breaks after a full day is
 * missed). `doneDays` is a set of "YYYY-MM-DD" keys.
 */
export function computeStreak(doneDays: Iterable<string>, today: Date): number {
  const done = new Set(doneDays);
  // Start at today if done, else yesterday (grace for the current day).
  let cursor = new Date(today.getTime());
  if (!done.has(dayKey(cursor))) {
    cursor = new Date(cursor.getTime() - 86_400_000);
  }
  let streak = 0;
  while (done.has(dayKey(cursor))) {
    streak++;
    cursor = new Date(cursor.getTime() - 86_400_000);
  }
  return streak;
}
