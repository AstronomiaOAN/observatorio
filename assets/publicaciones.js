// Publications catalogue: search plus year/area/faculty/kind filters, kept in the URL so a view can be shared.
(() => {
  'use strict';
  const root = document.querySelector('.pubs');
  if (!root) return;
  const en = document.documentElement.lang === 'en';
  const items = [...root.querySelectorAll('.pub')];
  const groups = [...root.querySelectorAll('[data-year-group]')];
  const input = root.querySelector('#pub-q');
  const count = root.querySelector('#pub-count');
  const empty = root.querySelector('#pub-empty');
  const active = root.querySelector('#pub-active');
  const KEYS = ['year', 'area', 'faculty', 'kind'];
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const text = new Map(items.map(el => [el, norm(el.textContent)]));
  const state = { q: '', year: '', area: '', faculty: '', kind: '' };

  const params = new URLSearchParams(location.search);
  for (const k of ['q', ...KEYS]) state[k] = params.get(k) || '';
  input.value = state.q;

  const labelFor = (key, value) => {
    const b = root.querySelector(`[data-set-${key}="${CSS.escape(value)}"]`);
    return key === 'year' ? value : (b?.querySelector('.pub-facet-label')?.textContent || b?.textContent || value);
  };

  function render() {
    const terms = norm(state.q.trim()).split(/\s+/).filter(Boolean);
    let n = 0;
    for (const el of items) {
      const d = el.dataset;
      const show = (!state.year || d.year === state.year) && (!state.area || d.area === state.area) && (!state.kind || d.kind === state.kind)
        && (!state.faculty || d.faculty.split(' ').includes(state.faculty)) && terms.every(t => text.get(el).includes(t));
      el.hidden = !show;
      n += show;
    }
    for (const g of groups) g.hidden = !g.querySelector('.pub:not([hidden])');
    count.textContent = en ? `${n} of ${items.length} publications` : `${n} de ${items.length} publicaciones`;
    empty.hidden = n > 0;
    for (const k of KEYS) root.querySelectorAll(`[data-set-${k}]`).forEach(b => b.setAttribute('aria-pressed', String(b.dataset[`set${k[0].toUpperCase()}${k.slice(1)}`] === state[k])));
    // Active filters as removable chips.
    active.replaceChildren(...KEYS.filter(k => state[k]).map(k => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'pub-chip';
      chip.textContent = labelFor(k, state[k]);
      chip.setAttribute('aria-label', (en ? 'Remove filter: ' : 'Quitar filtro: ') + chip.textContent);
      chip.addEventListener('click', () => set(k, ''));
      return chip;
    }));
    const url = new URLSearchParams();
    for (const k of ['q', ...KEYS]) if (state[k]) url.set(k, state[k]);
    history.replaceState(null, '', url.size ? `?${url}` : location.pathname);
  }

  function set(key, value, scroll) {
    state[key] = state[key] === value ? '' : value;
    render();
    if (scroll) root.querySelector('.pub-browser').scrollIntoView({ block: 'start' });
  }

  root.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    for (const k of KEYS) {
      const v = b.dataset[`set${k[0].toUpperCase()}${k.slice(1)}`];
      // Buttons outside the filter panel (chart bars, group cards) also jump to the catalogue.
      if (v !== undefined) set(k, v, !b.closest('.pub-filters'));
    }
  });
  let timer;
  input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => { state.q = input.value; render(); }, 120); });
  root.querySelector('#pub-form').addEventListener('submit', e => e.preventDefault());
  // Filters start collapsed on small screens.
  const toggle = root.querySelector('.pub-filters-toggle');
  if (toggle && matchMedia('(max-width: 850px)').matches) toggle.open = false;
  render();
})();
