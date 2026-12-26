// NOAA solar flux and planetary Kp, for the home and solar pages.
// Order of preference: live NOAA, then the newest of (last visit, copy saved at deploy).
(() => {
  "use strict";
  const { setText, getJson, every } = Parma575;
  const NOAA = "https://services.swpc.noaa.gov/products/";
  const READINGS = {
    flux: {
      paths: ["summary/10cm-flux.json"],
      fields: ["observedflux", "flux", "f107"], min: 1, max: 1000
    },
    kp: {
      paths: ["noaa-planetary-k-index.json", "noaa-estimated-planetary-k-index-1-minute.json"],
      fields: ["kp", "kpindex", "estimatedkp", "kindex", "planetarykindex"], min: 0, max: 9
    }
  };
  const normalize = (name) => String(name).toLowerCase().replace(/[^a-z0-9]/g, "");

  // NOAA sends one object, a list of objects, or a table whose first row is the headings.
  function latestValue(data, { fields, min, max }) {
    let rows = Array.isArray(data) ? data : [data];
    if (Array.isArray(rows[0])) {
      const headings = rows[0];
      rows = rows.slice(1).map((row) => Object.fromEntries(headings.map((name, i) => [name, row[i]])));
    }
    for (const row of [...rows].reverse()) {
      for (const [name, raw] of Object.entries(row || {})) {
        if (!fields.includes(normalize(name)) || raw === null || String(raw).trim() === "") continue;
        const value = Number(raw);
        if (value >= min && value <= max) return value;
      }
    }
    throw new Error("No valid NOAA reading");
  }

  const isValid = (reading, { min, max }) => typeof reading?.value === "number"
    && reading.value >= min && reading.value <= max && Number.isFinite(Date.parse(reading.retrieved));

  async function loadReading(key) {
    const spec = READINGS[key];
    const storageKey = `parma575-${key}`;
    for (const path of spec.paths) {
      try {
        const reading = { value: latestValue(await getJson(NOAA + path), spec), retrieved: new Date().toISOString() };
        try { localStorage.setItem(storageKey, JSON.stringify(reading)); } catch { /* storage is optional */ }
        return reading;
      } catch { /* try the next source */ }
    }
    const saved = [];
    try { saved.push(JSON.parse(localStorage.getItem(storageKey))); } catch { /* nothing saved */ }
    try { saved.push((await getJson("assets/data/solar575.json"))[key]); } catch { /* not deployed yet */ }
    return saved.filter((reading) => isValid(reading, spec))
      .sort((a, b) => Date.parse(b.retrieved) - Date.parse(a.retrieved))[0] || null;
  }

  function label(reading) {
    if (!reading) return "unavailable";
    const time = new Date(reading.retrieved).toLocaleString("en-US", { timeZone: "America/New_York" });
    return `${time} ET${Date.now() - Date.parse(reading.retrieved) > 3600000 ? " (cached)" : ""}`;
  }

  every(5, async () => {
    const [flux, kp] = await Promise.all([loadReading("flux"), loadReading("kp")]);
    const fluxText = flux ? flux.value.toFixed(0) : "—";
    const kpText = kp ? kp.value.toFixed(2) : "—";
    // Home page
    setText("homeFlux", fluxText);
    setText("homeKp", kpText);
    setText("solarUpdate", `NOAA retrieved: Flux ${label(flux)} • Kp ${label(kp)}`);
    // Solar page
    setText("sfi", fluxText);
    setText("kIndex", kpText);
    setText("solarTime", `Flux ${label(flux)} • Kp ${label(kp)}`);
  });
})();
