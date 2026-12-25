export type Lang = "ar" | "fr";

export const LANG_COOKIE = "lang";
export const APP_NAME = "TapLink DZ";

export function isLang(value: unknown): value is Lang {
  return value === "ar" || value === "fr";
}

export function dirOf(lang: Lang): "rtl" | "ltr" {
  return lang === "ar" ? "rtl" : "ltr";
}

const ar = {
  appTagline: "بطاقات NFC وصفحات أعمال رقمية",
  adminPanel: "لوحة الإدارة",
  login: "تسجيل الدخول",
  logout: "خروج",
  newPage: "صفحة جديدة",
  newShort: "جديدة",
  view: "عرض",
  edit: "تعديل",
  save: "حفظ",
  saving: "جارٍ الحفظ...",
  saved: "تم حفظ التغييرات بنجاح.",
  deletePage: "حذف الصفحة",
  deleteConfirm: "حذف صفحة \"{name}\" نهائياً؟ لا يمكن التراجع عن هذا الإجراء.",
  search: "بحث",
  clear: "مسح",
  sortLabel: "ترتيب:",
  sortUpdated: "الأحدث تعديلاً",
  sortCreated: "الأحدث إنشاءً",
  sortName: "الاسم (أ ← ي)",
  sortViews: "الأكثر زيارات",
  searchPlaceholder: "ابحث بالاسم أو الوظيفة أو الرابط المختصر...",
  searchAria: "بحث بين العملاء",

  // Homepage
  homeMetaTitle: "TapLink DZ — بطاقات عمل NFC وصفحات رقمية",
  homeMetaDesc:
    "بطاقات عمل NFC ذكية: قرّب الهاتف من البطاقة وتظهر صفحتك الرقمية بكل وسائل التواصل.",
  homeHeroBadge: "بطاقات NFC ذكية",
  homeHeroT1: "بطاقة عمل NFC واحدة…",
  homeHeroT2: "تفتح صفحتك الرقمية",
  homeHeroText:
    "TapLink DZ خدمة مكمّلة لبطاقات العمل الذكية NFC. نطبع بطاقتك، وننشئ لك صفحة شخصية أنيقة تجمع بياناتك ووسائل تواصلك. قرّب الهاتف من البطاقة، وتظهر صفحتك فوراً بدون تطبيق.",
  homeCtaNfc: "اطلب بطاقتك NFC",
  homeTrust: "بدون تطبيق · تعمل على كل هاتف ذكي · تظهر فوراً",
  homeHowTitle: "كيف تعمل؟",
  homeStep1T: "اطلب بطاقتك",
  homeStep1D: "نطبع بطاقة NFC باسمك وشعارك ولون علامتك.",
  homeStep2T: "قرّب الهاتف",
  homeStep2D: "يمسح الزائر البطاقة أو رمز QR بدون أي تطبيق.",
  homeStep3T: "تظهر صفحتك",
  homeStep3D: "يفتح الرابط صفحتك مع زر حفظ جهة الاتصال وواتساب.",
  homeFeatTitle: "ماذا تجد في صفحتك؟",
  homeF1T: "حفظ جهة الاتصال",
  homeF1D: "زر واحد يضيف بياناتك وصورتك إلى هاتف الزائر (vCard).",
  homeF2T: "تواصل فوري",
  homeF2D: "واتساب برسالة جاهزة، اتصال هاتفي، وشبكاتك الاجتماعية.",
  homeF3T: "خريطة وموقع",
  homeF3D: "عنوانك أو محلك التجاري على الخريطة بضغطة واحدة.",
  homeF4T: "ألوان وغلاف",
  homeF4D: "اختر لون صفحتك وارفع غلافاً يعبّر عن علامتك.",
  homeF5T: "تحديث ذاتي",
  homeF5D: "رابط خاص يحدّث بياناته بنفسه بدون حساب أو كلمة مرور.",
  homeF6T: "إحصائيات وQR",
  homeF6D: "تابع الزيارات والنقرات، مع رمز QR احتياطي للطباعة.",
  homeOrderTitle: "جاهز لبطاقتك؟",
  homeOrderText:
    "أرسل لنا اسمك ومهنتك، ونطبع بطاقتك NFC وننشئ صفحتك الرقمية في وقت قصير.",
  homeOrderBtn: "اطلب عبر واتساب",
  homeFooterAddr: "عنابة، الجزائر",
  homeFooterNote: "TapLink DZ — خدمة مكمّلة لبطاقات العمل الذكية NFC",
  homeFooterAdmin: "لوحة الإدارة",

  // Public client page
  waContact: "تواصل عبر واتساب",
  callPhone: "اتصال هاتفي",
  saveContact: "حفظ جهة الاتصال",
  waDefaultMsg: "مرحباً، وصلت إليك من صفحتك الشخصية",
  locationLabel: "الموقع",
  openMaps: "فتح في الخرائط ↗",
  mapTitle: "الموقع على الخريطة",
  footerText: "Powered by TapLink DZ",
  sharePage: "مشاركة الصفحة",
  copyLink: "نسخ الرابط",
  copiedLink: "تم نسخ الرابط",
  openLink: "فتح الرابط",
  pageMissing: "الصفحة غير موجودة",

  // Client form
  cfAvatarTitle: "الصورة الشخصية أو الشعار",
  cfAvatarHint:
    "JPG أو PNG أو WebP أو GIF — بحد أقصى 4 ميجابايت. يُفضّل صورة مربعة.",
  cfChangeImage: "تغيير الصورة",
  cfPickImage: "اختيار صورة",
  cfRemoveImage: "إزالة الصورة",
  cfImageRemovedNote: "ستُحذف الصورة الحالية عند الحفظ.",
  cfCoverTitle: "صورة الغلاف (اختياري)",
  cfCoverHint: "تظهر أعلى الصفحة. اتركها فارغة لاستخدام لون القالب.",
  cfCoverPick: "اختيار غلاف",
  cfCoverChange: "تغيير الغلاف",
  cfCoverRemove: "إزالة الغلاف",
  cfCoverRemovedNote: "سيُحذف الغلاف الحالي عند الحفظ.",
  cfBasicTitle: "المعلومات الأساسية",
  cfName: "الاسم",
  cfNamePh: "مثال: أمين بن علي",
  cfJob: "الوظيفة أو المسمى المهني",
  cfJobPh: "مثال: مطور مواقع",
  cfBio: "نبذة تعريفية",
  cfBioPh: "نبذة قصيرة عن خبرتك وخدماتك...",
  cfBioHint: "تظهر أسفل الاسم. حتى 800 حرف.",
  cfSlug: "الرابط المختصر",
  cfSlugTaken: "هذا الرابط المختصر مستخدم بالفعل لعميل آخر. اختر رابطاً آخر.",
  cfSlugHintCreate:
    "أحرف إنجليزية صغيرة وأرقام وشرطة (-) فقط. اتركه فارغاً ليتم توليده تلقائياً.",
  cfSlugHintEdit: "أحرف إنجليزية صغيرة وأرقام وشرطة (-) فقط، من 2 إلى 40 حرفاً.",
  cfSlugWarnChanged:
    "تنبيه: سيتم تغيير الرابط الثابت للصفحة. الرابط القديم /{old} ورمز QR المطبوع سيتوقفان عن العمل، وسيصبح الرابط الجديد /{next}. رابط تعديل العميل القديم سيتغيّر أيضاً.",
  cfSlugWarn:
    "تنبيه: تغيير الرابط المختصر يغيّر الرابط الثابت للصفحة. الرابط القديم ورمز QR المطبوع سيتوقفان عن العمل.",
  cfThemeTitle: "لون الصفحة",
  cfThemeHint: "اختر لون القالب الذي يظهر للزوار.",
  themeEmerald: "زمردي",
  themeBlue: "أزرق",
  themeRose: "وردي",
  themeViolet: "بنفسجي",
  themeAmber: "ذهبي",
  themeSlate: "رمادي",
  cfContactTitle: "وسائل التواصل",
  cfWhatsapp: "رقم واتساب",
  cfWhatsappHint: "بصيغة دولية بدون + أو 00. مثال: 213550123456",
  cfWaMsg: "رسالة واتساب جاهزة (اختياري)",
  cfWaMsgPh: "مرحباً، وصلت إليك من صفحتك الشخصية",
  cfWaMsgHint: "تظهر للزائر جاهزة عند فتح واتساب.",
  cfPhone: "رقم الهاتف",
  cfPhoneHint: "يُستخدم لزر الاتصال المباشر.",
  cfSocialHint:
    "يمكنك لصق الرابط الكامل أو اسم المستخدم فقط، وسيُبنى الرابط تلقائياً.",
  cfLocationTitle: "الموقع الجغرافي",
  cfOptional: "(اختياري)",
  cfLocation: "العنوان أو الإحداثيات",
  cfLocationPh: "مثال: عنابة، الجزائر — أو 36.9000, 7.7667",
  cfLocationHint:
    "عند إضافته تظهر خريطة Google وزر لفتح الموقع في تطبيق الخرائط.",
  cfLinksTitle: "روابط إضافية وأزرار مخصّصة",
  cfLinksHint:
    "أضف حتى 10 أزرار: احجز موعداً، متجري، مدونتي... يمكنك تغيير ترتيبها.",
  cfLinkLabel: "النص الظاهر",
  cfLinkUrl: "الرابط",
  cfAddLink: "إضافة رابط",
  cfRemoveLink: "حذف",
  cfMoveUp: "أعلى",
  cfMoveDown: "أسفل",
  cfTemplateTitle: "قالب جاهز",
  cfTemplateHint: "اختر قالباً لملء النصوص المقترحة، ثم عدّلها كما تريد.",
  cfTemplateGeneral: "فارغ",
  cfCancelAdmin: "رجوع",
  cfCancelClient: "عرض صفحتي",

  // Client edit page
  epTitle: "تحديث معلوماتي",
  epHello: "أهلاً {name}، عدّل بياناتك ثم اضغط حفظ.",
  epViewPage: "عرض صفحتي",
  epNotice: "أي تغيير تحفظه يظهر فوراً على صفحتك العامة:",
  epInvalidTitle: "رابط التعديل غير صالح",
  epInvalidText:
    "هذا الرابط غير صحيح أو الصفحة غير موجودة. تواصل معنا للحصول على رابط تعديل جديد.",
  epSubmit: "حفظ التغييرات",

  // Login
  lgTitle: "لوحة الإدارة",
  lgDesc: "سجّل الدخول لإدارة صفحات العملاء ورمز QR.",
  lgPassword: "كلمة المرور",
  lgSubmit: "تسجيل الدخول",
  lgPending: "جارٍ الدخول...",
  lgDevHint:
    "للتطوير المحلي: كلمة المرور الافتراضية هي admin. عيّن المتغير ADMIN_PASSWORD قبل النشر.",
  lgBack: "العودة إلى الصفحة الرئيسية",
  lgWrong: "كلمة المرور غير صحيحة.",
  lgLocked: "محاولات كثيرة خاطئة. انتظر {min} دقيقة ثم أعد المحاولة.",

  // Admin list
  adMetaTitle: "صفحات العملاء",
  adTitle: "صفحات العملاء",
  adEmptySub: "أنشئ صفحة أول عميل وابدأ المشاركة.",
  adCountOne: "صفحة واحدة منشأة",
  adCountMany: "{n} صفحات منشأة",
  adCountMatch: "{v} من {t} صفحة مطابقة للبحث",
  adLoadError:
    "تعذر تحميل البيانات. تأكد من ربط متجر Vercel Blob بالمشروع (أو شغّل التطبيق محلياً).",
  adDefaultPwWarning:
    "تنبيه: لم يتم تعيين المتغير ADMIN_PASSWORD، وكلمة المرور الحالية هي الافتراضية. عيّنه في إعدادات المشروع على Vercel قبل نشر الروابط للعملاء.",
  adStartTitle: "ابدأ بإنشاء أول صفحة",
  adStartText:
    "أضف معلومات العميل وصورته، وسنولّد له رابطاً ثابتاً ورمز QR جاهزاً للمشاركة، مع رابط خاص ليحدّث بياناته بنفسه.",
  adStartBtn: "إنشاء صفحة جديدة",
  adTotalViews: "إجمالي الزيارات",
  adTotalClicks: "إجمالي النقرات على الأزرار",
  adNoResults: "لا توجد نتائج مطابقة",
  adNoResultsText:
    "لم نجد صفحة تطابق «{q}». جرّب كلمة أخرى أو امسح البحث لعرض كل الصفحات.",
  adClearSearch: "مسح البحث",
  adViewsTitle: "عدد زيارات الصفحة",
  adViews: "الزيارات: {n}",
  adCsv: "تصدير الإحصائيات (CSV)",

  // Admin edit page
  aeCreated:
    "تم إنشاء الصفحة بنجاح. شارك الرابط أو رمز QR مع العميل من الأسفل.",
  aeRenamed:
    "تم تغيير الرابط المختصر. الرابط الجديد هو /{slug}. الرابط القديم ورمز QR المطبوع لم يعودا يعملان. حدّث الرابط ورمز QR من الأسفل وأرسل رابط التعديل الجديد للعميل.",
  aeSub: "تعديل صفحة العميل",
  aeMetaTitle: "تعديل: {slug}",

  // New page
  npMetaTitle: "صفحة جديدة",
  npTitle: "إنشاء صفحة عميل جديدة",
  npText:
    "املأ المعلومات الأساسية، ثم شارك رابط الصفحة أو رمز QR. يمكنك تعديل كل شيء لاحقاً.",
  npSubmit: "إنشاء الصفحة",

  // Share box
  sbTitle: "الرابط ورمز QR",
  sbDesc: "شارك رابط الصفحة مع عملائك، ورمز QR جاهز للطباعة.",
  sbPageLabel: "رابط الصفحة العامة (ثابت)",
  sbEditLabel: "رابط خاص بتعديل معلومات العميل",
  sbCopy: "نسخ",
  sbCopied: "تم النسخ",
  sbEditNote:
    "رابط التعديل سري وثابت. أرسله للعميل فقط ليتمكن من تحديث صورته ومعلوماته بنفسه.",
  sbWa: "إرسال الروابط عبر واتساب",
  sbWaText:
    "رابط صفحتك الشخصية:\n{page}\n\nرابط خاص لتحديث معلوماتك (احتفظ به سراً):\n{edit}",
  sbPreview: "معاينة الصفحة",
  sbQrAlt: "رمز QR لصفحة {slug}",
  sbQrDownload: "تحميل رمز QR (PNG)",

  // Stats
  scTitle: "إحصائيات الصفحة",
  scDesc: "عدد زيارات الصفحة والنقرات على كل زر.",
  scViews: "الزيارات",
  scLastDays: "آخر {n} أيام",
  scSub: "الزيارات والنقرات في كل يوم (بتوقيت الجزائر)",
  scDay: "اليوم",
  scViewsCol: "الزيارات",
  scClicksCol: "النقرات",
  scToday: "اليوم",
  scRange7: "7 أيام",
  scRange30: "30 يوماً",
  scLinkFallback: "رابط {n}",
  tw: "واتساب",
  tp: "اتصال هاتفي",
  tv: "حفظ جهة الاتصال",
  tloc: "فتح الموقع في الخرائط",
  tcopy: "نسخ الرابط",
  tshare: "مشاركة الرابط",

  // Backup
  bbTitle: "النسخة الاحتياطية",
  bbDesc:
    "صدّر بيانات العملاء وإحصائياتهم في ملف JSON، أو استعدها من ملف سابق. الصور الشخصية لا تُضمَّن في الملف.",
  bbExportTitle: "تصدير النسخة",
  bbExportText:
    "يحمّل ملف JSON يحتوي على جميع صفحات العملاء ومعلوماتهم وإحصائيات الزيارات والنقرات.",
  bbExportBtn: "تصدير النسخة (JSON)",
  bbImportTitle: "استيراد نسخة",
  bbImportText:
    "يضيف العملاء الجدد ويحدّث من له نفس الرابط المختصر، ويستعيد إحصائيات الصفحات الموجودة في الملف. لا يحذف أي عميل موجود.",
  bbFileAria: "ملف النسخة الاحتياطية",
  bbImportBtn: "استيراد من ملف",
  bbImporting: "جارٍ الاستيراد...",
  bbImported: "تم الاستيراد.",
  bbAutoTitle: "النسخة التلقائية",
  bbAutoLast: "آخر نسخة تلقائية: {date}",
  bbAutoNone: "لم تُنشأ نسخة تلقائية بعد.",
  bbAutoNote:
    "على Vercel: أضف CRON_SECRET وسيعمل المسار /api/cron/backup يومياً.",

  // Action messages
  acDupSlug: "هذا الرابط المختصر مستخدم بالفعل. اختر رابطاً آخر.",
  acUnauthorized: "غير مصرح لك بهذا الإجراء.",
  acInvalidSlug:
    "الرابط المختصر غير صالح. استخدم أحرفاً إنجليزية صغيرة وأرقاماً وشرطات (-) فقط، من 2 إلى 40 حرفاً.",
  acInvalidToken: "رابط التعديل غير صالح. تواصل معنا للحصول على رابط جديد.",
  acNotFound: "الصفحة غير موجودة.",
  acNameRequired: "الاسم مطلوب.",
  acJobRequired: "الوظيفة أو المسمى المهني مطلوب.",
  acStorage:
    "لم يتم ربط التخزين بعد. أضف Vercel Blob إلى المشروع ثم أعد المحاولة.",
  acPrivateStore:
    "متجر Vercel Blob مربوط بوضع Private. يحتاج التطبيق إلى متجر بوضع Public. أنشئ متجر Blob جديداً واختر Access: Public، ثم اربطه بالمشروع وأعد النشر.",
  acOidc:
    "Vercel OIDC غير مفعّل لهذه البيئة. فعّل OIDC في إعدادات المشروع، أو أضف BLOB_READ_WRITE_TOKEN إلى متغيرات البيئة، ثم أعد النشر.",
  acBlobAuth:
    "تعذر الوصول إلى Vercel Blob. تأكد من ربط المتجر بالمشروع وأن BLOB_READ_WRITE_TOKEN أو BLOB_STORE_ID موجود في متغيرات البيئة، ثم أعد النشر.",
  acImageFormat: "صيغة الصورة غير مدعومة. استخدم JPG أو PNG أو WebP أو GIF أو AVIF.",
  acImageSize: "حجم الصورة أكبر من 4 ميجابايت. اختر صورة أصغر.",
  acGeneric: "تعذر حفظ البيانات حالياً. حاول مرة أخرى.",
  acBackupEmptyFile: "اختر ملف النسخة الاحتياطية أولاً.",
  acBackupTooBig: "حجم الملف أكبر من 2 ميجابايت.",
  acBackupRead: "تعذر قراءة الملف.",
  acBackupNoClients: "الملف لا يحتوي على أي عميل.",
  acBackupNoValid: "لا يوجد في الملف أي عميل صالح للاستيراد.",
  acBackupResult:
    "تم الاستيراد: {added} عميل جديد و{updated} عميل محدّث.{stats}{skipped}",
  acBackupStats: " واستُعيدت إحصائيات {n} صفحة.",
  acBackupSkipped: " تم تجاهل {n} سجل غير صالح.",
};

