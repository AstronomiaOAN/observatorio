"""Build publicaciones.html and en/publicaciones.html from source/publications.json.

Reuses the header and footer of investigacion.html so the pages match the rest of the site.
Run from the project root:  python3 source/build_publications.py
"""
import html, json, re, sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).parent))
from publication_areas import AREAS, OTHER, FACULTY, area, faculty  # noqa: E402

PUBS = sorted(json.loads((ROOT / 'source/publications.json').read_text()), key=lambda r: (-r['year'], r['title']))
for r in PUBS:
    r['journal'] = html.unescape(r['journal'])
    r['area'] = area(r['title'])
    r['faculty'] = faculty(r['authors'])

KINDS = {'article': ('Artículo de revista', 'Journal article'), 'proceedings': ('Memorias y capítulos', 'Proceedings & chapters'),
         'preprint': ('Prepublicación', 'Preprint'), 'book': ('Libro', 'Book')}
AREA_LABEL = {k: (es, en) for k, es, en, _ in AREAS} | {OTHER[0]: OTHER[1:]}
FAC_NAME = {k: name for k, name, *_ in FACULTY}
GROUPS = [
    dict(name=('Astronomía, Astrofísica y Cosmología', 'Astronomy, Astrophysics and Cosmology'), since=1993, lead='tejeiro',
         lines=('Física solar, agujeros negros, cosmología, instrumentación, mecánica celeste y relatividad.',
                'Solar physics, black holes, cosmology, instrumentation, celestial mechanics and relativity.'),
         url='https://ciencias.bogota.unal.edu.co/grupos_de_investigacion/astronomia/astronomia_astrofisica_y_cosmologia/'),
    dict(name=('Astronomía Galáctica, Gravitación y Cosmología', 'Galactic Astronomy, Gravitation and Cosmology'), since=1996, lead='castaneda',
         lines=('Cúmulos estelares, dinámica de galaxias, lentes gravitacionales y teorías extendidas de gravedad.',
                'Star clusters, galaxy dynamics, gravitational lensing and extended theories of gravity.'),
         url='https://ciencias.bogota.unal.edu.co/grupos_de_investigacion/astronomia/astronomia_galactica_gravitacion_y_cosmologia/'),
    dict(name=('AGNs, Análisis Numérico y Simulación en Paralelo', 'AGNs, Numerical Analysis and Parallel Simulation'), since=2001, lead='higuera',
         lines=('Astronomía extragaláctica y óptica, técnicas observacionales, desarrollo de códigos y análisis numérico.',
                'Extragalactic and optical astronomy, observational techniques, code development and numerical analysis.'),
         url='https://ciencias.bogota.unal.edu.co/grupos_de_investigacion/astronomia/agss_analisis_numerico_y_simulacion_en_paralelo/'),
    dict(name=('Patrimonio Observatorio Astronómico Nacional', 'National Astronomical Observatory Heritage'), since=None, lead='higuera', area='historia',
         lines=('Conservación y difusión del patrimonio material e inmaterial del OAN.', 'Conserving and sharing the OAN’s tangible and intangible heritage.'),
         url='https://ciencias.bogota.unal.edu.co/grupos_de_investigacion/astronomia/patrimonio_observatorio_astronomico_nacional/'),
    dict(name=('GoSA · Grupo de Astrofísica Solar', 'GoSA · Solar Astrophysics Group'), since=None, lead='vargas', area='solar',
         lines=('El Sol como laboratorio: actividad solar, magnetismo, observación y análisis de datos.',
                'The Sun as a laboratory: solar activity, magnetism, observation and data analysis.'),
         url='https://raccefyn.co/index.php/raccefyn/article/view/el-grupo-de-astrofisica-solar-gosa-del-observatorio-astronomico-'),
]

h = lambda s: html.escape(str(s), quote=True)


