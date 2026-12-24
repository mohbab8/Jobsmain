# Jobs على Pi Mainnet

## الملفات
- index.html : التطبيق
- api/ : الخادم (الدخول، الإعلانات، الدفع، الإرسال)
- schema.sql : جداول Supabase
- privacy.html و term.html : ضع بريدك فيهما
- package.json : المكتبة المطلوبة

## الخطوات
1. Supabase > SQL Editor: الصق محتوى schema.sql ثم Run.
2. GitHub: أنشئ مستودعاً باسم jobs وارفع كل الملفات مع بقاء مجلد api كما هو.
3. Vercel: Add New > Project > اختر مستودع jobs > Deploy.
4. Pi Developer Portal (داخل Pi Browser): أنشئ تطبيقاً جديداً على Pi Mainnet، وضع رابط Vercel ورابطي privacy.html و term.html.
5. التحقق من الدومين: انسخ النص الذي تعطيك إياه البوابة في ملف validation-key.txt وارفعه للمستودع.
6. Vercel > Settings > Environment Variables، ثم Redeploy:

| المتغير | القيمة |
|---|---|
| PI_API_KEY | مفتاح تطبيق Jobs من البوابة |
| SUPABASE_URL | رابط مشروع Supabase |
| SUPABASE_SERVICE_KEY | مفتاح secret / service_role |
| ADMIN_USERNAME | اسم مستخدمك في Pi |
| ADMIN_KEY | كلمة سر طويلة (20 حرفاً أو أكثر) |
| MAX_SEND | أكبر مبلغ في المرة، مثلاً 0.1 |
| PI_WALLET_SEED | العبارة السرية لمحفظة التطبيق (تبدأ بحرف S) |

7. افتح التطبيق من Pi Browser، سجّل الدخول، انشر إعلاناً، ثم جرّب زر الدعم.

## تحذير مهم
- PI_WALLET_SEED وSUPABASE_SERVICE_KEY يوضعان في Vercel فقط. لا ترسلهما لأحد ولا لي، ولا ترفعهما إلى GitHub.
- استخدم محفظة مخصصة للتطبيق فيها مبلغ صغير، وليست محفظتك الشخصية.
- على Mainnet الأموال حقيقية: جرّب أولاً بمبلغ صغير جداً.
- توفّر إرسال Pi للمستخدمين على Mainnet يعتمد على موافقة Pi وإعدادات تطبيقك. بقية التطبيق يعمل دونه، ويمكنك تأجيل PI_WALLET_SEED.
