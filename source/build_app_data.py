"""Genera los datos de la app móvil (app/data/es.json y app/data/en.json)
a partir de las páginas HTML del portal.

Uso:  python3 source/build_app_data.py
Vuelve a ejecutarlo cada vez que cambie el contenido de las páginas.
"""
from pathlib import Path
from bs4 import BeautifulSoup, NavigableString, Comment
import json, re, datetime

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'app' / 'data'
SITE = 'https://astronomiaoan.co/observatorio/'

PAGES = ['profesores', 'academia', 'investigacion', 'laboratorios', 'instrumentos',
         'patrimonio', 'divulgacion', 'espectra', 'jueves', 'isleia', 'medios',
         'eventos', 'servicios', 'egresados', 'amigos', 'fuentes']
WEB_ONLY = {'mi-pasaporte', 'facsat2', 'facsat2-reentrada'}

KEEP_TAGS = {'section', 'div', 'article', 'h2', 'h3', 'h4', 'p', 'a', 'strong', 'em', 'b', 'i',
             'small', 'span', 'ul', 'ol', 'li', 'img', 'figure', 'figcaption', 'details',
             'summary', 'dl', 'dt', 'dd', 'time', 'br', 'blockquote', 'table', 'thead',
             'tbody', 'tr', 'th', 'td', 'sup', 'sub', 'cite', 'abbr'}
DROP_TAGS = {'script', 'style', 'input', 'label', 'button', 'form', 'noscript', 'svg',
             'canvas', 'select', 'textarea', 'iframe', 'video', 'audio', 'source'}
KEEP_CLASSES = {'card', 'tag', 'eyebrow', 'source-note', 'note', 'intro', 'person',
                'adjunct-card', 'adjunct-person', 'adjunct-initials', 'adjunct-status', 'current',
                'adjunct-dates', 'adjunct-stats', 'adjunct-source', 'adjunct-intro',
                'directory-card', 'directory-person', 'publication', 'pub-meta', 'pub-authors',
                'pub-journal', 'pub-links', 'publication-year', 'pub-year-heading',
                'alumni-card', 'alumni-date', 'alumni-detail', 'alumni-program', 'alumni-thesis',
                'alumni-supervisor', 'alumni-links', 'alumni-honor', 'alumni-unavailable',
                'alumni-year', 'alumni-stats', 'resource', 'event-card', 'event-copy',
                'event-date', 'event-role', 'event-poster', 'cosmos-video', 'cosmos-video-copy',
                'cosmos-season', 'talk-card', 'talk-image', 'talk-copy', 'duration', 'play',
                'button', 'text-link', 'linklist', 'image-card', 'editorial-image', 'wide-image',
                'card-visual', 'two-col', 'three-col', 'grid', 'actions', 'has-poster'}
KEEP_ATTRS = {'href', 'src', 'alt', 'datetime', 'id', 'class', 'data-year', 'data-kind',
              'data-program', 'data-media', 'data-search', 'colspan', 'rowspan', 'title'}


def app_link(href, lang):
    """Convierte un enlace del portal en una ruta de la app o en una URL absoluta."""
    if not href or href.startswith(('mailto:', 'tel:', '#')):
        return href, False
    if re.match(r'^https?://', href):
        return href, True
    m = re.match(r'^(?:\.\./)?(?:en/)?([\w-]+)\.html(?:#([\w-]+))?$', href)
    if m:
        slug, frag = m.groups()
        if slug == 'index':
            return '#/', False
        if slug in PAGES:
            return f'#/p/{slug}' + (f'/{frag}' if frag else ''), False
        base = SITE + ('en/' if lang == 'en' and slug not in WEB_ONLY else '')
        return base + f'{slug}.html' + (f'#{frag}' if frag else ''), True
    if href.startswith(('assets/', '../assets/', 'pasaporte/', '../pasaporte/')):
        return SITE + href.replace('../', ''), True
    return SITE + href, True


def asset(src):
    if not src:
        return src
    if re.match(r'^https?://', src):
        return src
    return '../' + src.replace('../', '')


def clean(node, lang):
    for c in node.find_all(string=lambda t: isinstance(t, Comment)):
        c.extract()
    for t in node.find_all(DROP_TAGS):
        if t.name == 'iframe':
            yt = t.get('data-youtube-src') or t.get('src') or ''
            m = re.search(r'embed/([\w-]{6,})', yt)
            if m:
                a = BeautifulSoup('', 'lxml').new_tag('a', href=f'https://www.youtube.com/watch?v={m.group(1)}')
                a.string = ('Ver el video en YouTube ↗' if lang == 'es' else 'Watch on YouTube ↗')
                a['class'] = 'button'
                t.replace_with(a)
                continue
        t.decompose()
    for t in node.select('.breadcrumb, .subnav, .filter-bar, .search-label, .pe-qr, '
                         '.cosmos-playlist, [hidden], .visually-hidden, .sr-only'):
        t.decompose()
    for t in list(node.find_all(True)):
        if t.name not in KEEP_TAGS:
            t.unwrap()
            continue
        attrs = {}
        for k, v in t.attrs.items():
            if k not in KEEP_ATTRS:
                continue
            if k == 'class':
                v = [c for c in v if c in KEEP_CLASSES]
                if not v:
                    continue
            attrs[k] = v
        t.attrs = attrs
        if t.name == 'a' and (t.get('href') or '#').startswith('#'):
            t.unwrap()
            continue
        if t.name == 'a':
            href, ext = app_link(t.get('href'), lang)
            if href:
                t['href'] = href
            if ext:
                t['target'] = '_blank'
                t['rel'] = 'noopener'
        if t.name == 'img':
            t['src'] = asset(t.get('src'))
            t['loading'] = 'lazy'
    # la app marca los enlaces externos con su propio icono
    for tx in node.find_all(string=re.compile('↗')):
        tx.replace_with(re.sub(r'\s*↗', '', str(tx)))
    # quitar contenedores vacíos
    for t in reversed(node.find_all(['div', 'span', 'p', 'section', 'article'])):
        if not t.get_text(strip=True) and not t.find('img'):
            t.decompose()
    return node


