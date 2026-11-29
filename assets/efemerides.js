// Monthly ephemerides for Bogotá, rendered from assets/efemerides-data.json (built by source/build_efemerides.py).
(() => {
  'use strict';
  const root = document.querySelector('.eph');
  if (!root) return;
  const en = document.documentElement.lang === 'en';
  const L = en ? 'en' : 'es';
  const T = en
    ? { prev: 'Previous month', next: 'Next month', mon: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], none: 'No dates are available for this month yet.', length: 'Day length', rise: 'Sunrise', set: 'Sunset' }
    : { prev: 'Mes anterior', next: 'Mes siguiente', mon: ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'], none: 'Todavía no hay datos para este mes.', length: 'Duración del día', rise: 'Sale', set: 'Se pone' };
  const $ = s => root.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const monthName = m => new Intl.DateTimeFormat(en ? 'en-US' : 'es-CO', { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2000, m - 1, 1)));
  const dayLabel = (m, d) => new Intl.DateTimeFormat(en ? 'en-US' : 'es-CO', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(m.year, m.month - 1, d)));

  const moonSvg = (phase, lit) => {
    const waxing = phase < 0.5, p = waxing ? phase : 1 - phase, r = 10;
    const rx = (Math.abs(Math.cos(2 * Math.PI * p)) * r).toFixed(2), sweep = p < 0.25 ? 0 : 1;
    return `<svg class="eph-moon" viewBox="-11 -11 22 22" aria-hidden="true"><circle r="10"/>${lit > 0.01 ? `<path d="M0,-10 A10,10 0 0 1 0,10 A${rx},10 0 0 ${sweep} 0,-10Z"${waxing ? '' : ' transform="scale(-1,1)"'}/>` : ''}</svg>`;
  };

  let data, index = 0;

  function render() {
    const m = data.months[index];
    const label = `${monthName(m.month)} ${en ? '' : 'de '}${m.year}`;
    $('.eph-title').textContent = en ? `The sky in ${label}` : `El cielo de ${label}`;
    document.title = `${$('.eph-title').textContent} · OAN Colombia`;
    const prev = $('.eph-prev'), next = $('.eph-next');
    prev.disabled = index === 0; next.disabled = index === data.months.length - 1;
    if (index > 0) prev.querySelector('span').textContent = monthName(data.months[index - 1].month);
    if (index < data.months.length - 1) next.querySelector('span').textContent = monthName(data.months[index + 1].month);

    const h = m.highlight;
    $('.eph-highlight').innerHTML = `<div class="eph-highlight-date"><span class="eph-day">${h.shower ? `${h.shower.night}–${h.shower.night + 1}` : h.day}</span><span>${en ? monthName(m.month) : 'de ' + monthName(m.month)}</span></div>`
      + `<div><h2 id="eph-highlight-title">${esc(h[L])}</h2><p>${esc(h['note_' + L])}</p></div>`;

    // Calendar: Monday first, moon phase each night, the day's most notable event.
    const byDay = {};
    for (const e of m.events) (byDay[e.day] ||= []).push(e);
    const rank = { star: 0, sky: 1, moon: 2 };
    let cells = T.mon.map(w => `<span role="columnheader">${w}</span>`).join('');
    let row = '<div role="row" class="eph-week eph-head">' + cells + '</div><div role="row" class="eph-week">';
    for (let i = 0; i < m.first_weekday; i++) row += '<span role="gridcell" class="eph-blank"></span>';
    for (let d = 1; d <= m.days; d++) {
      const evs = (byDay[d] || []).slice().sort((a, b) => rank[a.kind] - rank[b.kind]);
      const top = evs[0];
      const aria = dayLabel(m, d) + (evs.length ? ': ' + evs.map(e => e[L]).join('; ') : '');
      row += `<span role="gridcell" class="eph-cell${top ? ' has-' + top.kind : ''}" aria-label="${esc(aria)}"><b aria-hidden="true">${d}</b>${moonSvg(m.phases[d - 1], m.lights[d - 1])}`
        + (top ? `<a href="#ev-${d}" class="eph-mark" aria-hidden="true" tabindex="-1">${esc(top[L])}</a>` : '') + '</span>';
      if ((m.first_weekday + d) % 7 === 0 && d < m.days) row += '</div><div role="row" class="eph-week">';
    }
    $('.eph-month').innerHTML = row + '</div>';

    const seen = new Set();
    $('.eph-events').innerHTML = m.events.map(e => {
      const id = seen.has(e.day) ? '' : ` id="ev-${e.day}"`; seen.add(e.day);
      const date = `${m.year}-${String(m.month).padStart(2, '0')}-${String(e.day).padStart(2, '0')}T${e.time.padStart(5, '0')}-05:00`;
      return `<li${id} class="is-${e.kind}"><time datetime="${date}"><span>${e.day}</span> ${monthName(m.month).slice(0, 3)}, ${e.time}</time>`
        + `<div><strong>${esc(e[L])}</strong>${e['note_' + L] ? `<p>${esc(e['note_' + L])}</p>` : ''}</div></li>`;
    }).join('');

    $('.eph-planets tbody').innerHTML = m.planets.map(p => `<tr class="${p.visible ? '' : 'is-hidden-planet'}"><th scope="row">${esc(p[L])}</th>`
      + `<td>${esc(p['when_' + L])}</td><td>${esc(p['const_' + L])}</td><td>${p.visible ? esc(p['bright_' + L]) : '—'}</td></tr>`).join('');

    $('.eph-sun dl').innerHTML = m.sun.map(s => `<div><dt>${s.day} ${en ? '' : 'de '}${monthName(m.month)}</dt><dd>${T.rise} ${s.rise}, ${T.set.toLowerCase()} ${s.set}</dd><dd class="eph-len">${T.length}: ${s.length}</dd></div>`).join('');

    const url = new URL(location.href);
    url.searchParams.set(en ? 'month' : 'mes', m.id);
    history.replaceState(null, '', url);
  }

  function ics() {
    const m = data.months[index];
    const stamp = e => { const [h, mi] = e.time.split(':').map(Number); return new Date(Date.UTC(m.year, m.month - 1, e.day, h + 5, mi)).toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z'; };
    const fold = s => s.replace(/[,;\\]/g, c => '\\' + c);
    const now = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
    const body = m.events.map((e, i) => ['BEGIN:VEVENT', `UID:oan-${m.id}-${i}@observatorio-oan`, `DTSTAMP:${now}`, `DTSTART:${stamp(e)}`,
      `SUMMARY:${fold(e[L])}`, e['note_' + L] ? `DESCRIPTION:${fold(e['note_' + L])}` : '', 'END:VEVENT'].filter(Boolean).join('\r\n')).join('\r\n');
    const blob = new Blob([`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//OAN Colombia//Efemerides//${L.toUpperCase()}\r\nCALSCALE:GREGORIAN\r\n${body}\r\nEND:VCALENDAR\r\n`], { type: 'text/calendar' });
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `${en ? 'oan-sky' : 'efemerides-oan'}-${m.id}.ics` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  $('.eph-prev').addEventListener('click', () => { if (index > 0) { index--; render(); } });
  $('.eph-next').addEventListener('click', () => { if (index < data.months.length - 1) { index++; render(); } });
  $('.eph-ics').addEventListener('click', ics);

  data = window.OAN_EFEMERIDES;
  if (!data || !data.months?.length) {
    $('.eph-loading').textContent = T.none;
    return;
  }
  const asked = new URLSearchParams(location.search).get(en ? 'month' : 'mes');
  const now = new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', timeZone: 'America/Bogota' }).format(new Date()).slice(0, 7);
  const pick = id => data.months.findIndex(m => m.id === id);
  index = pick(asked) >= 0 ? pick(asked) : pick(now) >= 0 ? pick(now) : (now < data.months[0].id ? 0 : data.months.length - 1);
  root.classList.add('is-ready');
  render();
})();
