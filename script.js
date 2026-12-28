const RECENT_KEY = "skypulse_recent_cities_v1";

let currentUnit = "C"; // "C" or "F"
let lastWeatherState = null;

// DOM Elements
const searchForm = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const geoBtn = document.getElementById("geoBtn");
const unitToggle = document.getElementById("unitToggle");
const recentList = document.getElementById("recentList");
const statusMessage = document.getElementById("statusMessage");
const weatherContent = document.getElementById("weatherContent");

const cityNameEl = document.getElementById("cityName");
const currentDateEl = document.getElementById("currentDate");
const weatherIconEl = document.getElementById("weatherIcon");
const currentTempEl = document.getElementById("currentTemp");
const weatherDescEl = document.getElementById("weatherDesc");
const feelsLikeEl = document.getElementById("feelsLike");
const humidityEl = document.getElementById("humidity");
const windSpeedEl = document.getElementById("windSpeed");
const precipChanceEl = document.getElementById("precipChance");
const forecastGrid = document.getElementById("forecastGrid");

// Map WMO weather codes to human-readable descriptions and icons
function getWeatherInfo(code, isDay = 1) {
  const map = {
    0: { label: "Clear Sky", icon: isDay ? "☀️" : "🌙" },
    1: { label: "Mainly Clear", icon: isDay ? "🌤️" : "🌙" },
    2: { label: "Partly Cloudy", icon: "⛅" },
    3: { label: "Overcast", icon: "☁️" },
    45: { label: "Foggy", icon: "🌫️" },
    48: { label: "Depositing Rime Fog", icon: "🌫️" },
    51: { label: "Light Drizzle", icon: "🌦️" },
    53: { label: "Moderate Drizzle", icon: "🌦️" },
    55: { label: "Dense Drizzle", icon: "🌧️" },
    61: { label: "Slight Rain", icon: "🌧️" },
    63: { label: "Moderate Rain", icon: "🌧️" },
    65: { label: "Heavy Rain", icon: "⛈️" },
    71: { label: "Slight Snow", icon: "❄️" },
    73: { label: "Moderate Snow", icon: "❄️" },
    75: { label: "Heavy Snow", icon: "❄️" },
    80: { label: "Rain Showers", icon: "🌦️" },
    81: { label: "Moderate Showers", icon: "🌧️" },
    82: { label: "Violent Showers", icon: "⛈️" },
    95: { label: "Thunderstorm", icon: "⛈️" },
    96: { label: "Thunderstorm & Hail", icon: "⛈️" },
    99: { label: "Severe Thunderstorm", icon: "⛈️" }
  };
  return map[code] || { label: "Cloudy", icon: "☁️" };
}

function formatTemp(celsius) {
  if (currentUnit === "F") {
    return `${Math.round((celsius * 9) / 5 + 32)}°F`;
  }
  return `${Math.round(celsius)}°C`;
}

function showStatus(message, isError = false) {
  statusMessage.textContent = message;
  statusMessage.classList.remove("hidden", "error");
  if (isError) statusMessage.classList.add("error");
}

function hideStatus() {
  statusMessage.classList.add("hidden");
}

function loadRecentCities() {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY)) || ["New Delhi", "Mumbai", "London"];
  } catch {
    return ["New Delhi", "Mumbai", "London"];
  }
}

function saveRecentCity(cityName) {
  let list = loadRecentCities().filter((c) => c.toLowerCase() !== cityName.toLowerCase());
  list.unshift(cityName);
  list = list.slice(0, 5);
  localStorage.setItem(RECENT_KEY, JSON.stringify(list));
  renderRecentCities();
}

function renderRecentCities() {
  const list = loadRecentCities();
  recentList.innerHTML = "";
  list.forEach((city) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chip";
    btn.textContent = city;
    btn.addEventListener("click", () => fetchWeatherByCity(city));
    recentList.appendChild(btn);
  });
}

