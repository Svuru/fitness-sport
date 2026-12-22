# برنامج اللياقة والرياضة — Egy Cloud

نسخة ويب عامة ثابتة (من غير خطوة بناء) + غلاف أندرويد Capacitor.
عربي مصري RTL، ثيم زجاجي أبيض/سيلفر/أسود ميتالك فوق جبال ثلجية وبحيرة.

## التشغيل
افتح `index.html` من أي خادم ثابت، أو انشر المجلد على GitHub Pages.

## الدخول بجوجل
إلزامي عبر Supabase. املأ `config.js` بـ `SUPABASE_URL` والمفتاح العام
(publishable) فقط — مفيش أسرار في الكود. خطوات المفاتيح في
`google-login-guide-ar.md`، وقاعدة البيانات في `schema.sql`
(كل مستخدم يشوف بياناته بس، RLS).

## الـAPK
`build-apk.yml` يبني APK على GitHub Actions (يتنقل لـ
`.github/workflows/build-apk.yml` من المتصفح) بتوقيع debug ثابت
(`scripts/apply-android-signing.js`) فكل نسخة تتثبت فوق اللي قبلها.
قبل Google Play لازم مفتاح release خاص في GitHub Secrets.

نسخة ١٣: باني برنامج حسب العضلات والمدة + خلفية جبال سيناء.
