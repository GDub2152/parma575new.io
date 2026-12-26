// Shows events from events-data.js in any element marked data-events="compact" or data-events="detail".
function renderParma575Events(target, mode) {
  const activeEvents = EVENTS.filter(event => event.active);

  if (activeEvents.length === 0) {
    target.innerHTML = mode === "compact"
      ? `<p class="event-empty">No upcoming events are posted right now. <a href="events.html">View the Events page</a>.</p>`
      : `<div class="card"><h2>No Upcoming Events</h2><p>New club events will be posted here when scheduled.</p></div>`;
    return;
  }

  target.innerHTML = activeEvents.map(event => {
    if (mode === "compact") {
      return `
        <div class="event-row">
          <img src="${event.image}" alt="${event.title}" loading="lazy">
          <div>
            <h3>${event.title}</h3>
            <p>${event.date} • ${event.time}<br>${event.location}</p>
          </div>
          <div class="event-row-actions">
            <a class="btn btn-blue" href="events.html">Details</a>
            <a class="btn btn-green" href="${event.buttonLink}" target="_blank" rel="noopener">RSVP</a>
          </div>
        </div>
      `;
    }

    return `
      <article class="card event-detail-card">
        <div class="event-hero-grid">
          <div class="event-flyer-panel">
            <img class="event-detail-image" src="${event.image}" alt="${event.title}">
          </div>
          <aside class="event-rsvp-panel" aria-label="RSVP information">
            <h3>${event.qrImage ? "Scan to RSVP" : "RSVP"}</h3>
            ${event.qrImage ? `<img class="event-qr-image" src="${event.qrImage}" alt="QR code for the RSVP form">` : ""}
            <a class="btn btn-green" href="${event.buttonLink}" target="_blank" rel="noopener">${event.buttonText}</a>
            ${event.qrImage ? `<p class="event-rsvp-note">Open your phone camera and scan the QR code, or use the RSVP button.</p>` : ""}
          </aside>
        </div>
        <div class="event-info-block">
          <h3>${event.title}</h3>
          <p><strong>${event.date}</strong><br>${event.time}</p>
          <p><strong>${event.location}</strong><br>${event.address}</p>
          <p>${event.description}</p>
          <p>${event.details}</p>
          <div class="event-actions">
            <a class="btn btn-green" href="${event.buttonLink}" target="_blank" rel="noopener">${event.buttonText}</a>
            <a class="btn btn-blue" href="${event.mapLink}" target="_blank" rel="noopener">📍 Open in Google Maps</a>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

document.querySelectorAll("[data-events]").forEach((target) => renderParma575Events(target, target.dataset.events));
