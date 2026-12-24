"""Builds the I&D Projects website: python3 website/build.py
All wording lives in TEXT below, once per language. Output goes to website/public/."""
from pathlib import Path
from html import escape as e

EMAIL = "info@id-projects.com"
SITE = "https://id-projects.com"
OUT = Path(__file__).parent / "public"

TEXT = {
 "he": dict(
  dir="rtl", path="", other="en/index.html", other_name="English", other_lang="en",
  title="I&D Projects | כתיבה טכנית, הדרכה, ייעוץ, ניהול פרויקטים ופיתוח אפליקציות",
  desc="I&D Projects מגדירה, מתעדת, בונה ומטמיעה מערכות לחברות: כתיבה טכנית, הדרכה, ייעוץ, ניהול פרויקטים ואפליקציות בהתאמה אישית.",
  skip="דילוג לתוכן", nav=[("process","איך עובדים"),("services","שירותים"),("about","מי אנחנו"),("contact","יצירת קשר")],
  h1="טכנולוגיה מורכבת, מוסברת ומיושמת",
  sub="אפליקציות בהתאמה אישית, כתיבה טכנית, הדרכה, ייעוץ וניהול פרויקטים. צוות אחד שנשאר אתכם מהדרישה הראשונה ועד שהעובדים משתמשים במערכת.",
  cta="כתבו לנו", more="לשירותים שלנו",
  ph="מהדרישות ועד ההטמעה, עם צוות אחד",
  pl="אפשר לקחת אותנו לכל הדרך או לשלב אחד בלבד. כשאותו צוות מגדיר, בונה ומדריך, הידע לא הולך לאיבוד בדרך.",
  steps=[("מגדירים","יושבים עם מי שיעבוד עם המערכת, מבינים מה צריך וכותבים מסמך דרישות ברור."),
         ("בונים","מפתחים את האפליקציה בשלבים, ומראים לכם אותה תוך כדי עבודה."),
         ("מתעדים","כותבים מדריכים, נהלים ומסמכים טכניים שאנשים באמת קוראים."),
         ("מדריכים","מלמדים את הצוות שלכם לעבוד עם המערכת, עד שהוא מסתדר בלעדינו.")],
  sh="מה אנחנו עושים",
  build=("אפליקציות בהתאמה אישית","כשאין מוצר מדף שמתאים לדרך שבה אתם עובדים, אנחנו מגדירים איתכם את הדרישות ובונים אפליקציה סביב התהליך שלכם."),
  services=[("כתיבה טכנית","מדריכים למשתמש, הוראות עבודה, נהלים ומסמכי אפיון, בשפה ברורה ובמבנה שקל למצוא בו תשובה."),
            ("הדרכה","הדרכות לעובדים וחומרי לימוד, מותאמים למערכת שלכם ולאנשים שמשתמשים בה."),
            ("ייעוץ","עזרה בבחירת כלים, בסידור תהליכי עבודה ובהחלטה מה כדאי לבנות ומה עדיף לקנות."),
            ("ניהול פרויקטים","תוכנית, לוח זמנים ואחריות ברורה, עם תמונת מצב אחת שכולם רואים.")],
  ah="ה-I, ה-D ומה שביניהם",
  ap="אנחנו עוזרים לחברות להבין טכנולוגיה מורכבת ולהפעיל אותה. אתם עובדים ישירות עם שני האנשים שהקימו את החברה, מהשיחה הראשונה ועד הסוף.",
  people=[("I","ינון קנר",'מנכ"ל ומייסד שותף'),("D","דני גלמן",'משנה למנכ"ל ומייסד שותף')],
  ch="ספרו לנו מה אתם צריכים",
  cp="כמה שורות מספיקות: מה המערכת או התהליך, מה לא עובד היום ומתי צריך את זה."),
 "en": dict(
  dir="ltr", path="en/", other="../index.html", other_name="עברית", other_lang="he",
  title="I&D Projects | Technical writing, training, consulting, project management and custom apps",
  desc="I&D Projects defines, builds, documents and rolls out systems for companies: technical writing, training, consulting, project management and custom applications.",
  skip="Skip to content", nav=[("process","How we work"),("services","Services"),("about","About"),("contact","Contact")],
  h1="Complex tech, clearly delivered",
  sub="Custom applications, technical writing, training, consulting and project management. One team that stays with you from the first requirement until your people are using the system.",
  cta="Write to us", more="See our services",
  ph="From requirements to rollout, with one team",
  pl="Bring us in for the whole way or for a single stage. When the same team defines, builds and trains, nothing gets lost between handoffs.",
  steps=[("Define","We sit with the people who will use the system, learn what they need and write clear requirements."),
         ("Build","We develop the application in stages and show it to you as we go."),
         ("Document","We write guides, procedures and technical documents that people actually read."),
         ("Train","We teach your team to work with the system until they no longer need us.")],
  sh="What we do",
  build=("Custom applications","When no off-the-shelf product fits the way you work, we define the requirements with you and build an application around your process."),
  services=[("Technical writing","User guides, work instructions, procedures and specifications, in plain language and organised so answers are easy to find."),
            ("Training","Staff training and learning materials, made for your system and the people who use it."),
            ("Consulting","Help choosing tools, sorting out work processes and deciding what to build and what to buy."),
            ("Project management","A plan, a schedule and clear ownership, with one status picture that everyone can see.")],
  ah="The I, the D and what connects them",
  ap="We help companies understand complex technology and put it to work. You work directly with the two people who founded the company, from the first conversation to the end.",
  people=[("I","Inon Kanner","CEO and co-founder"),("D","Danny Gelman","Deputy CEO and co-founder")],
  ch="Tell us what you need",
  cp="A few lines are enough: what the system or process is, what isn't working today and when you need it."),
}

