# تشغيل الدخول بجوجل — برنامج اللياقة والرياضة

الدخول بجوجل لازم لازم، وهو جاهز في الكود. اللي ناقص مفاتيحك أنت،
وتتحط في Supabase مباشرة، **وما تتبعتش في الشات أبداً**.

## الخطوات (مرة واحدة)

1. ادخل [Google Cloud Console](https://console.cloud.google.com/) بحسابك
   `miro@outlook.ie` واعمل مشروع جديد اسمه `fitness-sport`.
2. من القائمة: **APIs & Services ← OAuth consent screen**
   - اختار **External**، وحط اسم البرنامج «برنامج اللياقة والرياضة» وإيميلك.
   - بعد الحفظ اضغط **Publish app** عشان أي حد يقدر يدخل، مش بس حسابات التجربة.
3. **APIs & Services ← Credentials ← Create Credentials ← OAuth client ID**
   - Application type: **Web application**
   - Name: `fitness-sport web`
   - في **Authorized redirect URIs** حط رابط Supabase callback
     (هيتحدد بعد إنشاء مشروع Supabase، وشكله):
     `https://<PROJECT_REF>.supabase.co/auth/v1/callback`
4. انسخ الـ **Client ID** والـ **Client Secret** والصقهم بنفسك في Supabase:
   **Authentication ← Sign In / Providers ← Google**، فعّله واحفظ.
5. في Supabase: **Authentication ← URL Configuration**
   - Site URL: رابط الموقع العام
   - Redirect URLs: رابط الموقع + `org.egycloud.fitness://login-callback`
6. قول «جاهز» وبس. بعدها يتحط رابط Supabase والمفتاح العام (publishable)
   في `config.js` ويتجرب الدخول فعلياً قبل ما نقول إنه شغال.

## ملحوظة

- لو ظهرت «Wrong code» مرة واحدة أثناء تسجيل الدخول، ما تجربش كود تاني على طول.
- الـ Client Secret ما يتحطش في الكود ولا في GitHub ولا في الشات.