async function fetchWeatherByCoords(lat, lon, displayName) {
  showStatus(`Loading live weather for ${displayName}...`);
  try {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      `&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max` +
      `&timezone=auto`;

    const response = await fetch(url);
    if (!response.ok) throw new Error("Weather service temporarily unavailable.");
    const data = await response.json();

    lastWeatherState = { displayName, data };
    renderWeather();
    hideStatus();
    weatherContent.classList.remove("hidden");
  } catch (err) {
    showStatus(err.message || "Failed to fetch weather data. Check your internet connection.", true);
  }
}

async function fetchWeatherByCity(city) {
  const trimmed = city.trim();
  if (!trimmed) return;

  showStatus(`Searching for "${trimmed}"...`);
  try {
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(trimmed)}&count=1&language=en&format=json`;
    const geoRes = await fetch(geoUrl);
    if (!geoRes.ok) throw new Error("Unable to reach location service.");

    const geoData = await geoRes.json();
    if (!geoData.results || geoData.results.length === 0) {
      throw new Error(`No matching city found for "${trimmed}". Try another spelling.`);
    }

    const place = geoData.results[0];
    const locationParts = [place.name, place.admin1, place.country].filter(Boolean);
    const displayName = locationParts.join(", ");

    saveRecentCity(place.name);
    await fetchWeatherByCoords(place.latitude, place.longitude, displayName);
  } catch (err) {
    showStatus(err.message, true);
  }
}

function renderWeather() {
  if (!lastWeatherState) return;
  const { displayName, data } = lastWeatherState;
  const current = data.current;
  const daily = data.daily;

  const currentInfo = getWeatherInfo(current.weather_code, current.is_day);

  cityNameEl.textContent = displayName;
  currentDateEl.textContent = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
  });

  weatherIconEl.textContent = currentInfo.icon;
  currentTempEl.textContent = formatTemp(current.temperature_2m);
  weatherDescEl.textContent = currentInfo.label;

  feelsLikeEl.textContent = formatTemp(current.apparent_temperature);
  humidityEl.textContent = `${current.relative_humidity_2m}%`;
  windSpeedEl.textContent = `${current.wind_speed_10m} km/h`;
  precipChanceEl.textContent = `${daily.precipitation_probability_max[0] ?? 0}%`;

  // Render 7-Day Forecast
  forecastGrid.innerHTML = "";
  daily.time.forEach((dateStr, index) => {
    const dateObj = new Date(dateStr + "T00:00:00");
    const dayLabel =
      index === 0
        ? "Today"
        : dateObj.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });

    const dayInfo = getWeatherInfo(daily.weather_code[index], 1);
    const maxT = formatTemp(daily.temperature_2m_max[index]);
    const minT = formatTemp(daily.temperature_2m_min[index]);
    const rainProb = daily.precipitation_probability_max[index] ?? 0;

    const card = document.createElement("div");
    card.className = "forecast-card";
    card.innerHTML = `
      <span class="forecast-day">${dayLabel}</span>
      <span class="forecast-icon">${dayInfo.icon}</span>
      <span class="forecast-desc">${dayInfo.label}</span>
      <div class="forecast-temps">
        <span>${maxT}</span>
        <span class="min-temp">${minT}</span>
      </div>
      <span class="forecast-rain">💧 ${rainProb}%</span>
    `;
    forecastGrid.appendChild(card);
  });
}

// Event Listeners
searchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  fetchWeatherByCity(cityInput.value);
  cityInput.value = "";
});

unitToggle.addEventListener("click", () => {
  currentUnit = currentUnit === "C" ? "F" : "C";
  unitToggle.textContent = currentUnit === "C" ? "°C / °F" : "°F / °C";
  renderWeather();
});

geoBtn.addEventListener("click", () => {
  if (!navigator.geolocation) {
    showStatus("Geolocation is not supported by your browser.", true);
    return;
  }
  showStatus("Requesting your current location...");
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const { latitude, longitude } = pos.coords;
      fetchWeatherByCoords(latitude, longitude, `Your Location (${latitude.toFixed(2)}, ${longitude.toFixed(2)})`);
    },
    () => {
      showStatus("Location permission denied. Please search for a city manually.", true);
    }
  );
});

// Initialize Dashboard
renderRecentCities();
fetchWeatherByCity(loadRecentCities()[0] || "New Delhi");