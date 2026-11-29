// "El cielo de Bogotá ahora": Moon phase, Sun and local sidereal time for the OAN,
// computed in the browser (no network). Accuracy: about a minute for the Sun, a few hours for the Moon's age.
(() => {
  'use strict';
  const RAD = Math.PI / 180, SYNODIC = 29.530588853, NEW_MOON_JD = 2451550.1, J2000 = 2451545;
  const julian = ms => ms / 86400000 + 2440587.5;
  const fromJulian = jd => new Date((jd - 2440587.5) * 86400000);
  const mod = (a, n) => ((a % n) + n) % n;

  function moon(ms) {
    const age = mod(julian(ms) - NEW_MOON_JD, SYNODIC);
    const phase = age / SYNODIC;
    return { age, phase, lit: (1 - Math.cos(2 * Math.PI * phase)) / 2 };
  }

  // Sunrise equation (NOAA/Meeus simplified), for the local calendar day that contains `ms`.
  function sunTimes(ms, lat, lon, utcOffsetHours) {
    const localNoonUtc = Math.floor((ms + utcOffsetHours * 3600000) / 86400000) * 86400000 + (12 - utcOffsetHours) * 3600000;
    const n = Math.round(julian(localNoonUtc) - J2000);
    const jStar = n - lon / 360;
    const M = mod(357.5291 + 0.98560028 * jStar, 360) * RAD;
    const C = 1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M);
    const lambda = mod(M / RAD + C + 180 + 102.9372, 360) * RAD;
    const transit = J2000 + jStar + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * lambda);
    const sinDec = Math.sin(lambda) * Math.sin(23.4397 * RAD);
    const cosDec = Math.cos(Math.asin(sinDec));
    const cosH = (Math.sin(-0.833 * RAD) - Math.sin(lat * RAD) * sinDec) / (Math.cos(lat * RAD) * cosDec);
    const H = Math.acos(cosH) / RAD;
    return { rise: fromJulian(transit - H / 360), set: fromJulian(transit + H / 360) };
  }

  function siderealHours(ms, lon) {
    const d = julian(ms) - J2000;
    return mod(18.697374558 + 24.06570982441908 * d + lon / 15, 24);
  }

  // Lit part of the disc: right limb plus an elliptical terminator; mirrored while waning.
  function moonPath(phase, r) {
    const waxing = phase < 0.5;
    const p = waxing ? phase : 1 - phase;
    const rx = Math.abs(Math.cos(2 * Math.PI * p)) * r;
    const sweep = p < 0.25 ? 0 : 1;
    return { d: `M0,${-r} A${r},${r} 0 0 1 0,${r} A${rx.toFixed(2)},${r} 0 0 ${sweep} 0,${-r}Z`, mirror: !waxing };
  }

  const NAMES = {
    es: ['Luna nueva', 'Luna creciente', 'Cuarto creciente', 'Gibosa creciente', 'Luna llena', 'Gibosa menguante', 'Cuarto menguante', 'Luna menguante'],
    en: ['New moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous', 'Full moon', 'Waning gibbous', 'Last quarter', 'Waning crescent'],
  };

  const box = document.querySelector('.sky-now');
  if (!box) {
    if (typeof module !== 'undefined') module.exports = { moon, sunTimes, siderealHours, moonPath };
    return;
  }
  const en = document.documentElement.lang === 'en';
  const lat = Number(box.dataset.lat), lon = Number(box.dataset.lon);
  const locale = en ? 'en-US' : 'es-CO';
  const time = new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit', timeZone: 'America/Bogota' });
  const pct = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 0 });
  const out = key => box.querySelector(`[data-sky="${key}"]`);
  const disc = box.querySelector('.moon-lit');

  function render() {
    const now = Date.now();
    const m = moon(now);
    const name = NAMES[en ? 'en' : 'es'][Math.floor(m.phase * 8 + 0.5) % 8];
    out('moon').textContent = en ? `${name}, ${pct.format(m.lit)} lit` : `${name}, ${pct.format(m.lit)} iluminada`;
    if (disc) {
      const path = moonPath(m.phase, 10);
      disc.setAttribute('d', path.d);
      disc.setAttribute('transform', path.mirror ? 'scale(-1,1)' : '');
    }
    const today = sunTimes(now, lat, lon, -5);
    let sun;
    if (now < today.rise) sun = en ? `Night. Sunrise at ${time.format(today.rise)}` : `Es de noche. El Sol sale a las ${time.format(today.rise)}`;
    else if (now < today.set) sun = en ? `Daytime. Sunset at ${time.format(today.set)}` : `Es de día. El Sol se pone a las ${time.format(today.set)}`;
    else {
      const next = sunTimes(now + 86400000, lat, lon, -5).rise;
      sun = en ? `Night. Sunrise at ${time.format(next)}` : `Es de noche. El Sol sale a las ${time.format(next)}`;
    }
    out('sun').textContent = sun;
    const lst = siderealHours(now, lon);
    const h = Math.floor(lst), min = Math.floor((lst - h) * 60);
    out('lst').textContent = `${h} h ${String(min).padStart(2, '0')} min`;
    box.classList.add('is-live');
  }

  let timer;
  const start = () => { clearInterval(timer); if (!document.hidden) { render(); timer = setInterval(render, 60000); } };
  document.addEventListener('visibilitychange', start);
  start();
})();
