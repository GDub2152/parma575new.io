// Interactive coverage map on the repeater page (Leaflet + OpenStreetMap).
(() => {
  "use strict";
  function startMap() {
    var repeaterLocation = [41.3632, -81.7162]; // Parma / Bigfoot WJW Fox 8 tower area from RepeaterBook listing area
    var repeaterBookUrl = 'https://www.repeaterbook.com/gmrs/details.php?state_id=39&ID=1747';
    var myGmrsUrl = 'https://mygmrs.com/repeater/10634';

    var map = L.map('coverage-map', {
      scrollWheelZoom: false,
      zoomControl: true
    }).setView(repeaterLocation, 9);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors'
    }).addTo(map);

    function icon(size, symbol, extraClass) {
      return L.divIcon({ className: 'map-marker ' + extraClass, html: symbol, iconSize: [size, size], popupAnchor: [0, -size / 2] });
    }
    var parmaIcon = icon(34, '📡', 'map-marker-main');
    var nearbyIcon = icon(26, '●', '');

    L.marker(repeaterLocation, { icon: parmaIcon }).addTo(map)
      .bindPopup('<strong>Parma 575 GMRS Repeater</strong><br>Output: 462.575 MHz<br>Input: 467.575 MHz<br>PL Tone: 79.7 Hz<br>Status: On-Air<br><br><a href="' + repeaterBookUrl + '" target="_blank" rel="noopener">RepeaterBook</a> &nbsp;|&nbsp; <a href="' + myGmrsUrl + '" target="_blank" rel="noopener">myGMRS</a>');

    // Informational service-area circle only. This is not an RF contour.
    L.circle(repeaterLocation, {
      radius: 96560, // about 60 miles, matching directory wide-area note without implying a terrain-based contour
      color: '#38bdf8',
      weight: 2,
      fillColor: '#38bdf8',
      fillOpacity: 0.12,
      dashArray: '8, 8'
    }).addTo(map).bindPopup('Primary service area indicator only — not an RF propagation contour.');

    var nearbyRepeaters = [
      { name: 'Cleveland GMRS area marker', coords: [41.4993, -81.6944] },
      { name: 'Elyria / Lorain GMRS area marker', coords: [41.3684, -82.1077] },
      { name: 'Akron / Summit GMRS area marker', coords: [41.0814, -81.5190] },
      { name: 'Medina GMRS area marker', coords: [41.1384, -81.8637] },
      { name: 'Mentor / Lake County GMRS area marker', coords: [41.6662, -81.3396] },
      { name: 'Chardon / Geauga GMRS area marker', coords: [41.5790, -81.2084] },
      { name: 'Ravenna / Portage GMRS area marker', coords: [41.1576, -81.2420] }
    ];

    nearbyRepeaters.forEach(function (r) {
      L.marker(r.coords, { icon: nearbyIcon }).addTo(map)
        .bindPopup('<strong>' + r.name + '</strong><br>Nearby GMRS repeater area marker. Verify current details in GMRS directories.<br><br><a href="https://www.repeaterbook.com/gmrs/index.php?state_id=39" target="_blank" rel="noopener">Search Ohio GMRS repeaters</a>');
    });

    // County outlines (US Census), trimmed to the seven counties shown here.
    Parma575.getJson('assets/data/counties.json', { cache: 'default' }).then(function (counties) {
      L.geoJSON(counties, {
        style: { color: '#38bdf8', weight: 2, fillColor: '#38bdf8', fillOpacity: 0.08 },
        onEachFeature: function (feature, layer) {
          layer.bindPopup('<strong>' + feature.properties.name + '</strong><br>Highlighted primary service-area county.');
        }
      }).addTo(map).bringToBack();
    }).catch(function () { console.warn('County outlines could not be loaded.'); });

    function milesBetween(a, b) {
      var R = 3958.8;
      var lat1 = a[0] * Math.PI / 180;
      var lat2 = b[0] * Math.PI / 180;
      var dLat = (b[0] - a[0]) * Math.PI / 180;
      var dLon = (b[1] - a[1]) * Math.PI / 180;
      var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
      return R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
    }

    var userMarker;
    var userLine;
    document.getElementById('locate-me-btn').addEventListener('click', function () {
      var resultBox = document.getElementById('locate-result');
      resultBox.closest('details').open = true;
      if (!navigator.geolocation) {
        resultBox.textContent = 'Your browser does not support location services.';
        return;
      }
      resultBox.textContent = 'Requesting your location...';
      navigator.geolocation.getCurrentPosition(function (position) {
        var userLocation = [position.coords.latitude, position.coords.longitude];
        var distance = milesBetween(userLocation, repeaterLocation).toFixed(1);
        if (userMarker) map.removeLayer(userMarker);
        if (userLine) map.removeLayer(userLine);
        userMarker = L.marker(userLocation).addTo(map).bindPopup('<strong>Your location</strong><br>About ' + distance + ' miles from Parma 575.').openPopup();
        userLine = L.polyline([userLocation, repeaterLocation], { color: '#60a5fa', weight: 3, dashArray: '6, 8' }).addTo(map);
        map.fitBounds(L.latLngBounds([userLocation, repeaterLocation]).pad(0.35));
        resultBox.innerHTML = '<strong>Distance:</strong> about ' + distance + ' miles from Parma 575 by straight-line distance.';
      }, function () {
        resultBox.textContent = 'Location permission was denied or your position could not be found.';
      }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 });
    });
  }

  function showBasicMap() {
    document.getElementById('coverage-map').innerHTML = '<iframe title="Parma area map" src="https://www.openstreetmap.org/export/embed.html?bbox=-82.45%2C40.85%2C-80.98%2C41.88&amp;layer=mapnik&amp;marker=41.3632%2C-81.7162"></iframe>';
    var status = document.getElementById('map-status');
    status.hidden = false;
    status.textContent = 'Interactive overlays unavailable. Basic map shown instead.';
    document.getElementById('locate-me-btn').disabled = true;
  }

  // Leaflet is only downloaded when the map is about to be seen.
  Parma575.whenNear(document.getElementById('coverage-map'), function () {
    var script = document.createElement('script');
    script.src = 'assets/vendor/leaflet/leaflet.js';
    script.onload = startMap;
    script.onerror = showBasicMap;
    document.head.append(script);
  });
})();