const fr: typeof ar = {
  appTagline: "Cartes NFC et pages professionnelles numériques",
  adminPanel: "Espace admin",
  login: "Se connecter",
  logout: "Déconnexion",
  newPage: "Nouvelle page",
  newShort: "Nouvelle",
  view: "Voir",
  edit: "Modifier",
  save: "Enregistrer",
  saving: "Enregistrement...",
  saved: "Modifications enregistrées.",
  deletePage: "Supprimer la page",
  deleteConfirm:
    "Supprimer définitivement la page « {name} » ? Action irréversible.",
  search: "Rechercher",
  clear: "Effacer",
  sortLabel: "Trier :",
  sortUpdated: "Modifié récemment",
  sortCreated: "Créé récemment",
  sortName: "Nom (A → Z)",
  sortViews: "Plus de visites",
  searchPlaceholder: "Rechercher par nom, métier ou lien court...",
  searchAria: "Rechercher un client",

  homeMetaTitle: "TapLink DZ — Cartes de visite NFC et pages numériques",
  homeMetaDesc:
    "Cartes de visite NFC intelligentes : approchez le téléphone et votre page numérique apparaît avec tous vos contacts.",
  homeHeroBadge: "Cartes NFC intelligentes",
  homeHeroT1: "Une seule carte NFC…",
  homeHeroT2: "ouvre votre page numérique",
  homeHeroText:
    "TapLink DZ est un service complémentaire aux cartes de visite NFC. Nous imprimons votre carte et créons une page personnelle élégante avec vos informations et vos contacts. Approchez le téléphone de la carte : votre page s'ouvre sans aucune application.",
  homeCtaNfc: "Commander ma carte NFC",
  homeTrust: "Sans application · Tous smartphones · Affichage instantané",
  homeHowTitle: "Comment ça marche ?",
  homeStep1T: "Commandez votre carte",
  homeStep1D: "Nous imprimons une carte NFC à votre nom et aux couleurs de votre marque.",
  homeStep2T: "Approchez le téléphone",
  homeStep2D: "Le visiteur scanne la carte ou le QR code, sans application.",
  homeStep3T: "Votre page apparaît",
  homeStep3D: "La page s'ouvre avec l'enregistrement du contact et WhatsApp.",
  homeFeatTitle: "Que contient votre page ?",
  homeF1T: "Enregistrer le contact",
  homeF1D: "Un bouton ajoute vos données et votre photo au téléphone du visiteur (vCard).",
  homeF2T: "Contact immédiat",
  homeF2D: "WhatsApp avec message prêt, appel téléphonique et réseaux sociaux.",
  homeF3T: "Carte et adresse",
  homeF3D: "Votre adresse ou commerce sur la carte, en un clic.",
  homeF4T: "Couleurs et couverture",
  homeF4D: "Choisissez la couleur de votre page et ajoutez une image de couverture.",
  homeF5T: "Mise à jour autonome",
  homeF5D: "Un lien privé pour modifier vos informations sans compte ni mot de passe.",
  homeF6T: "Statistiques et QR",
  homeF6D: "Suivez les visites et les clics, avec un QR code imprimable en secours.",
  homeOrderTitle: "Prêt pour votre carte ?",
  homeOrderText:
    "Envoyez-nous votre nom et votre métier : nous imprimons votre carte NFC et créons votre page numérique rapidement.",
  homeOrderBtn: "Commander sur WhatsApp",
  homeFooterAddr: "Annaba, Algérie",
  homeFooterNote: "TapLink DZ — service complémentaire des cartes de visite NFC",
  homeFooterAdmin: "Espace admin",

  waContact: "Discuter sur WhatsApp",
  callPhone: "Appeler",
  saveContact: "Enregistrer le contact",
  waDefaultMsg: "Bonjour, je vous contacte depuis votre page personnelle",
  locationLabel: "Adresse",
  openMaps: "Ouvrir dans Maps ↗",
  mapTitle: "Position sur la carte",
  footerText: "Powered by TapLink DZ",
  sharePage: "Partager la page",
  copyLink: "Copier le lien",
  copiedLink: "Lien copié",
  openLink: "Ouvrir le lien",
  pageMissing: "Page introuvable",

  cfAvatarTitle: "Photo ou logo",
  cfAvatarHint: "JPG, PNG, WebP ou GIF — 4 Mo max. Image carrée conseillée.",
  cfChangeImage: "Changer l'image",
  cfPickImage: "Choisir une image",
  cfRemoveImage: "Retirer l'image",
  cfImageRemovedNote: "L'image actuelle sera supprimée à l'enregistrement.",
  cfCoverTitle: "Image de couverture (optionnel)",
  cfCoverHint: "S'affiche en haut de la page. Laissez vide pour utiliser la couleur du thème.",
  cfCoverPick: "Choisir une couverture",
  cfCoverChange: "Changer la couverture",
  cfCoverRemove: "Retirer la couverture",
  cfCoverRemovedNote: "La couverture actuelle sera supprimée à l'enregistrement.",
  cfBasicTitle: "Informations de base",
  cfName: "Nom",
  cfNamePh: "Ex. : Amine Benali",
  cfJob: "Fonction ou métier",
  cfJobPh: "Ex. : Développeur web",
  cfBio: "Présentation",
  cfBioPh: "Courte présentation de votre expérience et de vos services...",
  cfBioHint: "S'affiche sous le nom. 800 caractères max.",
  cfSlug: "Lien court",
  cfSlugTaken: "Ce lien court est déjà utilisé par un autre client. Choisissez-en un autre.",
  cfSlugHintCreate:
    "Lettres minuscules, chiffres et tiret (-) uniquement. Laissez vide pour le générer automatiquement.",
  cfSlugHintEdit: "Lettres minuscules, chiffres et tiret (-), de 2 à 40 caractères.",
  cfSlugWarnChanged:
    "Attention : le lien fixe de la page va changer. L'ancien lien /{old} et le QR code imprimé ne fonctionneront plus. Le nouveau lien sera /{next}. L'ancien lien de modification changera aussi.",
  cfSlugWarn:
    "Attention : changer le lien court modifie le lien fixe de la page. L'ancien lien et le QR code imprimé ne fonctionneront plus.",
  cfThemeTitle: "Couleur de la page",
  cfThemeHint: "Choisissez la couleur du thème visible par les visiteurs.",
  themeEmerald: "Émeraude",
  themeBlue: "Bleu",
  themeRose: "Rose",
  themeViolet: "Violet",
  themeAmber: "Ambre",
  themeSlate: "Ardoise",
  cfContactTitle: "Coordonnées",
  cfWhatsapp: "Numéro WhatsApp",
  cfWhatsappHint: "Format international sans + ni 00. Ex. : 213550123456",
  cfWaMsg: "Message WhatsApp prérempli (optionnel)",
  cfWaMsgPh: "Bonjour, je vous contacte depuis votre page personnelle",
  cfWaMsgHint: "S'affiche prêt à envoyer quand le visiteur ouvre WhatsApp.",
  cfPhone: "Numéro de téléphone",
  cfPhoneHint: "Utilisé pour le bouton d'appel direct.",
  cfSocialHint:
    "Collez le lien complet ou seulement le nom d'utilisateur : le lien sera créé automatiquement.",
  cfLocationTitle: "Localisation",
  cfOptional: "(optionnel)",
  cfLocation: "Adresse ou coordonnées",
  cfLocationPh: "Ex. : Annaba, Algérie — ou 36.9000, 7.7667",
  cfLocationHint:
    "Une carte Google et un bouton d'ouverture dans Maps s'affichent.",
  cfLinksTitle: "Liens et boutons personnalisés",
  cfLinksHint:
    "Ajoutez jusqu'à 10 boutons : rendez-vous, boutique, blog... Vous pouvez changer leur ordre.",
  cfLinkLabel: "Texte du bouton",
  cfLinkUrl: "Lien",
  cfAddLink: "Ajouter un lien",
  cfRemoveLink: "Supprimer",
  cfMoveUp: "Monter",
  cfMoveDown: "Descendre",
  cfTemplateTitle: "Modèle prêt",
  cfTemplateHint: "Choisissez un modèle pour préremplir les textes, puis modifiez-les.",
  cfTemplateGeneral: "Vide",
  cfCancelAdmin: "Retour",
  cfCancelClient: "Voir ma page",

  epTitle: "Modifier mes informations",
  epHello: "Bonjour {name}, modifiez vos informations puis enregistrez.",
  epViewPage: "Voir ma page",
  epNotice: "Toute modification s'affiche immédiatement sur votre page publique :",
  epInvalidTitle: "Lien de modification invalide",
  epInvalidText:
    "Ce lien est incorrect ou la page n'existe pas. Contactez-nous pour obtenir un nouveau lien.",
  epSubmit: "Enregistrer les modifications",

  lgTitle: "Espace admin",
  lgDesc: "Connectez-vous pour gérer les pages clients et les QR codes.",
  lgPassword: "Mot de passe",
  lgSubmit: "Se connecter",
  lgPending: "Connexion...",
  lgDevHint:
    "En développement local : le mot de passe par défaut est admin. Définissez ADMIN_PASSWORD avant la mise en ligne.",
  lgBack: "Retour à la page d'accueil",
  lgWrong: "Mot de passe incorrect.",
  lgLocked: "Trop de tentatives. Réessayez dans {min} minute(s).",

  adMetaTitle: "Pages clients",
  adTitle: "Pages clients",
  adEmptySub: "Créez la première page client et commencez à partager.",
  adCountOne: "1 page créée",
  adCountMany: "{n} pages créées",
  adCountMatch: "{v} sur {t} page(s) correspondent à la recherche",
  adLoadError:
    "Impossible de charger les données. Vérifiez la connexion du stockage Vercel Blob (ou lancez l'app localement).",
  adDefaultPwWarning:
    "Attention : ADMIN_PASSWORD n'est pas défini et le mot de passe par défaut est actif. Définissez-le sur Vercel avant de partager les liens.",
  adStartTitle: "Créez votre première page",
  adStartText:
    "Ajoutez les infos du client et sa photo : un lien fixe, un QR prêt et un lien privé de mise à jour seront créés.",
  adStartBtn: "Créer une page",
  adTotalViews: "Total des visites",
  adTotalClicks: "Total des clics sur les boutons",
  adNoResults: "Aucun résultat",
  adNoResultsText:
    "Aucune page ne correspond à « {q} ». Essayez un autre mot ou effacez la recherche.",
  adClearSearch: "Effacer la recherche",
  adViewsTitle: "Nombre de visites de la page",
  adViews: "Visites : {n}",
  adCsv: "Exporter les statistiques (CSV)",

  aeCreated:
    "Page créée avec succès. Partagez le lien ou le QR code avec le client ci-dessous.",
  aeRenamed:
    "Le lien court a changé. Le nouveau lien est /{slug}. L'ancien lien et le QR imprimé ne fonctionnent plus. Mettez à jour le lien et le QR ci-dessous et envoyez le nouveau lien de modification au client.",
  aeSub: "Modifier la page client",
  aeMetaTitle: "Modifier : {slug}",

  npMetaTitle: "Nouvelle page",
  npTitle: "Créer une nouvelle page client",
  npText:
    "Remplissez les informations, puis partagez le lien ou le QR code. Tout est modifiable plus tard.",
  npSubmit: "Créer la page",

  sbTitle: "Lien et QR code",
  sbDesc: "Partagez le lien avec vos clients, et un QR code prêt à imprimer.",
  sbPageLabel: "Lien public de la page (fixe)",
  sbEditLabel: "Lien privé de modification client",
  sbCopy: "Copier",
  sbCopied: "Copié",
  sbEditNote:
    "Le lien de modification est secret et fixe. Envoyez-le seulement au client pour qu'il mette à jour sa photo et ses informations.",
  sbWa: "Envoyer les liens par WhatsApp",
  sbWaText:
    "Lien de votre page personnelle :\n{page}\n\nLien privé pour modifier vos informations (gardez-le secret) :\n{edit}",
  sbPreview: "Aperçu de la page",
  sbQrAlt: "QR code de la page {slug}",
  sbQrDownload: "Télécharger le QR code (PNG)",

  scTitle: "Statistiques de la page",
  scDesc: "Visites de la page et clics sur chaque bouton.",
  scViews: "Visites",
  scLastDays: "{n} derniers jours",
  scSub: "Visites et clics par jour (heure d'Alger)",
  scDay: "Jour",
  scViewsCol: "Visites",
  scClicksCol: "Clics",
  scToday: "Aujourd'hui",
  scRange7: "7 jours",
  scRange30: "30 jours",
  scLinkFallback: "Lien {n}",
  tw: "WhatsApp",
  tp: "Appel téléphonique",
  tv: "Enregistrer le contact",
  tloc: "Ouvrir l'adresse dans Maps",
  tcopy: "Copier le lien",
  tshare: "Partager le lien",

  bbTitle: "Sauvegarde",
  bbDesc:
    "Exportez les clients et leurs statistiques en JSON, ou restaurez un fichier précédent. Les images ne sont pas incluses.",
  bbExportTitle: "Exporter la sauvegarde",
  bbExportText:
    "Télécharge un fichier JSON avec toutes les pages clients, leurs informations et leurs statistiques.",
  bbExportBtn: "Exporter (JSON)",
  bbImportTitle: "Importer une sauvegarde",
  bbImportText:
    "Ajoute les nouveaux clients, met à jour ceux qui ont le même lien court et restaure les statistiques du fichier. Aucun client existant n'est supprimé.",
  bbFileAria: "Fichier de sauvegarde",
  bbImportBtn: "Importer un fichier",
  bbImporting: "Importation...",
  bbImported: "Importation terminée.",
  bbAutoTitle: "Sauvegarde automatique",
  bbAutoLast: "Dernière sauvegarde automatique : {date}",
  bbAutoNone: "Aucune sauvegarde automatique créée pour le moment.",
  bbAutoNote:
    "Sur Vercel : ajoutez CRON_SECRET et /api/cron/backup s'exécutera chaque jour.",

  acDupSlug: "Ce lien court est déjà utilisé. Choisissez-en un autre.",
  acUnauthorized: "Vous n'êtes pas autorisé à faire cette action.",
  acInvalidSlug:
    "Lien court invalide. Utilisez lettres minuscules, chiffres et tiret (-), de 2 à 40 caractères.",
  acInvalidToken:
    "Le lien de modification est invalide. Contactez-nous pour un nouveau lien.",
  acNotFound: "Page introuvable.",
  acNameRequired: "Le nom est obligatoire.",
  acJobRequired: "La fonction ou le métier est obligatoire.",
  acStorage:
    "Le stockage n'est pas configuré. Ajoutez Vercel Blob au projet puis réessayez.",
  acPrivateStore:
    "Le stockage Vercel Blob est en mode Private. L'application a besoin d'un stockage en mode Public. Créez un nouveau stockage Blob avec Access : Public, connectez-le au projet puis redéployez.",
  acOidc:
    "OIDC Vercel n'est pas activé pour cet environnement. Activez OIDC dans les paramètres du projet, ou ajoutez BLOB_READ_WRITE_TOKEN aux variables d'environnement, puis redéployez.",
  acBlobAuth:
    "Impossible d'accéder à Vercel Blob. Vérifiez que le stockage est connecté au projet et que BLOB_READ_WRITE_TOKEN ou BLOB_STORE_ID existe dans les variables d'environnement, puis redéployez.",
  acImageFormat: "Format d'image non supporté. Utilisez JPG, PNG, WebP, GIF ou AVIF.",
  acImageSize: "L'image dépasse 4 Mo. Choisissez une image plus petite.",
  acGeneric: "Impossible d'enregistrer les données. Réessayez.",
  acBackupEmptyFile: "Choisissez d'abord un fichier de sauvegarde.",
  acBackupTooBig: "Le fichier dépasse 2 Mo.",
  acBackupRead: "Impossible de lire le fichier.",
  acBackupNoClients: "Le fichier ne contient aucun client.",
  acBackupNoValid: "Le fichier ne contient aucun client valide à importer.",
  acBackupResult:
    "Import terminé : {added} nouveau(x) client(s) et {updated} client(s) mis à jour.{stats}{skipped}",
  acBackupStats: " Statistiques restaurées pour {n} page(s).",
  acBackupSkipped: " {n} enregistrement(s) invalide(s) ignoré(s).",
};

export type Dict = typeof ar;
export type DictKey = keyof Dict;

const DICTS: Record<Lang, Dict> = { ar, fr };

export function getDict(lang: Lang): Dict {
  return DICTS[lang];
}

/** Replaces {placeholders} in a translated string. */
export function fmt(
  text: string,
  values: Record<string, string | number>,
): string {
  return text.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}
