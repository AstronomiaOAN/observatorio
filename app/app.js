/* App móvil · Observatorio Astronómico Nacional de Colombia */
(() => {
'use strict';
const SITE = 'https://astronomiaoan.co/observatorio/';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const store = {
  get(k, d) { try { const v = localStorage.getItem('oan.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('oan.' + k, JSON.stringify(v)); } catch {} }
};
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const textOf = el => { const out = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); while (w.nextNode()) out.push(w.currentNode.nodeValue); return out.join(' ').replace(/\s+/g, ' ').trim(); };
const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/* ---------- textos de la interfaz ---------- */
const T = {
  es: {
    tab_home: 'Inicio', tab_explore: 'Explorar', tab_talks: 'Charlas', tab_visit: 'Visítanos', tab_more: 'Más',
    close: 'Cerrar', search_ph: 'Busca charlas, profesores, temas…', back: 'Volver', lang_btn: 'EN', lang_label: 'Cambiar a inglés',
    since: 'BOGOTÁ, COLOMBIA · DESDE 1803', coords: '04° 38′ N · 74° 05′ O',
    h1: 'Un lugar para <em>mirar</em> más lejos.',
    lead: 'Exploramos el universo, formamos nuevas generaciones y compartimos un patrimonio que une la ciencia con la historia de Colombia.',
    plan: 'Planea tu visita', research: 'Investigación',
    sky_title: 'El cielo de hoy en Bogotá', moon_illum: 'iluminada', sunrise: 'Amanecer', sunset: 'Atardecer', moon_age: 'Día lunar',
    phases: ['Luna nueva', 'Creciente', 'Cuarto creciente', 'Gibosa creciente', 'Luna llena', 'Gibosa menguante', 'Cuarto menguante', 'Menguante'],
    thursday: 'Jueves bajo las estrellas: jueves, 6:30 p. m., auditorio del OAN. Confirma cada sesión en los canales oficiales.',
    quick: 'Accesos rápidos', sites: 'Dos sedes. Una mirada al universo.', latest: 'Últimas charlas', see_all: 'Ver todas',
    events: 'Encuentros y eventos', community: 'Hay muchas formas de ser parte', universe: 'Imágenes del universo',
    q_visit: 'Visitas', q_talks: 'Charlas', q_spectra: 'eSPECTRA', q_events: 'Eventos', q_team: 'Profesores', q_research: 'Investigación', q_heritage: 'Patrimonio', q_pass: 'Pasaporte',
    hist: 'Sede histórica', hist_d: 'La arquitectura y los instrumentos de un lugar esencial para entender la historia científica del país.',
    acad: 'Sede académica', acad_d: 'Docencia, investigación y encuentros alrededor de las grandes preguntas de la astronomía.',
    domo: 'Domo Planetario', domo_d: 'Proyecciones astronómicas para descubrir el cielo y aprender en grupo.',
    explore_title: 'Explora el Observatorio', explore_sub: 'Todo el contenido del portal, organizado para tu celular.',
    groups: { conoce: 'Conócenos', ciencia: 'Ciencia y formación', observa: 'Observar y visitar', historia: 'Historia', divulga: 'Divulgación', comunidad: 'Comunidad', web: 'Experiencias en la web' },
    web_badge: 'Web ↗', facsat: 'FACSAT-2', facsat_d: 'La caída de un satélite en el máximo solar: una historia interactiva.', pass: 'Mi pasaporte estelar', pass_d: 'Consulta tus sellos de Jueves bajo las estrellas.',
    talks_title: 'Jueves bajo las estrellas', talks_sub: 'Conferencias del canal oficial del Observatorio.', all: 'Todas', saved: 'Guardadas', results: n => `${n} ${n === 1 ? 'resultado' : 'resultados'}`,
    talks_search: 'Busca por título o invitado', newest: 'Lo más reciente', watch: 'Ver en YouTube', save: 'Guardar', saved_t: 'Guardada en tus charlas', unsaved_t: 'Quitada de tus charlas',
    no_saved: 'Aún no has guardado charlas. Toca la estrella de una charla para guardarla aquí.', none: 'No hay resultados. Prueba otra palabra.',
    channel: 'Canal de YouTube', streams: 'Transmisiones',
    visit_title: 'Acércate al Observatorio', request: 'Solicitar una visita', request_d: 'Formulario institucional de servicios',
    call: 'Llamar', call_d: '(+57 601) 316 5000, ext. 11021', mail: 'Escribir', mail_d: 'serviciosoan_fcbog@unal.edu.co',
    map_acad: 'Cómo llegar', map_acad_d: 'Sede académica · Edificio 413', map_hist: 'Sede histórica', map_hist_d: 'Abrir en el mapa',
    address: 'Ciudad Universitaria · Edificio 413 · Carrera 45 # 26-85, Bogotá',
    more_title: 'Más', install_t: 'Lleva el Observatorio en tu celular', install_d: 'Instala la app en tu pantalla de inicio para abrirla en un toque, incluso sin conexión.',
    install_btn: 'Instalar app', ios_steps: ['Toca el botón Compartir de Safari.', 'Elige «Añadir a pantalla de inicio».', 'Confirma con «Añadir».'],
    android_steps: ['Abre el menú ⋮ del navegador.', 'Elige «Instalar app» o «Añadir a pantalla de inicio».'], installed: 'Ya tienes la app instalada.',
    language: 'Idioma', lang_name: 'Español', share_app: 'Compartir la app', website: 'Sitio web completo', instagram: 'Instagram', youtube: 'YouTube del OAN',
    saved_talks: 'Mis charlas guardadas', sources: 'Fuentes y créditos', friends: 'Amigos del Observatorio', alumni: 'Egresados', contact: 'Contacto general',
    about: 'Universidad Nacional de Colombia · Facultad de Ciencias · Sede Bogotá', motto: 'Con los pies en la Tierra, la mirada en las estrellas.', data_from: d => `Contenido del portal actualizado: ${d}`,
    open_web: 'Ver en la web', share: 'Compartir', sections: 'Secciones', filter_all: 'Todo', search_in: 'Buscar en esta sección',
    talks_cta: 'Abrir la biblioteca de charlas', talks_cta_d: n => `${n} conferencias con búsqueda, filtros por año y favoritos.`,
    pass_cta: 'Ver mis sellos', pass_cta2: 'Pasaporte de ejemplo',
    offline: 'Sin conexión: mostrando la última versión guardada.', copied: 'Enlace copiado', share_text: 'App del Observatorio Astronómico Nacional de Colombia',
    sr_pages: 'Página', sr_talk: 'Charla', sr_event: 'Evento', suggestions: ['Agujeros negros', 'Luna', 'Visitas', 'Cúmulo', 'Tesis', 'Telescopio', 'eSPECTRA', 'Sol'],
    upcoming: 'Próximo', locale: 'es-CO'
  },
  en: {
    tab_home: 'Home', tab_explore: 'Explore', tab_talks: 'Talks', tab_visit: 'Visit', tab_more: 'More',
    close: 'Close', search_ph: 'Search talks, faculty, topics…', back: 'Back', lang_btn: 'ES', lang_label: 'Switch to Spanish',
    since: 'BOGOTÁ, COLOMBIA · SINCE 1803', coords: '04° 38′ N · 74° 05′ W',
    h1: 'A place to <em>look</em> further.',
    lead: 'We explore the universe, educate new generations and share a heritage that connects science with Colombia’s history.',
    plan: 'Plan your visit', research: 'Research',
    sky_title: 'Tonight’s sky over Bogotá', moon_illum: 'illuminated', sunrise: 'Sunrise', sunset: 'Sunset', moon_age: 'Moon age',
    phases: ['New Moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous', 'Full Moon', 'Waning gibbous', 'Last quarter', 'Waning crescent'],
    thursday: 'Thursdays under the Stars: Thursdays, 6:30 p.m., OAN auditorium. Check each session on the official channels.',
    quick: 'Quick access', sites: 'Two locations. One view of the universe.', latest: 'Latest talks', see_all: 'See all',
    events: 'Meetings and events', community: 'There are many ways to belong', universe: 'Images of the universe',
    q_visit: 'Visits', q_talks: 'Talks', q_spectra: 'eSPECTRA', q_events: 'Events', q_team: 'Faculty', q_research: 'Research', q_heritage: 'Heritage', q_pass: 'Passport',
    hist: 'Historic observatory', hist_d: 'The architecture and instruments of a place essential to understanding Colombia’s scientific history.',
    acad: 'Campus observatory', acad_d: 'Teaching, research and conversations about astronomy’s biggest questions.',
    domo: 'Planetarium Dome', domo_d: 'Astronomy projections to discover the sky and learn together.',
    explore_title: 'Explore the Observatory', explore_sub: 'All of the portal’s content, arranged for your phone.',
    groups: { conoce: 'About us', ciencia: 'Science and education', observa: 'Observe and visit', historia: 'History', divulga: 'Outreach', comunidad: 'Community', web: 'Web experiences' },
    web_badge: 'Web ↗', facsat: 'FACSAT-2', facsat_d: 'A satellite’s fall during solar maximum: an interactive story (Spanish).', pass: 'My star passport', pass_d: 'Check your Thursdays under the Stars stamps (Spanish).',
    talks_title: 'Thursdays under the Stars', talks_sub: 'Talks from the Observatory’s official channel.', all: 'All', saved: 'Saved', results: n => `${n} ${n === 1 ? 'result' : 'results'}`,
    talks_search: 'Search by title or guest', newest: 'Most recent', watch: 'Watch on YouTube', save: 'Save', saved_t: 'Saved to your talks', unsaved_t: 'Removed from your talks',
    no_saved: 'You haven’t saved any talks yet. Tap a talk’s star to keep it here.', none: 'No results. Try another word.',
    channel: 'YouTube channel', streams: 'Live streams',
    visit_title: 'Connect with the Observatory', request: 'Request a visit', request_d: 'Official services form',
    call: 'Call', call_d: '(+57 601) 316 5000, ext. 11021', mail: 'Email', mail_d: 'serviciosoan_fcbog@unal.edu.co',
    map_acad: 'Directions', map_acad_d: 'Campus observatory · Building 413', map_hist: 'Historic observatory', map_hist_d: 'Open in maps',
    address: 'University campus · Building 413 · Carrera 45 # 26-85, Bogotá',
    more_title: 'More', install_t: 'Carry the Observatory in your pocket', install_d: 'Install the app on your home screen to open it in one tap, even offline.',
    install_btn: 'Install app', ios_steps: ['Tap Safari’s Share button.', 'Choose “Add to Home Screen”.', 'Confirm with “Add”.'],
    android_steps: ['Open the browser’s ⋮ menu.', 'Choose “Install app” or “Add to Home screen”.'], installed: 'The app is already installed.',
    language: 'Language', lang_name: 'English', share_app: 'Share the app', website: 'Full website', instagram: 'Instagram', youtube: 'OAN on YouTube',
    saved_talks: 'My saved talks', sources: 'Sources & credits', friends: 'Friends of the Observatory', alumni: 'Alumni', contact: 'General contact',
    about: 'Universidad Nacional de Colombia · Faculty of Science · Bogotá', motto: 'Feet on the Earth, eyes on the stars.', data_from: d => `Portal content updated: ${d}`,
    open_web: 'Open on the web', share: 'Share', sections: 'Sections', filter_all: 'All', search_in: 'Search this section',
    talks_cta: 'Open the talk library', talks_cta_d: n => `${n} talks with search, year filters and favourites.`,
    pass_cta: 'See my stamps', pass_cta2: 'Sample passport',
    offline: 'Offline: showing the last saved version.', copied: 'Link copied', share_text: 'National Astronomical Observatory of Colombia app',
    sr_pages: 'Page', sr_talk: 'Talk', sr_event: 'Event', suggestions: ['Black holes', 'Moon', 'Visits', 'Cúmulo', 'Thesis', 'Telescope', 'eSPECTRA', 'Sun'],
    upcoming: 'Upcoming', locale: 'en-GB'
  }
};

/* ---------- páginas del portal ---------- */
const PAGES = {
  profesores: { img: 'abell2744', g: 'conoce', icon: 'team' },
  academia: { img: 'deep-field', g: 'ciencia', icon: 'cap' },
  investigacion: { img: 'pillars', g: 'ciencia', icon: 'atom', wide: true },
  laboratorios: { img: 'sede-academica', g: 'observa', icon: 'scope' },
  instrumentos: { img: 'campus', g: 'observa', icon: 'scope' },
  servicios: { img: 'domo-planetario', g: 'observa', icon: 'pin' },
  patrimonio: { img: 'observatory-archive-restored', g: 'historia', icon: 'tower', wide: true },
  divulgacion: { img: 'solar', g: 'divulga', icon: 'star', wide: true },
  jueves: { img: 'rho-ophiuchi', g: 'divulga', icon: 'play' },
  espectra: { img: 'espectra-cover', g: 'divulga', icon: 'book' },
  medios: { img: 'galaxy-m74', g: 'divulga', icon: 'mic' },
  isleia: { img: 'isleia-blue', g: 'divulga', icon: 'chip' },
  eventos: { img: 'cosmic-cliffs', g: 'comunidad', icon: 'cal', wide: true },
  egresados: { img: 'observatory-garden', g: 'comunidad', icon: 'cap' },
  amigos: { img: 'historic', g: 'comunidad', icon: 'heart' },
  fuentes: { img: 'deep-field', g: 'comunidad', icon: 'book' }
};
const FILTERS = {
  investigacion: { item: '.publication', group: '.publication-year', facet: el => el.querySelector('.pub-meta span')?.textContent },
  egresados: { item: '.alumni-card', group: '.alumni-year', facet: el => el.querySelector('.alumni-program')?.textContent },
  medios: { item: '.resource', facet: el => el.querySelector('.tag')?.textContent },
  eventos: { item: '.event-card', facet: el => el.querySelector('.pub-meta span')?.textContent },
  fuentes: { item: '.linklist li' }
};
const ICONS = {
  team: '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.6-3.3 2.8-5 5.5-5s4.9 1.7 5.5 5"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14.2c2.6-.3 4.6 1.2 5 4.3"/>',
  cap: '<path d="M2.5 9.5L12 5l9.5 4.5L12 14z"/><path d="M6.5 11.6V16c1.6 1.5 3.5 2.2 5.5 2.2s3.9-.7 5.5-2.2v-4.4"/><path d="M21.5 9.5v5"/>',
  atom: '<circle cx="12" cy="12" r="1.6"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(120 12 12)"/>',
  scope: '<path d="M4 13.5l11-6 2 3.6-11 6z"/><path d="M15 7.5l3.2-1.8 2 3.6L17 11"/><path d="M9 15.5L7 21M10.3 15l2.2 6"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  tower: '<path d="M8 21V9l4-4 4 4v12"/><path d="M5 21h14M10.5 21v-4h3v4M12 9.5v2"/><path d="M9.5 5.5a2.5 2.5 0 0 1 5 0"/>',
  star: '<path d="M12 3.5l2.5 5.3 5.8.7-4.3 4 1.1 5.7L12 16.4l-5.1 2.8L8 13.5l-4.3-4 5.8-.7z"/>',
  tri: '<path d="M8 5.5v13l11-6.5z"/>',
  play: '<rect x="3" y="5" width="18" height="13" rx="2.5"/><path d="M10 9l5 2.5-5 2.5z"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/>',
  chip: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2.5v3.5M15 2.5v3.5M9 18v3.5M15 18v3.5M2.5 9H6M2.5 15H6M18 9h3.5M18 15h3.5"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
  pass: '<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="10" r="3.2"/><path d="M8.8 10h6.4M12 6.8c1 1 1 5.4 0 6.4M9 17h6"/>',
  phone: '<path d="M5 3.5h3.5l1.7 4.3-2.2 1.4a11 11 0 0 0 6.8 6.8l1.4-2.2 4.3 1.7V19a1.5 1.5 0 0 1-1.6 1.5A16 16 0 0 1 3.5 5.1 1.5 1.5 0 0 1 5 3.5z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 6.5l8.5 7 8.5-7"/>',
  map: '<path d="M9 4L3.5 6v14L9 18l6 2 5.5-2V4L15 6z"/><path d="M9 4v14M15 6v14"/>',
  share: '<path d="M12 3v12M7.5 7.5L12 3l4.5 4.5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3z"/>',
  insta: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".8"/>',
  yt: '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.3l5 2.7-5 2.7z"/>',
  lang: '<path d="M4 5h9M8.5 3v2c0 4-2 7-5 8.5M6 9c1 2.4 3.2 4 6 4.6"/><path d="M12.5 21l4-10 4 10M14 17.5h5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
  sunset: '<path d="M3 18h18M6.5 18a5.5 5.5 0 0 1 11 0M12 3v6M9 6l3 3 3-3"/>',
  sunrise: '<path d="M3 18h18M6.5 18a5.5 5.5 0 0 1 11 0M12 9V3M9 6l3-3 3 3"/>',
  chev: '<path d="M9 5l7 7-7 7"/>', ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  starf: '<path d="M12 3.5l2.5 5.3 5.8.7-4.3 4 1.1 5.7L12 16.4l-5.1 2.8L8 13.5l-4.3-4 5.8-.7z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6v.2"/>', down: '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 20h14"/>'
};
const ic = (k, cls = '') => `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true">${ICONS[k] || ''}</svg>`;
const img = n => `img/${n}.webp`;

/* ---------- estado ---------- */
let lang = store.get('lang', (navigator.language || 'es').toLowerCase().startsWith('en') ? 'en' : 'es');
let DATA = null, INDEX = null, deferredInstall = null, offline = false;
const t = k => T[lang][k];
const favs = new Set(store.get('favs', []));

async function loadData() {
  try {
    const r = await fetch(`data/${lang}.json`, { cache: 'no-cache' });
    if (!r.ok) throw new Error(r.status);
    DATA = await r.json();
    offline = r.headers.get('x-oan-cache') === '1';
  } catch (e) {
    const r = await caches.match(`data/${lang}.json`).catch(() => null);
    if (!r) throw e;
    DATA = await r.json(); offline = true;
  }
  INDEX = null;
  document.documentElement.lang = lang;
}

/* ---------- utilidades de interfaz ---------- */
function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), 2200); }
function pageUrl(slug, sec) { return SITE + (lang === 'en' ? 'en/' : '') + (slug ? slug + '.html' : '') + (sec && !/^s\d+$/.test(sec) ? '#' + sec : ''); }
async function share(title, url) {
  if (navigator.share) { try { await navigator.share({ title, text: title, url }); } catch {} return; }
  try { await navigator.clipboard.writeText(url); toast(t('copied')); } catch { window.open(url, '_blank', 'noopener'); }
}
function fmtDate(iso, opts = { day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!iso) return ''; const d = new Date(iso + 'T12:00:00'); return isNaN(d) ? iso : d.toLocaleDateString(t('locale'), opts);
}
function talkCard(k, row = false) {
  const on = favs.has(k.id);
  const th = `<div class="thumb"><img src="${esc(k.thumb)}" alt="" loading="lazy" width="480" height="360"><span class="play">${ic('tri')}</span>${k.duration ? `<span class="dur">${esc(k.duration)}</span>` : ''}</div>`;
  if (!row) return `<a class="talk" href="${esc(k.url)}" target="_blank" rel="noopener">${th}<div class="tx"><h3>${esc(k.title)}</h3><small>${esc(k.who)}</small></div></a>`;
  return `<div class="talk-row"><a href="${esc(k.url)}" target="_blank" rel="noopener" aria-label="${esc(t('watch') + ': ' + k.title)}">${th}</a><div><a href="${esc(k.url)}" target="_blank" rel="noopener"><h3>${esc(k.title)}</h3></a><small>${esc(k.who)}</small><div class="meta"><small>${esc(fmtDate(k.date))}</small><button class="fav${on ? ' on' : ''}" data-fav="${esc(k.id)}" aria-pressed="${on}" aria-label="${esc(t('save'))}">${ic('starf')}</button></div></div></div>`;
}
function eventCard(e) {
  const past = !/pr[oó]xim|upcoming/i.test(e.status);
  const href = e.url || `#/p/eventos/${e.id}`;
  return `<a class="event" href="${esc(href)}"${e.url ? ' target="_blank" rel="noopener"' : ''}><span class="badge${past ? ' past' : ''}">${esc(e.status)} · ${esc(e.year)}</span><h3>${esc(e.title)}</h3><span class="when">${esc(e.date)}</span>${e.role ? `<p>${esc(e.role)}</p>` : ''}</a>`;
}

/* ---------- cielo de hoy ---------- */
function moonInfo(date = new Date()) {
  const P = 29.530588853, ref = Date.UTC(2000, 0, 6, 18, 14);
  const age = (((date - ref) / 864e5) % P + P) % P;
  const illum = (1 - Math.cos(2 * Math.PI * age / P)) / 2;
  const idx = Math.floor(((age / P) * 8) + .5) % 8;
  return { age, illum, frac: age / P, name: t('phases')[idx] };
}
function moonSVG(frac) {
  const r = 34, c = 37, k = Math.cos(2 * Math.PI * frac); // k: 1 nueva, -1 llena
  const waxing = frac < .5, rx = Math.abs(k) * r;
  const lit = waxing
    ? `M${c} ${c - r} A${r} ${r} 0 0 1 ${c} ${c + r} A${rx} ${r} 0 0 ${k > 0 ? 0 : 1} ${c} ${c - r}`
    : `M${c} ${c - r} A${r} ${r} 0 0 0 ${c} ${c + r} A${rx} ${r} 0 0 ${k > 0 ? 1 : 0} ${c} ${c - r}`;
  return `<svg class="moon" viewBox="0 0 74 74" aria-hidden="true"><defs><radialGradient id="mg" cx="40%" cy="35%"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#d9cfb8"/></radialGradient></defs><circle cx="${c}" cy="${c}" r="${r}" fill="#1b3346" stroke="#ffffff22"/><path d="${lit}" fill="url(#mg)" stroke="none"/><circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="#ffffff30" stroke-width="1"/></svg>`;
}
function sunTimes(date = new Date(), lat = 4.6097, lon = -74.0817, tz = -5) {
  const rad = Math.PI / 180, day = Math.floor((Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) - Date.UTC(date.getUTCFullYear(), 0, 0)) / 864e5);
  const g = 2 * Math.PI / 365 * (day - 1);
  const eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const ha = Math.acos(Math.cos(90.833 * rad) / (Math.cos(lat * rad) * Math.cos(decl)) - Math.tan(lat * rad) * Math.tan(decl)) / rad;
  const noon = 720 - 4 * lon - eq + tz * 60;
  const f = m => { m = (m + 1440) % 1440; const h = Math.floor(m / 60), mm = Math.round(m % 60); return new Date(2000, 0, 1, h, mm).toLocaleTimeString(t('locale'), { hour: 'numeric', minute: '2-digit' }); };
  return { rise: f(noon - 4 * ha), set: f(noon + 4 * ha) };
}

