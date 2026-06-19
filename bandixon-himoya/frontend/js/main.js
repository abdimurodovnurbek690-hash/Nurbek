// ===== ASOSIY JS FAYL =====

// Soat - avtomatik yangilanib turadi
function updateClock() {
    const now = new Date();
    const days = ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'];
    const months = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];

    const dayName = days[now.getDay()];
    const day = now.getDate();
    const month = months[now.getMonth()];
    const year = now.getFullYear();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');

    const timeEl = document.getElementById('current-time');
    const dateEl = document.getElementById('current-date');

    if (timeEl) timeEl.textContent = `${hours}:${minutes}:${seconds}`;
    if (dateEl) dateEl.textContent = `${dayName}, ${day}-${month}, ${year}`;
}

setInterval(updateClock, 1000);
updateClock();

// ===== OB-HAVO API =====
const WEATHER_CONFIG = {
    apiKey: 'demo', // OpenWeatherMap API key
    lat: 40.3492,   // Bandixon tumani koordinatalari
    lon: 65.3667,
    city: 'Bandixon'
};

// Ob-havo ikonkalari
function getWeatherIcon(code) {
    if (code >= 200 && code < 300) return '⛈️';
    if (code >= 300 && code < 400) return '🌦️';
    if (code >= 500 && code < 600) return '🌧️';
    if (code >= 600 && code < 700) return '❄️';
    if (code >= 700 && code < 800) return '🌫️';
    if (code === 800) return '☀️';
    if (code === 801) return '🌤️';
    if (code === 802) return '⛅';
    if (code >= 803) return '☁️';
    return '🌡️';
}

function getWeatherDesc(code) {
    if (code >= 200 && code < 300) return 'Momaqaldiroqli';
    if (code >= 300 && code < 400) return 'Yomg\'irli';
    if (code >= 500 && code < 600) return 'Yomg\'irli';
    if (code >= 600 && code < 700) return 'Qorli';
    if (code >= 700 && code < 800) return 'Tumanli';
    if (code === 800) return 'Quyoshli';
    if (code === 801) return 'Oz bulutli';
    if (code === 802) return 'Qisman bulutli';
    if (code >= 803) return 'Bulutli';
    return 'Aniqlanmadi';
}

// Demo ob-havo ma'lumoti (API ishlamasa)
function loadDemoWeather() {
    const hour = new Date().getHours();
    const isDaytime = hour >= 6 && hour <= 20;

    updateWeatherUI({
        temp: 24,
        feels_like: 23,
        humidity: 42,
        wind_speed: 8,
        pressure: 1012,
        weather_code: 800,
        sunrise: '06:12',
        sunset: '18:41',
        hourly: [
            { time: '09:00', icon: '☀️', temp: 18 },
            { time: '12:00', icon: '☀️', temp: 24 },
            { time: '15:00', icon: '☀️', temp: 27 },
            { time: '18:00', icon: '🌆', temp: 23 }
        ],
        tomorrow: {
            temp_min: 16,
            temp_max: 28,
            icon: '⛅',
            desc: 'Qisman bulutli'
        }
    });
}

function updateWeatherUI(data) {
    const icon = getWeatherIcon(data.weather_code);
    const desc = getWeatherDesc(data.weather_code);

    setEl('weather-icon', icon);
    setEl('weather-temp', `+${data.temp}°C`);
    setEl('weather-desc', desc);
    setEl('weather-humidity', `💧 Namlik: ${data.humidity}%`);
    setEl('weather-wind', `💨 Shamol: ${data.wind_speed} km/h`);
    setEl('weather-pressure', `📊 Bosim: ${data.pressure} hPa`);
    setEl('weather-sunrise', data.sunrise);
    setEl('weather-sunset', data.sunset);

    // Soatlik ob-havo
    const hourlyEl = document.getElementById('weather-hourly');
    if (hourlyEl && data.hourly) {
        hourlyEl.innerHTML = data.hourly.map(h => `
            <div class="hourly-item">
                <div class="hourly-time">${h.time}</div>
                <div class="hourly-icon">${h.icon}</div>
                <div class="hourly-temp">+${h.temp}°C</div>
            </div>
        `).join('');
    }
}

function setEl(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
}

// Ob-havoni yuklash
async function loadWeather() {
    // Demo ma'lumot ishlatamiz (real API uchun key kerak)
    loadDemoWeather();
}

// Ertangi ob-havo
let isToday = true;
function toggleWeatherDay(day) {
    const btns = document.querySelectorAll('.weather-tab');
    btns.forEach(b => b.classList.remove('active'));
    event.target.classList.add('active');

    if (day === 'today') {
        loadDemoWeather();
    } else {
        updateWeatherUI({
            temp: 22,
            feels_like: 21,
            humidity: 45,
            wind_speed: 10,
            pressure: 1010,
            weather_code: 802,
            sunrise: '06:13',
            sunset: '18:40',
            hourly: [
                { time: '09:00', icon: '⛅', temp: 16 },
                { time: '12:00', icon: '🌤️', temp: 22 },
                { time: '15:00', icon: '⛅', temp: 25 },
                { time: '18:00', icon: '☁️', temp: 20 }
            ]
        });
    }
}

// ===== MOBIL MENYU =====
function toggleMobileMenu() {
    const navList = document.getElementById('nav-list');
    if (navList) navList.classList.toggle('open');
}

