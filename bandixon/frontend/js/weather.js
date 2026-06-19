// ===== OB-HAVO (OpenWeatherMap API) =====
const API_KEY = 'YOUR_OPENWEATHER_API_KEY'; // API kalitingizni shu yerga kiriting
const DEFAULT_CITY = 'Bandixon';

const weatherIcons = {
  '01d': '☀️', '01n': '🌙', '02d': '⛅', '02n': '🌥️',
  '03d': '☁️', '03n': '☁️', '04d': '☁️', '04n': '☁️',
  '09d': '🌧️', '09n': '🌧️', '10d': '🌦️', '10n': '🌧️',
  '11d': '⛈️', '11n': '⛈️', '13d': '❄️', '13n': '❄️',
  '50d': '🌫️', '50n': '🌫️'
};

const days = ['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Jum', 'Shan'];

async function fetchWeather(city) {
  try {
    // Demo data agar API kaliti yo'q bo'lsa
    if (API_KEY === 'YOUR_OPENWEATHER_API_KEY') {
      loadDemoWeather(city);
      return;
    }
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric&lang=uz`
    );
    if (!res.ok) throw new Error('Shahar topilmadi');
    const data = await res.json();
    updateWeatherUI(data);
    fetchForecast(city);
  } catch (err) {
    showToast('⚠️ ' + err.message);
    loadDemoWeather(city);
  }
}

function updateWeatherUI(data) {
  document.getElementById('weatherCity').textContent = data.name + ', ' + data.sys.country;
  document.getElementById('weatherTemp').textContent = Math.round(data.main.temp) + '°C';
  document.getElementById('weatherDesc').textContent = data.weather[0].description;
  document.getElementById('weatherHumidity').textContent = data.main.humidity + '%';
  document.getElementById('weatherWind').textContent = data.wind.speed + ' m/s';
  document.getElementById('weatherFeels').textContent = Math.round(data.main.feels_like) + '°C';
  const icon = weatherIcons[data.weather[0].icon] || '🌤️';
  document.getElementById('weatherIcon').textContent = icon;
}

async function fetchForecast(city) {
  try {
    if (API_KEY === 'YOUR_OPENWEATHER_API_KEY') return;
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric&cnt=40&lang=uz`
    );
    const data = await res.json();
    const daily = {};
    data.list.forEach(item => {
      const d = item.dt_txt.split(' ')[0];
      if (!daily[d]) daily[d] = item;
    });
    const forecastEl = document.getElementById('forecast');
    forecastEl.innerHTML = Object.entries(daily).slice(1, 6).map(([date, item]) => {
      const d = new Date(date);
      const icon = weatherIcons[item.weather[0].icon] || '🌤️';
      return `<div class="forecast-item">
        <div class="f-day">${days[d.getDay()]}</div>
        <div class="f-icon">${icon}</div>
        <div class="f-temp">${Math.round(item.main.temp)}°C</div>
      </div>`;
    }).join('');
  } catch (e) {}
}

function loadDemoWeather(city) {
  document.getElementById('weatherCity').textContent = city || 'Bandixon';
  document.getElementById('weatherTemp').textContent = '28°C';
  document.getElementById('weatherDesc').textContent = 'Qisman bulutli';
  document.getElementById('weatherHumidity').textContent = '45%';
  document.getElementById('weatherWind').textContent = '3.2 m/s';
  document.getElementById('weatherFeels').textContent = '30°C';
  document.getElementById('weatherIcon').textContent = '⛅';

  const forecastEl = document.getElementById('forecast');
  const demoForecast = [
    { day: 'Ert', icon: '☀️', temp: '31°C' },
    { day: 'Ind', icon: '⛅', temp: '27°C' },
    { day: '3-k', icon: '🌧️', temp: '22°C' },
    { day: '4-k', icon: '☁️', temp: '24°C' },
    { day: '5-k', icon: '☀️', temp: '32°C' }
  ];
  forecastEl.innerHTML = demoForecast.map(f => `
    <div class="forecast-item">
      <div class="f-day">${f.day}</div>
      <div class="f-icon">${f.icon}</div>
      <div class="f-temp">${f.temp}</div>
    </div>`).join('');
}

function searchWeather() {
  const city = document.getElementById('cityInput').value.trim();
  if (!city) { showToast('⚠️ Shahar nomini kiriting!'); return; }
  fetchWeather(city);
}

document.getElementById('cityInput')?.addEventListener('keydown', e => {
  if (e.key === 'Enter') searchWeather();
});

// Start
fetchWeather(DEFAULT_CITY);