/* ---------- cielo animado ---------- */
let skyAnim = 0;
function starfield(canvas) {
  cancelAnimationFrame(skyAnim);
  const ctx = canvas.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W, H, stars = [], meteor = null, last = 0;
  function size() {
    W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(W * H / 1500); stars = [];
    for (let i = 0; i < n; i++) {
      const band = Math.random() < .45; let x = Math.random() * W, y;
      y = band ? (x * .55 + H * .05 + (Math.random() - .5) * H * .32) : Math.random() * H;
      stars.push({ x, y, r: Math.random() ** 3 * 1.6 + .25, a: Math.random(), s: Math.random() * 2 + .4, hue: Math.random() < .15 ? '255,214,160' : Math.random() < .2 ? '170,205,255' : '255,255,255' });
    }
  }
  function draw(ts) {
    const dt = Math.min(50, ts - last || 16); last = ts;
    ctx.clearRect(0, 0, W, H);
    const g = ctx.createLinearGradient(0, H * .05, W, H * .65);
    g.addColorStop(0, 'rgba(60,110,160,0)'); g.addColorStop(.5, 'rgba(90,140,190,.13)'); g.addColorStop(1, 'rgba(60,110,160,0)');
    ctx.save(); ctx.translate(W / 2, H * .3); ctx.rotate(Math.atan2(.55, 1)); ctx.fillStyle = g; ctx.fillRect(-W, -H * .14, W * 2, H * .28); ctx.restore();
    for (const s of stars) {
      if (!reduce) { s.x -= dt * .004 * (s.r + .3); if (s.x < -2) s.x = W + 2; }
      const tw = reduce ? .8 : .55 + .45 * Math.sin(ts / 1000 * s.s + s.a * 6.28);
      ctx.fillStyle = `rgba(${s.hue},${tw * Math.min(1, .35 + s.r)})`;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.283); ctx.fill();
      if (s.r > 1.3) { ctx.fillStyle = `rgba(${s.hue},${tw * .12})`; ctx.beginPath(); ctx.arc(s.x, s.y, s.r * 4, 0, 6.283); ctx.fill(); }
    }
    if (!reduce) {
      if (!meteor && Math.random() < dt / 6000) meteor = { x: W * (.3 + Math.random() * .7), y: Math.random() * H * .4, l: 0, v: .5 + Math.random() * .4 };
      if (meteor) {
        meteor.l += dt * meteor.v; const L = Math.min(meteor.l, 120), x2 = meteor.x - meteor.l * .9, y2 = meteor.y + meteor.l * .45;
        const mg = ctx.createLinearGradient(x2, y2, x2 + L * .9, y2 - L * .45); mg.addColorStop(0, 'rgba(255,240,210,.9)'); mg.addColorStop(1, 'rgba(255,240,210,0)');
        ctx.strokeStyle = mg; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 + L * .9, y2 - L * .45); ctx.stroke();
        if (meteor.l > 420) meteor = null;
      }
    }
    if (!reduce && document.body.contains(canvas)) skyAnim = requestAnimationFrame(draw);
  }
  size(); addEventListener('resize', size, { passive: true });
  skyAnim = requestAnimationFrame(draw);
}

