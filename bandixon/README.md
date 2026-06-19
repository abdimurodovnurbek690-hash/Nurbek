# 🛡️ Bandixon Himoya — Veb Sayt

Bandixon tumani uchun to'liq veb-sayt: yangiliklar, ob-havo, kunlik ma'lumot va admin panel.

## 📁 Loyiha Tuzilmasi

```
bandixon/
├── frontend/          # Asosiy sayt
│   ├── index.html     # Bosh sahifa
│   ├── css/style.css  # Dizayn (dark zamonaviy)
│   └── js/
│       ├── main.js    # Asosiy JS
│       ├── weather.js # Ob-havo (OpenWeather API)
│       └── news.js    # Yangiliklar va kunlik ma'lumot
├── admin/             # Admin panel
│   ├── index.html     # Login sahifasi
│   ├── dashboard.html # Dashboard
│   ├── css/admin.css  # Admin dizayn
│   └── js/
│       ├── auth.js    # Autentifikatsiya
│       └── dashboard.js # CRUD operatsiyalar
├── backend/           # Node.js/Express server
│   ├── server.js      # Asosiy server
│   ├── routes/
│   │   ├── news.js    # Yangiliklar API
│   │   ├── daily.js   # Kunlik ma'lumot API
│   │   └── settings.js # Sozlamalar API
│   └── data/          # JSON ma'lumotlar bazasi
│       ├── news.json
│       ├── daily.json
│       └── settings.json
├── package.json
└── .env.example
```

## 🚀 Ishga Tushirish

### 1. Bog'liqliklarni o'rnatish
```bash
cd bandixon
npm install
```

### 2. .env faylini sozlash
```bash
cp .env.example .env
# .env faylini tahrirlang
```

### 3. Serverni ishga tushirish
```bash
npm start
# yoki development uchun:
npm run dev
```

### 4. Brauzerda ochish
- **Sayt:** http://localhost:3000
- **Admin:** http://localhost:3000/admin/index.html

## 🔐 Admin Kirish

| Maydon | Qiymat |
|--------|--------|
| Login | `admin` |
| Parol | `admin123` |

> ⚠️ Ishga tushirgandan so'ng parolni o'zgartiring!

## 🌤️ Ob-havo API

[OpenWeatherMap](https://openweathermap.org/api) dan bepul API kalit oling va:
- Frontend: `frontend/js/weather.js` faylida `API_KEY` ni o'zgartiring
- Backend: `.env` faylida `OPENWEATHER_API_KEY` ni o'rnating

## 📡 API Endpointlar

| Method | Endpoint | Tavsif |
|--------|----------|--------|
| GET | `/api/news` | Barcha yangiliklar |
| GET | `/api/news?category=himoya` | Kategoriya bo'yicha |
| GET | `/api/news?search=text` | Qidirish |
| GET | `/api/news/:id` | Bitta yangilik |
| POST | `/api/news` | Yangilik qo'shish (admin) |
| PUT | `/api/news/:id` | Tahrirlash (admin) |
| DELETE | `/api/news/:id` | O'chirish (admin) |
| GET | `/api/daily` | Kunlik ma'lumot |
| PUT | `/api/daily` | Yangilash (admin) |
| POST | `/api/auth/login` | Admin kirish |

## ✨ Imkoniyatlar

- 🎨 **Zamonaviy dark dizayn** — Poppins shrift, yashil rang sxemasi
- 📱 **Responsive** — mobil, planshet va desktop
- 🌤️ **Real ob-havo** — OpenWeatherMap API + 5 kunlik prognoz
- 📰 **Yangiliklar** — kategoriya, qidirish, filterlash
- 💡 **Kunlik ma'lumot** — har kuni yangi foydali bilim
- 🔐 **Admin panel** — to'liq CRUD, sozlamalar
- ⚡ **Ticker lenta** — so'nggi yangiliklar avtomatik aylanadi
