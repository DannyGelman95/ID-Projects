"use strict";
/* =====================================================================
   הוצאות העסק — כללי ההכרה (Israeli expense-recognition rules, as data).

   Everything that changes with the law is in this file: yearly amounts,
   VAT rate, allocation-number thresholds, depreciation rates and the
   category table. calc.js only applies it.

   src: "reg"   the wording of the regulation / Tax Authority booklet was read
        "guide" accountants' guides agree, the regulation itself was not read
        "check" sources disagree, or the rule depends on the case
   Checked: 2026-12-24. Update CHECKED and YEARS together, once a year.
   ===================================================================== */
var EX_RULES = {
  CHECKED: "2026-12-24",

  /* amounts per tax year; a later year uses the newest one here, and says so */
  YEARS: {
    2025: { gift: 240, giftUsd: 15, phone: 1380, lodgeMax: 355, lodgeMin: 156, perDiem: 100, perDiemNoLodge: 167, carUsd: 78 },
    2026: { gift: 240, giftUsd: 15, phone: 1380, lodgeMax: 365, lodgeMin: 160, perDiem: 102, perDiemNoLodge: 171, carUsd: 80 }
  },
  VAT: [["2025-01-01", 18], ["2015-10-01", 17]],
  /* tax invoices above this amount (before VAT) need an allocation number */
  ALLOCATION: [["2026-06-01", 5000], ["2026-01-01", 10000], ["2025-01-01", 20000], ["2024-05-05", 25000]],

  FORMS: {
    "": "עוד לא נקבעה",
    sole: "עסק של אדם אחד",
    partnership: "שותפות",
    company: "חברה בע״מ"
  },
  /* the VAT status is a separate choice: a partnership may be either; a company is always licensed */
  VATS: {
    "": "עוד לא נקבע",
    exempt: "עוסק פטור",
    licensed: "עוסק מורשה"
  },

  DOCS: {
    taxrec: "חשבונית מס / קבלה",
    tax: "חשבונית מס",
    receipt: "קבלה (כולל מעוסק פטור)",
    foreign: "חשבונית מספק בחו״ל",
    other: "מסמך אחר (בנק, פוליסה, ארנונה, תלוש)",
    none: "אין מסמך עדיין"
  },

  /* depreciation: percent of cost per year */
  ASSETS: {
    computer: { name: "מחשב, מחשב נייד, מסך", rate: 33, src: "guide" },
    printer: { name: "מדפסת, סורק וציוד היקפי", rate: 25, src: "check", why: "מקורות שונים מציינים 25% או 33%. חושב לפי הנמוך." },
    furniture: { name: "ריהוט משרדי", rate: 6, src: "guide" },
    electronic: { name: "ציוד אלקטרוני משרדי אחר", rate: 7, src: "check", why: "מקורות שונים מציינים בין 7% ל־15%. חושב לפי הנמוך." },
    ac: { name: "מזגן", rate: 10, src: "guide" },
    leasehold: { name: "שיפורים במשרד שכור", rate: 10, src: "guide" },
    software: { name: "רישיון תוכנה קבוע (לא מנוי)", rate: 25, src: "check", why: "אין הסכמה בין המקורות על שיעור לתוכנה." },
    phone: { name: "מכשיר טלפון נייד", rate: 33, src: "check", why: "הפחת על המכשיר עשוי להיכלל במגבלת הוצאות הטלפון הנייד." },
    car: { name: "רכב פרטי", rate: 15, recog: 45, noVat: true, src: "check", why: "מוכרים 45% מהפחת או מעל שווי השימוש, לפי הגבוה. אין קיזוז מע״מ על קניית רכב פרטי." }
  },

  GROUPS: [
    { id: "office", name: "משרד ותפעול" },
    { id: "tech", name: "תוכנה, ציוד ותקשורת" },
    { id: "people", name: "אנשי מקצוע ושכר" },
    { id: "growth", name: "שיווק, לקוחות ולמידה" },
    { id: "travel", name: "רכב ונסיעות" },
    { id: "money", name: "ביטוח, בנק והקמה" },
    { id: "no", name: "לא מוכר כהוצאה" }
  ],

  /* rule: pct | bizpct | options | phone | gift | lodgeIL | lodgeAbroad | perdiem | carAbroad | asset
     vat:  inv (all of it, with a tax invoice) | mix (all / two thirds / a quarter) | mixcar | none | a number (percent) */
  CATS: [
    /* ---- office ---- */
    { id: "rent", g: "office", name: "שכירות משרד או חלל עבודה", rule: "pct", pct: 100, vat: "inv", src: "guide", short: "100%",
      eg: "שכירות משרד, WeWork, חדר ישיבות לפי שעה",
      how: "לצרף את החוזה פעם אחת וחשבונית לכל חודש. פיקדון שמוחזר בסוף אינו הוצאה, ולכן לא רושמים אותו." },
    { id: "home", g: "office", name: "משרד בבית", rule: "bizpct", def: 20, vat: "none", src: "guide", short: "החלק היחסי",
      eg: "שכר דירה, ארנונה, חשמל, מים וועד בית",
      bizLabel: "חלק הבית שמשמש לעבודה (%)",
      how: "רושמים את כל החשבון ומציינים איזה חלק מהבית משמש לעבודה. לדוגמה, חדר עבודה אחד מתוך ארבעה חדרים הוא 25%. כדאי לשמור שרטוט או מידות.",
      check: "אין אחוז קבוע בחוק. בחברה בע״מ הבית שייך למייסד ולא לחברה, ולכן צריך להסדיר זאת עם רואה חשבון לפני שרושמים." },
    { id: "supplies", g: "office", name: "ציוד משרדי מתכלה", rule: "pct", pct: 100, vat: "inv", src: "guide", short: "100%",
      eg: "נייר, דיו, כלי כתיבה, כבלים",
      how: "לדברים שמתכלים. מחשב, מסך או כיסא רושמים ב״ציוד וריהוט״." },
    { id: "refresh", g: "office", name: "כיבוד קל במשרד", rule: "pct", pct: 80, vat: "none", src: "reg", short: "80%",
      eg: "קפה, תה, שתייה, עוגיות",
      how: "רק כיבוד קל שמוגש במקום העסק. ארוחות במסעדה רושמים ב״ארוחות ואירוח בארץ״.",
      check: "קיזוז המע״מ על כיבוד שנוי במחלוקת בין המקורות. כאן חושב ללא קיזוז." },
    { id: "post", g: "office", name: "דואר, שליחויות והדפסות", rule: "pct", pct: 100, vat: "inv", src: "guide", short: "100%",
      eg: "שליח ללקוח, הדפסת מדריכים וחוברות",
      how: "אם ההדפסה נעשתה עבור לקוח מסוים, כדאי לציין אותו בהערות." },

    /* ---- tech ---- */
    { id: "saas", g: "tech", name: "תוכנות ומנויים", rule: "pct", pct: 100, vat: "inv", src: "guide", short: "100%",
      eg: "Microsoft 365, Adobe, כלי תיעוד, אחסון בענן",
      how: "לבקש שהחשבונית תהיה על שם העסק. לספק מחו״ל בוחרים ״חשבונית מספק בחו״ל״ ורושמים את המטבע והשער.",
      check: "ברכישת שירות מספק זר ייתכן שהעסק צריך לדווח על המע״מ בעצמו. לברר פעם אחת עם רואה החשבון." },
    { id: "domain", g: "tech", name: "אתר, דומיין ואחסון", rule: "pct", pct: 100, vat: "inv", src: "guide", short: "100%",
      eg: "רישום דומיין, אחסון אתר, תבנית",
      how: "דמי דומיין ואחסון שנתיים. בניית אתר בסכום גדול עשויה להירשם כנכס, ולכן כדאי לשאול לפני." },
    { id: "equip", g: "tech", name: "ציוד וריהוט", rule: "asset", vat: "mix", src: "guide", short: "פחת שנתי",
      eg: "מחשב, מסך, מדפסת, שולחן, כיסא",
      how: "ציוד שמשמש כמה שנים לא מוכר בבת אחת, אלא בחלקים שנתיים (פחת). בוחרים את סוג הציוד והחישוב נעשה לבד, גם לשנים הבאות.",
      check: "בשנה חלקית הפחת חושב לפי מספר הימים שהציוד היה בשימוש." },
    { id: "mobile", g: "tech", name: "טלפון נייד", rule: "phone", vat: "mix", src: "reg", short: "לפחות 50%",
      eg: "חבילת סלולר, שיחות לחו״ל",
      whoLabel: "של מי הקו", who: true,
      how: "רושמים את כל החשבון. החלק שלא מוכר הוא מחצית מההוצאה השנתית או 1,380 ₪ לשנה, לפי הנמוך, והחישוב נעשה לכל קו בנפרד. טלפון שהעסק נותן לעובד שכיר מוכר במלואו." },
    { id: "internet", g: "tech", name: "אינטרנט וטלפון קווי", rule: "bizpct", def: 50, vat: "mix", src: "check", short: "לפי השימוש",
      eg: "אינטרנט במשרד או בבית", bizLabel: "חלק השימוש לעסק (%)",
      how: "במשרד נפרד רושמים 100. בבית מעריכים את חלק השימוש לעבודה ושומרים על אותו אחוז כל השנה.",
      check: "לטלפון קווי בבית יש נוסחה נפרדת בתקנות, ולאינטרנט ביתי אין אחוז קבוע." },

    /* ---- people ---- */
    { id: "sub", g: "people", name: "קבלני משנה ופרילנסרים", rule: "pct", pct: 100, vat: "inv", src: "guide", short: "100%",
      eg: "כותב טכני, מעצב, מתרגם, מפתח",
      how: "לפני התשלום מבקשים מהספק אישור ניהול ספרים ואישור ניכוי מס במקור. בלי אישור ייתכן שצריך לנכות ממנו מס ולהעביר לרשות המסים." },
    { id: "salary", g: "people", name: "שכר עובדים", rule: "pct", pct: 100, vat: "none", src: "guide", short: "100%", doc: "other",
      eg: "שכר ברוטו, ביטוח לאומי מעסיק, פנסיה, הבראה",
      how: "רושמים את עלות המעסיק המלאה לפי דוח השכר החודשי. בעוסק או בשותפות, כסף שהבעלים מושכים לעצמם אינו שכר ואינו הוצאה." },
    { id: "cpa", g: "people", name: "רואה חשבון, עורך דין וייעוץ", rule: "pct", pct: 100, vat: "inv", src: "guide", short: "100%",
      eg: "הנהלת חשבונות, חוזים, ייעוץ עסקי",
      how: "שכר טרחה שוטף. הוצאות על הקמת העסק עצמו רושמים ב״הוצאות הקמה״." },

    /* ---- growth ---- */
    { id: "ads", g: "growth", name: "פרסום ושיווק", rule: "pct", pct: 100, vat: "inv", src: "guide", short: "100%",
      eg: "Google, LinkedIn, עיצוב לוגו, כרטיסי ביקור, צילום",
      how: "בפרסום אצל חברות זרות שומרים את החשבונית החודשית מהמערכת ובוחרים ״חשבונית מספק בחו״ל״.",
      check: "תשלום לספק פרסום זר עשוי לחייב דיווח (טופס 856)." },
    { id: "gifts", g: "growth", name: "מתנות ללקוחות, לספקים ולעובדים", rule: "gift", vat: "none", src: "reg", short: "עד 240 ₪ לאדם",
      eg: "מתנת חג ללקוח, זר לסיום פרויקט",
      whoLabel: "מי קיבל את המתנה", who: true, abroad: true,
      how: "עד 240 ₪ לשנה לכל מקבל (בחו״ל עד 15 דולר). רושמים כל מקבל בנפרד, עם שם מלא. התקנות דורשות לתעד מי קיבל ואיפה.",
      check: "קיזוז מע״מ על מתנות תלוי במקרה. כאן חושב ללא קיזוז." },
    { id: "meals", g: "growth", name: "ארוחות ואירוח בארץ", rule: "options", vat: "none", src: "reg", short: "לא מוכר, מלבד אורח מחו״ל",
      eg: "מסעדה עם לקוח, ארוחת צוות",
      optLabel: "את מי אירחתם",
      options: [{ id: "il", name: "אורחים מישראל", pct: 0, vat: "none" }, { id: "abroad", name: "אורח שהגיע מחו״ל", pct: 100, vat: "inv" }],
      how: "אירוח בארץ לא מוכר, גם אם הייתה פגישת עבודה. היוצא מן הכלל הוא אורח מחו״ל: רושמים בהערות את שמו, את הארץ שממנה הגיע ואת מטרת הפגישה." },
    { id: "course", g: "growth", name: "השתלמויות, קורסים וכנסים", rule: "options", vat: "inv", src: "guide", short: "100% אם שומר על ידע קיים",
      eg: "קורס כתיבה טכנית מתקדם, כנס מקצועי",
      optLabel: "סוג הלימוד",
      options: [{ id: "keep", name: "עדכון ידע בתחום שבו אנחנו עובדים", pct: 100 }, { id: "new", name: "מקצוע חדש או תואר אקדמי", pct: 0, vat: "none" }],
      how: "מוכר כשהלימוד שומר על הידע המקצועי הקיים או מעדכן אותו. לצרף תוכנית קורס או הזמנה לכנס." },
    { id: "books", g: "growth", name: "ספרות מקצועית ותקנים", rule: "pct", pct: 100, vat: "inv", src: "guide", short: "100%",
      eg: "תקני ISO ו־MIL, ספרים, מנויים מקצועיים",
      how: "רק חומר מקצועי בתחום העסק. עיתון כללי לא מוכר." },
    { id: "member", g: "growth", name: "דמי חבר באיגוד מקצועי", rule: "pct", pct: 100, vat: "inv", src: "check", short: "100%",
      eg: "איגוד כותבים טכניים, PMI, לשכה מקצועית",
      how: "איגוד שקשור ישירות לתחום העיסוק.", check: "לא נמצא מקור מפורש לשיעור ההכרה. לאשר עם רואה החשבון." },
    { id: "cloth", g: "growth", name: "ביגוד עם לוגו", rule: "options", vat: 80, src: "reg", short: "80% או 100%",
      eg: "חולצות עם לוגו, ביגוד מגן",
      optLabel: "סוג הביגוד",
      options: [{ id: "brand", name: "ביגוד שמזהה את העסק ואפשר ללבוש גם ביום־יום", pct: 80 }, { id: "work", name: "ביגוד מגן או מדים שלא מתאימים לשימוש פרטי", pct: 100, vat: "inv" }, { id: "plain", name: "בגדים רגילים או חליפה", pct: 0, vat: "none" }],
      how: "הבגד צריך לזהות את העסק באופן בולט, או להיות כזה שחובה ללבוש בעבודה.", check: "שיעור קיזוז המע״מ נלקח ממדריך של רואי חשבון ולא מהתקנות." },

    /* ---- travel ---- */
    { id: "car", g: "travel", name: "הוצאות רכב", rule: "options", vat: "mixcar", src: "reg", short: "45%",
      eg: "דלק, טעינה, טיפולים, ביטוח, רישוי, ליסינג, כבישי אגרה",
      optLabel: "איזה רכב",
      options: [{ id: "own", name: "רכב פרטי", pct: 45 }, { id: "emp", name: "רכב שהעסק נותן לעובד שכיר (עם זקיפת שווי)", pct: 100 }, { id: "moto", name: "אופנוע", pct: 25 }],
      how: "רושמים את מלוא הסכום. חובה לרשום קריאת מד אוץ ב־1 בינואר וב־31 בדצמבר, וגם ביום קנייה או מכירה.",
      check: "החוק מאפשר את הגבוה מבין 45% לבין ההוצאות מעל שווי השימוש. כאן חושב 45%, ורואה החשבון יבדוק בסוף השנה מה עדיף. גם חניה אצל לקוח חושבה כאן ב־45%, ויש מקורות שמכירים בה במלואה." },
    { id: "taxi", g: "travel", name: "תחבורה ציבורית ומוניות", rule: "pct", pct: 100, vat: "inv", src: "check", short: "100%",
      eg: "רכבת לפגישה, מונית ללקוח",
      how: "רק נסיעות לצורך העסק. בהערות רושמים לאן נסעתם ולמה.", check: "לא נמצא מקור מפורש לשיעור. נסיעה קבועה מהבית למשרד עלולה לא להיות מוכרת." },
    { id: "hotel", g: "travel", name: "לינה בארץ", rule: "lodgeIL", vat: "none", src: "reg", short: "עד תקרה ללילה",
      eg: "מלון ליד לקוח בדרום או בצפון", nights: true, usd: true,
      how: "מוכר רק במרחק 100 ק״מ ויותר מהבית ומהמשרד, או לצורך כנס מקצועי. התקרה נקבעת בדולרים לכל לילה.",
      check: "קיזוז המע״מ תלוי במקרה. כאן חושב ללא קיזוז." },
    { id: "flight", g: "travel", name: "טיסות לחו״ל", rule: "pct", pct: 100, vat: "none", src: "reg", short: "100%",
      eg: "טיסה לפגישת לקוח או לכנס", trip: true,
      how: "מחלקת תיירים ועסקים מוכרות במלואן. במחלקה ראשונה מוכר רק מחיר כרטיס במחלקת עסקים, ולכן רושמים רק אותו. שומרים הזמנה, תוכנית פגישות ודרכון או כרטיס עלייה." },
    { id: "hotelab", g: "travel", name: "לינה בחו״ל", rule: "lodgeAbroad", vat: "none", src: "reg", short: "עד תקרה ללילה",
      eg: "מלון, דירה לתקופת הנסיעה", trip: true, nights: true, usd: true, dear: true, doc: "foreign",
      how: "רושמים את אותו שם נסיעה בכל ההוצאות של הנסיעה, כי התקרה תלויה במספר הלילות הכולל. בשבעת הלילות הראשונים התקרה גבוהה יותר." },
    { id: "perdiem", g: "travel", name: "שהייה בחו״ל (אוכל ונסיעות)", rule: "perdiem", vat: "none", src: "reg", short: "עד תקרה ליום",
      eg: "ארוחות, מוניות ותחבורה בחו״ל", trip: true, days: true, usd: true, dear: true, doc: "foreign",
      optLabel: "האם נרשמה גם לינה",
      options: [{ id: "with", name: "כן, רשמנו לינה בנסיעה הזו" }, { id: "without", name: "לא, לא היו הוצאות לינה" }],
      how: "רושמים שורה אחת לכל הנסיעה: הסכום הכולל ומספר הימים. המערכת מכירה עד התקרה היומית." },
    { id: "carab", g: "travel", name: "השכרת רכב בחו״ל", rule: "carAbroad", vat: "none", src: "reg", short: "עד 80 דולר ליום",
      eg: "השכרה, דלק וביטוח בחו״ל", trip: true, days: true, usd: true, doc: "foreign",
      how: "רושמים את מספר ימי ההשכרה ואת הסכום הכולל." },

    /* ---- money ---- */
    { id: "insure", g: "money", name: "ביטוח עסקי", rule: "pct", pct: 100, vat: "none", src: "guide", short: "100%", doc: "other",
      eg: "אחריות מקצועית, צד שלישי, תכולה, סייבר",
      how: "ביטוח של העסק בלבד. ביטוח חיים ובריאות פרטיים לא רושמים כאן." },
    { id: "bank", g: "money", name: "עמלות בנק, אשראי וסליקה", rule: "pct", pct: 100, vat: "inv", src: "guide", short: "100%", doc: "other",
      eg: "דמי ניהול חשבון, עמלת סליקה, המרת מטבע",
      how: "כדאי לנהל חשבון בנק נפרד לעסק ולרשום פעם בחודש לפי דף החשבון." },
    { id: "interest", g: "money", name: "ריבית על הלוואה לעסק", rule: "pct", pct: 100, vat: "none", src: "check", short: "100%", doc: "other",
      eg: "ריבית על הלוואה למימון ציוד",
      how: "רק הריבית. החזר הקרן אינו הוצאה.", check: "ההכרה תלויה בכך שההלוואה שימשה את העסק." },
    { id: "setup", g: "money", name: "הוצאות הקמה ולפני הפתיחה", rule: "pct", pct: 100, vat: "none", src: "check", short: "לבדיקה",
      eg: "אגרת רישום חברה, הסכם מייסדים, מיתוג ראשוני",
      how: "שומרים כל מסמך מהיום הראשון, גם אם שילמתם מהכיס, ובוחרים מי שילם. ציוד שנקנה לפני הפתיחה רושמים ב״ציוד וריהוט״.",
      check: "חלק מהוצאות ההקמה נחשבות השקעה ולא הוצאה שוטפת, והמע״מ על חשבוניות מלפני הרישום תלוי במקרה. רואה החשבון יקבע." },

    /* ---- not recognized ---- */
    { id: "fine", g: "no", name: "קנסות", rule: "pct", pct: 0, vat: "none", src: "guide", short: "0%", doc: "other",
      eg: "דוח חניה, קנס מרשות המסים", how: "לא מוכר. רושמים רק אם העסק שילם, כדי שהתשלומים בבנק יתאימו." },
    { id: "donate", g: "no", name: "תרומות", rule: "pct", pct: 0, vat: "none", src: "guide", short: "זיכוי, לא הוצאה", doc: "receipt",
      eg: "תרומה לעמותה מוכרת", how: "תרומה אינה הוצאה, אבל תרומה למוסד מאושר (סעיף 46) יכולה לזכות בזיכוי ממס. שומרים את הקבלה." },
    { id: "private", g: "no", name: "הוצאה פרטית", rule: "pct", pct: 0, vat: "none", src: "guide", short: "0%",
      eg: "קניות לבית, ביגוד רגיל, ארוחת צהריים", how: "לא מוכר. אם העסק שילם על הוצאה פרטית, רושמים אותה כאן כדי שרואה החשבון ידע." },
    { id: "pension", g: "no", name: "פנסיה וקרן השתלמות של הבעלים", rule: "pct", pct: 0, vat: "none", src: "check", short: "בדוח האישי", doc: "other",
      eg: "הפקדות של עצמאי לעצמו", how: "לא רושמים כהוצאה של העסק. ההטבה ניתנת בדוח האישי של כל אחד. הפקדות מעסיק לעובד שכיר רושמים ב״שכר עובדים״." }
  ],

  SOURCES: [
    ["תקנות מס הכנסה (ניכוי הוצאות מסויימות)", "https://www.btl.gov.il/Laws1/02_0103_100045.pdf"],
    ["תקנות מס הכנסה (ניכוי הוצאות רכב)", "https://www.btl.gov.il/Laws1/02_0103_100052.pdf"],
    ["רשות המסים: חוברת סכומים מתואמים לשנת 2026", "https://www.capitax.co.il/Attachments/15042026.pdf"],
    ["תקנות מס ערך מוסף", "https://www.btl.gov.il/Laws1/02_0022_100000.pdf"],
    ["תקנה 18 לתקנות מע״מ, הסבר של רואה חשבון", "https://www.bshcpa.co.il/%D7%AA%D7%A7%D7%A0%D7%94-18-%D7%A7%D7%99%D7%96%D7%95%D7%96-%D7%AA%D7%A9%D7%95%D7%9E%D7%95%D7%AA/"],
    ["מי לא יכול להיות עוסק פטור (תקנה 13)", "https://www.greeninvoice.co.il/magazine/who-can-be-exempt-dealer/"],
    ["שותפות עסקית: רישום ומיסוי 2026", "https://zcpa.co.il/Article/business-partnership-registration-tax-guide-2026"],
    ["הוצאות נסיעה לחו״ל 2026", "https://bernsteincpa.co.il/articles/travel-expenses-abroad-2026.html"],
    ["מספר הקצאה: ספים ומועדים", "https://zcpa.co.il/Article/maam-18-achuz-2026"],
    ["רשימת הוצאות מוכרות 2026", "https://hpcpa.co.il/guides/hotzaot-mukarot/"],
    ["הוצאות מוכרות לעוסק מורשה ופטור", "https://adircpa.com/guides/recognized-expenses"],
    ["שיעורי פחת", "https://roeahesbon.com/%D7%A9%D7%99%D7%A2%D7%95%D7%A8%D7%99-%D7%A4%D7%97%D7%AA/"]
  ]
};
if (typeof module !== "undefined") module.exports = EX_RULES;
