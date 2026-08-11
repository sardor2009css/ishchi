# Mardikor Bozor — Onlayn Ish Topish Platformasi

> Ishchi va ish beruvchini bir joyda birlashtiruvchi zamonaviy veb-ilova.
> O'zbekiston bozori uchun mo'ljallangan: kunlik/vaqtinchalik ish (mardikor, usta, yordamchi ishchi va h.k.)

---

## 1. Loyiha g'oyasi

**Muammo:** Har kuni ko'plab odamlar (quruvchi, elektrik, santexnik, yuk tashuvchi, bog'bon va h.k.) ish qidiradi, ish beruvchilar esa ishonchli ishchi topa olmaydi. Hozircha bu jarayon asosan "mardikor bozor" degan jismoniy joylarda yoki tasodifiy tanishlar orqali amalga oshadi.

**Yechim:** Ishchilar o'z profilini yaratadi (kasbi, tajribasi, lokatsiyasi, narxi), ish beruvchilar esa e'lon joylaydi yoki tayyor ishchilar ro'yxatidan kerakli odamni tanlaydi. Bog'lanish telefon raqami va Telegram bot orqali amalga oshadi.

**Maqsadli auditoriya:** O'zbekiston aholisi — shahar va viloyatlardagi kunlik ishchilar hamda uy-joy/qurilish/xizmat sohasidagi ish beruvchilar.

---

## 2. Texnologik stack

