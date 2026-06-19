# 🌿 Bandixon.himoya.uz — Rasmiy Veb-Sayt

**Bandixon tumani O'simliklar karantini va himoyasi bo'limi** rasmiy axborot portali.

## 📁 Loyiha Strukturasi

```
bandixon-himoya/
├── frontend/          # Asosiy sayt (HTML/CSS/JS)
│   ├── index.html     # Bosh sahifa
│   ├── css/
│   │   ├── style.css  # Asosiy uslublar
│   │   └── pages.css  # Ichki sahifalar uslublari
│   ├── js/
│   │   └── main.js    # Asosiy JavaScript
│   └── pages/
│       ├── yangiliklar.html
│       ├── hujjatlar.html
│       ├── seminarlar.html
│       ├── monitoring.html
│       ├── galereya.html
│       ├── murojaat.html
│       └── aloqa.html
├── admin/             # Admin panel
│   ├── login.html     # Kirish sahifasi
│   ├── dashboard.html # Boshqaruv paneli
│   ├── css/admin.css
│   └── js/admin.js
├── backend/           # Node.js server
│   ├── server.js
│   └── data/          # JSON fayllar (avtomatik yaratiladi)
└── package.json
```

## 🚀 Ishga Tushirish

```bash
# Bog'liqliklarni o'rnatish
npm install

# Serverni ishga tushirish
npm start

# Sayt: http://localhost:3000
# Admin panel: http://localhost:3000/admin
```

## 🔑 Admin Panel Kirish

- **Login:** `admin`
- **Parol:** `bandixon2026`

## 🌟 Xususiyatlar

### Frontend
- ✅ Avtomatik soat (har soniyada yangilanadi)
- ✅ Ob-havo widget (Bugun/Ertaga)
- ✅ Yangiliklar, Hujjatlar, Seminarlar
- ✅ Dala Monitoring jadvali
- ✅ Galereya (Lightbox bilan)
- ✅ Murojaat formasi
- ✅ Aloqa sahifasi (xarita)
- ✅ Kunlik fitosanitar ma'lumot
- ✅ Statistika animatsiyasi
- ✅ To'liq mobil moslashuvchan

### Backend (Node.js/Express)
- ✅ RESTful API
- ✅ JSON ma'lumotlar bazasi
- ✅ Token-asosli autentifikatsiya
- ✅ CORS qo'llab-quvvatlash
- ✅ Barcha CRUD operatsiyalari

### Admin Panel
- ✅ Xavfsiz login/logout
- ✅ Dashboard statistika
- ✅ Yangiliklar CRUD (qo'shish/tahrirlash/o'chirish)
- ✅ Hujjatlar boshqaruvi
- ✅ Seminarlar boshqaruvi
- ✅ Monitoring natijalari
- ✅ Galereya boshqaruvi
- ✅ Murojaatlarni ko'rish va javob berish
- ✅ Sayt sozlamalari
- ✅ Kunlik ma'lumot qo'shish

## 🌐 API Endpointlar

| Metod | Yo'l | Tavsif |
|-------|------|--------|
| GET | /api/news | Yangiliklar |
| GET | /api/documents | Hujjatlar |
| GET | /api/seminars | Seminarlar |
| GET | /api/monitoring | Monitoring |
| GET | /api/gallery | Galereya |
| GET | /api/stats | Statistika |
| GET | /api/daily-info | Kunlik ma'lumot |
| POST | /api/murojaat | Murojaat yuborish |

Admin API (token talab qiladi):
- `POST /api/admin/login` — Kirish
- `GET/POST/PUT/DELETE /api/admin/news` — Yangiliklar
- `GET/POST/DELETE /api/admin/documents` — Hujjatlar
- va hokazo...
