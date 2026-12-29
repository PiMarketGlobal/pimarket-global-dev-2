PiMarket Global - حزمة نشر Cloudflare Worker (نموذج Testnet)

محتويات الحزمة:
- worker.js: كود API للخادم.
- wrangler.toml: إعدادات Wrangler وربط D1.
- schema.sql: إنشاء جدول المنتجات.

مهم جداً:
1) هذه حزمة مصدر للنشر وليست ملفاً يمكن استيراده مباشرة من زر رفع الملفات الثابتة.
2) لا تلصق worker.js داخل مجلد public ولا ترفعه كملف موقع ثابت.
3) يلزم نشر Worker عبر Wrangler CLI أو Cloudflare Workers Builds المرتبط بمستودع Git.
4) عدّل database_id في wrangler.toml وضع معرّف D1 الذي نسخته.
5) اربط قاعدة D1 باسم DB من إعدادات Worker، أو انشر باستخدام Wrangler بعد ضبط wrangler.toml.
6) إذا تطلب إعداد Pi API مفتاحاً، أضفه كـ Worker Secret باسم PI_API_KEY. لا تضعه داخل الملفات.
7) يجب أن يكون تطبيق الواجهة الأمامية معدلاً لإرسال Bearer token إلى POST /api/listings؛ النسخة الحالية من الواجهة قد تحتاج هذا التعديل.
8) هذا نموذج تجريبي فقط. لا توجد مدفوعات Pi أو إدارة طلبات أو استرداد أو تحويل أرباح أو حماية إنتاجية كاملة.
9) اختبر على Testnet فقط. لا تستخدم أموالاً حقيقية ولا تنشر بيانات حساسة.
PiMarket Update 
