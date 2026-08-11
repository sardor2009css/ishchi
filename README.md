# Mardikor Bozor — Onlayn Ish Topish Platformasi

> Ishchi va ish beruvchini bir joyda birlashtiruvchi zamonaviy veb-ilova (maket/demo).
> O'zbekiston bozori uchun: kunlik/vaqtinchalik ish (mardikor, usta, yordamchi ishchi va h.k.)

Bu loyiha `mardikor-bozor-loyiha.md` texnik topshiriq asosida yaratilgan to'liq ishlaydigan frontend maketidir. Barcha funksiyalar brauzer ichida ishlaydi (Supabase o'rniga `localStorage` mock-baza ishlatiladi).

---

## O'rnatish va ishga tushirish

```bash
npm install
npm run dev        # rivojlantirish rejimi (http://localhost:5173)
```

Boshqa buyruqlar:

```bash
npm run build      # production build (dist/ papkasiga)
npm run preview    # build natijasini ko'rish
npm run lint       # oxlint tekshiruvi
```

## Talablar

- Node.js 18+ va npm

---

## Amalga oshirilgan funksiyalar

### Kirish / Ro'yxatdan o'tish
- Telefon raqam orqali **OTP** (kod demo rejimda ekranda ko'rsatiladi)
- **Telegram orqali** bir bosishda login (simulyatsiya)
- Rolni tanlash: ishchi / ish beruvchi (`/onboarding`)
- Tezkor demo hisoblar: 👷 Ishchi, 🏢 Ish beruvchi, 🛡️ Admin

### Ishchi profili
- Ism, rasm, kasb turlari, tajriba, kunlik narx, manzil, telefon, Telegram username, "O'zi haqida"
- Reyting va sharhlar (⭐ 1–5)
- **"Bo'sh" / "Band"** statusi + kunlik eslatma (dashboardda)

### Ish beruvchi — e'lon joylash
- Kasb, tavsif, manzil, narx, necha kishi, sana (`/jobs/new`)
- E'lon joylangach — mos ishchilarga **Telegram bot orqali xabar** simulyatsiyasi (bildirishnoma oynasi)

### Qidiruv va filtrlash
- Kasb, viloyat, narx, reyting bo'yicha saralash, faqat bo'sh ishchilar
- **Xarita ko'rinishi** (OpenStreetMap + Leaflet) ishchilar/e'lonlar pinlar bilan, bosilganda mini-karta

### Bog'lanish
- "Qo'ng'iroq qilish" (`tel:`), "Telegramda yozish" (`t.me/`), ilova ichidagi **chat**

### Ariza tizimi
- Ishchi e'longa ariza yuboradi → ish beruvchi qabul/rad etadi → "Ish tugadi" → **baho va sharh**

### Admin panel (`/admin`)
- Statistika (ishchilar, ish beruvchilar, e'lonlar, bitimlar)
- Foydalanuvchilarni bloklash/unblock, e'lonlarni o'chirish, sharhlarni ko'rish

### Sahifalar (routes)

```
/                      → Bosh sahifa (qidiruv, kategoriya, CTA, qanday ishlaydi)
/login                 → Kirish (telefon OTP / Telegram)
/onboarding            → Rol tanlash + profil to'ldirish
/workers               → Ishchilar ro'yxati (filtr, xarita)
/workers/:id           → Ishchi profili
/jobs                  → Ish e'lonlari ro'yxati
/jobs/:id              → E'lon batafsil + arizalar
/jobs/new              → Yangi e'lon joylash
/dashboard             → Shaxsiy kabinet (ishchi/ish beruvchi/alohida)
/dashboard/profile     → Profilni tahrirlash
/dashboard/applications→ Kelgan/yuborilgan so'rovlar
/chat                  → Ilova ichidagi chat
/admin                 → Admin panel
```

---

## Texnologik stack (ushbu maket)

| Qatlam | Texnologiya |
|---|---|
| Frontend | React 19 + Vite 8 |
| Routing | react-router-dom |
| Xarita | Leaflet + OpenStreetMap |
| Ma'lumotlar | localStorage mock-baza (Supabase o'rniga) |
| Til | O'zbekcha |
| Dizayn | Mobile-birinchi, `#1E3A8A` + `#F59E0B`, Inter shrifti |

## Keyingi bosqichlar (real backend uchun)

1. Supabase bilan integratsiya — `mardikor-bozor-loyiha.md` dagi SQL sxemasi (`profiles`, `worker_profiles`, `job_posts`, `job_applications`, `reviews`) va RLS qoidalari tayyor
2. Telegram bot (grammy/telegraf) — real OTP va bildirishnomalar
3. Yandex Maps / 2GIS integratsiyasi
4. `.env.example`: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `TELEGRAM_BOT_TOKEN`

---

## Demo hisoblar

Kirish sahifasidagi tezkor tugmalar orqali:

| Tugma | Hisob | Vazifasi |
|---|---|---|
| 👷 Ishchi | Aziz Karimov (w1) | Ariza yuborish, status o'zgartirish |
| 🏢 Beruvchi | Komron Rustamov (e1) | E'lon joylash, arizalarni qabul qilish |
| 🛡️ Admin | Admin (admin1) | `/admin` panelga kirish |