// ===== SCROLL TO TOP =====
window.addEventListener('scroll', () => {
    const scrollBtn = document.getElementById('scroll-top');
    if (scrollBtn) {
        if (window.scrollY > 300) {
            scrollBtn.classList.add('visible');
        } else {
            scrollBtn.classList.remove('visible');
        }
    }
});

function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ===== YANGILIKLAR YUKLASH =====
async function loadNews(limit = 3) {
    try {
        const res = await fetch('/api/news?limit=' + limit);
        const data = await res.json();
        return data;
    } catch {
        return getDemoNews();
    }
}

function getDemoNews() {
    return [
        {
            id: 1,
            title: "O'simliklarni himoya qilish bo'yicha seminar o'tkazildi",
            text: "Bandixon tumanida dehqonlar o'rtasida fitosanitar nazorat bo'yicha amaliy seminar muvaffaqiyatli o'tkazildi.",
            category: "Seminar",
            date: "2026-06-19",
            emoji: "🌿"
        },
        {
            id: 2,
            title: "Yangi zarar beruvchi hasharot aniqlandi",
            text: "Tuman hududida bug'doy ekinlariga zarar beruvchi yangi tur hasharot aniqlandi va profilaktika choralari ko'rilmoqda.",
            category: "Ogohlantirish",
            date: "2026-06-18",
            emoji: "⚠️"
        },
        {
            id: 3,
            title: "Bahorgi karantin tadbirlari yakunlandi",
            text: "2026-yilgi bahorgi karantin tadbirlari muvaffaqiyatli yakunlandi. Jami 450 gektar yer tekshirildi.",
            category: "Hisobot",
            date: "2026-06-17",
            emoji: "✅"
        }
    ];
}

function renderNews(news, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = news.map(item => `
        <div class="news-card fade-in">
            <div class="news-card-img">${item.emoji || '📰'}</div>
            <div class="news-card-body">
                <span class="news-tag">${item.category}</span>
                <h3 class="news-card-title">${item.title}</h3>
                <p class="news-card-text">${item.text}</p>
                <div class="news-card-footer">
                    <span>📅 ${formatDate(item.date)}</span>
                    <a href="pages/news-detail.html?id=${item.id}" class="news-read-more">Batafsil →</a>
                </div>
            </div>
        </div>
    `).join('');
}

function formatDate(dateStr) {
    const months = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun',
                   'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
    const d = new Date(dateStr);
    return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

// ===== STATISTIKA ANIMATSIYA =====
function animateCounter(el, target) {
    let current = 0;
    const step = Math.ceil(target / 30);
    const timer = setInterval(() => {
        current += step;
        if (current >= target) {
            current = target;
            clearInterval(timer);
        }
        el.textContent = current;
    }, 40);
}

function initCounters() {
    const counters = document.querySelectorAll('.stat-number[data-count]');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = parseInt(entry.target.dataset.count);
                animateCounter(entry.target, target);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(counter => observer.observe(counter));
}

// ===== KUNLIK MA'LUMOT =====
const dailyFacts = [
    {
        icon: "🌱",
        title: "Bugungi fitosanitar maslahat",
        text: "Bug'doy ekinlarida zang kasalligini oldini olish uchun fungisidlarni erta tongda purkash tavsiya etiladi."
    },
    {
        icon: "🔬",
        title: "Karantin o'simliklari haqida",
        text: "Ambroziya o'simligini ko'rgan joyingizda hech qachon gullashiga yo'l qo'ymang — urug'larini yoyilishidan saqlaning."
    },
    {
        icon: "💧",
        title: "Sug'orish maslahati",
        text: "Ildiz chirish kasalligining oldini olish uchun ortiqcha sug'orishdan saqlaning, ayniqsa issiq kunlarda."
    },
    {
        icon: "🦋",
        title: "Foydali hasharotlar",
        text: "Ladybird qo'ng'izi (chiziqli) — o'simlikka zarar beruvchi hasharotlarning tabiiy dushmani. Uni himoya qiling!"
    },
    {
        icon: "🌿",
        title: "Ekologik dehqonchilik",
        text: "Kimyoviy pestitsidlar o'rniga biologik vositalardan foydalanish tuproq sog'lig'ini saqlaydi."
    }
];

function loadDailyFact() {
    const dayOfYear = Math.floor((new Date() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
    const fact = dailyFacts[dayOfYear % dailyFacts.length];

    const el = document.getElementById('daily-fact');
    if (el) {
        el.innerHTML = `
            <div class="daily-info-card">
                <div class="daily-icon">${fact.icon}</div>
                <div class="daily-content">
                    <h3>${fact.title}</h3>
                    <p>${fact.text}</p>
                </div>
            </div>
        `;
    }
}

// ===== SAHIFA YUKLANGANDA =====
document.addEventListener('DOMContentLoaded', async () => {
    // Ob-havo
    loadWeather();

    // Soat
    updateClock();

    // Yangiliklar
    const news = await loadNews(3);
    renderNews(news, 'news-container');

    // Statistika
    initCounters();

    // Kunlik ma'lumot
    loadDailyFact();

    // Aktiv menyu linki
    const currentPath = window.location.pathname.split('/').pop();
    document.querySelectorAll('.navbar a').forEach(link => {
        if (link.getAttribute('href') === currentPath ||
            (currentPath === '' && link.getAttribute('href') === 'index.html')) {
            link.classList.add('active');
        }
    });
});
