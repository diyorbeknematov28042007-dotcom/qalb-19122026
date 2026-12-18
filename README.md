# Yangi Qalb

**Salomatlik · Muhabbat · Oila**

Yangi Qalb — ayollar salomatligi, hayz siklini kuzatish, homiladorlik va juftlik munosabatlarini birlashtirishga mo‘ljallangan mustaqil platforma.

## Ishlab chiqish bosqichlari

| Bosqich | Vazifalar | Holat |
|---|---|---|
| 01 | Kirish, ro‘yxatdan o‘tish, Telegram bog‘lash, profil va juftlik | Dastlabki kod tayyor; jonli integratsiya kutilmoqda |
| 02 | Asosiy oyna, taqvim, dastlabki interfeyslar | Keyingi muhokama |
| 03 | Qo‘shimcha funksiyalar, AI va xizmatlar | Keyingi muhokama |

Oilaviy psixologlar, ginekologlar va juftliklar uchun marketplace kelajakda kengaytirish uchun rejalashtirilgan. Hozir **Stage 01** ning dastlabki kodi yozildi. Production hosting va haqiqiy Telegram integratsiyasi hali sozlanmagan.

## Stage 01 — autentifikatsiya va profil

### 1. Platformalar

- Telegram Mini App — asosiy interfeys.
- Telegram Bot — Mini App'ni ochish, juftlik takliflarini yetkazish va foydalanuvchi tanlagan eslatmalarni yuborish. Bot ichida ilova funksiyalari takrorlanmaydi.
- Oddiy login/parol va Telegram Login orqali bitta shaxsiy akkauntga kirish.
- Mini App'da Telegram initData serverda tekshiriladi; tashqi brauzerda Telegram Login integratsiyasi qo‘llanadi. Integratsiya tafsilotlari implementatsiya vaqtida rasmiy hujjatlar asosida tekshiriladi.
- Telegram akkauntini bog‘lash — Stage 01 uchun majburiy; juftlikni bog‘lash ixtiyoriy. Eslatmalar olishga qo‘shimcha rozilik so‘raladi.

### 2. Kirish ekrani

- Yangi Qalb logotipi va nomi.
- Login va parol maydonlari; parolni ko‘rsatish/yashirish.
- “Kirish” tugmasi.
- “Telegram orqali kirish” muqobil usuli.
- “Ro‘yxatdan o‘tish” va “Parolni unutdingizmi?” havolalari.
- Xato bo‘lsa maydon yonida qisqa, tushunarli xabar; yuklanish vaqtida takroriy bosish bloklanadi.
- Telegram orqali kiruvchi yangi foydalanuvchi oddiy login va parol yaratib, mavjud Telegram identifikatoriga biriktiradi. Mavjud akkauntga kirganda onboarding takrorlanmaydi (tugallanmagan bo‘lsa davom etadi).

### 3. Ro‘yxatdan o‘tish ketma-ketligi

1. **Xush kelibsiz** — til (o‘zbek/rus) va boshlash.
2. **Login va parol yarating** — noyob login, parol va tasdiqlash; login bandligini tekshirish.
3. **Telegram orqali kirishga ruxsat bering** — Telegram akkauntini xavfsiz bog‘lash, eslatmalar uchun rozilik sozlamasi. Mini App orqali allaqachon tasdiqlangan Telegram identifikatori qayta so‘ralmaydi.
4. **Sizni kim deb chaqiraylik?** — ism yoki taxallus.
5. **O‘zingiz haqingizda** — jins, tug‘ilgan sana; profil rasmi ixtiyoriy.
6. **Maqsadingiz qanday?** — shaxsiy salomatlik, siklni kuzatish, homiladorlikni rejalashtirish/kuzatish, munosabatlar, juftini qo‘llab-quvvatlash kabi mos variantlar.
7. **Juftingizni qo‘shing** — taklif yuborish, taklif kodini kiritish yoki o‘tkazib yuborish.
8. **Tayyor!** — profil saqlanadi; keyingi bosqichda asosiy oynaga o'tiladi.

Onboarding ekranlari bittadan savol yoki mazmunan bog‘liq maydonlardan iborat. Orqaga qaytish, progress indikatori, “Davom etish” tugmasi va tugallanmagan jarayonni davom ettirish imkoniyati bo‘ladi. Juftliksiz foydalanuvchi ham barcha tegishli shaxsiy funksiyalardan foydalanishi mumkin.

### 4. Juftlik tizimi