def text(el):
    return el.get_text(' ', strip=True) if el else ''


def page_data(path, lang):
    soup = BeautifulSoup(path.read_text(encoding='utf-8'), 'lxml')
    main = soup.find('main')
    title = text(soup.find('title')).split(' · ')[0]
    hero = main.find(class_='page-hero') or (main.find('h1').find_parent(['section', 'div']) if main.find('h1') else None)
    data = {'title': title, 'eyebrow': '', 'h1': '', 'intro': '', 'sections': []}
    if hero:
        data['eyebrow'] = text(hero.find(class_='eyebrow'))
        data['h1'] = text(hero.find('h1'))
        ps = [p for p in hero.find_all('p') if 'eyebrow' not in (p.get('class') or [])]
        data['intro'] = text(ps[0]) if ps else ''
        hero.decompose()
    pas = main.find(id='pasaporte-estelar')
    if pas:
        data['pasaporte'] = True
    blocks = []
    for c in list(main.children):
        if isinstance(c, NavigableString):
            if c.strip():
                blocks.append(c)
        elif 'content' in (c.get('class') or []):
            blocks += [x for x in c.children if not (isinstance(x, NavigableString) and not x.strip())]
        else:
            blocks.append(c)
    sections, cur = [], None
    for b in blocks:
        if getattr(b, 'name', None) == 'section' or cur is None:
            cur = {'node': BeautifulSoup('<div></div>', 'lxml').div, 'id': None}
            sections.append(cur)
            if getattr(b, 'name', None) == 'section':
                cur['id'] = b.get('id')
        cur['node'].append(b.extract() if hasattr(b, 'extract') else b)
    for i, s in enumerate(sections):
        node = clean(s['node'], lang)
        h2 = next((h for h in node.find_all('h2') if h.find_parent(['article', 'details']) is None), None)
        stitle = text(h2) if h2 else ''
        eyebrow = ''
        if h2:
            prev = h2.find_previous_sibling()
            if prev is not None and 'eyebrow' in (prev.get('class') or []):
                eyebrow = text(prev)
                prev.decompose()
            # el título de la sección lo dibuja la app
            if h2.find_parent(['article', 'details']) is None:
                h2.decompose()
        html = node.decode_contents().strip()
        if not html:
            continue
        data['sections'].append({'id': s['id'] or f's{i+1}', 'title': stitle,
                                 'eyebrow': eyebrow, 'html': html})
    return data


def talks(path):
    soup = BeautifulSoup(path.read_text(encoding='utf-8'), 'lxml')
    out = []
    for c in soup.select('.talk-card'):
        a = c.find('a', href=True)
        m = re.search(r'v=([\w-]+)', a['href'])
        t = c.find('time')
        ps = c.select('.talk-copy > p:not(.eyebrow)')
        out.append({'id': m.group(1) if m else '', 'url': a['href'], 'title': text(c.find('h3')),
                    'date': t.get('datetime') if t else '', 'year': c.get('data-year', ''),
                    'who': text(ps[0]) if ps else '', 'duration': text(c.find(class_='duration')),
                    'thumb': asset(c.find('img')['src']) if c.find('img') else ''})
    return out


def events(path):
    soup = BeautifulSoup(path.read_text(encoding='utf-8'), 'lxml')
    out = []
    for c in soup.select('.event-card'):
        meta = [text(x) for x in c.select('.pub-meta span')]
        link = c.select_one('.event-copy a[href]')
        img = c.find('img')
        out.append({'id': c.get('id', ''), 'status': meta[0] if meta else '',
                    'year': meta[1] if len(meta) > 1 else '', 'title': text(c.find('h2')),
                    'date': text(c.find(class_='event-date')), 'role': text(c.find(class_='event-role')),
                    'url': link['href'] if link else '', 'img': asset(img['src']) if img else ''})
    return out


def build(lang):
    base = ROOT if lang == 'es' else ROOT / 'en'
    out = {'lang': lang, 'built': datetime.date.today().isoformat(), 'site': SITE, 'pages': {}}
    for slug in PAGES:
        f = base / f'{slug}.html'
        if f.exists():
            out['pages'][slug] = page_data(f, lang)
    # Nombres que la app muestra distinto al sitio.
    nombres = {'es': {'espectra': 'Revista eSPECTRA'}, 'en': {'espectra': 'eSPECTRA Magazine'}}[lang]
    for slug, nombre in nombres.items():
        if slug in out['pages']:
            out['pages'][slug]['title'] = out['pages'][slug]['h1'] = nombre
    out['talks'] = talks(base / 'jueves.html')
    out['events'] = events(base / 'eventos.html')
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / f'{lang}.json').write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')),
                                      encoding='utf-8')
    print(lang, len(out['pages']), 'páginas,', len(out['talks']), 'charlas,',
          len(out['events']), 'eventos,', round((OUT / f'{lang}.json').stat().st_size / 1024), 'KB')


if __name__ == '__main__':
    build('es')
    build('en')
