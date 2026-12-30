# FitMaster

تطبيق عربي لللياقة البدنية مبني بـ React وPWA وCapacitor.

يتضمن الشاشة الرئيسية والإحصاءات والتمارين والمؤقت وجدول الأسبوع وإعدادات الإشعارات وحفظ التقدم محلياً.

## التشغيل

```bash
npm install
npm run dev
```

## بناء نسخة الويب

```bash
npm run build
npx cap sync android
```

يتم بناء APK أندرويد تلقائياً عبر GitHub Actions عند push إلى الفرع main.