- Har bir shaxs alohida akkaunt, Telegram identifikatori, login va parolga ega.
- Ayol yoki erkak juftlik taklifini yuborishi mumkin: Telegram orqali ulashiladigan bir martalik havola yoki 6 xonali kod.
- Taklif 24 soat amal qilishi — hozirgi ishchi qoida. Muddati tugagan yoki ishlatilgan taklif qayta ishlamaydi; yangisi yaratiladi.
- Taklifni olgan juft Mini App'ni ochadi. Akkaunti mavjud bo‘lsa kiradi; mavjud bo‘lmasa ro‘yxatdan o‘tadi. Taklif konteksti ro‘yxatdan o‘tish davomida saqlanadi.
- Taklif yuboruvchining ismi ko‘rsatiladi; juft “Qabul qilish” yoki “Rad etish”ni tanlaydi.
- Qabul qilgandan keyin ikkala akkaunt umumiy Couple ID bilan bog‘lanadi; bir foydalanuvchiga bir vaqtning o‘zida faqat bitta faol juftlik.
- O‘z akkauntiga taklif yuborish, o‘tgan taklifni takrorlash va bir nechta bog‘lanish taqiqlanadi.
- Alohida akkauntlar saqlanadi. Bog‘lanish tugatilganda juftning shaxsiy ma’lumotlarga kirish huquqi bekor qilinadi.

| Ma’lumot | Ruxsat |
|---|---|
| Sikl, ovulyatsiya, homiladorlik holati, kayfiyat | Faqat egasining aniq, ixtiyoriy va bekor qilinadigan roziligi bilan (Stage 02/03) |
| Umumiy taqvim va juftlik mashg‘ulotlari | Ikkala juftga (keyingi bosqichlar) |
| Shaxsiy kundalik, AI yozishmalari, parol | Sukut bo‘yicha faqat egasiga; parol hech qachon ulashilmaydi |

Stage 01 da takliflar, bog‘lanish va ruxsatlar infratuzilmasi tayyorlanadi; sikl yoki AI funksiyalarining o‘zi keyingi bosqichga tegishli.

### 5. Profil

| Maydon yoki sozlama | Holati |
|---|---|
| Ism/taxallus, login | Majburiy |
| Jins, tug‘ilgan sana, maqsad | Onboarding |
| Telegram bog‘lanishi | Majburiy |
| Profil rasmi | Ixtiyoriy |
| Juft, munosabat boshlangan yoki nikoh sanasi | Ixtiyoriy |
| Til, maxfiylik va eslatmalar | Tahrirlanadi |
| Parolni o‘zgartirish, sessiyalar, chiqish | Mavjud |
| Juftlikni uzish, akkauntni o‘chirish | Mavjud |

### 6. Telegram bot

- /start — qisqa salomlashuv va “Yangi Qalb’ni ochish”.
- Eslatmalar — sozlash va o‘chirish.
- Juftlik takliflari — Mini App'ga yo‘naltirish.
- Bildirishnomalarda sukut bo‘yicha nozik salomatlik tafsilotlari ochiq matnda yuborilmaydi.
- Bot tokeni va autentifikatsiya sirlari faqat server muhitida saqlanadi.

### 7. Xavfsizlik va qabul mezonlari

- [ ] Login/parol va Telegram orqali mavjud akkauntga kirish ishlaydi.
- [ ] Telegram identifikatori serverda tekshiriladi; bir Telegram akkaunti boshqa akkauntni egallab ololmaydi.
- [ ] Parollar zamonaviy saltli xesh bilan saqlanadi; hech qachon ochiq matnda saqlanmaydi.
- [ ] Kirish urinishlari hamda 6 xonali taklif kodi uchun server darajasida rate limit qo‘llanadi.
- [ ] Sessiya qayta ochilganda saqlanadi; chiqish va xavfsiz parol tiklash ishlaydi.
- [ ] Onboarding va profil tahriri ishlaydi; jufti bo‘lmasa o‘tkazib yuborish mumkin.
- [ ] Taklif yuborish, qabul qilish, rad etish, bekor qilish va muddati tugashi tekshiriladi.
- [ ] Juftlikni uzish ruxsatlarni darhol bekor qiladi; shaxsiy akkauntlar saqlanadi.
- [ ] Ma’lumotlarga kirish serverda tekshiriladi; maxfiylik, rozilik va o‘chirish mexanizmlari mavjud.
- [ ] Bot Mini App'ni ochadi, ruxsatli bildirishnomalarni yuborish uchun tayyor.
- [ ] iOS va Android Telegram Mini App'da klaviatura, safe area, scroll, qaytish va yuklanish holatlari tekshiriladi.
- [ ] Glassmorphism uslubi barcha Stage 01 ekranlarida bir xil.