/* ---------- vistas ---------- */
const view = $('#view');
let wantClear = false;
const onScroll = () => $('#topbar').classList.toggle('clear', wantClear && scrollY < 60);
addEventListener('scroll', onScroll, { passive: true });
function setTop({ title = '', sub = false, clear = false, tab = '' }) {
  wantClear = clear || sub; onScroll(); $('#topbar').classList.toggle('sub', sub);
  $('#topTitle').textContent = title; $('#back').hidden = !sub;
  $$('#tabbar a').forEach(a => a.classList.toggle('on', a.dataset.tab === tab));
  $$('[data-t]').forEach(el => { el.textContent = t(el.dataset.t); });
  $('#langBtn').textContent = t('lang_btn'); $('#langBtn').setAttribute('aria-label', t('lang_label'));
  $('#back').setAttribute('aria-label', t('back')); $('#searchBtn').setAttribute('aria-label', t('search_ph'));
  $('#searchInput').placeholder = t('search_ph');
}

function home() {
  setTop({ tab: 'home', clear: true });
  document.title = 'OAN Colombia';
  const m = moonInfo(), s = sunTimes(), P = DATA.pages;
  const upcoming = DATA.events.filter(e => /pr[oó]xim|upcoming/i.test(e.status));
  const evs = [...upcoming, ...DATA.events.filter(e => !upcoming.includes(e))].slice(0, 3);
  const q = [['servicios', 'q_visit', 'pin'], ['#/charlas', 'q_talks', 'play'], ['espectra', 'q_spectra', 'book'], ['eventos', 'q_events', 'cal'],
    ['profesores', 'q_team', 'team'], ['investigacion', 'q_research', 'atom'], ['patrimonio', 'q_heritage', 'tower'], ['jueves/pasaporte-estelar', 'q_pass', 'pass']];
  const tile = (href, im, h, p) => `<a class="tile" href="${href}"><img src="${img(im)}" alt="" loading="lazy"><div><h3>${esc(h)}</h3><p>${esc(p)}</p></div></a>`;
  const card = (slug) => { const p = P[slug]; return p ? `<a class="row-card" href="#/p/${slug}"><img src="${img(PAGES[slug].img)}" alt="" loading="lazy"><div><h3>${esc(p.title)}</h3><p>${esc(p.intro)}</p></div>${ic('chev', 'chev')}</a>` : ''; };
  view.innerHTML = `
  <section class="hero"><canvas aria-hidden="true"></canvas>
    <div class="coords"><i></i>${t('coords')}</div>
    <p class="eyebrow">${t('since')}</p>
    <h1>${t('h1')}</h1>
    <p class="lead">${t('lead')}</p>
    <div class="btn-row"><a class="btn" href="#/visitanos">${ic('pin')}${t('plan')}</a><a class="btn ghost" href="#/p/investigacion">${t('research')} ↗</a></div>
  </section>
  <section class="sky" aria-label="${esc(t('sky_title'))}">
    ${moonSVG(m.frac)}
    <div><h3>${t('sky_title')}</h3><strong>${esc(m.name)}</strong>
      <div class="row"><span>${Math.round(m.illum * 100)} % ${t('moon_illum')}</span><span>${t('moon_age')} ${Math.floor(m.age) + 1}</span></div>
      <div class="row"><span>${ic('sunrise')}${t('sunrise')} ${s.rise}</span><span>${ic('sunset')}${t('sunset')} ${s.set}</span></div></div>
    <a class="foot" href="#/p/jueves">${ic('star')}<span>${t('thursday')}</span></a>
  </section>
  <div class="h-section"><h2>${t('quick')}</h2></div>
  <div class="quick">${q.map(([h, k, i]) => `<a href="${h.startsWith('#') ? h : '#/p/' + h}"><b>${ic(i)}</b>${t(k)}</a>`).join('')}</div>
  <div class="h-section"><h2>${t('sites')}</h2></div>
  <div class="hscroll">${tile('#/p/patrimonio', 'historic', t('hist'), t('hist_d'))}${tile('#/p/laboratorios', 'sede-academica', t('acad'), t('acad_d'))}${tile('#/p/servicios/domo', 'domo-planetario', t('domo'), t('domo_d'))}</div>
  <div class="h-section"><h2>${t('latest')}</h2><a href="#/charlas">${t('see_all')} →</a></div>
  <div class="hscroll">${DATA.talks.slice(0, 8).map(k => talkCard(k)).join('')}</div>
  <div class="h-section"><h2>${t('events')}</h2><a href="#/p/eventos">${t('see_all')} →</a></div>
  <div class="list">${evs.map(eventCard).join('')}</div>
  <div class="h-section"><h2>${t('community')}</h2></div>
  <div class="list">${['divulgacion', 'egresados', 'amigos', 'isleia'].map(card).join('')}</div>
  <div class="h-section"><h2>${t('universe')}</h2><a href="#/p/fuentes/imagenes">${t('sources')} →</a></div>
  <div class="hscroll">${[['solar', 'Nuestra estrella · NASA/SDO'], ['pillars', 'Pilares de la Creación · Webb'], ['rho-ophiuchi', 'Rho Ophiuchi · Webb'], ['deep-field', 'Campo profundo · Webb'], ['galaxy-m74', 'M74 · Webb'], ['abell2744', 'Abell 2744 · Hubble']]
      .map(([n, c]) => `<figure class="tile" style="margin:0;width:62vw;max-width:260px;height:260px"><img src="${img(n)}" alt="${esc(c)}" loading="lazy"><div><p>${esc(c)}</p></div></figure>`).join('')}</div>
  <div class="about"><img src="../assets/logo-oan-fondo-oscuro.png" alt="Observatorio Astronómico Nacional de Colombia" loading="lazy"><p>${t('about')}</p><p><em>${t('motto')}</em></p></div>`;
  starfield($('.hero canvas'));
}

