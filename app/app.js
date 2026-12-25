/* App móvil del Observatorio Astronómico Nacional de Colombia */
(() => {
'use strict';
const SITE = 'https://astronomiaoan.co/observatorio/';
/* Lugares para el mapa del cielo: el Observatorio en Bogotá, las capitales departamentales y sitios de cielo oscuro.
   Toda Colombia comparte la hora UTC−5. */
const PLACES = [
  ['Bogotá (Observatorio)', 4.6383, -74.0833],
  ['Arauca', 7.0847, -70.7591], ['Armenia', 4.5339, -75.6811], ['Barranquilla', 10.9685, -74.7813], ['Bucaramanga', 7.1193, -73.1227],
  ['Cali', 3.4516, -76.532], ['Cartagena', 10.391, -75.4794], ['Cúcuta', 7.8939, -72.5078], ['Florencia', 1.6144, -75.6062],
  ['Ibagué', 4.4389, -75.2322], ['Inírida', 3.8653, -67.9239], ['Leticia', -4.2153, -69.9406], ['Manizales', 5.0703, -75.5138],
  ['Medellín', 6.2442, -75.5812], ['Mitú', 1.2536, -70.2346], ['Mocoa', 1.1528, -76.646], ['Montería', 8.7479, -75.8814],
  ['Neiva', 2.9273, -75.2819], ['Pasto', 1.2136, -77.2811], ['Pereira', 4.8133, -75.6961], ['Popayán', 2.4448, -76.6147],
  ['Puerto Carreño', 6.189, -67.4859], ['Quibdó', 5.6947, -76.6611], ['Riohacha', 11.5444, -72.9072], ['San Andrés', 12.5847, -81.7006],
  ['San José del Guaviare', 2.5729, -72.6459], ['Santa Marta', 11.2408, -74.199], ['Sincelejo', 9.3047, -75.3978], ['Tunja', 5.5353, -73.3678],
  ['Valledupar', 10.4631, -73.2532], ['Villavicencio', 4.142, -73.6266], ['Yopal', 5.3378, -72.3959],
  ['Desierto de la Tatacoa', 3.2266, -75.1681], ['Villa de Leyva', 5.6333, -73.5236], ['Punta Gallinas, La Guajira', 12.458, -71.668],
  ['Providencia', 13.35, -81.37], ['Parque Nacional Chingaza', 4.5167, -73.75], ['Sierra Nevada de El Cocuy', 6.45, -72.3]
];
let PLACE = 0, LAT = PLACES[0][1], LON = PLACES[0][2];
function setPlace(i) { if (!PLACES[i]) i = 0; PLACE = i; LAT = PLACES[i][1]; LON = PLACES[i][2]; }
const placeName = () => PLACE === 0 ? 'Bogotá' : PLACES[PLACE][0];
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const store = {
  get(k, d) { try { const v = localStorage.getItem('oan.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { v == null ? localStorage.removeItem('oan.' + k) : localStorage.setItem('oan.' + k, JSON.stringify(v)); } catch {} }
};
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const textOf = el => { const out = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); while (w.nextNode()) out.push(w.currentNode.nodeValue); return out.join(' ').replace(/\s+/g, ' ').trim(); };
const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/* ---------- textos ---------- */
const T = {
  es: {
    tab_home: 'Inicio', tab_explore: 'Explorar', tab_pass: 'Pasaporte', tab_talks: 'Charlas', tab_more: 'Más', visit: 'Visitar',
    brand: 'Observatorio Astronómico Nacional', night_label: 'Modo nocturno con luz roja', night_t: 'Modo nocturno', night_d: 'Luz roja para no perder la adaptación de los ojos a la oscuridad mientras observas.', sound_t: 'Sonidos', sound_d: 'Efectos suaves al tocar el menú, pasar las hojas del pasaporte y guardar recordatorios.', sound_on: 'Sonidos activados', sound_off: 'Sonidos desactivados', night_on: 'Modo nocturno activado', night_off: 'Modo nocturno desactivado', on: 'Activado', off: 'Desactivado', official: 'Página oficial del Observatorio', official_d: 'Facultad de Ciencias, Universidad Nacional de Colombia, sede Bogotá', close: 'Cerrar', search_ph: 'Buscar en el Observatorio', back: 'Volver', lang_btn: 'EN', lang_label: 'Ver en inglés', home: 'Inicio',
    sky_now: p => `El cielo sobre ${p}, ahora`, sky_at: p => `El cielo sobre ${p} a las`, sky_place: 'Lugar', now: 'Volver a ahora', sky_hint: 'Desliza para cambiar la hora', sky_day: 'Ahora es de día: así se vería el cielo sin la luz del Sol.',
    sky_label: 'Mapa del cielo visible desde el lugar elegido', sky_title: 'Mira el cielo', north: 'N', east: 'E', south: 'S', west: 'O', moon: 'Luna', sun: 'Sol',
    h1: 'Un lugar para mirar más lejos',
    lead: 'En el Observatorio Astronómico Nacional de Colombia exploramos el universo, formamos nuevas generaciones y compartimos un patrimonio que une la ciencia con la historia de Colombia.',
    plan: 'Planear una visita', pass_btn: 'Mi Pasaporte Estelar',
    promo_t: 'Pasaporte Estelar', promo_d: 'Doce jueves, doce sellos. Junta sellos en las charlas y gana premios.', promo_go: 'Ver mi pasaporte',
    today: p => `Hoy en ${p}`, illum: n => `${n} % iluminada`, sunrise: 'Sale el Sol', sunset: 'Se oculta el Sol', talks_when: 'Jueves bajo las estrellas', talks_when_d: 'Jueves, 6:30 p. m.', talks_where: 'Auditorio del OAN. Confirma cada sesión en los canales oficiales.',
    phases: ['Luna nueva', 'Luna creciente', 'Cuarto creciente', 'Gibosa creciente', 'Luna llena', 'Gibosa menguante', 'Cuarto menguante', 'Luna menguante'],
    latest: 'Charlas recientes', all: 'Ver todas', sites: 'Las dos sedes', events: 'Encuentros', areas: 'Explora el Observatorio',
    hist: 'Sede histórica', hist_d: 'La torre de 1803 y sus instrumentos, en el centro de Bogotá.',
    acad: 'Sede académica', acad_d: 'Cúpulas, telescopios y aulas en la Ciudad Universitaria.',
    domo: 'Domo Planetario', domo_d: 'Proyecciones del cielo para aprender en grupo.',
    explore_title: 'Explorar', explore_lead: 'Todo el contenido del Observatorio, organizado por áreas.',
    groups: { conoce: 'El Observatorio', ciencia: 'Ciencia y formación', observa: 'Observar y visitar', historia: 'Historia y patrimonio', divulga: 'Divulgación', comunidad: 'Comunidad' },
    web_badge: 'Web', facsat: 'FACSAT-2', facsat_d: 'La caída de un satélite durante el máximo solar.',
    talks_title: 'Jueves bajo las estrellas', talks_lead: 'Conferencias del canal del Observatorio. Toca una para verla en YouTube.', saved: 'Guardadas', all_t: 'Todas', results: n => `${n} ${n === 1 ? 'charla' : 'charlas'}`, results_g: n => `${n} ${n === 1 ? 'resultado' : 'resultados'}`,
    talks_search: 'Título o invitado', newest: 'La más reciente', watch: 'Ver en YouTube', save: 'Guardar charla', saved_t: 'Charla guardada', unsaved_t: 'Charla quitada de tus guardadas',
    no_saved: 'Toca la estrella de una charla para guardarla aquí.', none: 'Nada coincide con esa búsqueda. Prueba con otra palabra.',
    channel: 'Canal de YouTube', streams: 'Transmisiones en vivo',
    visit_lead: 'Las visitas requieren solicitud previa. El equipo de servicios confirma fechas, aforo y tarifas.',
    request: 'Solicitar una visita', request_d: 'Formulario de servicios del Observatorio',
    call: 'Llamar', call_d: '601 316 5000, extensión 11021', mail: 'Escribir un correo', mail_d: 'serviciosoan_fcbog@unal.edu.co',
    map_acad: 'Cómo llegar a la sede académica', map_acad_d: 'Carrera 45 # 26-85, edificio 413', map_hist: 'Cómo llegar a la sede histórica', map_hist_d: 'Predios de la Casa de Nariño, carrera 8 con calle 8',
    address: 'Ciudad Universitaria, edificio 413. Carrera 45 # 26-85, Bogotá.',
    more_title: 'Más', install_t: 'Instala la app', install_d: 'Ábrela desde tu pantalla de inicio y úsala sin conexión.',
    install_btn: 'Instalar', ios_steps: ['Toca Compartir en Safari.', 'Elige «Añadir a pantalla de inicio».'],
    android_steps: ['Abre el menú del navegador.', 'Elige «Instalar app» o «Añadir a pantalla de inicio».'], installed: 'La app ya está instalada en este teléfono.',
    language: 'Idioma', lang_name: 'Español', other_lang: 'English', share_app: 'Compartir la app', website: 'Sitio web del Observatorio',
    saved_talks: 'Charlas guardadas', sources: 'Fuentes y créditos', friends: 'Amigos del Observatorio', alumni: 'Egresados', contact: 'Contacto', app_t: 'La app',
    about: 'Universidad Nacional de Colombia, Facultad de Ciencias, sede Bogotá.', motto: 'Con los pies en la Tierra, la mirada en las estrellas.', data_from: d => `Contenido actualizado el ${d}.`,
    sky_credit: 'Posiciones de estrellas: catálogo Hipparcos, vía d3-celestial (Olaf Frohn).',
    open_web: 'Abrir en el sitio web', share: 'Compartir', sections: 'Secciones', filter_all: 'Todo', search_in: 'Buscar aquí',
    talks_cta: 'Abrir la biblioteca de charlas', talks_cta_d: n => `${n} conferencias para buscar por título, año e invitado.`,
    copied: 'Enlace copiado', share_text: 'App del Observatorio Astronómico Nacional de Colombia', load_err: 'No se pudo cargar el contenido. Revisa la conexión y vuelve a intentarlo.', retry: 'Volver a intentar',
    sr_pages: 'Página', sr_talk: 'Charla', sr_event: 'Encuentro', suggestions: ['Agujeros negros', 'Luna', 'Visitas', 'Pasaporte', 'Cúmulo', 'Tesis', 'Telescopio', 'Sol'],
    locale: 'es-CO', months: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
    /* Pasaporte Estelar: textos del portal (jueves.html y mi-pasaporte.html) */
    pp_lead: 'Doce jueves, doce sellos. Cada charla a la que vienes al auditorio del OAN queda sellada en tu pasaporte, y quienes más sellos junten se llevan libros, postales y visitas guiadas al Observatorio.',
    pp_week: 'Registro de esta semana', rem_all: 'Agregar todas a mi calendario', rem_all_d: 'Con avisos un día antes y dos horas antes de cada charla.', rem_one: n => `Recordarme la charla ${n}`, rem_done: 'Abre el archivo para agregar la charla a tu calendario.', rem_done_all: 'Abre el archivo para agregar las charlas a tu calendario.', rem_next: 'Recordarme', next_full: 'Próxima luna llena', next_new: 'Próxima luna nueva', ev_title: n => `Jueves bajo las estrellas: charla ${n}`, ev_desc: 'Charla del Observatorio Astronómico Nacional. Escanea el código QR de la charla para sellar tu Pasaporte Estelar.', ev_place: 'Auditorio del Observatorio Astronómico Nacional, edificio 413, Universidad Nacional de Colombia, Bogotá', pp_cal: t => `Calendario de la temporada ${t}`, pp_cal_d: 'Todas las charlas son los jueves a las 6:30 p. m. en el auditorio del OAN.', pp_next_line: (f, n, k) => `Próxima charla (${n} de ${k}): ${f}.`, pp_week_none: 'El formulario de registro y su código QR aparecen aquí la semana de cada charla.', pp_next: 'Próxima charla', pp_first: 'Primera charla', pp_open_form: 'Abrir el formulario', pp_qr: 'Escanea el código en la charla y escribe tu nombre, tu correo y la palabra secreta.', pp_talk: n => `Charla ${n}`,
    pp_mine: 'Mi pasaporte', pp_mine_d: 'Escribe el correo que usaste al escanear el código QR en las charlas.', pp_email: 'nombre@correo.com', pp_see: 'Ver mis sellos', pp_demo: 'Ver un pasaporte de ejemplo',
    pp_privacy: 'Tu correo no se envía a ningún lado: se convierte en un código dentro de tu teléfono.', pp_bad: 'Escribe el correo completo, por ejemplo nombre@correo.com.',
    pp_looking: 'Buscando tu pasaporte…', pp_notfound: 'No encontramos sellos para ese correo. Revisa que sea el mismo que usaste al escanear el código. Si fuiste a tu primera charla hace poco, tu sello aparecerá en la próxima actualización.',
    pp_neterr: 'No pudimos cargar los datos del pasaporte. Revisa tu conexión e inténtalo de nuevo.', pp_nocrypto: 'Este navegador no permitió consultar el pasaporte. Actualízalo o prueba con otro.',
    pp_print: 'Imprimir o guardar en PDF', pp_photo: 'Poner mi foto', pp_photo2: 'Cambiar mi foto', pp_nophoto: 'Quitar la foto', pp_photo_note: 'Tu foto se guarda solo en este teléfono: no se sube a internet.', pp_other: 'Consultar otro correo', pp_example: 'Este es un pasaporte de ejemplo.',
    pp_updated: d => `Datos al ${d}. Si fuiste a una charla hace poco y tu sello no aparece, vuelve a consultar más tarde.`,
    pp_how: 'Cómo sellar tu pasaporte', pp_steps: [['Ven el jueves a las 6:30 p. m.', 'Al auditorio del Observatorio Astronómico Nacional.'], ['Escanea el código QR de la charla.', 'Lo proyectamos durante la conferencia, junto con la palabra secreta de la noche.'], ['Escribe tu nombre, tu correo y la palabra.', 'Usa siempre el mismo correo: con él se suman tus sellos y consultas tu pasaporte.']],
    pp_levels: 'Niveles', pp_levels_d: 'Tu nivel depende de cuántos sellos tengas al final de la temporada.', pp_range: (a, b) => `${a} a ${b} sellos`,
    pp_extra: 'Puntos extra: compartir una foto del evento en redes suma +1 en el ranking de la temporada.',
    pp_prizes: 'Premios', pp_prize_list: ['Libros de astronomía', 'Postales del Observatorio', 'Visitas guiadas al Observatorio', 'Y otras sorpresas'],
    pp_prizes_d: 'Se entregan en la última charla a los primeros puestos del ranking y en una rifa final. A la rifa entran quienes tengan al menos 6 sellos, y cada sello es un boleto: aunque llegues a mitad de temporada, tienes opción.',
    pp_faq: 'Preguntas frecuentes', pp_faqs: [['¿Tengo que inscribirme antes?', 'No. Tu pasaporte se crea la primera vez que escaneas el código en una charla.'], ['¿Cómo sé cuántos sellos llevo?', 'Escribe tu correo en «Mi pasaporte». Tus sellos aparecen poco después de cada charla.'], ['¿Y si no tengo señal en el auditorio?', 'Busca al equipo del Observatorio al final de la charla: tendremos una planilla en papel para registrarte.'], ['¿Cuentan las charlas que veo por YouTube?', 'Los sellos son para la asistencia presencial, pero las transmisiones siguen abiertas para todos.'], ['¿Qué hacen con mis datos?', 'Usamos tu nombre y tu correo solo para contar tus asistencias y avisarte si ganas. En la página de tu pasaporte solo aparecen tu primer nombre y tus sellos; tu correo nunca se publica. Al registrarte autorizas este tratamiento de datos.']],
    pp_lang_note: ''
  },
  en: {
    tab_home: 'Home', tab_explore: 'Explore', tab_pass: 'Passport', tab_talks: 'Talks', tab_more: 'More', visit: 'Visit',
    brand: 'National Astronomical Observatory', night_label: 'Night mode with red light', night_t: 'Night mode', night_d: 'Red light, so your eyes stay adapted to the dark while you observe.', sound_t: 'Sounds', sound_d: 'Soft effects when you tap the menu, turn passport pages and save reminders.', sound_on: 'Sounds on', sound_off: 'Sounds off', night_on: 'Night mode on', night_off: 'Night mode off', on: 'On', off: 'Off', official: 'Official Observatory page', official_d: 'Faculty of Science, Universidad Nacional de Colombia, Bogotá (in Spanish)', close: 'Close', search_ph: 'Search the Observatory', back: 'Back', lang_btn: 'ES', lang_label: 'View in Spanish', home: 'Home',
    sky_now: p => `The sky over ${p}, now`, sky_at: p => `The sky over ${p} at`, sky_place: 'Place', now: 'Back to now', sky_hint: 'Slide to change the time', sky_day: 'It is daytime: this is the sky without the Sun’s glare.',
    sky_label: 'Map of the sky visible from the chosen place', sky_title: 'Look at the sky', north: 'N', east: 'E', south: 'S', west: 'W', moon: 'Moon', sun: 'Sun',
    h1: 'A place to look further',
    lead: 'At Colombia’s National Astronomical Observatory, we explore the universe, educate new generations and share a heritage that connects science with Colombia’s history.',
    plan: 'Plan a visit', pass_btn: 'My Star Passport',
    promo_t: 'Star Passport', promo_d: 'Twelve Thursdays, twelve stamps. Collect stamps at the talks and win prizes.', promo_go: 'See my passport',
    today: p => `Today in ${p}`, illum: n => `${n}% illuminated`, sunrise: 'Sunrise', sunset: 'Sunset', talks_when: 'Thursdays under the Stars', talks_when_d: 'Thursdays, 6:30 p.m.', talks_where: 'OAN auditorium. Check each session on the official channels.',
    phases: ['New Moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous', 'Full Moon', 'Waning gibbous', 'Last quarter', 'Waning crescent'],
    latest: 'Recent talks', all: 'See all', sites: 'Two locations', events: 'Meetings', areas: 'Explore the Observatory',
    hist: 'Historic observatory', hist_d: 'The 1803 tower and its instruments, in central Bogotá.',
    acad: 'Campus observatory', acad_d: 'Domes, telescopes and classrooms on the university campus.',
    domo: 'Planetarium Dome', domo_d: 'Sky projections to learn together.',
    explore_title: 'Explore', explore_lead: 'All of the Observatory’s content, arranged by area.',
    groups: { conoce: 'The Observatory', ciencia: 'Science and education', observa: 'Observe and visit', historia: 'History and heritage', divulga: 'Outreach', comunidad: 'Community' },
    web_badge: 'Web', facsat: 'FACSAT-2', facsat_d: 'A satellite’s fall during solar maximum (in Spanish).',
    talks_title: 'Thursdays under the Stars', talks_lead: 'Talks from the Observatory’s channel. Tap one to watch it on YouTube.', saved: 'Saved', all_t: 'All', results: n => `${n} ${n === 1 ? 'talk' : 'talks'}`, results_g: n => `${n} ${n === 1 ? 'result' : 'results'}`,
    talks_search: 'Title or guest', newest: 'Most recent', watch: 'Watch on YouTube', save: 'Save talk', saved_t: 'Talk saved', unsaved_t: 'Talk removed from saved',
    no_saved: 'Tap a talk’s star to keep it here.', none: 'Nothing matches that search. Try another word.',
    channel: 'YouTube channel', streams: 'Live streams',
    visit_lead: 'Visits must be requested in advance. The services team confirms dates, capacity and fees.',
    request: 'Request a visit', request_d: 'The Observatory’s services form',
    call: 'Call', call_d: '+57 601 316 5000, ext. 11021', mail: 'Send an email', mail_d: 'serviciosoan_fcbog@unal.edu.co',
    map_acad: 'Directions to the campus observatory', map_acad_d: 'Carrera 45 # 26-85, building 413', map_hist: 'Directions to the historic observatory', map_hist_d: 'Casa de Nariño grounds, Carrera 8 and Calle 8',
    address: 'University campus, building 413. Carrera 45 # 26-85, Bogotá.',
    more_title: 'More', install_t: 'Install the app', install_d: 'Open it from your home screen and use it offline.',
    install_btn: 'Install', ios_steps: ['Tap Share in Safari.', 'Choose “Add to Home Screen”.'],
    android_steps: ['Open the browser menu.', 'Choose “Install app” or “Add to Home screen”.'], installed: 'The app is installed on this phone.',
    language: 'Language', lang_name: 'English', other_lang: 'Español', share_app: 'Share the app', website: 'Observatory website',
    saved_talks: 'Saved talks', sources: 'Sources & credits', friends: 'Friends of the Observatory', alumni: 'Alumni', contact: 'Contact', app_t: 'The app',
    about: 'Universidad Nacional de Colombia, Faculty of Science, Bogotá.', motto: 'Feet on the Earth, eyes on the stars.', data_from: d => `Content updated on ${d}.`,
    sky_credit: 'Star positions: Hipparcos catalogue, via d3-celestial (Olaf Frohn).',
    open_web: 'Open on the website', share: 'Share', sections: 'Sections', filter_all: 'All', search_in: 'Search here',
    talks_cta: 'Open the talk library', talks_cta_d: n => `${n} talks you can search by title, year and guest.`,
    copied: 'Link copied', share_text: 'National Astronomical Observatory of Colombia app', load_err: 'The content could not load. Check your connection and try again.', retry: 'Try again',
    sr_pages: 'Page', sr_talk: 'Talk', sr_event: 'Meeting', suggestions: ['Black holes', 'Moon', 'Visits', 'Passport', 'Cúmulo', 'Thesis', 'Telescope', 'Sun'],
    locale: 'en-GB', months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    pp_lead: 'Twelve Thursdays, twelve stamps. Every talk you attend in the OAN auditorium is stamped in your passport, and those with the most stamps win books, postcards and guided visits to the Observatory.',
    pp_week: 'This week’s check-in', rem_all: 'Add all to my calendar', rem_all_d: 'With alerts one day and two hours before each talk.', rem_one: n => `Remind me of talk ${n}`, rem_done: 'Open the file to add the talk to your calendar.', rem_done_all: 'Open the file to add the talks to your calendar.', rem_next: 'Remind me', next_full: 'Next full Moon', next_new: 'Next new Moon', ev_title: n => `Thursdays under the Stars: talk ${n}`, ev_desc: 'Talk at the National Astronomical Observatory. Scan the talk’s QR code to stamp your Star Passport.', ev_place: 'Auditorio del Observatorio Astronómico Nacional, edificio 413, Universidad Nacional de Colombia, Bogotá', pp_cal: t => `Season ${t} calendar`, pp_cal_d: 'All talks are on Thursdays at 6:30 p.m. in the OAN auditorium.', pp_next_line: (f, n, k) => `Next talk (${n} of ${k}): ${f}.`, pp_week_none: 'The check-in form and its QR code appear here in the week of each talk.', pp_next: 'Next talk', pp_first: 'First talk', pp_open_form: 'Open the form', pp_qr: 'Scan the code at the talk and enter your name, email and the secret word.', pp_talk: n => `Talk ${n}`,
    pp_mine: 'My passport', pp_mine_d: 'Enter the email you used when you scanned the QR code at the talks.', pp_email: 'name@email.com', pp_see: 'See my stamps', pp_demo: 'See a sample passport',
    pp_privacy: 'Your email is not sent anywhere: it becomes a code on your phone.', pp_bad: 'Enter the full email, for example name@email.com.',
    pp_looking: 'Looking for your passport…', pp_notfound: 'We found no stamps for that email. Check that it is the one you used to scan the code. If you went to your first talk recently, your stamp will appear in the next update.',
    pp_neterr: 'The passport data could not load. Check your connection and try again.', pp_nocrypto: 'This browser did not allow the passport lookup. Update it or try another one.',
    pp_print: 'Print or save as PDF', pp_photo: 'Add my photo', pp_photo2: 'Change my photo', pp_nophoto: 'Remove the photo', pp_photo_note: 'Your photo is kept only on this phone: it is never uploaded.', pp_other: 'Look up another email', pp_example: 'This is a sample passport.',
    pp_updated: d => `Data as of ${d}. If you attended a talk recently and your stamp is missing, check again later.`,
    pp_how: 'How to stamp your passport', pp_steps: [['Come on Thursday at 6:30 p.m.', 'To the auditorium of the National Astronomical Observatory.'], ['Scan the talk’s QR code.', 'We show it during the talk, together with the night’s secret word.'], ['Enter your name, your email and the word.', 'Always use the same email: it adds up your stamps and lets you check your passport.']],
    pp_levels: 'Levels', pp_levels_d: 'Your level depends on how many stamps you have at the end of the season.', pp_range: (a, b) => `${a} to ${b} stamps`,
    pp_extra: 'Extra points: sharing a photo of the event on social media adds +1 to the season ranking.',
    pp_prizes: 'Prizes', pp_prize_list: ['Astronomy books', 'Observatory postcards', 'Guided visits to the Observatory', 'And other surprises'],
    pp_prizes_d: 'They are handed out at the last talk to the top of the ranking and in a final raffle. Anyone with at least 6 stamps enters the raffle, and each stamp is a ticket: even if you join mid-season, you have a chance.',
    pp_faq: 'Frequently asked questions', pp_faqs: [['Do I need to sign up first?', 'No. Your passport is created the first time you scan the code at a talk.'], ['How do I know how many stamps I have?', 'Enter your email under “My passport”. Your stamps appear shortly after each talk.'], ['What if there is no signal in the auditorium?', 'Find the Observatory team at the end of the talk: we will have a paper sheet to register you.'], ['Do talks I watch on YouTube count?', 'Stamps are for in-person attendance, but the streams remain open to everyone.'], ['What do you do with my data?', 'We use your name and email only to count your attendance and to let you know if you win. Your passport page shows only your first name and your stamps; your email is never published. By registering you authorise this use of your data.']],
    pp_lang_note: 'The passport book itself is in Spanish.'
  }
};

/* ---------- páginas y áreas ---------- */
const PAGES = {
  // Cada página tiene una imagen propia, distinta de las que ya aparecen dentro de su contenido.
  profesores: { img: 'galaxy-m74', g: 'conoce' }, academia: { img: 'abell2744', g: 'ciencia' }, investigacion: { img: 'cosmic-cliffs', g: 'ciencia' },
  egresados: { img: 'deep-field', g: 'ciencia' }, laboratorios: { img: 'sede-academica', g: 'observa' }, instrumentos: { img: 'campus', g: 'observa' },
  servicios: { img: 'sede-historica', g: 'observa' }, patrimonio: { img: 'observatory-garden', g: 'historia' },
  divulgacion: { img: 'solar', g: 'divulga' }, jueves: { img: 'rho-ophiuchi', g: 'divulga' }, espectra: { img: 'pillars', g: 'divulga' },
  medios: { img: 'domo-planetario', g: 'divulga' }, isleia: { img: 'isleia-blue', g: 'divulga' },
  eventos: { img: 'historic', g: 'comunidad' }, amigos: { img: 'observatory-archive', g: 'comunidad' }, fuentes: { img: '', g: 'comunidad' }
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
  play: '<path d="M8 5.5v13l11-6.5z"/>',
  phone: '<path d="M5 3.5h3.5l1.7 4.3-2.2 1.4a11 11 0 0 0 6.8 6.8l1.4-2.2 4.3 1.7V19a1.5 1.5 0 0 1-1.6 1.5A16 16 0 0 1 3.5 5.1 1.5 1.5 0 0 1 5 3.5z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5l8.5 7 8.5-7"/>', map: '<path d="M9 4L3.5 6v14L9 18l6 2 5.5-2V4L15 6z"/><path d="M9 4v14M15 6v14"/>',
  tower: '<path d="M8 21V9l4-4 4 4v12"/><path d="M5 21h14M10.5 21v-4h3v4"/>', cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  share: '<path d="M12 3v12M7.5 7.5L12 3l4.5 4.5"/><path d="M5 12v8h14v-8"/>', globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3z"/>',
  chev: '<path d="M9 5l7 7-7 7"/>', ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>', down: '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 20h14"/>',
  eye: '<path d="M12 4a8 8 0 1 0 8 8 6 6 0 0 1-8-8z"/>',
  sound: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>', bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>', sunrise: '<path d="M3 18h18M6.5 18a5.5 5.5 0 0 1 11 0M12 9V3M9 6l3-3 3 3"/>', sunset: '<path d="M3 18h18M6.5 18a5.5 5.5 0 0 1 11 0M12 3v6M9 6l3 3 3-3"/>',
  lang: '<path d="M4 5h9M8.5 3v2c0 4-2 7-5 8.5M6 9c1 2.4 3.2 4 6 4.6"/><path d="M12.5 21l4-10 4 10M14 17.5h5"/>', heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
  cap: '<path d="M2.5 9.5L12 5l9.5 4.5L12 14z"/><path d="M6.5 11.6V16c1.6 1.5 3.5 2.2 5.5 2.2s3.9-.7 5.5-2.2v-4.4"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6v.2"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
  insta: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/>', yt: '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.3l5 2.7-5 2.7z"/>'
};
const ic = (k, cls = '') => `<svg viewBox="0 0 24 24"${cls ? ` class="${cls}"` : ''} aria-hidden="true">${ICONS[k] || ''}</svg>`;
const img = n => `img/${n}.webp`;
const logo = (cls, w = 150) => `<picture><source media="(prefers-color-scheme: dark)" srcset="../assets/logo-oan-fondo-oscuro.png"><img class="${cls}" src="../assets/logo-oan.png" alt="Observatorio Astronómico Nacional de Colombia" width="${w}"></picture>`;
const tabImg = (src, alt = '') => `<figure class="tab-img"><img src="${src}" alt="${esc(alt)}"></figure>`;
const kind = slug => 'k-' + (PAGES[slug]?.g || 'observa');

/* ---------- estado ---------- */
let lang = store.get('lang', 'es');
let night = store.get('noche', false);
function applyNight() {
  document.documentElement.classList.toggle('night', night);
  document.querySelectorAll('meta[name="theme-color"]').forEach(m => m.setAttribute('content', night ? '#000000' : (m.media.includes('dark') ? '#000000' : '#f1f4f6')));
  const b = document.getElementById('nightBtn'); if (b) { b.setAttribute('aria-pressed', String(night)); b.setAttribute('aria-label', T[lang].night_label); }
}
function toggleNight() { night = !night; store.set('noche', night); snd.interruptor(night); applyNight(); toast(night ? t('night_on') : t('night_off')); if (location.hash === '#/mas') more(); }
applyNight();

/* ---------- sonidos ----------
   Sintetizados con Web Audio: no hay archivos que descargar y funcionan sin conexión. */
let sonido = store.get('sonido', true);
const snd = (() => {
  let ctx = null, ruido = null;
  const ac = () => {
    if (!sonido) return null;
    try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  };
  const tono = (c, f, t0, dur, vol, tipo = 'sine', f2) => {
    const o = c.createOscillator(), g = c.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(c.destination); o.start(t0); o.stop(t0 + dur + 0.02);
  };
  const soplo = (c, t0, dur, vol, desde, hasta, q = 0.9) => {
    if (!ruido) { ruido = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    n.buffer = ruido; f.type = 'bandpass'; f.Q.value = q;
    f.frequency.setValueAtTime(desde, t0); f.frequency.exponentialRampToValueAtTime(hasta, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(vol, t0 + dur * 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    n.connect(f).connect(g).connect(c.destination); n.start(t0, Math.random() * 0.5); n.stop(t0 + dur + 0.02);
  };
  return {
    // toque suave al elegir una opción
    tap() { const c = ac(); if (c) tono(c, 1320, c.currentTime, 0.05, 0.05, 'sine', 880); },
    // pestaña del menú inferior: dos notas cortas, como un reloj de péndulo pequeño
    tab() { const c = ac(); if (!c) return; const t0 = c.currentTime; tono(c, 988, t0, 0.07, 0.05, 'triangle'); tono(c, 1480, t0 + 0.045, 0.09, 0.035, 'triangle'); },
    // hoja de papel que se pasa
    hoja(lenta) { const c = ac(); if (!c) return; const t0 = c.currentTime, d = lenta ? 1.3 : 0.55; soplo(c, t0, d, 0.13, 1800, 5200, 0.7); soplo(c, t0 + d * 0.7, 0.12, 0.08, 3000, 1400, 1.4); },
    // sello del pasaporte o confirmación: campanita de observatorio
    campana() { const c = ac(); if (!c) return; const t0 = c.currentTime; [784, 1175, 1568].forEach((f, i) => tono(c, f, t0 + i * 0.09, 0.9, 0.05 - i * 0.012)); },
    // interruptor (modo nocturno, idioma)
    interruptor(on) { const c = ac(); if (!c) return; const t0 = c.currentTime; tono(c, on ? 520 : 780, t0, 0.06, 0.06, 'square', on ? 780 : 520); },
    // estrella marcada o desmarcada
    estrella(on) { const c = ac(); if (!c) return; const t0 = c.currentTime; on ? (tono(c, 1568, t0, 0.18, 0.05), tono(c, 2093, t0 + 0.06, 0.25, 0.04)) : tono(c, 880, t0, 0.12, 0.04, 'sine', 660); },
    // aviso de error
    error() { const c = ac(); if (!c) return; const t0 = c.currentTime; tono(c, 330, t0, 0.14, 0.05, 'triangle'); tono(c, 262, t0 + 0.12, 0.2, 0.05, 'triangle'); },
  };
})();
function toggleSound() { sonido = !sonido; store.set('sonido', sonido); if (sonido) snd.campana(); toast(sonido ? t('sound_on') : t('sound_off')); if (location.hash === '#/mas') more(); }
// Un solo oyente decide qué sonido lleva cada toque; las acciones con sonido propio se marcan con data-snd.
document.addEventListener('click', e => {
  const el = e.target.closest('a, button, select, summary, [role="button"]'); if (!el || el.disabled) return;
  if (el.matches('.pl-sig, .pl-ant')) return snd.hoja(!!el.closest('.pp-book.demo'));
  if (el.closest('[data-snd]') || el.matches('[data-fav], [data-rem], #remAll, #nightBtn, #nightItem, #langBtn, #langItem, #soundItem')) return;
  if (el.closest('#tabbar')) return snd.tab();
  snd.tap();
}, true);

let DATA = null, SKY = null, INDEX = null, deferredInstall = null;
const t = k => T[lang][k];
const favs = new Set(store.get('favs', []));

async function getJSON(url, opts) {
  try { const r = await fetch(url, opts); if (!r.ok) throw new Error(r.status); return await r.json(); }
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
const vid = k => `<a class="vid" href="${esc(k.url)}" target="_blank" rel="noopener"><div class="th"><img src="${esc(k.thumb)}" alt="" loading="lazy"><i>${ic('play')}</i>${k.duration ? `<em>${esc(k.duration)}</em>` : ''}</div><h3>${esc(k.title)}</h3><p>${esc(k.who)}</p></a>`;
function talkRow(k) {
  const on = favs.has(k.id);
  return `<li><div class="r">${dateCol(k.date)}<a href="${esc(k.url)}" target="_blank" rel="noopener"><div class="t">${esc(k.title)}</div><div class="s">${esc(k.who)}${k.duration ? `. ${esc(k.duration)}` : ''}</div></a><button class="star${on ? ' on' : ''}" data-fav="${esc(k.id)}" aria-pressed="${on}" aria-label="${esc(t('save'))}">${ic('star')}</button></div></li>`;
}
function eventRow(e) {
  const m = e.date.match(/(\d{4})-(\d{2})-(\d{2})/);
  const where = e.date.split(' · ').slice(1).join(', ');
  return `<li><a href="#/p/eventos/s1?q=${encodeURIComponent(e.title.slice(0, 30))}">${m ? dateCol(m[0]) : '<span class="date"></span>'}<div><div class="t">${esc(e.title)}</div><div class="s">${esc([where, e.role].filter(Boolean).join('. '))}</div></div>${ic('chev', 'go')}</a></li>`;
}
function pageRow(slug) {
  const p = DATA.pages[slug]; if (!p) return '';
  return `<li class="${kind(slug)}"><a href="#/p/${slug}"><span class="th">${PAGES[slug].img ? `<img src="${img(PAGES[slug].img)}" alt="" loading="lazy">` : ''}</span><div><div class="t">${esc(p.title)}</div><div class="s">${esc(p.intro)}</div></div>${ic('chev', 'go')}</a></li>`;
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
function nextPhase(target) {
  // primer día (hora local de Bogotá) en que la fracción del ciclo cruza el objetivo: 0,5 = llena, 0 = nueva
  const now = Date.now();
  for (let h = 1; h < 24 * 31; h++) {
    const a = moonPhase(new Date(now + (h - 1) * 36e5)).frac, b = moonPhase(new Date(now + h * 36e5)).frac;
    if ((target === 0 && b < a) || (target > 0 && a < target && b >= target)) return new Date(now + h * 36e5);
  }
  return null;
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
    const d = getDate(), L = lst(d), cx = W / 2, cyy = W / 2, R = W / 2 - 28;
    const P = (ra, dec) => { const [alt, az] = altAz(ra, dec, L); if (alt < -1) return null; const r = R * (90 - alt) / 90, a = az * RAD; return [cx - r * Math.sin(a), cyy - r * Math.cos(a), alt]; };
    ctx.clearRect(0, 0, W, W);
    const glow = ctx.createRadialGradient(cx, cyy, R * .1, cx, cyy, R);
    glow.addColorStop(0, 'rgba(255,255,255,.06)'); glow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cyy, R, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.lineWidth = 1; ctx.setLineDash([2, 5]);
    for (const a of [30, 60]) { ctx.beginPath(); ctx.arc(cx, cyy, R * (90 - a) / 90, 0, 7); ctx.stroke(); }
    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(cx, cyy, R, 0, 7); ctx.stroke();
    ctx.lineWidth = 1.2;
    for (let a = 0; a < 360; a += 10) { const q = a * RAD, l = a % 90 === 0 ? 10 : 4; ctx.beginPath(); ctx.moveTo(cx - R * Math.sin(q), cyy - R * Math.cos(q)); ctx.lineTo(cx - (R + l) * Math.sin(q), cyy - (R + l) * Math.cos(q)); ctx.stroke(); }
    ctx.fillStyle = '#fff'; ctx.font = '800 14px "Ancizar Sans", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    [[0, t('north')], [90, t('east')], [180, t('south')], [270, t('west')]].forEach(([a, s]) => { const q = a * RAD; ctx.fillText(s, cx - (R + 19) * Math.sin(q), cyy - (R + 19) * Math.cos(q)); });
    ctx.strokeStyle = 'rgba(190,212,250,.55)'; ctx.lineWidth = 1;
    for (const segs of Object.values(SKY.lines)) for (const seg of segs) {
      ctx.beginPath(); let pen = false;
      for (const [ra, dec] of seg) { const p = P(ra, dec); if (!p) { pen = false; continue; } pen ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); pen = true; }
      ctx.stroke();
    }
    for (const [ra, dec, mag] of SKY.stars) {
      const p = P(ra, dec); if (!p || p[2] < 0) continue;
      const r = Math.max(.5, 3.1 - mag * .58);
            ctx.fillStyle = `rgba(255,255,255,${Math.min(1, 1.25 - mag * .16)})`; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 7); ctx.fill();
    }
    ctx.font = '400 11px "Ancizar Sans", sans-serif'; ctx.fillStyle = 'rgba(214,228,252,.9)';
    for (const id of SHOW_CONST) { const n = SKY.names[id]; if (!n) continue; const p = P(n.p[0], n.p[1]); if (p && p[2] > 8) ctx.fillText(n[lang] || n.es, p[0], p[1] + 14); }
    const sun = P(...sunPos(d)), moon = P(...moonPos(d));
    ctx.font = '700 12px "Ancizar Sans", sans-serif';
    if (moon && moon[2] > 0) { const g = ctx.createRadialGradient(moon[0], moon[1], 2, moon[0], moon[1], 22); g.addColorStop(0, 'rgba(233,167,60,.5)'); g.addColorStop(1, 'rgba(233,167,60,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(moon[0], moon[1], 22, 0, 7); ctx.fill(); ctx.fillStyle = '#e9a73c'; ctx.beginPath(); ctx.arc(moon[0], moon[1], 7, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillText(t('moon'), moon[0], moon[1] - 19); }
    const day = !!(sun && sun[2] > 0);
    if (day) { const g = ctx.createRadialGradient(sun[0], sun[1], 2, sun[0], sun[1], 30); g.addColorStop(0, 'rgba(233,167,60,.7)'); g.addColorStop(1, 'rgba(233,167,60,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sun[0], sun[1], 30, 0, 7); ctx.fill(); ctx.fillStyle = '#e9a73c'; ctx.beginPath(); ctx.arc(sun[0], sun[1], 9, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillText(t('sun'), sun[0], sun[1] - 22); }
    return day;
  };
}

/* ---------- vistas ---------- */
const view = $('#view');
function setTop({ title = '', sub = false, tab = '', k = '' }) {
  $('#topbar').classList.toggle('sub', sub);
  view.className = k;
  $('#topTitle').textContent = title; $('#back').hidden = !sub;
  $$('#tabbar a').forEach(a => { const on = a.dataset.tab === tab; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  $$('[data-t]').forEach(el => { el.textContent = t(el.dataset.t); });
  $('#brandSub').textContent = t('brand'); $('.brand').setAttribute('aria-label', t('home'));
  $('#langBtn').textContent = t('lang_btn'); $('#langBtn').setAttribute('aria-label', t('lang_label'));
  $('#nightBtn').setAttribute('aria-label', t('night_label')); $('#nightBtn').setAttribute('aria-pressed', String(night));
  $('#back').setAttribute('aria-label', t('back')); $('#searchBtn').setAttribute('aria-label', t('search_ph'));
  $('#searchInput').placeholder = t('search_ph'); $('#searchInput').setAttribute('aria-label', t('search_ph')); $('#searchClose').textContent = t('close');
}
const stampsHTML = (ns, cls = '') => window.Pasaporte ? ns.map((n, i) => `<span style="${cls ? '' : `left:${[0, 46, 14][i]}px;top:${[0, 26, 58][i]}px;`}transform:rotate(${Pasaporte.giro(n)}deg);display:block;${cls ? '' : 'position:absolute'}">${Pasaporte.selloSVG(n, ['#2a0b3d', '#4b3a99', '#b8322b'][i % 3])}</span>`).join('') : '';

function todayHTML() {
  const m = moonPhase(), sv = sunEvents();
  return `<header><h2 class="d3">${t('today')(placeName())}</h2></header>
    <div class="today">
      <div class="wide moon">${moonGlyph(m.frac, 44)}<div><small>${t('illum')(Math.round(m.illum * 100))}</small><b>${esc(m.name)}</b></div></div>
      ${(() => { const f = nextPhase(.5), n = nextPhase(0), o = { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'America/Bogota' };
        return `<div class="rise"><small>${t('next_full')}</small><b>${f ? f.toLocaleDateString(t('locale'), o) : ''}</b></div><div class="set"><small>${t('next_new')}</small><b>${n ? n.toLocaleDateString(t('locale'), o) : ''}</b></div>`; })()}
      <div class="rise"><small>${t('sunrise')}</small><b>${sv.rise ? fmtTime(sv.rise) : ''}</b></div>
      <div class="set"><small>${t('sunset')}</small><b>${sv.set ? fmtTime(sv.set) : ''}</b></div>
      <a class="wide thu" href="#/pasaporte" style="display:block"><small>${t('talks_when')}</small><b>${t('talks_when_d')}</b><small id="nextTalk">${t('talks_where')}</small></a>
    </div>`;
}
function home() {
  setTop({ tab: 'home' });
  document.title = 'OAN';
  const area = (slug, big) => { const p = DATA.pages[slug]; return p ? `<a class="area ${kind(slug)}${big ? ' big' : ''}" href="#/p/${slug}"><img src="${img(PAGES[slug].img)}" alt="" loading="lazy"><h3>${esc(p.title)}</h3><p>${esc(p.intro)}</p></a>` : ''; };
  view.innerHTML = `
  ${tabImg(img('deep-field'))}
  <section class="hero">
    <h1 class="d1">${t('h1')}</h1>
    <p class="lead">${t('lead')}</p>
    <div class="actions"><a class="btn" href="#/visitar">${ic('pin')}${t('plan')}</a><a class="btn line" href="#/pasaporte">${ic('star')}${t('pass_btn')}</a></div>
  </section>
  <section class="part"><header><h2 class="d3">${t('sky_title')}</h2></header>
    <label class="field place">${ic('pin')}<span class="sr-only">${t('sky_place')}</span><select id="skyPlace" aria-label="${esc(t('sky_place'))}">${PLACES.map((p, i) => `<option value="${i}"${i === PLACE ? ' selected' : ''}>${esc(p[0])}</option>`).join('')}</select></label>
    <div class="planis"><canvas role="img" aria-label="${esc(t('sky_label'))}"></canvas>
      <div class="cap"><div><p id="skyTitle">${t('sky_now')(placeName())}</p><strong id="skyTime"></strong></div><button class="now" id="skyNow" aria-pressed="false" hidden>${t('now')}</button></div>
      <input type="range" id="skyHour" min="-12" max="12" step="0.25" value="0" aria-label="${esc(t('sky_hint'))}">
      <div class="scale"><span>−12 h</span><span>${t('sky_hint')}</span><span>+12 h</span></div>
      <p class="note" id="skyDay" hidden>${t('sky_day')}</p></div>
  </section>
  <section class="part" id="today">${todayHTML()}</section>
  <section class="part"><a class="pass-promo" href="#/pasaporte"><div><h2>${t('promo_t')}</h2><p>${t('promo_d')}</p><span class="go">${t('promo_go')}${ic('chev')}</span></div><div class="stamps">${stampsHTML([3, 7, 12])}</div></a></section>
  <section class="part"><header><h2 class="d3">${t('latest')}</h2><a href="#/charlas">${t('all')}</a></header>
    <div class="hscroll">${DATA.talks.slice(0, 8).map(vid).join('')}</div></section>
  <section class="part"><header><h2 class="d3">${t('sites')}</h2></header>
    <div class="hscroll">
      <a class="site" href="#/p/patrimonio"><img src="${img('historic')}" alt="" loading="lazy"><h3>${t('hist')}</h3><p>${t('hist_d')}</p></a>
      <a class="site" href="#/p/laboratorios"><img src="${img('sede-academica')}" alt="" loading="lazy"><h3>${t('acad')}</h3><p>${t('acad_d')}</p></a>
      <a class="site" href="#/p/servicios/domo"><img src="${img('domo-planetario')}" alt="" loading="lazy"><h3>${t('domo')}</h3><p>${t('domo_d')}</p></a>
    </div></section>
  <section class="part"><header><h2 class="d3">${t('areas')}</h2><a href="#/indice">${t('all')}</a></header>
    <div class="areas">${area('investigacion', true)}${area('profesores')}${area('academia')}${area('divulgacion')}${area('espectra')}${area('patrimonio', true)}</div></section>
  <section class="part"><header><h2 class="d3">${t('events')}</h2><a href="#/p/eventos">${t('all')}</a></header>
    <ul class="rows">${DATA.events.slice(0, 3).map(eventRow).join('')}</ul></section>
  <footer class="colophon">${logo('logo-foot', 130)}<p>${t('about')}</p><p>${t('motto')}</p></footer>`;
  mountSky();
  nextTalkLine();
}

async function mountSky() {
  const canvas = $('.planis canvas'); if (!canvas) return;
  try { SKY ||= await getJSON('data/cielo.json'); } catch { canvas.closest('.part').hidden = true; return; }
  if (!document.body.contains(canvas)) return;
  let offset = 0, raf = 0;
  const when = () => new Date(Date.now() + offset * 36e5);
  const draw = planisphere(canvas, when);
  const update = () => {
    if (!document.body.contains(canvas)) return;
    const day = draw();
    $('#skyTime').textContent = fmtTime(when());
    $('#skyTitle').textContent = offset ? t('sky_at')(placeName()) : t('sky_now')(placeName());
    $('#skyNow').hidden = offset === 0;
    $('#skyDay').hidden = !day;
  };
  $('#skyHour').addEventListener('input', e => { offset = +e.target.value; cancelAnimationFrame(raf); raf = requestAnimationFrame(update); });
  $('#skyNow').onclick = () => { offset = 0; $('#skyHour').value = 0; update(); };
  $('#skyPlace').onchange = e => { setPlace(+e.target.value); update(); $('#today').innerHTML = todayHTML(); nextTalkLine(); };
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
  view.innerHTML = `${tabImg(img('tierra-espectra'))}<section class="hero" style="padding-bottom:10px"><h1 class="d1">${t('explore_title')}</h1><p class="lead">${t('explore_lead')}</p>
    <div class="actions"><a class="btn" href="#/visitar">${ic('pin')}${t('visit')}</a><a class="btn line" href="#/pasaporte">${ic('star')}${t('tab_pass')}</a><a class="btn line" href="#/charlas">${t('tab_talks')}</a></div></section>
  ${Object.entries(T[lang].groups).filter(([g]) => groups[g]).map(([g, name]) => `<section class="group k-${g}"><h2>${esc(name)}</h2><ul class="rows">${groups[g].map(pageRow).join('')}</ul></section>`).join('')}
  <section class="group k-observa"><h2>${t('facsat')}</h2><ul class="rows"><li><a href="${SITE}facsat2.html" target="_blank" rel="noopener"><span class="th"></span><div><div class="t">${t('facsat')}</div><div class="s">${t('facsat_d')}</div></div><span class="ext">${t('web_badge')}</span></a></li></ul></section>`;
}

function page(slug, sec, query) {
  const p = DATA.pages[slug];
  if (!p) return home();
  const cfg = PAGES[slug] || {};
  setTop({ sub: true, title: p.title, tab: slug === 'jueves' ? 'talks' : 'explore', k: kind(slug) });
  document.title = p.title + ' | OAN';
  const sections = p.sections.map(s => {
    let html = s.html;
    if (slug === 'jueves' && s.id === 'biblioteca') html = `<a class="feat" href="#/charlas"><div class="th"><img src="${esc(DATA.talks[0]?.thumb || img('rho-ophiuchi'))}" alt=""><i>${ic('play')}</i></div><div class="tx"><div class="t">${t('talks_cta')}</div><p class="s">${t('talks_cta_d')(DATA.talks.length)}</p></div></a>`;
    if (slug === 'jueves' && s.id === 'pasaporte-estelar') html = `<a class="pass-promo" href="#/pasaporte"><div><h2>${t('promo_t')}</h2><p>${t('promo_d')}</p><span class="go">${t('promo_go')}${ic('chev')}</span></div><div class="stamps">${stampsHTML([1, 5, 9])}</div></a>`;
    return `<section class="psec" id="sec-${esc(s.id)}" data-sec="${esc(s.id)}">${s.title ? `<h2 class="d3">${esc(s.title)}</h2>` : ''}<div class="rich">${html}</div></section>`;
  }).join('');
  const titled = p.sections.filter(s => s.title);
  view.innerHTML = `<header class="p-hero">${cfg.img ? `<img src="${img(cfg.img)}" alt="">` : ''}<span class="tag">${esc(T[lang].groups[cfg.g] || '')}</span><h1 class="d2">${esc(p.h1 || p.title)}</h1>${p.intro ? `<p class="lead">${esc(p.intro)}</p>` : ''}</header>
  ${titled.length > 1 ? `<nav class="p-nav" aria-label="${esc(t('sections'))}">${titled.map(s => `<button data-go="${esc(s.id)}">${esc(s.title.length > 30 ? s.title.slice(0, 28) + '…' : s.title)}</button>`).join('')}</nav>` : ''}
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
  if (FILTERS[slug]) addFilter(slug, query);
  if (sec) requestAnimationFrame(() => { const el = $('#sec-' + CSS.escape(sec)) || document.getElementById(sec); if (el) scrollTo(0, el.getBoundingClientRect().top + scrollY - 120); });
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
  setTop({ tab: 'talks', title: t('tab_talks'), k: 'k-divulga' });
  document.title = t('tab_talks') + ' | OAN';
  const years = [...new Set(DATA.talks.map(k => k.year).filter(Boolean))];
  const f = DATA.talks[0];
  view.innerHTML = `${tabImg(img('rho-ophiuchi'))}<section class="hero" style="padding-bottom:12px"><h1 class="d1">${t('talks_title')}</h1><p class="lead">${t('talks_lead')}</p></section>
  ${f ? `<section class="part" style="margin-top:14px"><header><h2 class="d3">${t('newest')}</h2></header><a class="feat" href="${esc(f.url)}" target="_blank" rel="noopener"><div class="th"><img src="${esc(f.thumb)}" alt=""><i>${ic('play')}</i></div><div class="tx"><div class="t">${esc(f.title)}</div><p class="s">${esc(f.who)}</p><div class="meta"><span>${esc(fmtDate(f.date, true))}</span><span>${esc(f.duration)}</span><span>${t('watch')}</span></div></div></a></section>` : ''}
  <section class="part"><header><h2 class="d3">${t('all_t')}</h2></header>
    <label class="field">${ic('search')}<input type="search" id="tq" placeholder="${esc(t('talks_search'))}" aria-label="${esc(t('talks_search'))}" value="${esc(talkState.q)}"></label>
    <div class="seg"><button data-y="">${t('all_t')}</button><button data-y="fav">★ ${t('saved')}</button>${years.map(y => `<button data-y="${y}">${y}</button>`).join('')}</div>
    <span class="count" id="tcount" role="status"></span>
    <ul class="rows" id="tlist"></ul></section>
  <div class="foot-actions"><a class="btn line" href="https://www.youtube.com/@astronomiaoan" target="_blank" rel="noopener">${ic('yt')}${t('channel')}</a><a class="btn line" href="https://www.youtube.com/@astronomiaoan/streams" target="_blank" rel="noopener">${t('streams')}</a></div>`;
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
    const id = b.dataset.fav; favs.has(id) ? favs.delete(id) : favs.add(id); snd.estrella(favs.has(id)); store.set('favs', [...favs]);
    toast(favs.has(id) ? t('saved_t') : t('unsaved_t')); render();
  });
  render();
}

function visit() {
  const p = DATA.pages.servicios;
  setTop({ sub: true, title: t('visit'), tab: '', k: 'k-observa' });
  document.title = t('visit') + ' | OAN';
  const tmp = document.createElement('div'); tmp.innerHTML = p.sections.find(s => s.id === 'visitas')?.html || '';
  const form = [...tmp.querySelectorAll('a[href^="http"]')].find(a => /solicit|request|disponib|availab/i.test(a.textContent))?.href || pageUrl('servicios');
  const maps = q => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
  const row = (href, icon, b, s, ext = true, cls = 'do') => `<a class="${cls}" href="${esc(href)}"${ext ? ' target="_blank" rel="noopener"' : ''}>${ic(icon)}<span><b>${b}</b><span>${s}</span></span>${ic(ext ? 'ext' : 'chev', 'go')}</a>`;
  view.innerHTML = `<header class="p-hero"><img src="${img(PAGES.servicios.img)}" alt=""><span class="tag">${esc(T[lang].groups.observa)}</span><h1 class="d2">${esc(p.h1)}</h1><p class="lead">${t('visit_lead')}</p></header>
  <section class="part" style="margin-top:20px">
    ${row(form, 'cal', t('request'), t('request_d'), true, 'do main')}
    ${row('tel:+576013165000,11021', 'phone', t('call'), t('call_d'), false)}
    ${row('mailto:serviciosoan_fcbog@unal.edu.co', 'mail', t('mail'), t('mail_d'), false)}
    ${row(maps('Observatorio Astronómico Nacional, Edificio 413, Universidad Nacional de Colombia, Bogotá'), 'map', t('map_acad'), t('map_acad_d'))}
    ${row(maps('Observatorio Astronómico Nacional, Casa de Nariño, Carrera 8 con Calle 8, La Candelaria, Bogotá'), 'tower', t('map_hist'), t('map_hist_d'))}
  </section>
  ${p.sections.map(s => `<section class="psec" id="sec-${esc(s.id)}">${s.title ? `<h2 class="d3">${esc(s.title)}</h2>` : ''}<div class="rich">${s.html}</div></section>`).join('')}
  <section class="part"><header><h2 class="d3">${t('sites')}</h2></header><ul class="rows">${['laboratorios', 'instrumentos', 'patrimonio'].map(pageRow).join('')}</ul></section>`;
}

/* ---------- Pasaporte Estelar ---------- */
const PP = window.Pasaporte;
function ppHora(h) { if (!h) return ''; const [hh, mm = '00'] = h.split(':'); return new Date(2000, 0, 1, +hh, +mm).toLocaleTimeString(t('locale'), { hour: 'numeric', minute: '2-digit' }); }
function ppFecha(iso) { const [y, m, d] = iso.split('-'); return new Date(+y, +m - 1, +d).toLocaleDateString(t('locale'), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); }
// Datos de la temporada (hoja de Google del pasaporte), compartidos por Inicio y Pasaporte
let SEASON = null;
function season() { if (!window.PASAPORTE_SCRIPT) return Promise.resolve(null); return SEASON ||= getJSON(window.PASAPORTE_SCRIPT).catch(() => { SEASON = null; return null; }); }
const realName = v => v && !/^(conferencia|conferencista)\s*\d+$/i.test(String(v).trim()) ? String(v).trim() : '';
const isoHoy = () => { const d = new Date(Date.now() - 5 * 36e5); return d.toISOString().slice(0, 10); };
const nextTalk = d => (d && d.charlas || []).find(c => c.fecha >= isoHoy());
async function nextTalkLine() {
  const el = $('#nextTalk'); if (!el) return;
  const d = await season(), c = nextTalk(d);
  if (!c || !document.body.contains(el)) return;
  el.textContent = t('pp_next_line')(ppFecha(c.fecha), c.n, d.charlas.length);
  const thu = el.closest('.thu');
  if (thu && !thu.nextElementSibling?.classList.contains('remind')) {
    thu.insertAdjacentHTML('afterend', `<button class="wide remind">${ic('bell')}${t('rem_one')(c.n)}</button>`);
    thu.nextElementSibling.onclick = () => remindTalk(c, d);
  }
}
/* ---------- recordatorios de las charlas ---------- */
const isAndroid = /android/i.test(navigator.userAgent);
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function talkTimes(c, d) {
  const h = (d && d.semana && d.semana.horaInicio) || '18:30', f = (d && d.semana && d.semana.horaFin) || '20:00';
  const toUTC = (iso, hm) => { const [y, m, dd] = iso.split('-').map(Number), [H, M] = hm.split(':').map(Number); return new Date(Date.UTC(y, m - 1, dd, H + 5, M)); }; // Bogotá = UTC−5
  return [toUTC(c.fecha, h), toUTC(c.fecha, f)];
}
const icsDate = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const icsText = v => String(v).replace(/\\/g, '\\\\').replace(/[,;]/g, m => '\\' + m).replace(/\n/g, '\\n');
function talkTitle(c) { const x = realName(c.titulo); return t('ev_title')(c.n) + (x ? ': ' + x : ''); }
function icsFor(list, d) {
  const out = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Observatorio Astronomico Nacional//Jueves bajo las estrellas//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Jueves bajo las estrellas'];
  for (const c of list) {
    const [a, b] = talkTimes(c, d), pon = realName(c.ponente);
    out.push('BEGIN:VEVENT', `UID:oan-${(d && d.temporada) || 'temporada'}-charla-${c.n}@astronomiaoan.co`, `DTSTAMP:${icsDate(new Date())}`, `DTSTART:${icsDate(a)}`, `DTEND:${icsDate(b)}`,
      `SUMMARY:${icsText(talkTitle(c))}`, `LOCATION:${icsText(t('ev_place'))}`, `DESCRIPTION:${icsText((pon ? pon + '. ' : '') + t('ev_desc'))}`, `URL:${SITE}app/#/pasaporte`,
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsText(talkTitle(c))}`, 'TRIGGER:-P1D', 'END:VALARM',
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsText(talkTitle(c))}`, 'TRIGGER:-PT2H', 'END:VALARM', 'END:VEVENT');
  }
  out.push('END:VCALENDAR');
  return out.join('\r\n') + '\r\n';
}
function gcalLink(c, d) {
  const [a, b] = talkTimes(c, d), pon = realName(c.ponente);
  return 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: talkTitle(c), dates: icsDate(a) + '/' + icsDate(b), details: (pon ? pon + '. ' : '') + t('ev_desc') + ' ' + SITE + 'app/#/pasaporte', location: t('ev_place'), ctz: 'America/Bogota' });
}
function saveICS(list, d, name) {
  const text = icsFor(list, d);
  if (isIOS) { location.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(text); return; }
  const url = URL.createObjectURL(new Blob([text], { type: 'text/calendar;charset=utf-8' }));
  const a = document.createElement('a'); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
// Una charla: en Android abre Google Calendar con el evento listo; en iPhone y en computador, el archivo de calendario con sus avisos.
function remindTalk(c, d) {
  if (isAndroid) { open(gcalLink(c, d), '_blank', 'noopener'); return; }
  saveICS([c], d, `charla-${c.n}.ics`); snd.campana(); toast(t('rem_done'));
}
async function ppCalendar() {
  const box = $('#ppCal'); if (!box) return;
  const d = await season(); if (!d || !d.charlas || !d.charlas.length || !document.body.contains(box)) return;
  const hoy = isoHoy();
  box.innerHTML = `<h2>${t('pp_cal')(esc(d.temporada || ''))}</h2><p>${t('pp_cal_d')}</p><ul class="rows">${d.charlas.map(c => {
    // El título va arriba en negrita; si aún no está en la hoja, se muestra «Charla N».
    const titulo = realName(c.titulo) || t('pp_talk')(c.n), ponente = realName(c.ponente);
    const past = c.fecha < hoy;
    return `<li${past ? ' class="past"' : ''}><div class="r">${dateCol(c.fecha)}<div><div class="t">${esc(titulo)}</div><div class="s">${esc(ppFecha(c.fecha))}</div>${ponente ? `<div class="s pp-ponente">${esc(ponente)}</div>` : ''}</div>${past ? '<span></span>' : `<button class="star" data-rem="${c.n}" aria-label="${esc(t('rem_one')(c.n))}">${ic('bell')}</button>`}</div></li>`;
  }).join('')}</ul>`;
  const futuras = d.charlas.filter(c => c.fecha >= hoy);
  if (futuras.length) box.querySelector('p').insertAdjacentHTML('afterend', `<div class="actions"><button class="btn" id="remAll">${ic('bell')}${t('rem_all')}</button></div><p class="pp-msg">${t('rem_all_d')}</p>`);
  $('#remAll')?.addEventListener('click', () => { saveICS(futuras, d, `jueves-bajo-las-estrellas-${d.temporada || ''}.ics`); snd.campana(); toast(t('rem_done_all')); });
  box.addEventListener('click', e => { const b = e.target.closest('[data-rem]'); if (!b) return; const c = d.charlas.find(x => String(x.n) === b.dataset.rem); if (c) remindTalk(c, d); });
  box.hidden = false;
}
function ppQR(text) {
  if (typeof window.qrcode !== 'function') return '';
  const qr = window.qrcode(0, 'M'); qr.addData(text); qr.make();
  const n = qr.getModuleCount(), m = 2; let d = '';
  for (let f = 0; f < n; f++) for (let c = 0; c < n; c++) if (qr.isDark(f, c)) d += `M${c + m} ${f + m}h1v1h-1z`;
  const s = n + m * 2;
  return `<svg viewBox="0 0 ${s} ${s}" role="img" aria-label="QR" shape-rendering="crispEdges"><rect width="${s}" height="${s}" fill="#fff"/><path d="${d}" fill="#140f45"/></svg>`;
}
async function ppWeek() {
  const box = $('#ppWeek'); if (!box || !window.PASAPORTE_SCRIPT) return;
  try {
    const d = await season(), s = d && d.semana;
    if (!s || !s.fecha || !document.body.contains(box)) return;
    const [y, mo, da] = s.fecha.split('-'); const dia = new Date(+y, +mo - 1, +da), hoy = new Date(); hoy.setHours(0, 0, 0, 0);
    const faltan = Math.round((dia - hoy) / 864e5);
    const cuando = ppFecha(s.fecha) + (s.horaInicio ? ', ' + ppHora(s.horaInicio) : '');
    const tit = realName(s.titulo), pon = realName(s.ponente);
    if (!s.formulario || faltan > 6 || faltan < 0) { box.innerHTML = `<p>${s.n === 1 ? t('pp_first') : t('pp_next')}</p><strong>${esc(cuando)}</strong>${tit || pon ? `<p>${esc([tit, pon].filter(Boolean).join('. '))}</p>` : ''}`; return; }
    box.innerHTML = `<strong>${esc(t('pp_talk')(s.n) + (tit ? ': ' + tit : ''))}</strong><p>${esc(cuando)}${pon ? '. ' + esc(pon) : ''}</p>
      <div class="pp-qr">${ppQR(s.formulario)}<p>${t('pp_qr')}</p></div><div class="actions"><a class="btn" href="${esc(s.formulario)}" target="_blank" rel="noopener">${t('pp_open_form')}</a></div>`;
  } catch { /* sin bloque semanal si el script no responde */ }
}
function ppForm(msg = '', err = false) {
  const box = $('#ppMine'); if (!box) return;
  box.innerHTML = `<h2>${t('pp_mine')}</h2><p>${t('pp_mine_d')}</p>
    <form class="pp-form" id="ppForm" novalidate><label class="field">${ic('mail')}<input type="email" id="ppEmail" autocomplete="email" inputmode="email" placeholder="${esc(t('pp_email'))}" aria-label="${esc(t('pp_email'))}"></label>
    <button class="btn" type="submit">${ic('star')}${t('pp_see')}</button><button class="btn line" type="button" id="ppDemo">${t('pp_demo')}</button></form>
    <p class="pp-msg${err ? ' err' : ''}" id="ppMsg" role="status">${esc(msg || t('pp_privacy'))}</p>`;
  $('#ppForm').onsubmit = async e => {
    e.preventDefault(); const v = $('#ppEmail').value;
    if (!PP || !PP.correoValido(v)) { $('#ppMsg').textContent = t('pp_bad'); $('#ppMsg').className = 'pp-msg err'; return; }
    try { const code = await PP.codigoDeCorreo(v); store.set('pase', code); ppLookup(code); }
    catch { $('#ppMsg').textContent = t('pp_nocrypto'); $('#ppMsg').className = 'pp-msg err'; }
  };
  $('#ppDemo').onclick = () => ppBook(PP.DEMO, PP.DEMO.personas.demo, true, 'demo');
}
async function ppLookup(code) {
  const box = $('#ppMine'); if (!box) return;
  box.innerHTML = `<h2>${t('pp_mine')}</h2><p>${t('pp_looking')}</p>`;
  try {
    let datos, persona;
    if (window.PASAPORTE_SCRIPT) {
      const url = window.PASAPORTE_SCRIPT + (window.PASAPORTE_SCRIPT.includes('?') ? '&' : '?') + 'p=' + encodeURIComponent(code);
      const r = await fetch(url); if (!r.ok) throw 0; datos = await r.json(); if (!datos || datos.ok === false) throw 0; persona = datos.persona || null;
    } else { datos = await getJSON('../pasaporte/temporada.json', { cache: 'no-cache' }); persona = datos.personas?.[code] || null; }
    if (persona) { ppBook(datos, persona, false, code); snd.campana(); }
    else { store.set('pase', null); snd.error(); ppForm(t('pp_notfound'), true); }
  } catch { snd.error(); ppForm(t('pp_neterr'), true); }
}
// En el pasaporte de ejemplo las páginas pasan solas y despacio, como al hojear un libro; se detiene al primer toque.
function demoFlip() {
  const box = $('#ppLibro'); if (!box || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  box.closest('.pp-book').scrollIntoView({ behavior: 'smooth', block: 'start' });
  const book = box.closest('.pp-book'); book.classList.add('demo');
  let stop = false; const halt = () => { stop = true; setTimeout(() => book.classList.remove('demo'), 2600); };
  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(ev => box.addEventListener(ev, halt, { once: true, passive: true, capture: true }));
  const step = () => {
    if (stop || !document.body.contains(box)) return;
    const sig = box.querySelector('.pl-sig');
    if (!sig || sig.disabled) return;
    sig.click(); setTimeout(step, 5800);
  };
  setTimeout(step, 1800);
}
function ppBook(d, persona, demo, key) {
  const box = $('#ppMine'); if (!box || !PP?.libro) return;
  let foto = ''; try { foto = localStorage.getItem('pe-foto-' + key) || ''; } catch {}
  box.outerHTML = `<div id="ppMine" class="pp-book"><div class="pe"><div id="ppLibro"></div></div>
    <div class="pp-tools"><button class="btn" id="ppPrint">${t('pp_print')}</button><input type="file" id="ppFile" accept="image/*"><label class="btn line" for="ppFile" id="ppPut">${foto ? t('pp_photo2') : t('pp_photo')}</label><button class="btn line" id="ppDel"${foto ? '' : ' hidden'}>${t('pp_nophoto')}</button><button class="btn line" id="ppOther">${t('pp_other')}</button></div>
    <p class="pp-msg" id="ppNote" style="text-align:center;padding:0 20px">${demo ? t('pp_example') + ' ' : ''}${t('pp_photo_note')}${d.actualizado && !demo ? ' ' + t('pp_updated')(ppFecha(d.actualizado)) : ''} ${t('pp_lang_note')}</p></div>`;
  const libro = PP.libro($('#ppLibro'), d, persona, { ejemplo: demo, foto });
  if (demo) demoFlip();
  $('#ppPrint').onclick = () => libro.imprimir();
  $('#ppOther').onclick = () => { store.set('pase', null); $('#ppMine').outerHTML = '<div class="pp-card" id="ppMine"></div>'; ppForm(); };
  $('#ppFile').onchange = () => {
    const f = $('#ppFile').files?.[0]; $('#ppFile').value = ''; if (!f || !/^image\//.test(f.type)) return;
    const url = URL.createObjectURL(f), im = new Image();
    im.onload = () => {
      const W = 360, H = 462, r = W / H; let sw = im.naturalWidth, sh = im.naturalHeight, sx = 0, sy = 0;
      if (sw / sh > r) { sx = (sw - sh * r) / 2; sw = sh * r; } else { sy = (sh - sw / r) / 3; sh = sw / r; }
      const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(im, sx, sy, sw, sh, 0, 0, W, H); URL.revokeObjectURL(url);
      const data = c.toDataURL('image/jpeg', .85); try { localStorage.setItem('pe-foto-' + key, data); } catch {}
      libro.foto(data); $('#ppPut').textContent = t('pp_photo2'); $('#ppDel').hidden = false;
    };
    im.src = url;
  };
  $('#ppDel').onclick = () => { try { localStorage.removeItem('pe-foto-' + key); } catch {} libro.foto(''); $('#ppPut').textContent = t('pp_photo'); $('#ppDel').hidden = true; };
}
function passport() {
  setTop({ tab: 'pass', title: t('promo_t'), k: 'k-observa' });
  document.title = t('promo_t') + ' | OAN';
  const niveles = PP?.DEMO?.niveles || [];
  view.innerHTML = `<section class="pp-hero"><img src="../assets/mapa-celeste-azul.svg" alt=""><h1>${t('promo_t')}</h1><p class="lead">${t('pp_lead')}</p><div class="stamps">${PP ? [1, 4, 7, 10].map(n => PP.selloSVG(n, PP.tinta(n))).join('') : ''}</div></section>
  <section class="pp-card week"><h2>${t('pp_week')}</h2><div id="ppWeek"><p>${t('pp_week_none')}</p></div></section>
  <div class="pp-card" id="ppMine"></div>
  <section class="pp-card" id="ppCal" hidden></section>
  <section class="pp-card"><h2>${t('pp_how')}</h2><ol class="pp-steps">${t('pp_steps').map(([a, b]) => `<li><div><b>${a}</b><span>${b}</span></div></li>`).join('')}</ol></section>
  <section class="pp-card"><h2>${t('pp_levels')}</h2><p>${t('pp_levels_d')}</p><div class="pp-levels">${niveles.map((n, i) => `<div>${esc(n.nombre)}<span>${t('pp_range')(n.desde, niveles[i + 1] ? niveles[i + 1].desde - 1 : 12)}</span></div>`).join('')}</div><p style="margin-top:12px">${t('pp_extra')}</p></section>
  <section class="pp-card"><h2>${t('pp_prizes')}</h2><div class="pp-prizes">${t('pp_prize_list').map(p => `<div>${p}</div>`).join('')}</div><p style="margin-top:12px">${t('pp_prizes_d')}</p></section>
  <section class="pp-card rich"><h2>${t('pp_faq')}</h2>${t('pp_faqs').map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</section>`;
  const code = store.get('pase', null);
  code ? ppLookup(code) : ppForm();
  ppWeek();
  ppCalendar();
}

function more() {
  setTop({ tab: 'more', title: t('more_title'), k: 'k-comunidad' });
  document.title = t('more_title') + ' | OAN';
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const item = (href, icon, label, sub = '', ext = false, k = '') => `<li class="${k}"><a href="${href}"${ext ? ' target="_blank" rel="noopener"' : ''}><span class="date" style="height:46px;width:46px;border-radius:14px">${ic(icon)}</span><div><div class="t">${label}</div>${sub ? `<div class="s">${sub}</div>` : ''}</div>${ic(ext ? 'ext' : 'chev', 'go')}</a></li>`;
  view.innerHTML = `${tabImg(img('campus'))}<section class="hero"><h1 class="d1">${t('more_title')}</h1></section>
  <div class="install"><h2 class="d3">${t('install_t')}</h2><p>${standalone ? t('installed') : t('install_d')}</p>${standalone ? '' : deferredInstall ? `<button class="btn" id="installBtn">${ic('down')}${t('install_btn')}</button>` : `<ol>${(ios ? t('ios_steps') : t('android_steps')).map(s => `<li>${s}</li>`).join('')}</ol>`}</div>
  <section class="part"><header><h2 class="d3">${t('app_t')}</h2></header><ul class="rows">
    <li class="k-conoce"><button class="r" id="nightItem" style="width:100%;text-align:left"><span class="date" style="height:46px;width:46px;border-radius:14px">${ic('eye')}</span><div><div class="t">${t('night_t')}</div><div class="s">${t('night_d')}</div></div><span style="font-weight:700;color:var(--prussian)">${night ? t('on') : t('off')}</span></button></li>
    <li class="k-conoce"><button class="r" id="soundItem" style="width:100%;text-align:left"><span class="date" style="height:46px;width:46px;border-radius:14px">${ic('sound')}</span><div><div class="t">${t('sound_t')}</div><div class="s">${t('sound_d')}</div></div><span style="font-weight:700;color:var(--prussian)">${sonido ? t('on') : t('off')}</span></button></li>
    <li class="k-conoce"><button class="r" id="langItem" style="width:100%;text-align:left"><span class="date" style="height:46px;width:46px;border-radius:14px">${ic('lang')}</span><div><div class="t">${t('language')}</div><div class="s">${t('lang_name')}</div></div><span style="font-weight:700;color:var(--star)">${t('other_lang')}</span></button></li>
    ${item('#/charlas', 'star', t('saved_talks'), String(favs.size), false, 'k-divulga')}
    ${item('#/pasaporte', 'star', t('promo_t'), t('promo_d'), false, 'k-observa')}
    ${item('#/visitar', 'pin', t('visit'), t('request'), false, 'k-observa')}
    ${item('#/p/amigos', 'heart', t('friends'), '', false, 'k-comunidad')}
    ${item('#/p/egresados', 'cap', t('alumni'), '', false, 'k-ciencia')}
    ${item('#/p/fuentes', 'info', t('sources'), '', false, 'k-comunidad')}
  </ul></section>
  <section class="part"><header><h2 class="d3">${t('contact')}</h2></header><ul class="rows">
    ${item('mailto:obsan_fcbog@unal.edu.co', 'mail', 'obsan_fcbog@unal.edu.co', '', false, 'k-ciencia')}
    ${item('mailto:serviciosoan_fcbog@unal.edu.co', 'mail', 'serviciosoan_fcbog@unal.edu.co', '', false, 'k-ciencia')}
    ${item('tel:+576013165000,11021', 'phone', t('call_d'), '', false, 'k-observa')}
    ${item('https://www.instagram.com/astronomiaoan', 'insta', 'Instagram', '@astronomiaoan', true, 'k-divulga')}
    ${item('https://www.youtube.com/@astronomiaoan', 'yt', 'YouTube', '@astronomiaoan', true, 'k-divulga')}
    ${item(pageUrl(''), 'globe', t('website'), 'astronomiaoan.co/observatorio', true, 'k-conoce')}
    <li class="k-historia"><button class="r" id="shareApp" style="width:100%;text-align:left"><span class="date" style="height:46px;width:46px;border-radius:14px">${ic('share')}</span><div><div class="t">${t('share_app')}</div></div>${ic('chev', 'go')}</button></li>
  </ul></section>
  <footer class="colophon"><p>${t('about')}</p><p>${t('address')}</p><p>${t('motto')}</p><p>${t('data_from')(fmtDate(DATA.built, true))}</p><p>${t('sky_credit')}</p></footer>`;
  $('#langItem').onclick = toggleLang;
  $('#nightItem').onclick = toggleNight;
  $('#soundItem').onclick = toggleSound;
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
const OFFICIAL = 'https://ciencias.bogota.unal.edu.co/departamentos_e_institutos/observatorio_astronomico_nacional/';
function officialFooter() {
  return `<footer class="official"><a href="${OFFICIAL}" target="_blank" rel="noopener"><span><b>${t('official')}</b><span>${t('official_d')}</span></span>${ic('ext')}</a></footer>`;
}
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
    case 'pasaporte': passport(); break;
    case 'visitar': case 'visitanos': visit(); break;
    case 'mas': more(); break;
    case 'p': page(parts[1], parts[2], query); break;
    default: home();
  }
  view.insertAdjacentHTML('beforeend', officialFooter());
  view.focus({ preventScroll: true });
}
async function toggleLang() {
  snd.interruptor(lang === 'es');
  const prev = lang; lang = lang === 'es' ? 'en' : 'es';
  try { await loadData(); store.set('lang', lang); } catch { lang = prev; return toast(t('load_err')); }
  route();
}

let navCount = 0;
addEventListener('hashchange', () => { navCount++; route(); });
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; if (location.hash === '#/mas') more(); });
$('#langBtn').onclick = toggleLang;
$('#nightBtn').onclick = toggleNight;
$('#searchBtn').onclick = () => openSearch();
$('#searchClose').onclick = closeSearch;
$('#back').onclick = () => navCount > 0 ? history.back() : (location.hash = '#/indice');
$('#searchInput').addEventListener('input', e => runSearch(e.target.value));
$('#searchResults').addEventListener('click', e => { const s = e.target.closest('[data-s]'); if (s) { $('#searchInput').value = s.dataset.s; runSearch(s.dataset.s); } else if (e.target.closest('a[href^="#"]')) closeSearch(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#searchSheet').hidden) closeSearch(); });

(async () => {
  try { await loadData(); }
  catch { view.innerHTML = `<section class="hero"><p class="lead">${T[lang].load_err}</p><div class="actions"><a class="btn" href="">${T[lang].retry}</a></div></section>`; document.body.classList.add('ready'); return; }
  route();
  setTimeout(() => document.body.classList.add('ready'), 500);
})();
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
})();
