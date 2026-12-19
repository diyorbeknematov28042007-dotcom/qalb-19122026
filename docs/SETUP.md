# Stage 01 — ishga tushirish

## Lokal ishlatish (hech qanday pullik xizmat shart emas)

Node.js 22+ va npm kerak.

```sh
npm ci
npm run check
npm test
npm run dev
```

http://localhost:3000 manzilida oching. Embedded PostgreSQL (PGlite) .qalb-data papkasida ishlaydi. Bu faqat ishlab chiqish uchun. Haqiqiy Telegram tokeni bo‘lmasa Telegram bog‘lash ekrani aktiv emas, lekin oddiy login va ro‘yxatdan o‘tish ishlaydi. Avtomatik browser testi Telegram imzosini test tokeni bilan sintetik ishlab chiqaradi.

```sh
npx playwright install chromium
npm run test:ui
```

## Egasi bajaradigan sozlamalar (keyin birga qilamiz)

1. Telegram @BotFather orqali aynan Yangi Qalb uchun alohida bot yarating. Bot tokenini GitHub yoki chatga ochiq joylamang. Bot username'ini yozib oling.
2. Yangi Qalb uchun alohida PostgreSQL/Supabase loyihasi tanlang. Yuristim yoki boshqa loyiha bazasidan foydalanmang. Haqiqiy salomatlik ma’lumotlarini qabul qilishdan avval ma’lumotlar joylashuvi, shifrlash, saqlash muddati, qonunchilik va maxfiylik talablari tekshirilishi shart.
3. Host (Vercel yoki doimiy Node hosting) ga repo'ni ulang. `.env.example` asosida environment variables'ni maxfiy sozlamalarda kiriting. Node.js 22+ tanlang.
4. `DATABASE_URL` — faqat backend foydalanadigan PostgreSQL connection string. Supabase uchun mos pooler URL va TLS/CA tekshiruvini sozlang; ishlab chiqarishda sertifikatni tekshirishni o‘chirmang. Alohida minimal huquqli backend DB rolini yarating; migratsiya uchun alohida administrator credential ishlating. `qalb` sxemasiga faqat backend rolini va kerakli SELECT/INSERT/UPDATE/DELETE huquqlarini bering; public Data API'ga sxemani qo‘shmang.
5. Ajratilgan bazada `db/schema.sql` ni migratsiya roli bilan ishga tushiring yoki bir martalik `npm run migrate` ishlating. Deploy runtime'da minimal huquqli DB credential'ni ishlating.
6. `APP_URL` — yakuniy HTTPS manzil (oxirida slash bo‘lmasin); `APP_SECRET` — uzun tasodifiy sir (masalan `openssl rand -hex 32`); `TELEGRAM_BOT_TOKEN`, `TELEGRAM_BOT_USERNAME`, `TELEGRAM_WEBHOOK_SECRET` va `CRON_SECRET` qiymatlari ham maxfiy environment sozlamalarida bo‘ladi. Production DB va APP_SECRET bo‘lmasa dastur ataylab ishga tushmaydi.
7. BotFather sozlamalarida Mini App (Main Mini App) HTTPS manzilini ulang va Telegram Login widget uchun domenni bog‘lang. Botga /start yuboring. So‘ng lokal maxfiy .env orqali `npm run setup:bot` bajaring; webhook, menudagi tugma va komandalar sozlanadi.
8. Eslatma yuborish uchun ishonchli scheduler orqali har 5–10 daqiqada `GET https://<domen>/api/cron/reminders` manzilini `Authorization: Bearer <CRON_SECRET>` bilan chaqirishni sozlang. Endpoint mahalliy vaqt bo‘yicha 30 daqiqalik oynada har bir foydalanuvchiga kuniga ko‘pi bilan bitta umumiy eslatmani claim qiladi; failed yuborishlar qayta avtomatik yuborilmaydi. /stop — eslatmalarni o‘chiradi.
9. Haqiqiy iPhone/Android Telegram Mini App, Telegram Login widget, webhook, reset va juftlik deep linkini end-to-end tekshiring. Vercel konfiguratsiyasi yozilgan; real hostingda rewrite va cookie holatlari tekshiriladi.