function explore() {
  setTop({ tab: 'explore', title: t('tab_explore') });
  document.title = t('tab_explore') + ' · OAN';
  const groups = {};
  for (const [slug, cfg] of Object.entries(PAGES)) { if (DATA.pages[slug]) (groups[cfg.g] ||= []).push(slug); }
  const wideSet = new Set(Object.keys(PAGES).filter(k => PAGES[k].wide));
  Object.values(groups).forEach(list => { const narrow = list.filter(k => !wideSet.has(k)); if (narrow.length % 2) wideSet.add(narrow[narrow.length - 1]); });
  const ec = slug => { const p = DATA.pages[slug], c = PAGES[slug]; return `<a class="ecard${wideSet.has(slug) ? ' wide' : ''}" href="#/p/${slug}"><img src="${img(c.img)}" alt="" loading="lazy"><div><h3>${esc(p.title)}</h3><p>${esc(p.h1 && p.h1 !== p.title ? p.h1 : p.intro)}</p></div></a>`; };
  view.innerHTML = `<div class="wrap" style="padding-top:22px"><p class="eyebrow">OAN · 1803</p><h1 style="font:400 34px/1.05 var(--serif);letter-spacing:-.03em;margin:0 0 8px">${t('explore_title')}</h1><p class="muted">${t('explore_sub')}</p></div>
  ${Object.entries(T[lang].groups).filter(([g]) => groups[g]).map(([g, name]) => `<h2 class="group-title">${esc(name)}</h2><div class="explore-grid">${groups[g].map(ec).join('')}</div>`).join('')}
  <h2 class="group-title">${t('groups').web}</h2>
  <div class="explore-grid">
    <a class="ecard" href="${SITE}mi-pasaporte.html" target="_blank" rel="noopener"><span class="ext">${t('web_badge')}</span><img src="${img('rho-ophiuchi')}" alt="" loading="lazy"><div><h3>${t('pass')}</h3><p>${t('pass_d')}</p></div></a>
    <a class="ecard" href="${SITE}facsat2.html" target="_blank" rel="noopener"><span class="ext">${t('web_badge')}</span><img src="${img('solar')}" alt="" loading="lazy"><div><h3>${t('facsat')}</h3><p>${t('facsat_d')}</p></div></a>
  </div>`;
}

