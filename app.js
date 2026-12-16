const domainBounds = [[3, 107.5], [4.5, 109]];
const mapStyle = { color: '#087f78', weight: 2, fillColor: '#48d5c4', fillOpacity: 0.12 };

// OpenStreetMap standard tiles do not require a CARTO API key.
// Keep the required OpenStreetMap attribution visible on every map.
const baseLayer = () => L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>',
  maxZoom: 19,
  subdomains: 'abc'
});

const maps = {};
function makeMap(id) {
  const el = document.getElementById(id);
  if (!el || typeof L === 'undefined') return null;
  const map = L.map(id, { scrollWheelZoom: true, zoomControl: true }).setView([3.75, 108.25], 7);
  const osm = baseLayer().addTo(map);
  osm.on('tileerror', () => {
    console.warn('A basemap tile could not be loaded. Check internet access or the tile provider status.');
  });
  const domain = L.rectangle(domainBounds, mapStyle)
    .bindPopup('<b>Natuna study domain</b><br>3–4.5° N, 107.5–109° E')
    .addTo(map);
  const center = L.circleMarker([3.75,108.25], {
    radius:6, color:'#fff', weight:2, fillColor:'#087f78', fillOpacity:1
  }).bindPopup('<b>Study domain center</b><br>3.75° N, 108.25° E').addTo(map);
  map.fitBounds(domain.getBounds(), { padding: [18,18] });
  return { map, domain, center };
}
maps.overview = makeMap('map');
maps.maritime = makeMap('marineMap');
maps.aviation = makeMap('aviationMap');

document.querySelectorAll('.nav-link').forEach(button => button.addEventListener('click', () => {
  const page = button.dataset.page;
  document.querySelectorAll('.nav-link').forEach(item => item.classList.toggle('active', item === button));
  document.querySelectorAll('.page').forEach(section => section.classList.toggle('active', section.id === 'page-' + page));
  const crumb = document.getElementById('crumb');
  if (crumb) crumb.textContent = page.replace('-', ' ').toUpperCase();
  document.getElementById('sidebar')?.classList.remove('open');
  setTimeout(() => Object.values(maps).forEach(item => item?.map.invalidateSize()), 80);
}));
document.querySelectorAll('.primary-action[data-page], .module-card[data-page]').forEach(button => button.addEventListener('click', () => {\n  document.querySelector('.nav-link[data-page=\"' + button.dataset.page + '\"]').click();\n  window.scrollTo({ top: 0, behavior: 'smooth' });\n}));\ndocument.getElementById('menuBtn')?.addEventListener('click', () => document.getElementById('sidebar')?.classList.toggle('open'));
document.getElementById('zoomDomain')?.addEventListener('click', () => {
  if (maps.overview) maps.overview.map.fitBounds(maps.overview.domain.getBounds(), {padding:[18,18]});
});
document.querySelectorAll('[data-layer]').forEach(input => input.addEventListener('change', () => {
  const state = maps.overview; if (!state) return;
  const layer = input.dataset.layer;
  if (layer === 'domain') input.checked ? state.domain.addTo(state.map) : state.map.removeLayer(state.domain);
  if (layer === 'ports') {
    if (input.checked) state.center.addTo(state.map);
    else state.map.removeLayer(state.center);
  }
}));
const checklist = document.querySelectorAll('#checklist input[type="checkbox"]');
function updateProgress() {
  const done = [...checklist].filter(input => input.checked).length;
  const count = document.getElementById('progressCount');
  const bar = document.getElementById('progressBar');
  if (count) count.textContent = done + ' / ' + checklist.length;
  if (bar) bar.style.width = (done / checklist.length * 100) + '%';
}
checklist.forEach(input => input.addEventListener('change', updateProgress));
updateProgress();
