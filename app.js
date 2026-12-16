// Natuna Safety Intelligence — navigation and WebGIS interactions
(() => {
  'use strict';

  const pages = [...document.querySelectorAll('.page')];
  const navButtons = [...document.querySelectorAll('.nav-link[data-page]')];
  const maps = Object.create(null);
  window.natunaMaps = maps;

  function showPage(pageName) {
    const target = document.getElementById('page-' + pageName);
    if (!target) return;

    pages.forEach(section => {
      section.classList.toggle('active', section === target);
    });
    navButtons.forEach(button => {
      const active = button.dataset.page === pageName;
      button.classList.toggle('active', active);
      button.setAttribute('aria-current', active ? 'page' : 'false');
    });

    const crumb = document.getElementById('crumb');
    if (crumb) crumb.textContent = pageName.replace(/-/g, ' ').toUpperCase();

    const sidebar = document.getElementById('sidebar');
    if (sidebar) sidebar.classList.remove('open');

    window.setTimeout(() => {
      Object.values(maps).forEach(entry => {
        if (entry && entry.map) entry.map.invalidateSize();
      });
    }, 120);
  }

  // Navigation is deliberately initialized before maps so a tile-provider
  // or Leaflet issue cannot disable the rest of the dashboard.
  navButtons.forEach(button => {
    button.addEventListener('click', () => showPage(button.dataset.page));
  });

  document.querySelectorAll('[data-page].primary-action, [data-page].module-card').forEach(button => {
    button.addEventListener('click', () => {
      showPage(button.dataset.page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  const menuButton = document.getElementById('menuBtn');
  if (menuButton) {
    menuButton.addEventListener('click', () => {
      const sidebar = document.getElementById('sidebar');
      if (sidebar) sidebar.classList.toggle('open');
    });
  }

  // Map initialization is isolated: if Leaflet is unavailable, navigation
  // and the rest of the dashboard remain usable.
  function createMap(elementId) {
    const element = document.getElementById(elementId);
    if (!element || !window.L) return null;

    const map = L.map(element, {
      scrollWheelZoom: true,
      zoomControl: true,
      preferCanvas: true
    });

    const tileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>',
      maxZoom: 19,
      subdomains: ['a', 'b', 'c'],
      crossOrigin: true
    });
    tileLayer.addTo(map);

    tileLayer.on('tileerror', event => {
      console.warn('OpenStreetMap tile failed to load:', event);
    });

    const domainBounds = [[3, 107.5], [4.5, 109]];
    const domain = L.rectangle(domainBounds, {
      color: '#087f78',
      weight: 2,
      opacity: 0.95,
      fillColor: '#48d5c4',
      fillOpacity: 0.12
    }).bindPopup('<b>Natuna study domain</b><br>3–4.5° N, 107.5–109° E');
    domain.addTo(map);

    const center = L.circleMarker([3.75, 108.25], {
      radius: 6,
      color: '#ffffff',
      weight: 2,
      fillColor: '#087f78',
      fillOpacity: 1
    }).bindPopup('<b>Study domain center</b><br>3.75° N, 108.25° E');
    center.addTo(map);

    map.fitBounds(domain.getBounds(), { padding: [22, 22] });

    return { map, domain, center, tileLayer };
  }

  try {
    if (window.L) {
      maps.overview = createMap('map');
      maps.maritime = createMap('marineMap');
      maps.aviation = createMap('aviationMap');
    } else {
      console.error('Leaflet did not load. Showing OpenStreetMap iframe fallback.');
      if (window.natunaMapFallback) window.natunaMapFallback();
    }
  } catch (error) {
    console.error('Map initialization failed:', error);
  }

  const zoomButton = document.getElementById('zoomDomain');
  if (zoomButton) {
    zoomButton.addEventListener('click', () => {
      const entry = maps.overview;
      if (entry) entry.map.fitBounds(entry.domain.getBounds(), { padding: [22, 22] });
    });
  }

  document.querySelectorAll('[data-layer]').forEach(input => {
    input.addEventListener('change', () => {
      const entry = maps.overview;
      if (!entry) return;

      if (input.dataset.layer === 'domain') {
        input.checked ? entry.domain.addTo(entry.map) : entry.map.removeLayer(entry.domain);
      }
      if (input.dataset.layer === 'ports') {
        input.checked ? entry.center.addTo(entry.map) : entry.map.removeLayer(entry.center);
      }
    });
  });

  const checklist = [...document.querySelectorAll('#checklist input[type="checkbox"]')];
  function updateProgress() {
    const completed = checklist.filter(input => input.checked).length;
    const count = document.getElementById('progressCount');
    const bar = document.getElementById('progressBar');
    if (count) count.textContent = completed + ' / ' + checklist.length;
    if (bar) bar.style.width = (checklist.length ? completed / checklist.length * 100 : 0) + '%';
  }
  checklist.forEach(input => input.addEventListener('change', updateProgress));
  updateProgress();
})();
