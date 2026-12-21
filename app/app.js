/* App móvil del Observatorio Astronómico Nacional de Colombia */
(() => {
'use strict';
const SITE = 'https://astronomiaoan.co/observatorio/';
const LAT = 4.6383, LON = -74.0833; // 04° 38′ N, 74° 05′ O
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const store = {
  get(k, d) { try { const v = localStorage.getItem('oan.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('oan.' + k, JSON.stringify(v)); } catch {} }
};
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const textOf = el => { const out = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); while (w.nextNode()) out.push(w.currentNode.nodeValue); return out.join(' ').replace(/\s+/g, ' ').trim(); };
const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/* ---------- textos ---------- */
const T = {
  es: {
    tab_home: 'Inicio', tab_explore: 'Índice', tab_talks: 'Charlas', tab_visit: 'Visitar', tab_more: 'Más',
    brand: 'Observatorio Astronómico Nacional', close: 'Cerrar', search_ph: 'Buscar en el Observatorio', back: 'Volver', lang_btn: 'EN', lang_label: 'Ver en inglés', home: 'Inicio',
    sky_now: 'El cielo sobre Bogotá', sky_at: 'Cielo de Bogotá a las', now: 'Ahora', sky_hint: 'Desliza para cambiar la hora', sky_day: 'El Sol está sobre el horizonte: así se vería el cielo sin su luz.',
    sky_label: 'Mapa del cielo visible desde Bogotá', north: 'N', east: 'E', south: 'S', west: 'O', moon: 'Luna', sun: 'Sol',
    h1: 'Un lugar para mirar más lejos',
    lead: 'Exploramos el universo, formamos nuevas generaciones y compartimos un patrimonio que une la ciencia con la historia de Colombia.',
    plan: 'Planear una visita', research: 'Conocer la investigación',
    today: 'Hoy en Bogotá', moon_t: 'Luna', illum: n => `${n} % iluminada`, sunrise: 'Salida del Sol', sunset: 'Puesta del Sol', talks_when: 'Jueves bajo las estrellas', talks_when_d: 'Jueves, 6:30 p. m., auditorio del OAN', confirm: 'Confirma cada sesión en los canales oficiales.',
    phases: ['Luna nueva', 'Luna creciente', 'Cuarto creciente', 'Gibosa creciente', 'Luna llena', 'Gibosa menguante', 'Cuarto menguante', 'Luna menguante'],
    latest: 'Charlas recientes', all_talks: 'Todas las charlas', sites: 'Las dos sedes', events: 'Encuentros', all_events: 'Todos los encuentros', more_pages: 'Para seguir explorando',
    hist: 'Sede histórica', hist_d: 'La torre de 1803 y los instrumentos de un lugar esencial para la historia científica del país.',
    acad: 'Sede académica', acad_d: 'Docencia, investigación y observación en la Ciudad Universitaria, edificio 413.',
    explore_title: 'Índice', explore_lead: 'Todo el contenido del portal del Observatorio.',
    groups: { conoce: 'El Observatorio', ciencia: 'Ciencia y formación', observa: 'Observar y visitar', historia: 'Historia', divulga: 'Divulgación', comunidad: 'Comunidad', web: 'En el sitio web' },
    web_badge: 'Web', facsat: 'FACSAT-2', facsat_d: 'La caída de un satélite durante el máximo solar.', pass: 'Mi Pasaporte Estelar', pass_d: 'Consulta los sellos de tus jueves.',
    talks_title: 'Jueves bajo las estrellas', talks_lead: 'Conferencias del canal del Observatorio. Toca una para verla en YouTube.', all: 'Todas', saved: 'Guardadas', results: n => `${n} ${n === 1 ? 'charla' : 'charlas'}`, results_g: n => `${n} ${n === 1 ? 'resultado' : 'resultados'}`,
    talks_search: 'Título o invitado', newest: 'La más reciente', watch: 'Ver en YouTube', save: 'Guardar charla', saved_t: 'Charla guardada', unsaved_t: 'Charla quitada de tus guardadas',
    no_saved: 'Toca la estrella de una charla para guardarla aquí.', none: 'Nada coincide con esa búsqueda. Prueba con otra palabra.',
    channel: 'Canal de YouTube', streams: 'Transmisiones en vivo',
    visit_lead: 'Las visitas requieren solicitud previa. El equipo de servicios confirma fechas, aforo y tarifas.',
    request: 'Solicitar una visita', request_d: 'Formulario de servicios del Observatorio',
    call: 'Llamar', call_d: '601 316 5000, extensión 11021', mail: 'Escribir un correo', mail_d: 'serviciosoan_fcbog@unal.edu.co',
    map_acad: 'Llegar a la sede académica', map_acad_d: 'Carrera 45 # 26-85, edificio 413', map_hist: 'Llegar a la sede histórica', map_hist_d: 'Abrir en Google Maps',
    address: 'Ciudad Universitaria, edificio 413. Carrera 45 # 26-85, Bogotá.',
    more_title: 'Más', install_t: 'Instala la app', install_d: 'Ábrela desde tu pantalla de inicio y consúltala sin conexión.',
    install_btn: 'Instalar', ios_steps: ['Toca Compartir en Safari.', 'Elige «Añadir a pantalla de inicio».'],
    android_steps: ['Abre el menú del navegador.', 'Elige «Instalar app» o «Añadir a pantalla de inicio».'], installed: 'La app ya está instalada en este teléfono.',
    language: 'Idioma', lang_name: 'Español', other_lang: 'English', share_app: 'Compartir la app', website: 'Sitio web del Observatorio', instagram: 'Instagram', youtube: 'YouTube',
    saved_talks: 'Charlas guardadas', sources: 'Fuentes y créditos', friends: 'Amigos del Observatorio', alumni: 'Egresados', contact: 'Contacto',
    about: 'Universidad Nacional de Colombia, Facultad de Ciencias, sede Bogotá.', motto: 'Con los pies en la Tierra, la mirada en las estrellas.', data_from: d => `Contenido actualizado el ${d}.`,
    sky_credit: 'Posiciones de estrellas: catálogo Hipparcos, vía d3-celestial (Olaf Frohn).',
    open_web: 'Abrir en el sitio web', share: 'Compartir', sections: 'Secciones', filter_all: 'Todo', search_in: 'Buscar aquí',
    talks_cta: 'Ir a la biblioteca de charlas', talks_cta_d: n => `${n} conferencias, con búsqueda por título, año e invitado.`,
    pass_cta: 'Ver mis sellos', pass_cta2: 'Ver un pasaporte de ejemplo',
    copied: 'Enlace copiado', share_text: 'App del Observatorio Astronómico Nacional de Colombia', load_err: 'No se pudo cargar el contenido. Revisa la conexión y vuelve a intentarlo.', retry: 'Volver a intentar',
    sr_pages: 'Página', sr_talk: 'Charla', sr_event: 'Encuentro', suggestions: ['Agujeros negros', 'Luna', 'Visitas', 'Cúmulo', 'Tesis', 'Telescopio', 'eSPECTRA', 'Sol'],
    locale: 'es-CO', months: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
  },
  en: {
    tab_home: 'Home', tab_explore: 'Contents', tab_talks: 'Talks', tab_visit: 'Visit', tab_more: 'More',
    brand: 'National Astronomical Observatory', close: 'Close', search_ph: 'Search the Observatory', back: 'Back', lang_btn: 'ES', lang_label: 'View in Spanish', home: 'Home',
    sky_now: 'The sky over Bogotá', sky_at: 'Bogotá sky at', now: 'Now', sky_hint: 'Slide to change the time', sky_day: 'The Sun is above the horizon: this is the sky without its glare.',
    sky_label: 'Map of the sky visible from Bogotá', north: 'N', east: 'E', south: 'S', west: 'W', moon: 'Moon', sun: 'Sun',
    h1: 'A place to look further',
    lead: 'We explore the universe, educate new generations and share a heritage that connects science with Colombia’s history.',
    plan: 'Plan a visit', research: 'See our research',
    today: 'Today in Bogotá', moon_t: 'Moon', illum: n => `${n}% illuminated`, sunrise: 'Sunrise', sunset: 'Sunset', talks_when: 'Thursdays under the Stars', talks_when_d: 'Thursdays, 6:30 p.m., OAN auditorium', confirm: 'Check each session on the official channels.',
    phases: ['New Moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous', 'Full Moon', 'Waning gibbous', 'Last quarter', 'Waning crescent'],
    latest: 'Recent talks', all_talks: 'All talks', sites: 'Two locations', events: 'Meetings', all_events: 'All meetings', more_pages: 'Keep exploring',
    hist: 'Historic observatory', hist_d: 'The 1803 tower and the instruments of a place essential to Colombia’s scientific history.',
    acad: 'Campus observatory', acad_d: 'Teaching, research and observing at the university campus, building 413.',
    explore_title: 'Contents', explore_lead: 'Everything on the Observatory’s website.',
    groups: { conoce: 'The Observatory', ciencia: 'Science and education', observa: 'Observe and visit', historia: 'History', divulga: 'Outreach', comunidad: 'Community', web: 'On the website' },
    web_badge: 'Web', facsat: 'FACSAT-2', facsat_d: 'A satellite’s fall during solar maximum (in Spanish).', pass: 'My Star Passport', pass_d: 'Check your Thursday stamps (in Spanish).',
    talks_title: 'Thursdays under the Stars', talks_lead: 'Talks from the Observatory’s channel. Tap one to watch it on YouTube.', all: 'All', saved: 'Saved', results: n => `${n} ${n === 1 ? 'talk' : 'talks'}`, results_g: n => `${n} ${n === 1 ? 'result' : 'results'}`,
    talks_search: 'Title or guest', newest: 'Most recent', watch: 'Watch on YouTube', save: 'Save talk', saved_t: 'Talk saved', unsaved_t: 'Talk removed from saved',
    no_saved: 'Tap a talk’s star to keep it here.', none: 'Nothing matches that search. Try another word.',
    channel: 'YouTube channel', streams: 'Live streams',
    visit_lead: 'Visits must be requested in advance. The services team confirms dates, capacity and fees.',
    request: 'Request a visit', request_d: 'The Observatory’s services form',
    call: 'Call', call_d: '+57 601 316 5000, ext. 11021', mail: 'Send an email', mail_d: 'serviciosoan_fcbog@unal.edu.co',
    map_acad: 'Directions to the campus observatory', map_acad_d: 'Carrera 45 # 26-85, building 413', map_hist: 'Directions to the historic observatory', map_hist_d: 'Open in Google Maps',
    address: 'University campus, building 413. Carrera 45 # 26-85, Bogotá.',
    more_title: 'More', install_t: 'Install the app', install_d: 'Open it from your home screen and use it offline.',
    install_btn: 'Install', ios_steps: ['Tap Share in Safari.', 'Choose “Add to Home Screen”.'],
    android_steps: ['Open the browser menu.', 'Choose “Install app” or “Add to Home screen”.'], installed: 'The app is installed on this phone.',
    language: 'Language', lang_name: 'English', other_lang: 'Español', share_app: 'Share the app', website: 'Observatory website', instagram: 'Instagram', youtube: 'YouTube',
    saved_talks: 'Saved talks', sources: 'Sources & credits', friends: 'Friends of the Observatory', alumni: 'Alumni', contact: 'Contact',
    about: 'Universidad Nacional de Colombia, Faculty of Science, Bogotá.', motto: 'Feet on the Earth, eyes on the stars.', data_from: d => `Content updated on ${d}.`,
    sky_credit: 'Star positions: Hipparcos catalogue, via d3-celestial (Olaf Frohn).',
    open_web: 'Open on the website', share: 'Share', sections: 'Sections', filter_all: 'All', search_in: 'Search here',
    talks_cta: 'Go to the talk library', talks_cta_d: n => `${n} talks you can search by title, year and guest.`,
    pass_cta: 'See my stamps', pass_cta2: 'See a sample passport',
    copied: 'Link copied', share_text: 'National Astronomical Observatory of Colombia app', load_err: 'The content could not load. Check your connection and try again.', retry: 'Try again',
    sr_pages: 'Page', sr_talk: 'Talk', sr_event: 'Meeting', suggestions: ['Black holes', 'Moon', 'Visits', 'Cúmulo', 'Thesis', 'Telescope', 'eSPECTRA', 'Sun'],
    locale: 'en-GB', months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  }
};

/* ---------- páginas ---------- */
const PAGES = {
  profesores: { img: 'abell2744', g: 'conoce' }, academia: { img: 'deep-field', g: 'ciencia' }, investigacion: { img: 'pillars', g: 'ciencia' },
  egresados: { img: 'observatory-garden', g: 'ciencia' }, laboratorios: { img: 'sede-academica', g: 'observa' }, instrumentos: { img: 'campus', g: 'observa' },
  servicios: { img: 'domo-planetario', g: 'observa' }, patrimonio: { img: 'observatory-archive-restored', g: 'historia' },
  divulgacion: { img: 'solar', g: 'divulga' }, jueves: { img: 'rho-ophiuchi', g: 'divulga' }, espectra: { img: 'espectra-cover', g: 'divulga' },
  medios: { img: 'galaxy-m74', g: 'divulga' }, isleia: { img: 'isleia-blue', g: 'divulga' },
  eventos: { img: 'cosmic-cliffs', g: 'comunidad' }, amigos: { img: 'historic', g: 'comunidad' }, fuentes: { img: 'deep-field', g: 'comunidad' }
};
const FILTERS = {
  investigacion: { item: '.publication', group: '.publication-year', facet: el => el.querySelector('.pub-meta span')?.textContent },
  egresados: { item: '.alumni-card', group: '.alumni-year', facet: el => el.querySelector('.alumni-program')?.textContent },
  medios: { item: '.resource', facet: el => el.querySelector('.tag')?.textContent },
  eventos: { item: '.event-card', facet: el => el.querySelector('.pub-meta span')?.textContent },
  fuentes: { item: '.linklist li' }
};
const ICONS = {
  pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  star: '<path d="M12 3.5l2.5 5.3 5.8.7-4.3 4 1.1 5.7L12 16.4l-5.1 2.8L8 13.5l-4.3-4 5.8-.7z"/>',
  phone: '<path d="M5 3.5h3.5l1.7 4.3-2.2 1.4a11 11 0 0 0 6.8 6.8l1.4-2.2 4.3 1.7V19a1.5 1.5 0 0 1-1.6 1.5A16 16 0 0 1 3.5 5.1 1.5 1.5 0 0 1 5 3.5z"/>',
  mail: '<rect x="3" y="5" width="18" height="14"/><path d="M3.5 6.5l8.5 7 8.5-7"/>', map: '<path d="M9 4L3.5 6v14L9 18l6 2 5.5-2V4L15 6z"/><path d="M9 4v14M15 6v14"/>',
  tower: '<path d="M8 21V9l4-4 4 4v12"/><path d="M5 21h14M10.5 21v-4h3v4"/>', cal: '<rect x="3.5" y="5" width="17" height="15.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  share: '<path d="M12 3v12M7.5 7.5L12 3l4.5 4.5"/><path d="M5 12v8h14v-8"/>', globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3z"/>',
  chev: '<path d="M9 5l7 7-7 7"/>', ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>', down: '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 20h14"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'
};
const ic = (k, cls = '') => `<svg viewBox="0 0 24 24"${cls ? ` class="${cls}"` : ''} aria-hidden="true">${ICONS[k] || ''}</svg>`;
const img = n => `img/${n}.webp`;
const cy = (src, alt = '') => `<div class="cy"><img src="${esc(src)}" alt="${esc(alt)}" loading="lazy"></div>`;

/* ---------- estado ---------- */
let lang = store.get('lang', (navigator.language || 'es').toLowerCase().startsWith('en') ? 'en' : 'es');
let DATA = null, SKY = null, INDEX = null, deferredInstall = null;
const t = k => T[lang][k];
const favs = new Set(store.get('favs', []));

async function getJSON(url) {
  try { const r = await fetch(url); if (!r.ok) throw new Error(r.status); return await r.json(); }
  catch (e) { const r = self.caches ? await caches.match(url).catch(() => null) : null; if (r) return r.json(); throw e; }
}
async function loadData() { DATA = await getJSON(`data/${lang}.json`); INDEX = null; document.documentElement.lang = lang; }

/* ---------- utilidades ---------- */
function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), 2200); }
function pageUrl(slug, sec) { return SITE + (lang === 'en' ? 'en/' : '') + (slug ? slug + '.html' : '') + (sec && !/^s\d+$/.test(sec) ? '#' + sec : ''); }
async function share(title, url) {
  if (navigator.share) { try { await navigator.share({ title, url }); } catch {} return; }
  try { await navigator.clipboard.writeText(url); toast(t('copied')); } catch { open(url, '_blank', 'noopener'); }
}
const fmtTime = d => d.toLocaleTimeString(t('locale'), { hour: 'numeric', minute: '2-digit', timeZone: 'America/Bogota' });
function fmtDate(iso, long = false) {
  if (!iso) return ''; const d = new Date(iso + 'T12:00:00'); if (isNaN(d)) return iso;
  return d.toLocaleDateString(t('locale'), long ? { day: 'numeric', month: 'long', year: 'numeric' } : { day: 'numeric', month: 'short', year: 'numeric' });
}
function dateCol(iso) {
  const d = new Date(iso + 'T12:00:00'); if (isNaN(d)) return '<span class="date"></span>';
  return `<span class="date"><b>${d.getDate()}</b><span>${t('months')[d.getMonth()]} ${d.getFullYear()}</span></span>`;
}
function talkRow(k) {
  const on = favs.has(k.id);
  return `<li><div class="r">${dateCol(k.date)}<a href="${esc(k.url)}" target="_blank" rel="noopener"><div class="t">${esc(k.title)}</div><div class="s">${esc(k.who)}${k.duration ? `. ${esc(k.duration)}` : ''}</div></a><button class="star${on ? ' on' : ''}" data-fav="${esc(k.id)}" aria-pressed="${on}" aria-label="${esc(t('save'))}">${ic('star')}</button></div></li>`;
}
const talkLink = k => `<li><a href="${esc(k.url)}" target="_blank" rel="noopener">${dateCol(k.date)}<div><div class="t">${esc(k.title)}</div><div class="s">${esc(k.who)}</div></div>${ic('ext', 'go')}</a></li>`;
function eventRow(e) {
  const m = e.date.match(/(\d{4})-(\d{2})-(\d{2})/);
  const where = e.date.split(' · ').slice(1).join(', ');
  return `<li><a href="#/p/eventos/s1?q=${encodeURIComponent(e.title.slice(0, 30))}">${m ? dateCol(m[0]) : '<span class="date"></span>'}<div><div class="t">${esc(e.title)}</div><div class="s">${esc([where, e.role].filter(Boolean).join('. '))}</div></div>${ic('chev', 'go')}</a></li>`;
}
function pageRow(slug) {
  const p = DATA.pages[slug]; if (!p) return '';
  return `<li><a href="#/p/${slug}"><span class="thumb">${cy(img(PAGES[slug].img))}</span><div><div class="t">${esc(p.title)}</div><div class="s">${esc(p.intro)}</div></div>${ic('chev', 'go')}</a></li>`;
}

// vira al cianotipo las fotografías del contenido (los carteles de eventos conservan su color)
function tint(root) {
  $$('.rich img', root).forEach(im => { if (im.closest('.cy, .event-poster')) return; const w = document.createElement('span'); w.className = 'cy'; w.style.display = 'block'; im.replaceWith(w); w.append(im); });
}

/* ---------- astronomía ---------- */
const RAD = Math.PI / 180;
const jd = d => d.getTime() / 864e5 + 2440587.5;
const lst = d => ((280.46061837 + 360.98564736629 * (jd(d) - 2451545) + LON) % 360 + 360) % 360;
function altAz(ra, dec, L) {
  const H = (L - ra) * RAD, de = dec * RAD, ph = LAT * RAD;
  const alt = Math.asin(Math.sin(de) * Math.sin(ph) + Math.cos(de) * Math.cos(ph) * Math.cos(H));
  const az = Math.atan2(-Math.sin(H) * Math.cos(de), Math.cos(ph) * Math.sin(de) - Math.sin(ph) * Math.cos(de) * Math.cos(H));
  return [alt / RAD, (az / RAD + 360) % 360];
}
function eclToEq(lon, lat) {
  const e = 23.4393 * RAD, l = lon * RAD, b = lat * RAD;
  const ra = Math.atan2(Math.sin(l) * Math.cos(e) - Math.tan(b) * Math.sin(e), Math.cos(l));
  return [(ra / RAD + 360) % 360, Math.asin(Math.sin(b) * Math.cos(e) + Math.cos(b) * Math.sin(e) * Math.sin(l)) / RAD];
}
function sunPos(d) { const n = jd(d) - 2451545, L = 280.46 + .9856474 * n, g = (357.528 + .9856003 * n) * RAD; return eclToEq(L + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g), 0); }
function moonPos(d) {
  const n = jd(d) - 2451545, L = 218.316 + 13.176396 * n, M = (134.963 + 13.064993 * n) * RAD, F = (93.272 + 13.22935 * n) * RAD;
  return eclToEq(L + 6.289 * Math.sin(M), 5.128 * Math.sin(F));
}
function moonPhase(d = new Date()) {
  const P = 29.530588853, age = (((d - Date.UTC(2000, 0, 6, 18, 14)) / 864e5) % P + P) % P;
  return { frac: age / P, illum: (1 - Math.cos(2 * Math.PI * age / P)) / 2, name: t('phases')[Math.floor(age / P * 8 + .5) % 8] };
}
function sunEvents(now = new Date()) {
  // cruces del Sol por −0,83° durante el día local de Bogotá (UTC−5), en pasos de 2 minutos
  const b = new Date(now.getTime() - 5 * 36e5), base = Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), b.getUTCDate(), 5);
  let rise = null, set = null, prev = null;
  for (let m = 0; m <= 1440; m += 2) {
    const d = new Date(base + m * 6e4), [ra, dec] = sunPos(d), up = altAz(ra, dec, lst(d))[0] > -.833;
    if (prev !== null && up !== prev) up ? (rise = d) : (set = d);
    prev = up;
  }
  return { rise, set };
}
function moonGlyph(frac, size = 30) {
  const r = size / 2 - 1, c = size / 2, k = Math.cos(2 * Math.PI * frac), rx = Math.abs(k) * r, wax = frac < .5;
  const lit = wax ? `M${c} ${c - r}A${r} ${r} 0 0 1 ${c} ${c + r}A${rx} ${r} 0 0 ${k > 0 ? 0 : 1} ${c} ${c - r}`
                  : `M${c} ${c - r}A${r} ${r} 0 0 0 ${c} ${c + r}A${rx} ${r} 0 0 ${k > 0 ? 1 : 0} ${c} ${c - r}`;
  return `<svg viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle cx="${c}" cy="${c}" r="${r}" fill="var(--paper2)" stroke="var(--rule)"/><path d="${lit}" fill="var(--lamp)"/></svg>`;
}

