const API = {
  geo: "https://geocoding-api.open-meteo.com/v1/search",
  weather: "https://api.open-meteo.com/v1/forecast"
};
const $ = id => document.getElementById(id);
const form = $("search-form"), input = $("city-input"), button = $("search-btn");
const suggestions = new Map();
let isLoading = false, timer;

const CODES = {
  0:["Clear sky","sun"],1:["Mainly clear","sun"],2:["Partly cloudy","cloud"],3:["Overcast","cloud"],
  45:["Fog","fog"],48:["Freezing fog","fog"],51:["Light drizzle","rain"],53:["Drizzle","rain"],55:["Dense drizzle","rain"],
  56:["Freezing drizzle","rain"],57:["Freezing drizzle","rain"],61:["Light rain","rain"],63:["Rain","rain"],65:["Heavy rain","rain"],
  66:["Freezing rain","rain"],67:["Freezing rain","rain"],71:["Light snow","snow"],73:["Snow","snow"],75:["Heavy snow","snow"],
  77:["Snow grains","snow"],80:["Rain showers","rain"],81:["Rain showers","rain"],82:["Heavy showers","rain"],
  85:["Snow showers","snow"],86:["Heavy snow showers","snow"],95:["Thunderstorm","storm"],96:["Thunderstorm with hail","storm"],99:["Thunderstorm with hail","storm"]
};
const condition = code => CODES[code] || ["Unknown", "cloud"];

const cloud = '<path d="M18 42h30a11 11 0 0 0 1-22 17 17 0 0 0-32-3 13 13 0 0 0 1 25z" fill="#aab6e8"/>';
const lines = (color, d) => `<path d="${d}" stroke="${color}" stroke-width="4" stroke-linecap="round" fill="none"/>`;
const ICONS = {
  sun: '<circle cx="32" cy="32" r="12" fill="#ffc857"/>' + lines("#ffc857", "M32 6v7M32 51v7M6 32h7M51 32h7M14 14l5 5M45 45l5 5M14 50l5-5M45 19l5-5"),
  cloud,
  rain: cloud + lines("#4db8ff", "M21 48l-3 8M33 48l-3 8M45 48l-3 8"),
  snow: cloud + lines("#d8f6ff", "M20 52h.1M32 57h.1M44 52h.1"),
  fog: lines("#aab6e8", "M10 22h44M6 32h46M14 42h44M9 52h38"),
  storm: cloud + '<path d="M33 36 23 51h8l-3 12 15-19h-9l5-8z" fill="#ffd84d"/>'
};
const icon = type => `<svg viewBox="0 0 64 64" aria-hidden="true">${ICONS[type]}</svg>`;

async function getJSON(url, failMessage) {
  const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error(failMessage);
  return response.json();
}

async function findCities(name, count = 1) {
  const params = new URLSearchParams({ name, count, language: "en" });
  const data = await getJSON(`${API.geo}?${params}`, "City search is unavailable. Try again shortly.");
  return data.results || [];
}

async function findCity(name) {
  const [city] = await findCities(name);
  if (!city) throw new Error("City not found. Check the spelling and try again.");
  return city;
}

function getWeather(lat, lon) {
  const params = new URLSearchParams({
    latitude: lat, longitude: lon, timezone: "auto", forecast_days: 5,
    current: "temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code",
    daily: "weather_code,temperature_2m_max,temperature_2m_min"
  });
  return getJSON(`${API.weather}?${params}`, "Could not load the forecast. Try again shortly.");
}

function el(tag, text, className = "") {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = className;
  return node;
}

const formatDate = (date, options) => new Date(`${date}T12:00`).toLocaleDateString("en-US", options);
const label = city => [city.name, city.admin1, city.country].filter(Boolean).join(", ");

function render(city, { current, daily }) {
  const [text, type] = condition(current.weather_code);
  const [date, time] = current.time.split("T");
  document.body.dataset.sky = type;
  $("place").textContent = [city.name, city.country].filter(Boolean).join(", ");
  $("time").textContent = `${formatDate(date, { weekday: "long", day: "numeric", month: "long" })}, ${time} local time`;
  $("condition").textContent = text;
  $("temp").textContent = `${Math.round(current.temperature_2m)}°C`;
  $("icon").innerHTML = icon(type);

  $("details").replaceChildren(...[
    ["Feels like", `${Math.round(current.apparent_temperature)}°C`],
    ["Humidity", `${current.relative_humidity_2m}%`],
    ["Wind", `${current.wind_speed_10m} km/h`],
    ["Today’s high", `${Math.round(daily.temperature_2m_max[0])}°C`]
  ].map(([name, value]) => {
    const box = el("div", "");
    box.append(el("dt", name), el("dd", value));
    return box;
  }));

  $("forecast").replaceChildren(...daily.time.map((day, i) => {
    const [desc, kind] = condition(daily.weather_code[i]);
    const card = el("article", "", "day");
    const art = el("div", "");
    art.innerHTML = icon(kind); // trusted, local SVG only
    card.append(
      el("p", formatDate(day, { weekday: "short", day: "numeric" })), art,
      el("strong", `${Math.round(daily.temperature_2m_max[i])}°C`),
      el("small", `Low ${Math.round(daily.temperature_2m_min[i])}°C`),
      el("small", desc)
    );
    return card;
  }));
}

function setStatus(message, type = "") {
  $("status").textContent = message;
  $("status").className = type;
}

async function searchWeather(query, knownCity) {
  if (isLoading) return;
  const name = query.trim();
  if (name.length < 2) return setStatus("Enter at least 2 letters of a city name.", "error");

  clearTimeout(timer);
  isLoading = button.disabled = true;
  setStatus("Loading weather…");
  try {
    const city = knownCity || suggestions.get(name) || await findCity(name);
    render(city, await getWeather(city.latitude, city.longitude));
    $("dashboard").hidden = false;
    $("empty").hidden = true;
    input.value = city.name;
    try { localStorage.setItem("aetherCity", JSON.stringify(city)); } catch {}
    setStatus(`Showing weather for ${city.name}.`, "success");
  } catch (error) {
    console.error(error);
    $("dashboard").hidden = true;
    $("empty").hidden = false;
    const offline = error instanceof TypeError || error.name === "TimeoutError";
    setStatus(offline ? "Network problem. Check your connection and try again." : error.message, "error");
  } finally {
    isLoading = button.disabled = false;
  }
}

// Debounced suggestions: wait until typing pauses before calling the API
input.addEventListener("input", () => {
  clearTimeout(timer);
  const query = input.value.trim();
  if (query.length < 3 || suggestions.has(query)) return;
  timer = setTimeout(async () => {
    try {
      const cities = await findCities(query, 5);
      if (query !== input.value.trim()) return; // ignore stale replies
      suggestions.clear();
      cities.forEach(city => suggestions.set(label(city), city));
      $("suggestions").replaceChildren(...[...suggestions.keys()].map(key => new Option(key, key)));
    } catch { /* suggestions are optional; Search still reports errors */ }
  }, 400);
});

form.addEventListener("submit", event => {
  event.preventDefault();
  searchWeather(input.value);
});
document.querySelectorAll(".chips button").forEach(chip =>
  chip.addEventListener("click", () => searchWeather(chip.textContent)));

try {
  const saved = JSON.parse(localStorage.getItem("aetherCity"));
  if (saved) searchWeather(saved.name, saved);
} catch {}