function page(slug, sec, query) {
  const p = DATA.pages[slug];
  if (!p) return home();
  const cfg = PAGES[slug] || {};
  setTop({ sub: true, title: p.title, tab: slug === 'servicios' ? 'visit' : slug === 'jueves' ? 'talks' : 'explore' });
  document.title = p.title + ' · OAN';
  const sections = p.sections.map(s => {
    let html = s.html;
    if (slug === 'jueves' && s.id === 'biblioteca') html = `<a class="feature" href="#/charlas" style="display:block;margin:0"><div class="thumb" style="background-image:url('${esc(DATA.talks[0]?.thumb)}')"><span class="play">${ic('tri')}</span></div><div class="tx"><p class="eyebrow">${esc(t('talks_title'))}</p><h3>${t('talks_cta')}</h3><p class="muted" style="margin:0">${t('talks_cta_d')(DATA.talks.length)}</p></div></a>`;
    if (slug === 'jueves' && s.id === 'pasaporte-estelar') html += `<div class="btn-row" style="margin-top:6px"><a class="btn" href="${SITE}mi-pasaporte.html" target="_blank" rel="noopener">${ic('pass')}${t('pass_cta')}</a><a class="btn ghost" href="${SITE}mi-pasaporte.html#demo" target="_blank" rel="noopener">${t('pass_cta2')}</a></div>`;
    return `<section class="psec" id="sec-${esc(s.id)}" data-sec="${esc(s.id)}">${s.eyebrow ? `<p class="eyebrow">${esc(s.eyebrow)}</p>` : ''}${s.title ? `<h2>${esc(s.title)}</h2>` : ''}<div class="rich">${html}</div></section>`;
  }).join('');
  const titled = p.sections.filter(s => s.title);
  view.innerHTML = `<header class="page-hero"><img src="${img(cfg.img || 'deep-field')}" alt="">${p.eyebrow ? `<p class="eyebrow">${esc(p.eyebrow)}</p>` : ''}<h1>${esc(p.h1 || p.title)}</h1>${p.intro ? `<p>${esc(p.intro)}</p>` : ''}</header>
  ${titled.length > 1 ? `<nav class="chips" aria-label="${esc(t('sections'))}">${titled.map(s => `<button class="chip" data-go="${esc(s.id)}">${esc(s.title.length > 34 ? s.title.slice(0, 32) + '…' : s.title)}</button>`).join('')}</nav>` : ''}
  ${sections}
  <div class="page-actions"><a class="btn ghost" href="${pageUrl(slug)}" target="_blank" rel="noopener">${ic('globe')}${t('open_web')}</a><button class="btn ghost" id="sharePage">${ic('share')}${t('share')}</button></div>`;
  $('#sharePage').onclick = () => share(p.title + ' · OAN', pageUrl(slug, sec));
  $$('.chip[data-go]').forEach(b => b.onclick = () => $('#sec-' + CSS.escape(b.dataset.go))?.scrollIntoView({ behavior: 'smooth' }));
  // resaltar la sección visible
  const chips = $$('.chip[data-go]');
  if (chips.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { chips.forEach(c => c.classList.toggle('on', c.dataset.go === e.target.dataset.sec)); const on = chips.find(c => c.classList.contains('on')); if (on) { const bar = on.parentElement; bar.scrollTo({ left: on.offsetLeft - bar.clientWidth / 2 + on.clientWidth / 2, behavior: 'smooth' }); } }
    }), { rootMargin: '-40% 0px -55% 0px' });
    $$('.psec').forEach(s => io.observe(s));
  }
  if (FILTERS[slug]) addFilter(slug, query);
  if (sec) requestAnimationFrame(() => { const el = $('#sec-' + CSS.escape(sec)) || document.getElementById(sec); if (el) { const y = el.getBoundingClientRect().top + scrollY - 110; scrollTo(0, y); } });
}