| Qatlam | Texnologiya |
|---|---|
| Frontend | Next.js 14+ (App Router) + TypeScript |
| Stil | Tailwind CSS + shadcn/ui |
| Backend / DB | Supabase (PostgreSQL, Auth, Storage, Realtime) |
| Xarita/Lokatsiya | Yandex Maps API yoki 2GIS API (O'zbekiston uchun eng aniq) |
| Bot | Telegram Bot API (Node.js — `grammy` yoki `telegraf` kutubxonasi) |
| Bildirishnoma | Supabase Edge Functions + Telegram Bot (yangi ish/buyurtma haqida xabar) |
| Deploy | Vercel (frontend) + Supabase Cloud (backend) + VPS yoki Railway (bot uchun, agar webhook emas polling kerak bo'lsa) |
| Til | O'zbekcha (asosiy), Ruscha (qo'shimcha) — i18n |

---

## 3. Foydalanuvchi rollari

1. **Ishchi (Mardikor)** — profil yaratadi, o'z xizmatini ko'rsatadi, ish beruvchilardan buyurtma qabul qiladi.
2. **Ish beruvchi (Buyurtmachi)** — e'lon joylaydi yoki tayyor ishchini qidiradi/tanlaydi.
3. **Admin** — foydalanuvchilarni, e'lonlarni, shikoyatlarni boshqaradi.

---

## 4. Asosiy funksiyalar

### 4.1. Ro'yxatdan o'tish / Kirish
- Telefon raqam orqali OTP (SMS yoki Telegram orqali kod)
- Yoki Telegram orqali bitta bosishda login (Telegram Login Widget)
- Rolni tanlash: "Men ishchiman" / "Men ish beruvchiman"

### 4.2. Ishchi profili
- Ism, familiya, rasm
- Kasb turi (bir nechta tanlash mumkin): quruvchi, elektrik, santexnik, bo'yoqchi, haydovchi, yuk tashuvchi, bog'bon, tozalovchi va h.k.
- Tajriba (yil)
- Kunlik/soatlik narx
- Ish lokatsiyasi (viloyat, tuman, xarita orqali nuqta)
- Telefon raqami (ko'rinadigan/yashirin sozlash)
- Telegram username (avtomatik profildan olinadi)
- Qisqa "O'zi haqida" matni
- Reyting va sharhlar (⭐ 1-5)
- "Band" / "Bo'sh" statusi (bugun ishga chiqadimi)

### 4.3. Ish beruvchi — e'lon joylash
- Kasb turi tanlash
- Ish tavsifi
- Manzil (xarita orqali)
- Narx taklifi (kelishilgan/belgilangan)
- Necha kishi kerakligi
- Sana/vaqt (bugun, ertaga, muddatli)
- E'lon joylagach — mos ishchilarga Telegram bot orqali avtomatik bildirishnoma boradi

### 4.4. Qidiruv va filtrlash
- Kasb bo'yicha
- Lokatsiya bo'yicha (masofa, radius — masalan "5 km atrofda")
- Narx oralig'i
- Reyting bo'yicha saralash
- Xarita ko'rinishida (ishchilar/ e'lonlar xaritada pinlar bilan)

### 4.5. Bog'lanish
- "Qo'ng'iroq qilish" tugmasi (tel:)
- "Telegramda yozish" tugmasi (t.me/username)
- Ilova ichida oddiy chat (ixtiyoriy, 2-bosqich)

### 4.6. Telegram bot funksiyalari
- `/start` — botni ishga tushirish, ro'yxatdan o'tgan/o'tmaganini tekshirish
- Yangi mos ish e'loni chiqqanda ishchiga xabar yuborish (kasbi va lokatsiyasiga mos)
- Ish beruvchiga — ishchi buyurtmani qabul qilganda xabar
- Kunlik eslatma: "Bugun ishga tayyormisiz?" tugmasi orqali statusni yangilash
- Profilni tezkor tahrirlash (ixtiyoriy, chatbot orqali)
- Sharh/reyting so'rovi (ish tugagach)

### 4.7. Reyting va ishonch tizimi
- Ish tugagach ikki tomon bir-birini baholaydi
- "Tasdiqlangan profil" belgisi (passport/ID tekshiruvi — ixtiyoriy, 2-bosqich)
- Shikoyat qilish tugmasi

### 4.8. Admin panel
- Foydalanuvchilarni ko'rish/bloklash
- E'lonlarni moderatsiya qilish
- Statistika (nechta ishchi, nechta ish beruvchi, nechta bitim)

---

## 5. Ma'lumotlar bazasi (Supabase / PostgreSQL) sxemasi

```sql
-- Foydalanuvchilar (Supabase Auth bilan bog'liq)
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text check (role in ('worker', 'employer', 'admin')) not null,
  full_name text not null,
  phone text unique not null,
  telegram_username text,
  telegram_chat_id bigint,
  avatar_url text,
  created_at timestamptz default now()
);

-- Kasb turlari
create table categories (
  id serial primary key,
  name_uz text not null,
  name_ru text,
  icon text
);

-- Ishchi profili (qo'shimcha)
create table worker_profiles (
  id uuid primary key references profiles(id) on delete cascade,
  category_ids int[] not null,
  experience_years int default 0,
  daily_rate numeric,
  about text,
  region text,
  district text,
  lat double precision,
  lng double precision,
  is_available boolean default true,
  rating numeric default 0,
  reviews_count int default 0
);

-- Ish e'lonlari
create table job_posts (
  id uuid primary key default gen_random_uuid(),
  employer_id uuid references profiles(id) on delete cascade,
  category_id int references categories(id),
  title text not null,
  description text,
  region text,
  district text,
  lat double precision,
  lng double precision,
  price numeric,
  workers_needed int default 1,
  work_date date,
  status text check (status in ('open', 'in_progress', 'closed')) default 'open',
  created_at timestamptz default now()
);

-- Buyurtma/bog'lanish tarixi
create table job_applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid references job_posts(id) on delete cascade,
  worker_id uuid references profiles(id) on delete cascade,
  status text check (status in ('pending', 'accepted', 'rejected', 'completed')) default 'pending',
  created_at timestamptz default now()
);

-- Sharhlar
create table reviews (
  id uuid primary key default gen_random_uuid(),
  from_user_id uuid references profiles(id),
  to_user_id uuid references profiles(id),
  job_id uuid references job_posts(id),
  rating int check (rating between 1 and 5),
  comment text,
  created_at timestamptz default now()
);
```

**Row Level Security (RLS):** har bir jadvalda yoqilishi shart — foydalanuvchi faqat o'z ma'lumotini tahrirlay olsin, lekin ochiq profillarni hamma o'qiy olsin.

---

## 6. Sahifalar (Frontend routes)

```
/                      → Bosh sahifa (qidiruv, kategoriya, CTA)
/login                 → Kirish (telefon OTP / Telegram)
/onboarding            → Rol tanlash + profil to'ldirish
/workers               → Ishchilar ro'yxati (filtr, xarita)
/workers/[id]          → Ishchi profili
/jobs                  → Ish e'lonlari ro'yxati
/jobs/[id]             → E'lon batafsil
/jobs/new              → Yangi e'lon joylash (ish beruvchi uchun)
/dashboard             → Shaxsiy kabinet (ishchi/ish beruvchi uchun har xil ko'rinish)
/dashboard/profile     → Profilni tahrirlash
/dashboard/applications→ Kelgan/yuborilgan so'rovlar
/admin                 → Admin panel
```

---

## 7. Dizayn yo'nalishi (UI/UX)

- **Uslub:** Zamonaviy, minimal, mobil-birinchi (aksariyat foydalanuvchi telefondan kiradi)
- **Ranglar:** Issiq va ishonchli tuslar — to'q ko'k (#1E3A8A) + to'q sariq/amber (#F59E0B) urg'u rangi, fon oq/och kulrang
- **Shrift:** Inter yoki Manrope
- **Komponentlar:** Yumaloq burchakli kartalar, katta tugmalar (mobil uchun qulay bosish), pastki navigatsiya bar (mobil ilova kabi)
- **Xarita:** Ishchilar/e'lonlar pinlar bilan, bosilganda mini-karta ochiladi
- **Bosh sahifa:** Katta qidiruv maydoni + mashhur kasblar (ikonka bilan grid) + "Qanday ishlaydi" 3 qadam bo'limi

---

## 8. Telegram bot arxitekturasi

```
Foydalanuvchi (Telegram) 
     ↓
Telegram Bot (grammy/telegraf, Node.js)
     ↓
Supabase (profiles.telegram_chat_id orqali bog'lanadi)
     ↓
Yangi mos e'lon → Supabase trigger/Edge Function → Bot API → xabar yuborish
```

- Bot foydalanuvchini web-ilovadagi Telegram Login orqali avtomatik taniydi (`telegram_chat_id` saqlanadi)
- Supabase **Database Webhooks** yoki **Edge Functions** yordamida yangi `job_posts` yozuvi kiritilganda mos kategoriyadagi ishchilarga xabar yuboriladi
- Bot alohida Node.js serverida webhook rejimida ishlaydi (Vercel serverless yoki kichik VPS)

---

## 9. Ishlab chiqish bosqichlari (Roadmap)

**1-bosqich — MVP**
- Ro'yxatdan o'tish (telefon OTP)
- Ishchi/ish beruvchi profili
- E'lon joylash va ko'rish
- Oddiy filtr (kasb, viloyat)
- Telefon orqali bog'lanish

**2-bosqich**
- Xarita integratsiyasi (Yandex/2GIS)
- Telegram bot va bildirishnomalar
- Reyting/sharh tizimi

**3-bosqich**
- Ichki chat
- To'lov/komissiya tizimi (ixtiyoriy)
- Profil tasdiqlash (ID tekshiruv)
- Admin panel va analitika

---

## 10. OpenCode uchun ishga tushirish buyrug'i (namuna prompt)

Quyidagini OpenCode'ga (yoki Claude Code'ga) yuborish uchun ishlatishingiz mumkin:

```
Yuqoridagi "Mardikor Bozor" texnik topshiriq asosida Next.js 14 (App Router,
TypeScript) loyihasini yarat. Tailwind CSS + shadcn/ui ishlatib, mobil-birinchi,
zamonaviy dizayn bilan quyidagilarni amalga oshir:

1. Supabase bilan integratsiya (auth, database, RLS) — yuqoridagi SQL sxemasini ishlat
2. Barcha sahifalarni (7-bo'limdagi routes) yarat
3. Ishchi va ish beruvchi uchun alohida dashboard
4. Qidiruv va filtr funksiyasi (kasb, viloyat, narx)
5. Telegram Login Widget orqali autentifikatsiya
6. .env.example fayl yarat (SUPABASE_URL, SUPABASE_ANON_KEY, TELEGRAM_BOT_TOKEN)
7. README.md — o'rnatish va ishga tushirish bo'yicha ko'rsatma

Kodni bosqichma-bosqich, avval loyiha strukturasi va Supabase sxemasidan
boshlab, keyin sahifalarni birma-bir yarat.
```

---

## 11. Muhim eslatmalar

- Telefon raqamlar O'zbekiston formatida bo'lishi kerak: `+998 XX XXX XX XX`
- Lokatsiya uchun Google Maps o'rniga **Yandex Maps** yoki **2GIS** tavsiya etiladi — O'zbekistonda aniqroq va tezroq ishlaydi
- Barcha matnlar avval o'zbek tilida, keyin (ixtiyoriy) rus tilida bo'lsin
- SMS OTP xizmati uchun O'zbekistondagi provayderlar (Eskiz.uz, Playmobile) dan foydalanish mumkin
