// Current weather from Open-Meteo (no key needed), for the home and repeater pages.
(() => {
  "use strict";
  const { setText, getJson, every } = Parma575;

  const CODES = {
    0: ["Clear Sky", "☀️"], 1: ["Mainly Clear", "🌤️"], 2: ["Partly Cloudy", "⛅"], 3: ["Overcast", "☁️"],
    45: ["Fog", "🌫️"], 48: ["Rime Fog", "🌫️"],
    51: ["Light Drizzle", "🌧️"], 53: ["Drizzle", "🌧️"], 55: ["Heavy Drizzle", "🌧️"],
    56: ["Freezing Drizzle", "🌧️"], 57: ["Heavy Freezing Drizzle", "🌧️"],
    61: ["Light Rain", "🌦️"], 63: ["Rain", "🌧️"], 65: ["Heavy Rain", "🌧️"],
    66: ["Freezing Rain", "🌧️"], 67: ["Heavy Freezing Rain", "🌧️"],
    71: ["Light Snow", "🌨️"], 73: ["Snow", "❄️"], 75: ["Heavy Snow", "❄️"], 77: ["Snow Grains", "❄️"],
    80: ["Light Rain Showers", "🌦️"], 81: ["Rain Showers", "🌧️"], 82: ["Heavy Rain Showers", "🌧️"],
    85: ["Snow Showers", "🌨️"], 86: ["Heavy Snow Showers", "❄️"],
    95: ["Thunderstorm", "⛈️"], 96: ["Thunderstorm with Hail", "⛈️"], 99: ["Thunderstorm with Hail", "⛈️"]
  };
  const COMPASS = ["N","NNE","NE","ENE","E","ESE","SE","SSE","S","SSW","SW","WSW","W","WNW","NW","NNW"];
  const describe = (code) => CODES[code] || ["Current Conditions", "🌡️"];
  const show = (value, format) => (Number.isFinite(value) ? format(value) : "--");
  const inHg = (hPa) => show(hPa, (p) => `${(p / 33.8638866667).toFixed(2)} inHg`);
  const degrees = (value) => show(value, (t) => `${Math.round(t)}°F`);

  async function load(latitude, longitude, current, extra = {}) {
    const query = new URLSearchParams({
      latitude, longitude, current,
      temperature_unit: "fahrenheit", wind_speed_unit: "mph", timezone: "America/New_York", ...extra
    });
    const data = await getJson(`https://api.open-meteo.com/v1/forecast?${query}`);
    if (!Number.isFinite(data.current?.temperature_2m)) throw new Error("Missing weather data");
    return data;
  }

  function setStatus(text) {
    setText("weatherStatus", text);
    document.getElementById("weatherStatus").dataset.state = text;
  }

  function renderForecast(daily) {
    const target = document.getElementById("weatherForecast");
    if (!daily?.time) return;
    target.replaceChildren(...daily.time.slice(0, 7).map((date, i) => {
      const day = ["Today", "Tomorrow"][i] || new Date(`${date}T12:00:00`).toLocaleDateString("en-US", { weekday: "short" });
      const high = Math.round(daily.temperature_2m_max[i]);
      const low = Math.round(daily.temperature_2m_min[i]);
      const tile = document.createElement("div");
      const label = document.createElement("small");
      const value = document.createElement("b");
      label.textContent = day;
      value.textContent = `${describe(daily.weather_code?.[i])[1]} ${high}°/${low}°`;
      tile.append(label, value);
      return tile;
    }));
  }

  async function updateHome() {
    setStatus("Updating");
    try {
      const data = await load(41.4048, -81.7229,
        "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_gusts_10m,pressure_msl",
        { daily: "weather_code,temperature_2m_max,temperature_2m_min" });
      const now = data.current;
      const [text, icon] = describe(now.weather_code);
      const gusts = Number.isFinite(now.wind_gusts_10m) ? ` / G${Math.round(now.wind_gusts_10m)}` : "";
      setText("weatherTemp", degrees(now.temperature_2m));
      setText("weatherDesc", text);
      setText("weatherIcon", icon);
      setText("humidity", show(now.relative_humidity_2m, (h) => `${Math.round(h)}%`));
      setText("wind", show(now.wind_speed_10m, (w) => `${Math.round(w)} mph${gusts}`));
      setText("barometer", inHg(now.pressure_msl));
      setText("feelsLike", degrees(now.apparent_temperature));
      renderForecast(data.daily);
      setStatus("Live");
      setText("weatherUpdated", `Updated ${new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`);
    } catch (error) {
      console.warn("Weather update failed:", error);
      setText("weatherTemp", "--°F");
      setText("weatherDesc", "Weather temporarily unavailable");
      setText("weatherIcon", "⚠️");
      for (const id of ["humidity", "wind", "barometer", "feelsLike"]) setText(id, "--");
      document.getElementById("weatherForecast").replaceChildren();
      setStatus("Offline");
      setText("weatherUpdated", "Unable to update");
    }
  }

  async function updateRepeater(box) {
    try {
      const { current: now } = await load(41.3632, -81.7162,
        "temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,wind_direction_10m,pressure_msl");
      const [text, icon] = describe(now.weather_code);
      const from = show(now.wind_direction_10m, (d) => COMPASS[Math.round(d / 22.5) % 16]);
      const lines = [
        `${icon} ${degrees(now.temperature_2m)}`,
        text,
        `Wind: ${show(now.wind_speed_10m, (w) => `${Math.round(w)} mph`)} ${from}`,
        `Humidity: ${show(now.relative_humidity_2m, (h) => `${h}%`)}`,
        `Barometer: ${inHg(now.pressure_msl)}`
      ];
      box.replaceChildren(...lines.map((line, i) => {
        const row = document.createElement("div");
        if (i === 0) row.className = "weather-main";
        row.textContent = line;
        return row;
      }));
    } catch {
      box.textContent = "Live weather could not be loaded right now.";
    }
  }

  if (document.getElementById("weatherTemp")) every(15, updateHome);
  const repeaterBox = document.getElementById("repeater-weather");
  if (repeaterBox) every(15, () => updateRepeater(repeaterBox));
})();