## API holati

- Oddiy login, server-side scrypt password hashing, server-side sessiyalar, Telegram HMAC bilan initData va legacy widget tasdig‘i, replay himoyasi.
- Profil, onboarding, taklif yaratish/preview/qabul qilish/bekor qilish, juftlikni uzish.
- Telegram orqali parolni tiklash, parolni o‘zgartirish, logout, akkauntni o‘chirish.
- Bot webhook va eslatma cron endpoint.
- O‘zbek va rus UI tarjimasi; API xatolik matnlari hozircha o‘zbekcha.
- Avatar upload, nikoh/munosabat sanalari, sessiyalar qurilmalar ro‘yxati, yakuniy maxfiylik/oferta, to‘liq data retention/export, monitoring, production xavfsizlik auditi keyingi takomillashtirishlar sifatida qolgan. Stage 02 hayz sikli va shaxsiy qaydlarni alohida, ixtiyoriy saqlaydi.

## Hujjatlar

- Telegram Mini Apps: https://core.telegram.org/bots/webapps
- Telegram Login Widget: https://core.telegram.org/widgets/login
- Telegram Bot API: https://core.telegram.org/bots/api
- PostgreSQL/Supabase connection: https://supabase.com/docs/guides/database/connecting-to-postgres

### Telegram Login — OpenID Connect (recommended for websites)

- BotFather → bot → Login Widget. Redirect URI: `https://qalb-rosy.vercel.app/api/telegram/oidc/callback`; Trusted Origin: `https://qalb-rosy.vercel.app`. Use the default RS256 algorithm.
- Vercel → project Settings → Environment Variables (Production): `TELEGRAM_OIDC_CLIENT_ID` from BotFather; `TELEGRAM_OIDC_CLIENT_SECRET` as a Secret. Redeploy after saving.
- The website prefers OIDC when both values are present; the Telegram Mini App continues to validate signed initData. The legacy widget remains a fallback only when OIDC is not configured.
- Server uses Authorization Code Flow with PKCE S256, a ten-minute signed HttpOnly state cookie bound to the current session, Telegram JWKS signature/claims validation and the explicit profile Telegram ID for account linking. No phone number scope is requested; bot messaging permission is requested for reminders, which are still opt-in in Qalb.
- Official provider documentation: https://core.telegram.org/bots/telegram-login

### Mobil va bot navigatsiyasi
- Telegram safeAreaInset + contentSafeAreaInset va native CSS env insets hisobga olinadi. Fullscreen uchun yuqori/pastki fallback; viewport/safe area eventlarida yangilanadi. Reduce Motion sozlamasi hurmat qilinadi.
- Botning /start yoki istalgan yangi xabarida eski buyruqlar ro‘yxati tozalanadi va matnli navigatsiya tugmalari chiqadi. Inline Web App tugmalari juftlik va eslatmalar sahifasiga yo‘naltiradi. Eski buyruqlar moslik uchun saqlangan.
- Juftlik startapp URL ochilganda taklif sessiyada saqlanadi va autentifikatsiya/onboardingdan so‘ng avtomatik ko‘rsatiladi. Qo‘lda 6 xonali kod yoki to‘liq havolani kiritish muqobil yo‘l. Bog‘lanish faqat aniq rozilikdan keyin.
- `qalb.accounts` va `qalb.telegram_proofs` jadvallariga nullable `telegram_profile jsonb` qo‘shildi; schema.sql idempotent. Faqat tasdiqlangan Telegram nomi va username, ID saqlanadi (telefon raqami yoki rasm yo‘q). Oldin bog‘langan hisob profilda yangilanishi mumkin; Bot API getChat ishlamasa Telegram ID ko‘rsatiladi.
- `npm run test:ui` 390px fullscreen/320px sheet, avtomatik taklif, Telegram profil va sessiyani tekshiradi. Haqiqiy iPhone Telegram WebView alohida tasdiqlanishi kerak.

