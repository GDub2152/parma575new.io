// Local NOAA radar, with a still-image fallback and periodic retries.
(() => {
  "use strict";
  let image = document.getElementById("radar575-image");
  const placeholder = document.getElementById("radar575-placeholder");
  const status = document.getElementById("radar575-status");
  const button = document.getElementById("radar575-refresh");
  if (!image || !placeholder || !status || !button) return;
  const root = "https://radar.weather.gov/ridge/standard/";
  const sources = [
    { url: root + "KCLE_loop.gif", label: "Animated radar", alt: "NWS Cleveland animated weather radar" },
    { url: root + "KCLE_0.gif", label: "Latest radar image (animation unavailable)", alt: "NWS Cleveland latest weather radar image" }
  ];
  let busy = false;
  function verifyImage(url) {
    return new Promise((resolve, reject) => {
      const probe = new Image();
      const finish = (ok) => {
        clearTimeout(timer); probe.onload = probe.onerror = null;
        ok ? resolve(probe) : reject(new Error("Radar image unavailable"));
      };
      const timer = setTimeout(() => finish(false), 12000);
      probe.onload = () => finish(probe.naturalWidth > 0);
      probe.onerror = () => finish(false);
      probe.src = url;
    });
  }
  async function refresh() {
    if (busy) return;
    busy = true;
    button.disabled = true;
    status.textContent = "Refreshing NOAA radar…";
    try {
      for (const source of sources) {
        const url = source.url + "?t=" + Date.now();
        try {
          const loaded = await verifyImage(url);
          loaded.id = image.id;
          loaded.width = 600;
          loaded.height = 550;
          loaded.alt = source.alt;
          loaded.hidden = false;
          image.replaceWith(loaded);
          image = loaded;
          placeholder.hidden = true;
          status.textContent = source.label + " · Retrieved " + new Date().toLocaleTimeString("en-US", {hour:"numeric",minute:"2-digit",timeZone:"America/New_York"}) + " ET";
          return;
        } catch (_) { /* Try the next available radar image. */ }
      }
      if (image.hidden) {
        placeholder.hidden = false;
        placeholder.textContent = "NOAA radar is temporarily unavailable. Open the interactive radar below or try refreshing.";
      }
      status.textContent = image.hidden ? "Radar unavailable" : "Refresh failed · showing the last retrieved image";
    } finally {
      button.disabled = false;
      busy = false;
    }
  }
  button.addEventListener("click", refresh);
  // The animation is a large file, so it only starts loading when the card is near the screen.
  Parma575.whenNear(placeholder, () => Parma575.every(5, refresh));
})();