function addFilter(slug, query = '') {
  const cfg = FILTERS[slug], items = $$(cfg.item, view);
  if (items.length < 6) return;
  const host = items[0].closest('.psec .rich');
  const facets = [...new Set(items.map(el => (cfg.facet?.(el) || '').trim()).filter(Boolean))];
  items.forEach(el => { el._txt = norm(textOf(el)); el._f = (cfg.facet?.(el) || '').trim(); });
  const box = document.createElement('div'); box.className = 'filter';
  box.innerHTML = `<label class="searchbox"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg><input type="search" placeholder="${esc(t('search_in'))}" aria-label="${esc(t('search_in'))}"></label>
    ${facets.length > 1 && facets.length < 12 ? `<div class="chipline"><button class="chip on" data-f="">${t('filter_all')}</button>${facets.map(f => `<button class="chip" data-f="${esc(f)}">${esc(f)}</button>`).join('')}</div>` : ''}<span class="count"></span>`;
  host.prepend(box);
  const input = box.querySelector('input'); let facet = '';
  const apply = () => {
    const q = norm(input.value.trim()); let n = 0;
    items.forEach(el => { const ok = (!q || el._txt.includes(q)) && (!facet || el._f === facet); el.classList.toggle('hidden-by-filter', !ok); if (ok) n++; });
    if (cfg.group) $$(cfg.group, view).forEach(g => g.classList.toggle('hidden-by-filter', !$$(cfg.item, g).some(el => !el.classList.contains('hidden-by-filter'))));
    box.querySelector('.count').textContent = t('results')(n);
  };
  input.addEventListener('input', apply);
  box.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { facet = b.dataset.f; box.querySelectorAll('[data-f]').forEach(x => x.classList.toggle('on', x === b)); apply(); });
  if (query) input.value = query;
  apply();
}

let talkState = { q: '', year: '' };
function talks() {
  setTop({ tab: 'talks', title: t('tab_talks') });
  document.title = t('tab_talks') + ' · OAN';
  const years = [...new Set(DATA.talks.map(k => k.year).filter(Boolean))];
  const f = DATA.talks[0];
  view.innerHTML = `<div class="wrap" style="padding-top:22px"><p class="eyebrow">${t('talks_title')}</p><h1 style="font:400 32px/1.05 var(--serif);letter-spacing:-.03em;margin:0 0 6px">${t('talks_sub')}</h1>
    <p class="muted" style="font-size:14px">${t('thursday')}</p></div>
  ${f ? `<p class="group-title" style="margin-top:18px">${t('newest')}</p><a class="feature" href="${esc(f.url)}" target="_blank" rel="noopener" style="display:block"><div class="thumb"><img src="${esc(f.thumb)}" alt=""><span class="play">${ic('tri')}</span><span class="dur">${esc(f.duration)}</span></div><div class="tx"><span class="badge">${esc(fmtDate(f.date))}</span><h3>${esc(f.title)}</h3><p class="muted" style="margin:0">${esc(f.who)}</p></div></a>` : ''}
  <div class="wrap filter" style="margin-top:18px"><label class="searchbox"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg><input type="search" id="tq" placeholder="${esc(t('talks_search'))}" aria-label="${esc(t('talks_search'))}" value="${esc(talkState.q)}"></label>
    <div class="chipline"><button class="chip" data-y="">${t('all')}</button><button class="chip" data-y="fav">★ ${t('saved')}</button>${years.map(y => `<button class="chip" data-y="${y}">${y}</button>`).join('')}</div><span class="count" id="tcount"></span></div>
  <div class="talk-list" id="tlist" style="margin-top:8px"></div>
  <div class="page-actions"><a class="btn ghost" href="https://www.youtube.com/@astronomiaoan" target="_blank" rel="noopener">${ic('yt')}${t('channel')}</a><a class="btn ghost" href="https://www.youtube.com/@astronomiaoan/streams" target="_blank" rel="noopener">${t('streams')} ↗</a></div>`;
  const render = () => {
    const q = norm(talkState.q);
    const list = DATA.talks.filter(k => (!q || norm(k.title + ' ' + k.who).includes(q)) && (!talkState.year || (talkState.year === 'fav' ? favs.has(k.id) : k.year === talkState.year)));
    $$('[data-y]').forEach(b => b.classList.toggle('on', b.dataset.y === talkState.year));
    $('#tcount').textContent = t('results')(list.length);
    $('#tlist').innerHTML = list.length ? list.map(k => talkCard(k, true)).join('') : `<p class="empty">${talkState.year === 'fav' ? t('no_saved') : t('none')}</p>`;
  };
  $('#tq').addEventListener('input', e => { talkState.q = e.target.value; render(); });
  $$('[data-y]').forEach(b => b.onclick = () => { talkState.year = b.dataset.y; render(); });
  view.addEventListener('click', e => {
    const b = e.target.closest('[data-fav]'); if (!b) return;
    const id = b.dataset.fav; favs.has(id) ? favs.delete(id) : favs.add(id); store.set('favs', [...favs]);
    toast(favs.has(id) ? t('saved_t') : t('unsaved_t')); render();
  });
  render();
}

