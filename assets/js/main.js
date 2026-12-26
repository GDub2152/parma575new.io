// Loaded on every page: mobile menu, clock, and helpers shared by the live widgets.
"use strict";

const Parma575 = {
  setText(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  },

  async getJson(url, options = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch(url, { cache: "no-store", ...options, signal: controller.signal });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } finally {
      clearTimeout(timer);
    }
  },

  // Runs now, then on a timer. Pauses while the tab is hidden and catches up on return.
  every(minutes, task) {
    const period = minutes * 60000;
    let last = 0;
    const run = () => { last = Date.now(); task(); };
    const runIfDue = () => { if (!document.hidden && Date.now() - last >= period - 1000) run(); };
    run();
    setInterval(runIfDue, period);
    document.addEventListener("visibilitychange", runIfDue);
  },

  // Waits until an element is close to the screen before doing the work.
  whenNear(element, task) {
    if (!("IntersectionObserver" in window)) return task();
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      task();
    }, { rootMargin: "400px" });
    observer.observe(element);
  }
};

(() => {
  const button = document.querySelector(".menu-btn");
  const nav = document.querySelector(".nav-links");
  if (!button || !nav) return;
  const setOpen = (open) => {
    nav.classList.toggle("open", open);
    button.setAttribute("aria-expanded", String(open));
    button.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  button.addEventListener("click", () => setOpen(!nav.classList.contains("open")));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("open")) { setOpen(false); button.focus(); }
  });
})();

(() => {
  if (!document.getElementById("localTime")) return;
  const format = (timeZone) => new Intl.DateTimeFormat("en-US", {
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23", timeZone
  });
  const local = format("America/New_York");
  const utc = format("UTC");
  const tick = () => {
    const now = new Date();
    Parma575.setText("localTime", local.format(now));
    Parma575.setText("utcTime", `${utc.format(now)} UTC`);
  };
  tick();
  setInterval(tick, 1000);
})();