## Stage 02 — Asosiy, Taqvim, Juftlik, Xizmatlar

- Mavjud bazaga `db/stage2.sql` migratsiyasini administrator roli bilan qo‘llang; `npm run migrate` ham ikkala sxemani yuklaydi. Besh yangi jadvalda RLS faol va runtime roliga huquq beriladi.
- Asosiy va Taqvim: shaxsiy kayfiyat, uyqu, simptom, qaydlar va ixtiyoriy sikl sozlamalari. Taqvim taxminiy; kontratsepsiya yoki tashxis vositasi emas. Salomatlik qaydlari juftga avtomatik uzatilmaydi.
- Juftlik: aʼzolar uchun matnli chat (7 soniyalik yangilanish), istaklar, sana bilan matnli xotiralar. Chat end-to-end shifrlangan deb daʼvo qilinmaydi; fayl/rasm biriktirish va push Stage 03 da kengaytirilgan. Juftlik uzilganda umumiy makon o‘chadi.
- Xizmatlar: suhbat savollari bilan to‘rtta o‘yin; psixolog katalogi kelajak uchun. O‘yinlar klinik test emas.
- Pastki navigatsiya va ochiladigan qayd oynalari Telegram safe area/content safe area hamda native insetlarni hisobga oladi. Klaviatura ochilganda navigatsiya yashiriladi. Haqiqiy qurilmada yakuniy tekshiruv zarur.

### Glassmorphism dizaynini sayqallash
- To‘rtta original Qalb maketi asosida faqat bezaklar `public/art/*.webp` fayllariga ajratildi. Matnlar, sanalar, suratlar va barcha boshqaruvlar jonli, foydalanuvchiga mos. Soxta akkaunt va soxta qayd ishlatilmaydi.
- Stage 02 pastel yorug‘ dizaynda, Telegram va iOS safe area avvalgidek hisoblanadi. Kichik ekranda kontent tabiiy scroll qilinadi.
- `db/schema.sql` dagi `avatar` ustuni ixtiyoriy 144px JPEG saqlaydi. Rasm brauzerda kichraytiriladi; faqat akkaunt egasi yuklaydi/o‘chiradi va faqat egasi hamda hozirgi bog‘langan jufti ko‘radi. Boshqa akkauntlar va Data API uchun ochilmaydi.
- Birgalikdagi testlar: 5 savolli mahalliy suhbat mashqi; klinik baho emas, javoblar bazaga yuborilmaydi.

## Stage 03 — Juftlik almashuvi va Telegram bildirishnomalari