function visit() {
  const p = DATA.pages.servicios;
  setTop({ tab: 'visit', title: t('tab_visit') });
  document.title = t('tab_visit') + ' · OAN';
  const tmp = document.createElement('div'); tmp.innerHTML = p.sections.find(s => s.id === 'visitas')?.html || '';
  const form = [...tmp.querySelectorAll('a[href^="http"]')].find(a => /solicit|request|disponib|availab/i.test(a.textContent))?.href || pageUrl('servicios');
  const maps = q => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
  view.innerHTML = `<header class="page-hero" style="padding-top:calc(var(--top) + var(--safe-t) + 90px)"><img src="${img('domo-planetario')}" alt=""><p class="eyebrow">${esc(p.eyebrow)}</p><h1>${esc(p.h1 || t('visit_title'))}</h1><p>${esc(p.intro)}</p></header>
  <div class="actions-grid" style="margin-top:6px">
    <a class="action big" href="${esc(form)}" target="_blank" rel="noopener">${ic('cal')}<span><b>${t('request')}</b><br><small>${t('request_d')}</small></span></a>
    <a class="action" href="tel:+576013165000,11021">${ic('phone')}<b>${t('call')}</b><small>${t('call_d')}</small></a>
    <a class="action" href="mailto:serviciosoan_fcbog@unal.edu.co">${ic('mail')}<b>${t('mail')}</b><small>${t('mail_d')}</small></a>
    <a class="action" href="${maps('Observatorio Astronómico Nacional, Edificio 413, Universidad Nacional de Colombia, Bogotá')}" target="_blank" rel="noopener">${ic('map')}<b>${t('map_acad')}</b><small>${t('map_acad_d')}</small></a>
    <a class="action" href="${maps('Observatorio Astronómico Nacional sede histórica, Bogotá')}" target="_blank" rel="noopener">${ic('tower')}<b>${t('map_hist')}</b><small>${t('map_hist_d')}</small></a>
  </div>
  <p class="wrap muted" style="font-size:13px;margin-top:12px">${t('address')}</p>
  ${p.sections.map(s => `<section class="psec" id="sec-${esc(s.id)}">${s.eyebrow ? `<p class="eyebrow">${esc(s.eyebrow)}</p>` : ''}${s.title ? `<h2>${esc(s.title)}</h2>` : ''}<div class="rich">${s.html}</div></section>`).join('')}
  <div class="h-section"><h2>${t('acad')} · ${t('hist')}</h2></div>
  <div class="list">${['laboratorios', 'instrumentos', 'patrimonio'].map(slug => { const q = DATA.pages[slug]; return q ? `<a class="row-card" href="#/p/${slug}"><img src="${img(PAGES[slug].img)}" alt="" loading="lazy"><div><h3>${esc(q.title)}</h3><p>${esc(q.intro)}</p></div>${ic('chev', 'chev')}</a>` : ''; }).join('')}</div>`;
}

function more() {
  setTop({ tab: 'more', title: t('more_title') });
  document.title = t('more_title') + ' · OAN';
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const item = (href, icon, label, r = '', ext = false) => `<a href="${href}"${ext ? ' target="_blank" rel="noopener"' : ''}>${ic(icon)}<span>${label}</span><span class="r">${r || (ext ? '↗' : ic('chev', 'chev'))}</span></a>`;
  view.innerHTML = `<div class="wrap" style="padding-top:22px"><h1 style="font:400 34px var(--serif);margin:0 0 16px">${t('more_title')}</h1></div>
  <div class="install"><h3>${t('install_t')}</h3><p>${standalone ? t('installed') : t('install_d')}</p>${standalone ? '' : deferredInstall ? `<button class="btn" id="installBtn">${ic('down')}${t('install_btn')}</button>` : `<ol>${(ios ? t('ios_steps') : t('android_steps')).map(s => `<li>${s}</li>`).join('')}</ol>`}</div>
  <p class="group-title">OAN</p>
  <div class="menu">
    <button id="langItem">${ic('lang')}<span>${t('language')}</span><span class="r">${t('lang_name')} · ${lang === 'es' ? 'English' : 'Español'}</span></button>
    ${item('#/charlas', 'starf', t('saved_talks'), String(favs.size))}
    ${item(SITE + 'mi-pasaporte.html', 'pass', t('pass'), '', true)}
    ${item('#/p/amigos', 'heart', t('friends'))}
    ${item('#/p/egresados', 'cap', t('alumni'))}
    ${item('#/p/fuentes', 'info', t('sources'))}
    ${item(SITE + 'facsat2.html', 'sun', t('facsat'), '', true)}
  </div>
  <p class="group-title">${t('contact')}</p>
  <div class="menu">
    ${item('mailto:obsan_fcbog@unal.edu.co', 'mail', 'obsan_fcbog@unal.edu.co', '')}
    ${item('mailto:serviciosoan_fcbog@unal.edu.co', 'mail', 'serviciosoan_fcbog@unal.edu.co', '')}
    ${item('tel:+576013165000,11021', 'phone', t('call_d'), '')}
    ${item('https://www.instagram.com/astronomiaoan', 'insta', t('instagram'), '', true)}
    ${item('https://www.youtube.com/@astronomiaoan', 'yt', t('youtube'), '', true)}
    ${item(pageUrl(''), 'globe', t('website'), '', true)}
    <button id="shareApp">${ic('share')}<span>${t('share_app')}</span><span class="r">↗</span></button>
  </div>
  <div class="about"><img src="../assets/logo-oan-fondo-oscuro.png" alt="Observatorio Astronómico Nacional de Colombia" loading="lazy"><p>${t('about')}</p><p>${t('address')}</p><p><em>${t('motto')}</em></p><p style="font-size:12px">${t('data_from')(fmtDate(DATA.built, { day: 'numeric', month: 'long', year: 'numeric' }))}</p></div>`;
  $('#langItem').onclick = toggleLang;
  $('#shareApp').onclick = () => share(t('share_text'), SITE + 'app/');
  $('#installBtn') && ($('#installBtn').onclick = async () => { deferredInstall.prompt(); await deferredInstall.userChoice.catch(() => {}); deferredInstall = null; more(); });
}