LOGO = 'I<span>&amp;</span>D Projects'

def page(lang, t):
    up = "../" if t["path"] else ""
    li = lambda items: "\n".join(f"      <li><h3>{e(a)}</h3><p>{e(b)}</p></li>" for a, b in items)
    person = [f'<div class="person"><span class="big" aria-hidden="true">{a}</span><div dir="{t["dir"]}" style="text-align:inherit"><b>{e(b)}</b><span>{e(c).replace("co-founder", "<i>co-founder</i>")}</span></div></div>' for a, b, c in t["people"]]
    return f'''<!DOCTYPE html>
<html lang="{lang}" dir="{t["dir"]}">
<head>
<meta charset="utf-8">
<title>{e(t["title"])}</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="{e(t["desc"])}">
<meta name="theme-color" content="#0e1222">
<link rel="canonical" href="{SITE}/{t["path"]}">
<link rel="alternate" hreflang="he" href="{SITE}/">
<link rel="alternate" hreflang="en" href="{SITE}/en/">
<link rel="alternate" hreflang="x-default" href="{SITE}/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="I&amp;D Projects">
<meta property="og:title" content="{e(t["h1"])}">
<meta property="og:description" content="{e(t["desc"])}">
<meta property="og:url" content="{SITE}/{t["path"]}">
<meta property="og:image" content="{SITE}/share-{lang}.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="{up}favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="{up}apple-touch-icon.png">
<link rel="stylesheet" href="{up}style.css">
</head>
<body>
<a class="skip" href="#main">{t["skip"]}</a>
<header class="top"><div class="wrap">
  <a class="logo" href="#main" aria-label="I&amp;D Projects">{LOGO}</a>
  <nav>{"".join(f'<a href="#{i}">{e(n)}</a>' for i, n in t["nav"])}</nav>
  <a class="lang" href="{t["other"]}" lang="{t["other_lang"]}" hreflang="{t["other_lang"]}">{t["other_name"]}</a>
</div></header>
<main id="main">
<section class="hero"><div class="wrap">
  <div class="text">
    <h1>{e(t["h1"])}</h1>
    <p>{e(t["sub"])}</p>
    <div class="acts"><a class="button" href="#contact">{t["cta"]}</a><a class="plain" href="#services">{t["more"]}</a></div>
  </div>
  <span class="amp" aria-hidden="true">&amp;</span>
</div></section>
<section class="process" id="process"><div class="wrap">
  <h2>{e(t["ph"])}</h2>
  <p class="lead">{e(t["pl"])}</p>
  <ol class="line">
{li(t["steps"])}
  </ol>
</div></section>
<section class="services" id="services"><div class="wrap">
  <h2>{e(t["sh"])}</h2>
  <div class="build"><h3>{e(t["build"][0])}</h3><p>{e(t["build"][1])}</p></div>
  <ul class="rest">
{li(t["services"])}
  </ul>
</div></section>
<section class="about" id="about"><div class="wrap">
  <div class="intro"><h2>{e(t["ah"])}</h2><p>{e(t["ap"])}</p></div>
  <div class="people">{person[0]}<span class="big and" aria-hidden="true">&amp;</span>{person[1]}</div>
</div></section>
<section class="contact" id="contact"><div class="wrap">
  <h2>{e(t["ch"])}</h2>
  <div><p>{e(t["cp"])}</p><a class="button mail" href="mailto:{EMAIL}">{EMAIL}</a></div>
</div></section>
</main>
<footer><div class="wrap"><span class="logo">{LOGO}</span><span>© 2026 I&amp;D Projects</span></div></footer>
</body>
</html>
'''

for lang, t in TEXT.items():
    (OUT / t["path"]).mkdir(parents=True, exist_ok=True)
    (OUT / t["path"] / "index.html").write_text(page(lang, t), encoding="utf-8")

(OUT / "404.html").write_text('''<!DOCTYPE html>
<html lang="he" dir="rtl"><head><meta charset="utf-8"><title>הדף לא נמצא | I&amp;D Projects</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/style.css"></head>
<body><main class="missing wrap"><h1>הדף לא נמצא</h1><p lang="en" dir="ltr">This page does not exist.</p>
<a class="button" href="/">לדף הבית</a></main></body></html>
''', encoding="utf-8")
(OUT / "robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {SITE}/sitemap.xml\n")
(OUT / "sitemap.xml").write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>{SITE}/</loc></url><url><loc>{SITE}/en/</loc></url></urlset>\n')