def build(en):
    t = lambda es, eng: eng if en else es
    i = 1 if en else 0
    shell = (ROOT / ('en/investigacion.html' if en else 'investigacion.html')).read_text()
    head, foot = shell[:shell.find('<main')], shell[shell.find('</main>') + len('</main>'):]
    head = re.sub(r'<title>[^<]*</title>', f'<title>{t("Publicaciones", "Publications")} · OAN Colombia</title>', head, count=1)
    head = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="' + t(
        'Catálogo de publicaciones del Observatorio Astronómico Nacional: estadísticas, áreas, profesores y grupos de investigación.',
        'Publications of the National Astronomical Observatory of Colombia: statistics, research areas, faculty and groups.') + '">', head, count=1)
    head = head.replace('investigacion.html" aria-current="true"', 'publicaciones.html" aria-current="true"').replace(
        'href="../investigacion.html">ES', 'href="../publicaciones.html">ES').replace('href="en/investigacion.html">EN', 'href="en/publicaciones.html">EN')
    css = ('../' if en else '') + 'assets/'
    head = head.replace('</head>', f'<link rel="stylesheet" href="{css}publicaciones.css"></head>', 1)
    foot = foot.replace('</body>', f'<script defer src="{css}publicaciones.js"></script></body>', 1)

    n = len(PUBS)
    years = Counter(r['year'] for r in PUBS)
    y0, y1 = min(years), max(years)
    peak = max(years.values())
    kinds = Counter(r['kind'] for r in PUBS)
    areas = Counter(r['area'] for r in PUBS)
    fac = Counter(k for r in PUBS for k in r['faculty'])
    journals = Counter(r['journal'] for r in PUBS if r['kind'] != 'preprint').most_common(6)
    recent = sum(v for y, v in years.items() if y >= y1 - 4)

    bars = ''.join(
        f'<button type="button" class="pub-bar" data-set-year="{y}" style="--v:{years.get(y, 0) / peak:.3f}" aria-pressed="false" '
        f'aria-label="{y}: {years.get(y, 0)} {t("publicaciones", "publications")}"{" disabled" if not years.get(y) else ""}>'
        f'<span class="pub-bar-fill"></span>{f"<span class=pub-bar-year>{y}</span>" if y % 4 == 2 or y == y1 else ""}</button>'
        for y in range(y0, y1 + 1))

    def facet(name, label, items, counts=True):
        # Faculty are listed alphabetically and without counts: the filter is for finding work, not ranking people.
        rows = ''.join(f'<li><button type="button" data-set-{name}="{k}" aria-pressed="false"><span class="pub-facet-label">{h(lbl)}</span>'
                       + (f'<span class="pub-facet-count">{c}</span><span class="pub-facet-bar" style="--v:{c / items[0][2]:.3f}"></span>' if counts else '')
                       + '</button></li>' for k, lbl, c in items)
        return f'<section class="pub-facet" aria-labelledby="f-{name}"><h3 id="f-{name}">{label}</h3><ul>{rows}</ul></section>'

    area_items = sorted(((k, AREA_LABEL[k][i], c) for k, c in areas.items()), key=lambda x: -x[2])
    fac_items = sorted(((k, FAC_NAME[k], c) for k, c in fac.items()), key=lambda x: x[1])
    kind_items = sorted(((k, KINDS[k][i], c) for k, c in kinds.items()), key=lambda x: -x[2])

    groups = ''.join(
        f'<article class="pub-group"><h3>{h(g["name"][i])}</h3>'
        f'<p class="pub-group-meta">{(t("Creado en ", "Founded in ") + str(g["since"]) + ". ") if g["since"] else ""}{t("Coordina", "Coordinator")}: {h(FAC_NAME[g["lead"]])}</p>'
        f'<p>{h(g["lines"][i])}</p><p class="pub-group-actions">'
        + (f'<button type="button" class="pub-link-button" data-set-area="{g["area"]}">{t("Ver", "See")} {h(AREA_LABEL[g["area"]][i].lower())}</button>'
           if g.get('area') else
           f'<button type="button" class="pub-link-button" data-set-faculty="{g["lead"]}">{t("Ver publicaciones de su coordinador", "See its coordinator’s publications")}</button>')
        + f'<a href="{h(g["url"])}" target="_blank" rel="noopener">{t("Ficha del grupo", "Group profile")} ↗</a></p></article>'
        for g in GROUPS)

    cards, current = [], None
    for r in PUBS:
        if r['year'] != current:
            if current is not None:
                cards.append('</ol></section>')
            current = r['year']
            cards.append(f'<section class="pub-year" data-year-group="{current}"><h3 class="pub-year-title">{current} <span>{years[current]}</span></h3><ol class="pub-items">')
        fac_names = [FAC_NAME[k] for k in r['faculty']]
        authors = r['authors'][:6]
        more = len(r['authors']) - len(authors)
        author_html = '; '.join(f'<b>{h(a)}</b>' if faculty([a]) else h(a) for a in authors) + (f' {t("y", "and")} {more} {t("más", "more")}' if more > 0 else '')
        cite = ', '.join(x for x in [h(r['journal']), h(r.get('volume') or ''), h(r.get('pages') or '')] if x)
        aff = ''.join(f'<li><strong>{h(a["author"])}</strong>: {h(a["affiliation"])}</li>' for a in r['affiliations'])
        cards.append(
            f'<li class="pub" data-year="{r["year"]}" data-kind="{r["kind"]}" data-area="{r["area"]}" data-faculty="{" ".join(r["faculty"])}">'
            f'<p class="pub-tags"><span class="pub-area pub-area-{r["area"]}">{h(AREA_LABEL[r["area"]][i])}</span><span>{h(KINDS[r["kind"]][i])}</span></p>'
            f'<h4><a href="{h(r["url"])}" target="_blank" rel="noopener">{h(r["title"])}</a></h4>'
            f'<p class="pub-authors">{author_html}</p><p class="pub-cite">{cite}</p>'
            f'<details><summary>{t("Afiliación OAN y fuentes", "OAN affiliation and sources")}</summary><ul>{aff}</ul>'
            f'<p><a href="{h(r["affiliationSource"])}" target="_blank" rel="noopener">OpenAlex</a>, '
            f'<a href="{h(r["metadataSource"])}" target="_blank" rel="noopener">{t("metadatos en Crossref", "Crossref metadata")}</a>, DOI {h(r["doi"])}</p></details></li>')
    cards.append('</ol></section>')

    journal_rows = ''.join(f'<li><span>{h(j)}</span><span>{c}</span></li>' for j, c in journals)
    main = f'''<main id="contenido" class="pubs">
<div class="page-hero"><div class="breadcrumb"><a href="{'index.html'}">{t("Inicio", "Home")}</a> / <a href="investigacion.html">{t("Investigación", "Research")}</a> / {t("Publicaciones", "Publications")}</div>
<h1>{t("Publicaciones del Observatorio", "Observatory publications")}</h1>
<p>{t(f"{n} trabajos publicados entre {y0} y {y1} con afiliación explícita al Observatorio Astronómico Nacional. {recent} de ellos son de los últimos cinco años.",
      f"{n} works published between {y0} and {y1} with an explicit affiliation to the National Astronomical Observatory. {recent} of them are from the last five years.")}</p></div>

<section class="pub-chart" aria-labelledby="chart-title">
 <div class="pub-chart-head"><h2 id="chart-title">{t("Producción por año", "Output by year")}</h2>
 <p>{t(f"El año con más publicaciones fue {max(years, key=years.get)}, con {peak}. Toca una barra para ver ese año.", f"The busiest year was {max(years, key=years.get)}, with {peak}. Select a bar to see that year.")}</p></div>
 <div class="pub-bars">{bars}</div>
 <dl class="pub-facts">
  <div><dt>{t("Artículos de revista", "Journal articles")}</dt><dd>{kinds["article"]}</dd></div>
  <div><dt>{t("Memorias y capítulos", "Proceedings & chapters")}</dt><dd>{kinds["proceedings"]}</dd></div>
  <div><dt>{t("Prepublicaciones", "Preprints")}</dt><dd>{kinds["preprint"]}</dd></div>
  <div><dt>{t("Con profesores de planta", "With full-time faculty")}</dt><dd>{sum(1 for r in PUBS if r["faculty"])}</dd></div>
 </dl>
 <div class="pub-journals"><h3>{t("Revistas más frecuentes", "Most frequent journals")}</h3><ol>{journal_rows}</ol></div>
</section>

<section class="pub-groups-wrap" aria-labelledby="groups-title"><h2 id="groups-title">{t("Grupos de investigación", "Research groups")}</h2><div class="pub-groups">{groups}</div></section>

<section class="pub-browser" aria-labelledby="catalog-title">
 <h2 id="catalog-title">{t("Catálogo", "Catalogue")}</h2>
 <form class="pub-search" role="search" id="pub-form">
  <label for="pub-q">{t("Busca por título, autor o revista", "Search by title, author or journal")}</label>
  <input id="pub-q" name="q" type="search" autocomplete="off" placeholder="{t("Por ejemplo: fulguraciones, Portilla, Solar Physics…", "For example: flares, Portilla, Solar Physics…")}">
 </form>
 <div class="pub-layout">
  <aside class="pub-filters" aria-label="{t("Filtros", "Filters")}">
   <details class="pub-filters-toggle" open><summary>{t("Filtros", "Filters")}</summary>
   {facet("area", t("Áreas", "Areas"), area_items)}
   {facet("faculty", t("Profesores", "Faculty"), fac_items, counts=False)}
   {facet("kind", t("Tipo", "Type"), kind_items)}
   </details>
  </aside>
  <div class="pub-results">
   <div class="pub-status"><p id="pub-count" role="status" aria-live="polite">{n} {t("publicaciones", "publications")}</p><div class="pub-active" id="pub-active"></div></div>
   <p id="pub-empty" class="pub-empty" hidden>{t("Ninguna publicación coincide. Quita algún filtro o prueba otra palabra.", "No publications match. Remove a filter or try another word.")}</p>
   {"".join(cards)}
  </div>
 </div>
 <details class="catalog-method"><summary>{t("Cómo se armó este catálogo", "How this catalogue was built")}</summary>
 <p>{t("Cada registro identifica expresamente al OAN y a la Universidad Nacional de Colombia en la afiliación (OpenAlex), con títulos, DOI, autores y años contrastados en Crossref. Las prepublicaciones se marcan aparte. Es un catálogo en ampliación, no un inventario exhaustivo. Corte de búsqueda: 2 de octubre de 2026.",
       "Every record explicitly names OAN and Universidad Nacional de Colombia in its affiliation (OpenAlex), with titles, DOIs, authors and years checked in Crossref. Preprints are labelled separately. It is an expanding catalogue, not an exhaustive inventory. Search cutoff: October 2, 2026.")}</p>
 <p>{t("Las áreas se asignan de forma automática a partir del título y pueden tener errores. Los profesores destacados en negrita son los de planta; la búsqueda incluye a todos los autores.",
       "Areas are assigned automatically from each title and may contain errors. Full-time faculty appear in bold; search covers every author.")}</p></details>
</section>
</main>'''
    out = ROOT / ('en/publicaciones.html' if en else 'publicaciones.html')
    out.write_text(head + main + foot)
    return out


if __name__ == '__main__':
    for en in (False, True):
        print('wrote', build(en).relative_to(ROOT))