- `db/stage3.sql` migratsiyasi mavjud qaydlarni saqlagan holda wishlist uchun havola/JPEG, xotira havolasi, juftlikning alohida rozilik sozlamalari va bildirishnoma navbatini qo‘shadi.
- Taqvimdagi «Ulashish sozlamalari» orqali har bir inson o‘z kayfiyat/alomat/uyqu/qaydlarini ulashishi mumkin. Hayz va sikl uchun alohida ruxsat (faqat ayol). Juft faqat o‘qiydi; ruxsatni istalgan paytda qaytarib olish mumkin. Hech qanday oldingi shaxsiy qayd avtomatik ulashilmaydi.
- Sikl taxminlari oxirgi 6 mos oraliq medianasiga asoslanadi; kamida 2 oraliq bo‘lmasa, kiritilgan davomiylik olinadi. Boshlanish/tugash sanasi real qayd sifatida belgilanadi. Taxmin kontratsepsiya yoki tibbiy tashxis uchun emas.
- Wishlistdagi rasm brauzerda JPEG ≤640px va ≤190k belgigacha kichraytiriladi; faqat juftlik a’zolariga autentifikatsiyalangan, cache qilinmaydigan API orqali beriladi. Havola faqat HTTP(S), server uni yuklamaydi. Xotira havolasini muallif tahrirlaydi.
- Profil → Bildirishnomalar: kunlik eslatma va juftlik xabarlari alohida boshqariladi. Bot /start qilingan va bloklanmagan bo‘lishi kerak. Xabarlar faqat umumiy bildirishnoma, ichki matn emas. Har tur bo‘yicha bir daqiqada bitta bildirishnoma, muvaffaqiyatsiz yuborish 3 martagacha urinib ko‘riladi.
- Production scheduler: Supabase pg_cron + pg_net, har daqiqada /api/cron/reminders. `QALB_SCHEDULER_SECRET` Vercel Production sensitive environment va Supabase Vault `qalb_scheduler_secret` da bir xil, GitHubga yozilmaydi. `CRON_SECRET` bilan eski integratsiya mosligi saqlanadi. Cron kechikishlari uchun 30 daqiqalik chegara; eslatma kuniga bir marta.
- iOS Telegram safe area va input focus holati: pastki navigatsiya yashiriladi, chat ixchamlashadi, fokus yo‘qolganda navigatsiya qaytadi. Haqiqiy iOS WebView testi zarur.

### Chat keyboard hotfix
- Suhbat yozish rejimida butun chat VisualViewport va Telegram viewport balandligining kichigiga moslanadi. VisualViewport scroll/resize hodisalari va Telegram safe-area hodisalari qayta o‘lchanadi; yozish paneli klaviatura ustida 8px oraliq bilan turadi.
- Faqat xabarlar ro‘yxati scroll qilinadi, oxirgi xabar yozishni boshlaganda ko‘rinadi. Yuborish tugmasi input fokusini saqlaydi; javob kutayotganda yangi yozilgan matn o‘chirilmaydi. Klaviatura yopilganda navigatsiya qaytadi.
- \`npm run test:chat-viewport\` (Playwright) 550px/430px viewportlar, Telegram resize, VisualViewport pan, yuborish fokusini va navigatsiya tiklanishini tekshiradi.

### Mobil rasm yuklash
- Profil va wishlist uchun yashirin input.click() o‘rniga bevosita bosiladigan native file input ishlatiladi. Har tanlovdan keyin input reset qilinadi; ayni faylni qayta tanlash mumkin. Wishlist oldindan ko‘rinishi, tayyorlanish/saqlash holati va aniq xatolik ko‘rsatadi.
- JPEG, PNG, WebP, HEIC/HEIF va brauzer ocha oladigan boshqa formatlar qurilmada JPEG ga o‘giriladi (fayl ≤40 MB, o‘lcham ≤70 MP); avatar 144px/12k, wishlist 640px/190k chegaralariga avtomatik kichrayadi. Asl foto serverga uzatilmaydi.
- Native HEIC decode ishlamasa \`heic-to@1.6.7\` CSP build faqat kerak bo‘lganda lokal modul sifatida yuklanadi; \`npm run vendor\` unmodified module va LGPL-3.0 litsenziyani public/vendor ga ko‘chiradi. Manba: https://github.com/hoppergee/heic-to ; npm arxiv: https://registry.npmjs.org/heic-to/-/heic-to-1.6.7.tgz ; libheif manba: https://github.com/strukturag/libheif . Faqat image va worker uchun blob: manbasi CSP da ruxsat etiladi, unsafe-eval qo‘shilmaydi.
- Telegram iOS gallery ochilmasa, shu sahifani tashqi brauzerda ochish uchun muqobil tugma mavjud (brauzer sessiyasi alohida bo‘lishi mumkin).
- UI smoke testi HEIC fixture, ikki marta native chooser, buzilgan rasmni qayta tanlash va juftlikda saqlangan rasmni ko‘rishni tekshiradi.
