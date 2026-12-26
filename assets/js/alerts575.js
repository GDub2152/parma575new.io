// Active National Weather Service alerts for Parma, on the home page.
(() => {
  "use strict";
  const box = document.getElementById("localAlerts");
  if (!box) return;
  Parma575.every(5, async () => {
    try {
      const { features } = await Parma575.getJson("https://api.weather.gov/alerts/active?point=41.4048,-81.7229");
      if (!Array.isArray(features)) throw new Error("Unexpected NWS response");
      if (!features.length) {
        box.textContent = "No active NWS alerts for the selected Parma location.";
        return;
      }
      box.replaceChildren(...features.map(({ properties }) => {
        const line = document.createElement("p");
        line.textContent = properties.headline || properties.event;
        return line;
      }));
    } catch {
      box.textContent = "NWS alerts unavailable. Check NWS Cleveland directly.";
    }
  });
})();