/* ---------- planisferio ---------- */
const SHOW_CONST = ['Ori', 'UMa', 'Cru', 'Sco', 'Sgr', 'Leo', 'Tau', 'Gem', 'CMa', 'Cyg', 'Lyr', 'Aql', 'Cas', 'Car', 'Cen', 'Peg', 'Vir', 'Boo', 'Aur', 'Gru', 'Lep'];
function planisphere(canvas, getDate) {
  const ctx = canvas.getContext('2d'), dpr = Math.min(2.5, devicePixelRatio || 1);
  return function draw() {
    const W = canvas.clientWidth; if (!W) return false;
    canvas.width = W * dpr; canvas.height = W * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const d = getDate(), L = lst(d), cx = W / 2, cyy = W / 2, R = W / 2 - 26;
    const P = (ra, dec) => { const [alt, az] = altAz(ra, dec, L); if (alt < -1) return null; const r = R * (90 - alt) / 90, a = az * RAD; return [cx - r * Math.sin(a), cyy - r * Math.cos(a), alt]; };
    ctx.clearRect(0, 0, W, W);
    ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.lineWidth = 1; ctx.setLineDash([2, 5]);
    for (const a of [30, 60]) { ctx.beginPath(); ctx.arc(cx, cyy, R * (90 - a) / 90, 0, 7); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(cx - R, cyy); ctx.lineTo(cx + R, cyy); ctx.moveTo(cx, cyy - R); ctx.lineTo(cx, cyy + R); ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(cx, cyy, R, 0, 7); ctx.stroke();
    ctx.lineWidth = 1;
    for (let a = 0; a < 360; a += 10) { const q = a * RAD, l = a % 90 === 0 ? 9 : 4; ctx.beginPath(); ctx.moveTo(cx - R * Math.sin(q), cyy - R * Math.cos(q)); ctx.lineTo(cx - (R + l) * Math.sin(q), cyy - (R + l) * Math.cos(q)); ctx.stroke(); }
    ctx.fillStyle = '#fff'; ctx.font = '800 17px "Big Shoulders", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    [[0, t('north')], [90, t('east')], [180, t('south')], [270, t('west')]].forEach(([a, s]) => { const q = a * RAD; ctx.fillText(s, cx - (R + 17) * Math.sin(q), cyy - (R + 17) * Math.cos(q)); });
    ctx.strokeStyle = 'rgba(190,212,250,.55)';
    for (const segs of Object.values(SKY.lines)) for (const seg of segs) {
      ctx.beginPath(); let pen = false;
      for (const [ra, dec] of seg) { const p = P(ra, dec); if (!p) { pen = false; continue; } pen ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); pen = true; }
      ctx.stroke();
    }
    for (const [ra, dec, mag] of SKY.stars) {
      const p = P(ra, dec); if (!p || p[2] < 0) continue;
      ctx.fillStyle = `rgba(255,255,255,${Math.min(1, 1.25 - mag * .17)})`; ctx.beginPath(); ctx.arc(p[0], p[1], Math.max(.45, 2.9 - mag * .55), 0, 7); ctx.fill();
    }
    ctx.font = '400 11px Atkinson, sans-serif'; ctx.fillStyle = 'rgba(214,228,252,.9)';
    for (const id of SHOW_CONST) { const n = SKY.names[id]; if (!n) continue; const p = P(n.p[0], n.p[1]); if (p && p[2] > 8) ctx.fillText(n[lang] || n.es, p[0], p[1] + 14); }
    const sun = P(...sunPos(d)), moon = P(...moonPos(d));
    ctx.font = '700 12px Atkinson, sans-serif';
    if (moon && moon[2] > 0) { ctx.fillStyle = '#e9a73c'; ctx.beginPath(); ctx.arc(moon[0], moon[1], 7, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillText(t('moon'), moon[0], moon[1] - 16); }
    const day = !!(sun && sun[2] > 0);
    if (day) { ctx.strokeStyle = '#e9a73c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sun[0], sun[1], 9, 0, 7); ctx.stroke(); ctx.fillStyle = '#e9a73c'; ctx.beginPath(); ctx.arc(sun[0], sun[1], 2.5, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillText(t('sun'), sun[0], sun[1] - 18); }
    return day;
  };
}

/* ---------- vistas ---------- */
const view = $('#view');
function setTop({ title = '', sub = false, tab = '' }) {
  $('#topbar').classList.toggle('sub', sub);
  $('#topTitle').textContent = title; $('#back').hidden = !sub;
  $$('#tabbar a').forEach(a => { const on = a.dataset.tab === tab; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  $$('[data-t]').forEach(el => { el.textContent = t(el.dataset.t); });
  $('#brandSub').textContent = t('brand'); $('.brand').setAttribute('aria-label', t('home'));
  $('#langBtn').textContent = t('lang_btn'); $('#langBtn').setAttribute('aria-label', t('lang_label'));
  $('#back').setAttribute('aria-label', t('back')); $('#searchBtn').setAttribute('aria-label', t('search_ph'));
  $('#searchInput').placeholder = t('search_ph'); $('#searchInput').setAttribute('aria-label', t('search_ph')); $('#searchClose').textContent = t('close');
}

function home() {
  setTop({ tab: 'home' });
  document.title = 'OAN';
  const m = moonPhase(), sv = sunEvents();
  view.innerHTML = `
  <section class="planis" aria-label="${esc(t('sky_label'))}">
    <canvas role="img" aria-label="${esc(t('sky_label'))}"></canvas>
    <div class="cap"><div><p id="skyTitle">${t('sky_now')}</p><strong id="skyTime"></strong></div><button class="now" id="skyNow" aria-pressed="true">${t('now')}</button></div>
    <input type="range" id="skyHour" min="-12" max="12" step="0.25" value="0" aria-label="${esc(t('sky_hint'))}">
    <div class="scale"><span>−12 h</span><span>${t('sky_hint')}</span><span>+12 h</span></div>
    <div class="cap" id="skyDay" hidden><p>${t('sky_day')}</p></div>
  </section>
  <section class="opening">
    <h1 class="d1">${t('h1')}</h1>
    <p class="lead">${t('lead')}</p>
    <div class="actions"><a class="btn" href="#/visitar">${ic('pin')}${t('plan')}</a><a class="btn line" href="#/p/investigacion">${t('research')}</a></div>
  </section>
  <section class="part"><header><h2 class="d3">${t('today')}</h2></header>
    <table class="alm"><tbody>
      <tr><th>${t('moon_t')}</th><td><span class="moonbox">${moonGlyph(m.frac)}<span>${esc(m.name)}<small>${t('illum')(Math.round(m.illum * 100))}</small></span></span></td></tr>
      <tr><th>${t('sunrise')}</th><td>${sv.rise ? fmtTime(sv.rise) : ''}</td></tr>
      <tr><th>${t('sunset')}</th><td>${sv.set ? fmtTime(sv.set) : ''}</td></tr>
      <tr><th>${t('talks_when')}</th><td>${t('talks_when_d')}<small>${t('confirm')}</small></td></tr>
    </tbody></table>
  </section>
  <section class="part"><header><h2 class="d3">${t('latest')}</h2><a href="#/charlas">${t('all_talks')}</a></header>
    <ul class="rows">${DATA.talks.slice(0, 4).map(talkLink).join('')}</ul></section>
  <section class="part"><header><h2 class="d3">${t('sites')}</h2></header>
    <a class="sede" href="#/p/patrimonio">${cy(img('historic'), t('hist'))}<h3 class="d4">${t('hist')}</h3><p class="small">${t('hist_d')}</p></a>
    <a class="sede" href="#/p/laboratorios" style="margin-top:26px">${cy(img('sede-academica'), t('acad'))}<h3 class="d4">${t('acad')}</h3><p class="small">${t('acad_d')}</p></a>
  </section>
  <section class="part"><header><h2 class="d3">${t('events')}</h2><a href="#/p/eventos">${t('all_events')}</a></header>
    <ul class="rows">${DATA.events.slice(0, 3).map(eventRow).join('')}</ul></section>
  <section class="part"><header><h2 class="d3">${t('more_pages')}</h2><a href="#/indice">${t('tab_explore')}</a></header>
    <ul class="rows">${['jueves', 'espectra', 'divulgacion', 'profesores'].map(pageRow).join('')}</ul></section>
  <footer class="colophon"><img src="../assets/logo-oan.png" alt="Observatorio Astronómico Nacional de Colombia" loading="lazy"><p>${t('about')}</p><p>${t('motto')}</p></footer>`;
  mountSky();
}

async function mountSky() {
  const canvas = $('.planis canvas'); if (!canvas) return;
  try { SKY ||= await getJSON('data/cielo.json'); } catch { $('.planis').hidden = true; return; }
  if (!document.body.contains(canvas)) return;
  let offset = 0, raf = 0;
  const when = () => new Date(Date.now() + offset * 36e5);
  const draw = planisphere(canvas, when);
  const update = () => {
    if (!document.body.contains(canvas)) return;
    const day = draw();
    $('#skyTime').textContent = fmtTime(when());
    $('#skyTitle').textContent = offset ? t('sky_at') : t('sky_now');
    $('#skyNow').setAttribute('aria-pressed', String(offset === 0));
    $('#skyDay').hidden = !day;
  };
  $('#skyHour').addEventListener('input', e => { offset = +e.target.value; cancelAnimationFrame(raf); raf = requestAnimationFrame(update); });
  $('#skyNow').onclick = () => { offset = 0; $('#skyHour').value = 0; update(); };
  update();
  document.fonts?.ready.then(update);
  clearInterval(mountSky.timer); mountSky.timer = setInterval(() => { if (!offset) update(); }, 60000);
  removeEventListener('resize', mountSky.resize); mountSky.resize = update; addEventListener('resize', update, { passive: true });
}

function explore() {
  setTop({ tab: 'explore', title: t('tab_explore') });
  document.title = t('tab_explore') + ' | OAN';
  const groups = {};
  for (const [slug, cfg] of Object.entries(PAGES)) if (DATA.pages[slug]) (groups[cfg.g] ||= []).push(slug);
  const web = (href, im, title, sub) => `<li><a href="${href}" target="_blank" rel="noopener"><span class="thumb">${cy(img(im))}</span><div><div class="t">${title}</div><div class="s">${sub}</div></div><span class="ext">${t('web_badge')}</span></a></li>`;
  view.innerHTML = `<section class="opening"><h1 class="d1">${t('explore_title')}</h1><p class="lead">${t('explore_lead')}</p></section>
  ${Object.entries(T[lang].groups).filter(([g]) => groups[g]).map(([g, name]) => `<section class="toc-group"><h2>${esc(name)}</h2><ul class="rows toc">${groups[g].map(pageRow).join('')}</ul></section>`).join('')}
  <section class="toc-group"><h2>${t('groups').web}</h2><ul class="rows toc">${web(SITE + 'mi-pasaporte.html', 'rho-ophiuchi', t('pass'), t('pass_d'))}${web(SITE + 'facsat2.html', 'solar', t('facsat'), t('facsat_d'))}</ul></section>`;
}

function page(slug, sec, query) {
  const p = DATA.pages[slug];
  if (!p) return home();
  const cfg = PAGES[slug] || {};
  setTop({ sub: true, title: p.title, tab: slug === 'servicios' ? 'visit' : slug === 'jueves' ? 'talks' : 'explore' });
  document.title = p.title + ' | OAN';
  const sections = p.sections.map(s => {
    let html = s.html;
    if (slug === 'jueves' && s.id === 'biblioteca') html = `<a class="feat" href="#/charlas">${cy(DATA.talks[0]?.thumb || img('rho-ophiuchi'))}<div class="t">${t('talks_cta')}</div><p class="s">${t('talks_cta_d')(DATA.talks.length)}</p></a>`;
    if (slug === 'jueves' && s.id === 'pasaporte-estelar') html += `<div class="actions"><a class="btn" href="${SITE}mi-pasaporte.html" target="_blank" rel="noopener">${t('pass_cta')}</a><a class="btn line" href="${SITE}mi-pasaporte.html#demo" target="_blank" rel="noopener">${t('pass_cta2')}</a></div>`;
    return `<section class="psec" id="sec-${esc(s.id)}" data-sec="${esc(s.id)}">${s.title ? `<h2 class="d3">${esc(s.title)}</h2>` : ''}<div class="rich">${html}</div></section>`;
  }).join('');
  const titled = p.sections.filter(s => s.title);
  view.innerHTML = `<header class="p-hero">${cy(img(cfg.img || 'deep-field'))}<div class="inner"><h1 class="d2">${esc(p.h1 || p.title)}</h1>${p.intro ? `<p class="lead">${esc(p.intro)}</p>` : ''}</div></header>
  ${titled.length > 1 ? `<nav class="p-nav" aria-label="${esc(t('sections'))}">${titled.map(s => `<button data-go="${esc(s.id)}">${esc(s.title.length > 32 ? s.title.slice(0, 30) + '…' : s.title)}</button>`).join('')}</nav>` : ''}
  ${sections}
  <div class="foot-actions"><a class="btn line" href="${pageUrl(slug)}" target="_blank" rel="noopener">${ic('globe')}${t('open_web')}</a><button class="btn line" id="sharePage">${ic('share')}${t('share')}</button></div>`;
  $('#sharePage').onclick = () => share(p.title, pageUrl(slug, sec));
  const tabs = $$('.p-nav button');
  tabs.forEach(b => b.onclick = () => $('#sec-' + CSS.escape(b.dataset.go))?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
  if (tabs.length && 'IntersectionObserver' in window) {
    const bar = $('.p-nav');
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      tabs.forEach(c => c.classList.toggle('on', c.dataset.go === e.target.dataset.sec));
      const on = tabs.find(c => c.classList.contains('on')); if (on) bar.scrollTo({ left: on.offsetLeft - 20, behavior: 'smooth' });
    }), { rootMargin: '-35% 0px -60% 0px' });
    $$('.psec').forEach(s => io.observe(s));
  }
  tint(view);
  if (FILTERS[slug]) addFilter(slug, query);
  if (sec) requestAnimationFrame(() => { const el = $('#sec-' + CSS.escape(sec)) || document.getElementById(sec); if (el) scrollTo(0, el.getBoundingClientRect().top + scrollY - 110); });
}

function addFilter(slug, query = '') {
  const cfg = FILTERS[slug], items = $$(cfg.item, view);
  if (items.length < 6) return;
  const host = items[0].closest('.psec .rich');
  items.forEach(el => { el._txt = norm(textOf(el)); el._f = (cfg.facet?.(el) || '').trim(); });
  const facets = [...new Set(items.map(el => el._f).filter(Boolean))];
  const box = document.createElement('div'); box.className = 'filter';
  box.innerHTML = `<label class="field">${ic('search')}<input type="search" placeholder="${esc(t('search_in'))}" aria-label="${esc(t('search_in'))}"></label>
    ${facets.length > 1 && facets.length < 12 ? `<div class="seg"><button class="on" data-f="">${t('filter_all')}</button>${facets.map(f => `<button data-f="${esc(f)}">${esc(f)}</button>`).join('')}</div>` : ''}<span class="count" role="status"></span>`;
  host.prepend(box);
  const input = box.querySelector('input'); let facet = '';
  const apply = () => {
    const q = norm(input.value.trim()); let n = 0;
    items.forEach(el => { const ok = (!q || el._txt.includes(q)) && (!facet || el._f === facet); el.classList.toggle('hidden-by-filter', !ok); if (ok) n++; });
    if (cfg.group) $$(cfg.group, view).forEach(g => g.classList.toggle('hidden-by-filter', !$$(cfg.item, g).some(el => !el.classList.contains('hidden-by-filter'))));
    box.querySelector('.count').textContent = t('results_g')(n);
  };
  input.addEventListener('input', apply);
  box.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { facet = b.dataset.f; box.querySelectorAll('[data-f]').forEach(x => x.classList.toggle('on', x === b)); apply(); });
  if (query) input.value = query;
  apply();
}

const talkState = { q: '', year: '' };
function talks() {
  setTop({ tab: 'talks', title: t('tab_talks') });
  document.title = t('tab_talks') + ' | OAN';
  const years = [...new Set(DATA.talks.map(k => k.year).filter(Boolean))];
  const f = DATA.talks[0];
  view.innerHTML = `<section class="opening"><h1 class="d1">${t('talks_title')}</h1><p class="lead">${t('talks_lead')}</p></section>
  ${f ? `<section class="part"><header><h2 class="d3">${t('newest')}</h2></header><a class="feat" href="${esc(f.url)}" target="_blank" rel="noopener">${cy(f.thumb, f.title)}<div class="t">${esc(f.title)}</div><p class="s">${esc(f.who)}</p><div class="meta"><span>${esc(fmtDate(f.date, true))}</span><span>${esc(f.duration)}</span><span>${t('watch')}</span></div></a></section>` : ''}
  <section class="part"><header><h2 class="d3">${t('all_talks')}</h2></header>
    <label class="field">${ic('search')}<input type="search" id="tq" placeholder="${esc(t('talks_search'))}" aria-label="${esc(t('talks_search'))}" value="${esc(talkState.q)}"></label>
    <div class="seg"><button data-y="">${t('all')}</button><button data-y="fav">${t('saved')}</button>${years.map(y => `<button data-y="${y}">${y}</button>`).join('')}</div>
    <span class="count" id="tcount" role="status"></span>
    <ul class="rows" id="tlist"></ul></section>
  <div class="foot-actions"><a class="btn line" href="https://www.youtube.com/@astronomiaoan" target="_blank" rel="noopener">${t('channel')}</a><a class="btn line" href="https://www.youtube.com/@astronomiaoan/streams" target="_blank" rel="noopener">${t('streams')}</a></div>`;
  const render = () => {
    const q = norm(talkState.q);
    const list = DATA.talks.filter(k => (!q || norm(k.title + ' ' + k.who).includes(q)) && (!talkState.year || (talkState.year === 'fav' ? favs.has(k.id) : k.year === talkState.year)));
    $$('[data-y]').forEach(b => b.classList.toggle('on', b.dataset.y === talkState.year));
    $('#tcount').textContent = t('results')(list.length);
    $('#tlist').innerHTML = list.length ? list.map(talkRow).join('') : `<li class="empty">${talkState.year === 'fav' ? t('no_saved') : t('none')}</li>`;
  };
  $('#tq').addEventListener('input', e => { talkState.q = e.target.value; render(); });
  $$('[data-y]').forEach(b => b.onclick = () => { talkState.year = b.dataset.y; render(); });
  $('#tlist').addEventListener('click', e => {
    const b = e.target.closest('[data-fav]'); if (!b) return;
    const id = b.dataset.fav; favs.has(id) ? favs.delete(id) : favs.add(id); store.set('favs', [...favs]);
    toast(favs.has(id) ? t('saved_t') : t('unsaved_t')); render();
  });
  render();
}

function visit() {
  const p = DATA.pages.servicios;
  setTop({ tab: 'visit', title: t('tab_visit') });
  document.title = t('tab_visit') + ' | OAN';
  const tmp = document.createElement('div'); tmp.innerHTML = p.sections.find(s => s.id === 'visitas')?.html || '';
  const form = [...tmp.querySelectorAll('a[href^="http"]')].find(a => /solicit|request|disponib|availab/i.test(a.textContent))?.href || pageUrl('servicios');
  const maps = q => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
  const row = (href, icon, b, s, ext = true, cls = 'do') => `<a class="${cls}" href="${esc(href)}"${ext ? ' target="_blank" rel="noopener"' : ''}>${ic(icon)}<span><b>${b}</b><span>${s}</span></span>${ic(ext ? 'ext' : 'chev', 'go')}</a>`;
  view.innerHTML = `<header class="p-hero">${cy(img('domo-planetario'))}<div class="inner"><h1 class="d2">${esc(p.h1)}</h1><p class="lead">${t('visit_lead')}</p></div></header>
  <section class="part" style="margin-top:26px">
    ${row(form, 'cal', t('request'), t('request_d'), true, 'do main')}
    ${row('tel:+576013165000,11021', 'phone', t('call'), t('call_d'), false)}
    ${row('mailto:serviciosoan_fcbog@unal.edu.co', 'mail', t('mail'), t('mail_d'), false)}
    ${row(maps('Observatorio Astronómico Nacional, Edificio 413, Universidad Nacional de Colombia, Bogotá'), 'map', t('map_acad'), t('map_acad_d'))}
    ${row(maps('Observatorio Astronómico Nacional sede histórica, Bogotá'), 'tower', t('map_hist'), t('map_hist_d'))}
  </section>
  ${p.sections.map(s => `<section class="psec" id="sec-${esc(s.id)}">${s.title ? `<h2 class="d3">${esc(s.title)}</h2>` : ''}<div class="rich">${s.html}</div></section>`).join('')}
  <section class="part"><header><h2 class="d3">${t('sites')}</h2></header><ul class="rows">${['laboratorios', 'instrumentos', 'patrimonio'].map(pageRow).join('')}</ul></section>`;
  tint(view);
}

function more() {
  setTop({ tab: 'more', title: t('more_title') });
  document.title = t('more_title') + ' | OAN';
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const item = (href, label, sub = '', ext = false) => `<li><a href="${href}"${ext ? ' target="_blank" rel="noopener"' : ''}><span></span><div><div class="t">${label}</div>${sub ? `<div class="s">${sub}</div>` : ''}</div>${ic(ext ? 'ext' : 'chev', 'go')}</a></li>`;
  view.innerHTML = `<section class="opening"><h1 class="d1">${t('more_title')}</h1></section>
  <div class="install"><h2 class="d4">${t('install_t')}</h2><p>${standalone ? t('installed') : t('install_d')}</p>${standalone ? '' : deferredInstall ? `<button class="btn" id="installBtn">${ic('down')}${t('install_btn')}</button>` : `<ol>${(ios ? t('ios_steps') : t('android_steps')).map(s => `<li>${s}</li>`).join('')}</ol>`}</div>
  <section class="part"><header><h2 class="d3">OAN</h2></header><ul class="rows">
    <li><button class="r" id="langItem" style="width:100%;text-align:left"><span></span><div><div class="t">${t('language')}</div><div class="s">${t('lang_name')}</div></div><span style="font-weight:700;color:var(--prussian)">${t('other_lang')}</span></button></li>
    ${item('#/charlas', t('saved_talks'), String(favs.size))}
    ${item(SITE + 'mi-pasaporte.html', t('pass'), t('pass_d'), true)}
    ${item('#/p/amigos', t('friends'))}
    ${item('#/p/egresados', t('alumni'))}
    ${item('#/p/fuentes', t('sources'))}
    ${item(SITE + 'facsat2.html', t('facsat'), t('facsat_d'), true)}
  </ul></section>
  <section class="part"><header><h2 class="d3">${t('contact')}</h2></header><ul class="rows">
    ${item('mailto:obsan_fcbog@unal.edu.co', 'obsan_fcbog@unal.edu.co')}
    ${item('mailto:serviciosoan_fcbog@unal.edu.co', 'serviciosoan_fcbog@unal.edu.co')}
    ${item('tel:+576013165000,11021', t('call_d'))}
    ${item('https://www.instagram.com/astronomiaoan', t('instagram'), '@astronomiaoan', true)}
    ${item('https://www.youtube.com/@astronomiaoan', t('youtube'), '@astronomiaoan', true)}
    ${item(pageUrl(''), t('website'), 'astronomiaoan.co/observatorio', true)}
    <li><button class="r" id="shareApp" style="width:100%;text-align:left"><span></span><div><div class="t">${t('share_app')}</div></div>${ic('share', 'go')}</button></li>
  </ul></section>
  <footer class="colophon"><img src="../assets/logo-oan.png" alt="Observatorio Astronómico Nacional de Colombia" loading="lazy"><p>${t('about')}</p><p>${t('address')}</p><p>${t('motto')}</p><p>${t('data_from')(fmtDate(DATA.built, true))}</p><p>${t('sky_credit')}</p></footer>`;
  $('#langItem').onclick = toggleLang;
  $('#shareApp').onclick = () => share(t('share_text'), SITE + 'app/');
  $('#installBtn') && ($('#installBtn').onclick = async () => { deferredInstall.prompt(); await deferredInstall.userChoice.catch(() => {}); deferredInstall = null; more(); });
}

/* ---------- búsqueda ---------- */
function buildIndex() {
  const idx = [], box = document.createElement('div');
  for (const [slug, p] of Object.entries(DATA.pages)) {
    idx.push({ k: t('sr_pages'), title: p.title, sub: p.intro, href: `#/p/${slug}`, txt: norm(p.title + ' ' + p.h1 + ' ' + p.intro) });
    for (const s of p.sections) {
      box.innerHTML = s.html;
      const cfg = FILTERS[slug], items = cfg ? $$(cfg.item, box) : [];
      if (items.length > 5) {
        items.forEach(el => { const h = el.querySelector('h3,h2'); const title = textOf(h || el).slice(0, 140); const all = textOf(el); idx.push({ k: p.title, title, sub: all.replace(title, '').trim().slice(0, 160), href: `#/p/${slug}/${s.id}?q=${encodeURIComponent(title.slice(0, 40))}`, txt: norm(all) }); });
        idx.push({ k: p.title, title: s.title || p.title, sub: '', href: `#/p/${slug}/${s.id}`, txt: norm(s.title) });
      } else {
        const text = textOf(box);
        idx.push({ k: p.title, title: s.title || p.title, sub: text.slice(0, 200), href: `#/p/${slug}/${s.id}`, txt: norm(s.title + ' ' + text), full: text });
      }
    }
  }
  DATA.talks.forEach(k => idx.push({ k: t('sr_talk'), title: k.title, sub: k.who + '. ' + fmtDate(k.date), href: k.url, ext: true, txt: norm(k.title + ' ' + k.who) }));
  DATA.events.forEach(e => idx.push({ k: t('sr_event'), title: e.title, sub: e.date.replace(' · ', ', '), href: `#/p/eventos/s1?q=${encodeURIComponent(e.title.slice(0, 30))}`, txt: norm(e.title + ' ' + e.date + ' ' + e.role) }));
  INDEX = idx;
}
function hl(s, q) {
  s = esc(s); if (!q) return s;
  const i = norm(s).indexOf(q); if (i < 0) return s;
  return s.slice(0, i) + '<mark>' + s.slice(i, i + q.length) + '</mark>' + s.slice(i + q.length);
}
function runSearch(raw) {
  const out = $('#searchResults'), q = norm(raw.trim());
  if (!q) { out.innerHTML = `<div class="suggest">${t('suggestions').map(s => `<button data-s="${esc(s)}">${esc(s)}</button>`).join('')}</div>`; return; }
  INDEX || buildIndex();
  const words = q.split(/\s+/).filter(Boolean);
  const res = INDEX.map(r => words.every(w => r.txt.includes(w)) ? [(norm(r.title).includes(q) ? 10 : 0) + (r.k === t('sr_pages') ? 3 : 0) + (r.k === t('sr_talk') ? 2 : 0), r] : null).filter(Boolean).sort((a, b) => b[0] - a[0]).slice(0, 60);
  out.innerHTML = res.length ? `<span class="count">${t('results_g')(res.length)}</span>` + res.map(([, r]) => {
    let sub = r.sub;
    if (r.full) { const i = norm(r.full).indexOf(words[0]); if (i > 80) sub = '…' + r.full.slice(i - 60, i + 140); }
    return `<a class="sr" href="${esc(r.href)}"${r.ext ? ' target="_blank" rel="noopener"' : ''}><small>${esc(r.k)}</small><b>${hl(r.title, words[0])}</b><span>${hl(sub, words[0])}</span></a>`;
  }).join('') : `<p class="empty">${t('none')}</p>`;
}
function openSearch(q = '') { $('#searchSheet').hidden = false; const i = $('#searchInput'); i.value = q; runSearch(q); setTimeout(() => i.focus(), 50); }
function closeSearch() { $('#searchSheet').hidden = true; }

/* ---------- navegación ---------- */
function route() {
  closeSearch();
  const h = location.hash.replace(/^#\/?/, '');
  const [path, qs] = h.split('?'); const parts = path.split('/').filter(Boolean);
  const query = new URLSearchParams(qs || '').get('q') || '';
  scrollTo(0, 0);
  switch (parts[0]) {
    case undefined: case '': home(); break;
    case 'indice': case 'explorar': explore(); break;
    case 'charlas': talks(); break;
    case 'visitar': case 'visitanos': visit(); break;
    case 'mas': more(); break;
    case 'p': page(parts[1], parts[2], query); break;
    default: home();
  }
  view.focus({ preventScroll: true });
}
async function toggleLang() {
  const prev = lang; lang = lang === 'es' ? 'en' : 'es';
  try { await loadData(); store.set('lang', lang); } catch { lang = prev; return toast(t('load_err')); }
  route();
}

let navCount = 0;
addEventListener('hashchange', () => { navCount++; route(); });
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; if (location.hash === '#/mas') more(); });
$('#langBtn').onclick = toggleLang;
$('#searchBtn').onclick = () => openSearch();
$('#searchClose').onclick = closeSearch;
$('#back').onclick = () => navCount > 0 ? history.back() : (location.hash = '#/indice');
$('#searchInput').addEventListener('input', e => runSearch(e.target.value));
$('#searchResults').addEventListener('click', e => { const s = e.target.closest('[data-s]'); if (s) { $('#searchInput').value = s.dataset.s; runSearch(s.dataset.s); } else if (e.target.closest('a[href^="#"]')) closeSearch(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#searchSheet').hidden) closeSearch(); });

(async () => {
  try { await loadData(); }
  catch { view.innerHTML = `<section class="opening"><p class="lead">${T[lang].load_err}</p><div class="actions"><a class="btn" href="">${T[lang].retry}</a></div></section>`; document.body.classList.add('ready'); return; }
  route();
  setTimeout(() => document.body.classList.add('ready'), 300);
})();
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
})();