## Dizayn yo‘nalishi — Glassmorphism

Quyidagi vizual konsepsiya Yangi Qalb uchun ilgari yaratilgan. Unda kelajakdagi asosiy oyna, AI va xizmatlar ham aks etgan; ular Stage 01 da ishlab chiqilmaydi. Stage 01 uchun ushbu ranglar, shisha effektlari va vizual til olinadi. Rasm aniq UI maketi emas, dizayn referensi.

<img src="docs/design/glassmorphism-reference.jpg" width="460" alt="Yangi Qalb — pushti-lavanda Glassmorphism konsepsiyasi">

### Ranglar (ishchi palitra)

| Rang | HEX | Vazifa |
|---|---|---|
| Rose | #D45B89 | Asosiy tugmalar va faol holatlar |
| Blush | #FBE1E9 | Yumshoq pushti fon |
| Lavender | #E9DDF6 | Gradient va shisha fon |
| Deep rose | #71394F | Asosiy matn |
| White | #FFFFFF | Shaffof shisha qatlamlar |

### Stage 01 ekranlarining vizual tarkibi

| Ekran | Kompozitsiya |
|---|---|
| Xush kelibsiz | Yumshoq gradient, Yangi Qalb logotipi, bitta asosiy harakat |
| Kirish va ro‘yxatdan o‘tish | Yarim shaffof kartochka, aniq inputlar, Telegram Login tugmasi |
| Telegram bog‘lash | Telegram ikonasi, qisqa tushuntirish va ruxsat harakati |
| Ism, jins, sana, maqsad | Bir xil kartochka uslubi, progress, aniq tanlovlar |
| Juftlik taklifi | Yurak motivi, taklif kodi, ulashish, “Menda kod bor” va “O‘tkazib yuborish” |
| Taklifni qabul qilish | Taklif yuboruvchining ismi, qabul qilish va rad etish |
| Profil | Avatar, profil ma’lumotlari, juftlik, til, xavfsizlik va sozlamalar |

- Pushti va lavanda gradientlari, shaffof kartochkalar, backdrop blur, nozik oq chiziqlar, yumshoq yoritish va yumaloq qirralar.
- iOS uslubidagi minimalist navigatsiya, silliq animatsiya va haptic feedback (qo‘llab-quvvatlanadigan qurilmalarda).
- Matn kontrasti, klaviatura bilan foydalanish, kichik ekranlar va Telegram rang rejimlariga moslashuv; xiralashtirish imkoniyati bo‘lmagan qurilmalarda o‘qiladigan solid fon.
- Ortiqcha yozuvlar va dekorativ elementlar yo‘q; rasmda ko‘rsatilgan kelajakdagi navigatsiya yakuniy tasdiq emas.

## Keyingi qadam

Stage 01 dastlabki implementatsiyasi repoga yuklandi. Haqiqiy deploy, BotFather sozlamalari, alohida production PostgreSQL bazasi va xavfsizlik/maxfiylik auditi keyingi qadam.


## Stage 01 — kod (v0.1.0)

- **Frontend:** HTML, CSS Glassmorphism, JavaScript (mobile-first).
- **Backend:** Node.js HTTP API, server-side sessiyalar, PostgreSQL. Lokal ishlab chiqish uchun PGlite ishlatiladi; production uchun alohida PostgreSQL/Supabase ulanishi tayyorlangan.
- **Telegram:** initData va Login Widget signaturalarini tekshirish; bot webhook va scheduler endpoint.
- **Testlar:** `npm test` (integratsiya va kriptografik tekshiruvlar), `npm run test:ui` (mobil browser onboarding).

```bash
npm ci
npm test
npm run dev
```

**[Ishga tushirish va egasi bajaradigan sozlamalar](docs/SETUP.md)** — bot, HTTPS deploy, ma’lumotlar bazasi va eslatma schedule.

Hozirgi testlar lokal sintetik Telegram imzolari bilan o'tgan. Haqiqiy bot, haqiqiy mobil Telegram, Vercel deploy, avatar upload, munosabat/nikoh sanalari, qurilma sessiyalari ro‘yxati va production maxfiylik auditi hali yakunlanmagan. 

### Amaldagi Stage 01 interfeysi — mobil test skrinshotlari

Kirish va juftlik taklifi (test ma’lumotlari bilan, 390 px ekran):

<img src="docs/design/stage01-login.jpg" width="280" alt="Kirish ekrani"> <img src="docs/design/stage01-pair.jpg" width="280" alt="Juftlik taklifi ekrani">