/* ---------- búsqueda ---------- */
function buildIndex() {
  const idx = [], parser = document.createElement('div');
  for (const [slug, p] of Object.entries(DATA.pages)) {
    idx.push({ k: t('sr_pages'), title: p.title, sub: p.intro, href: `#/p/${slug}`, txt: norm(p.title + ' ' + p.h1 + ' ' + p.intro) });
    for (const s of p.sections) {
      parser.innerHTML = s.html;
      const cfg = FILTERS[slug], items = cfg ? $$(cfg.item, parser) : [];
      if (items.length > 5) {
        items.forEach(el => { const h = el.querySelector('h3,h2'); const title = textOf(h || el).slice(0, 140); const all = textOf(el); idx.push({ k: p.title, title, sub: all.replace(title, '').trim().slice(0, 160), href: `#/p/${slug}/${s.id}?q=${encodeURIComponent(title.slice(0, 40))}`, txt: norm(all) }); });
        idx.push({ k: p.title, title: s.title || p.title, sub: '', href: `#/p/${slug}/${s.id}`, txt: norm(s.title) });
      } else {
        const text = textOf(parser);
        idx.push({ k: p.title, title: s.title || p.title, sub: text.slice(0, 200), href: `#/p/${slug}/${s.id}`, txt: norm(s.title + ' ' + text), full: text });
      }
    }
  }
  DATA.talks.forEach(k => idx.push({ k: t('sr_talk'), title: k.title, sub: k.who + ' · ' + fmtDate(k.date), href: k.url, ext: true, txt: norm(k.title + ' ' + k.who) }));
  DATA.events.forEach(e => idx.push({ k: t('sr_event'), title: e.title, sub: e.date, href: `#/p/eventos/s1?q=${encodeURIComponent(e.title.slice(0, 30))}`, txt: norm(e.title + ' ' + e.date + ' ' + e.role) }));
  INDEX = idx;
}
function hl(s, q) {
  s = esc(s); if (!q) return s;
  const n = norm(s), i = n.indexOf(q); if (i < 0) return s;
  return s.slice(0, i) + '<mark>' + s.slice(i, i + q.length) + '</mark>' + s.slice(i + q.length);
}
function runSearch(raw) {
  const out = $('#searchResults'), q = norm(raw.trim());
  if (!q) { out.innerHTML = `<div class="suggest">${t('suggestions').map(s => `<button class="chip" data-s="${esc(s)}">${esc(s)}</button>`).join('')}</div>`; return; }
  INDEX || buildIndex();
  const words = q.split(/\s+/).filter(Boolean);
  const res = INDEX.map(r => { if (!words.every(w => r.txt.includes(w))) return null; const score = (norm(r.title).includes(q) ? 10 : 0) + (r.k === t('sr_pages') ? 3 : 0) + (r.k === t('sr_talk') ? 2 : 0); return [score, r]; }).filter(Boolean).sort((a, b) => b[0] - a[0]).slice(0, 60);
  out.innerHTML = res.length ? `<p class="count" style="margin:6px 4px">${t('results')(res.length)}</p>` + res.map(([, r]) => {
    let sub = r.sub;
    if (r.full) { const i = norm(r.full).indexOf(words[0]); if (i > 80) sub = '…' + r.full.slice(i - 60, i + 140); }
    return `<a class="sr" href="${esc(r.href)}"${r.ext ? ' target="_blank" rel="noopener"' : ''}><small>${esc(r.k)}</small><b>${hl(r.title, words[0])}</b><span>${hl(sub, words[0])}</span></a>`;
  }).join('') : `<p class="empty">${t('none')}</p>`;
}
function openSearch(q = '') {
  const sh = $('#searchSheet'); sh.hidden = false; const i = $('#searchInput'); i.value = q; runSearch(q); setTimeout(() => i.focus(), 50);
}
function closeSearch() { $('#searchSheet').hidden = true; }

/* ---------- enrutador ---------- */
function route() {
  closeSearch();
  const h = location.hash.replace(/^#\/?/, '');
  const [path, qs] = h.split('?'); const parts = path.split('/').filter(Boolean);
  const query = new URLSearchParams(qs || '').get('q') || '';
  view.classList.remove('enter'); void view.offsetWidth; view.classList.add('enter');
  const keep = route.lastPath === path && parts[0] === 'charlas';
  if (!keep) scrollTo(0, 0);
  route.lastPath = path;
  switch (parts[0]) {
    case undefined: case '': home(); break;
    case 'explorar': explore(); break;
    case 'charlas': talks(); break;
    case 'visitanos': visit(); break;
    case 'mas': more(); break;
    case 'p': page(parts[1], parts[2], query); break;
    default: home();
  }
  if (offline && !route.warned) { route.warned = true; toast(t('offline')); }
}

async function toggleLang() {
  lang = lang === 'es' ? 'en' : 'es'; store.set('lang', lang);
  try { await loadData(); } catch { lang = lang === 'es' ? 'en' : 'es'; return toast(t('offline')); }
  route();
}

/* ---------- inicio ---------- */
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; if (location.hash === '#/mas') more(); });
addEventListener('hashchange', route);
$('#langBtn').onclick = toggleLang;
$('#searchBtn').onclick = () => openSearch();
$('#searchClose').onclick = closeSearch;
$('#searchInput').addEventListener('input', e => runSearch(e.target.value));
$('#searchResults').addEventListener('click', e => { const s = e.target.closest('[data-s]'); if (s) { $('#searchInput').value = s.dataset.s; runSearch(s.dataset.s); } else if (e.target.closest('a[href^="#"]')) closeSearch(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#searchSheet').hidden) closeSearch(); });
let navCount = 0; addEventListener('hashchange', () => navCount++);
$('#back').onclick = () => navCount > 0 ? history.back() : (location.hash = '#/explorar');

(async () => {
  try { await loadData(); }
  catch { view.innerHTML = `<p class="empty">No se pudo cargar el contenido. Revisa tu conexión e inténtalo de nuevo.<br><a class="btn" style="margin-top:16px" href="">Reintentar</a></p>`; document.body.classList.add('ready'); return; }
  route();
  setTimeout(() => document.body.classList.add('ready'), 350);
})();
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
})();
