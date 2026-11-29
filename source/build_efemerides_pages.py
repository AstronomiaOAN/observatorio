"""Write efemerides.html and en/efemerides.html (the page shell; data comes from assets/efemerides-data.js).

Run from the project root:  python3 source/build_efemerides_pages.py
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def build(en):
    t = lambda es, eng: eng if en else es
    shell = (ROOT / ('en/academia.html' if en else 'academia.html')).read_text()
    head, foot = shell[:shell.find('<main')], shell[shell.find('</main>') + len('</main>'):]
    title = t('Efemérides del mes', 'This month’s sky')
    head = re.sub(r'<title>[^<]*</title>', f'<title>{title} · OAN Colombia</title>', head, count=1)
    head = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="' + t(
        'Fases de la Luna, planetas visibles, lluvias de meteoros, eclipses y horas del Sol, calculados cada mes para Bogotá por el Observatorio Astronómico Nacional.',
        'Moon phases, visible planets, meteor showers, eclipses and sunrise times, calculated each month for Bogotá by the National Astronomical Observatory.') + '">', head, count=1)
    head = head.replace('academia.html" aria-current="true"', 'efemerides.html" aria-current="true"').replace(
        'href="../academia.html">ES', 'href="../efemerides.html">ES').replace('href="en/academia.html">EN', 'href="en/efemerides.html">EN')
    a = ('../' if en else '') + 'assets/'
    head = head.replace('</head>', f'<link rel="stylesheet" href="{a}efemerides.css"></head>', 1)
    foot = foot.replace('</body>', f'<script defer src="{a}efemerides-data.js"></script><script defer src="{a}efemerides.js"></script></body>', 1)
    main = f'''<main id="contenido" class="eph">
<div class="page-hero"><div class="breadcrumb"><a href="index.html">{t("Inicio", "Home")}</a> / {title}</div>
<h1 class="eph-title">{title}</h1>
<p>{t("Lo que se puede ver desde Bogotá cada mes: la Luna, los planetas, las lluvias de meteoros y los eclipses. Calculado por el Observatorio para su sede académica (4° 38′ N, 74° 05′ O), en hora de Colombia.",
      "What you can see from Bogotá each month: the Moon, the planets, meteor showers and eclipses. Calculated by the Observatory for its academic campus (4° 38′ N, 74° 05′ W), in Colombia time.")}</p>
<nav class="eph-nav" aria-label="{t("Cambiar de mes", "Change month")}"><button type="button" class="eph-prev" aria-label="{t("Mes anterior", "Previous month")}">← <span>{t("Anterior", "Previous")}</span></button><button type="button" class="eph-next" aria-label="{t("Mes siguiente", "Next month")}"><span>{t("Siguiente", "Next")}</span> →</button></nav></div>
<p class="eph-loading">{t("Cargando las efemérides…", "Loading the ephemerides…")}</p>
<noscript><p class="eph-loading">{t("Activa JavaScript para ver las efemérides del mes.", "Turn on JavaScript to see this month’s sky.")}</p></noscript>
<div class="eph-body">
<section class="eph-highlight" aria-labelledby="eph-highlight-title"></section>
<section class="eph-section" aria-labelledby="cal-title">
 <div class="eph-section-head"><h2 id="cal-title">{t("Calendario del mes", "Month calendar")}</h2><button class="button eph-ics" type="button">{t("Agregar al calendario", "Add to calendar")}</button></div>
 <div class="eph-month" role="grid" aria-labelledby="cal-title"></div>
 <ol class="eph-events"></ol>
</section>
<section class="eph-section" aria-labelledby="planets-title">
 <h2 id="planets-title">{t("Planetas a simple vista", "Naked-eye planets")}</h2>
 <p class="eph-sub">{t("Situación a mediados de mes.", "Mid-month positions.")}</p>
 <div class="table-scroll"><table class="eph-planets"><thead><tr><th scope="col">{t("Planeta", "Planet")}</th><th scope="col">{t("Cuándo verlo", "When to look")}</th><th scope="col">{t("Constelación", "Constellation")}</th><th scope="col">{t("Brillo", "Brightness")}</th></tr></thead><tbody></tbody></table></div>
</section>
<section class="eph-section eph-sun" aria-labelledby="sun-title"><h2 id="sun-title">{t("El Sol en Bogotá", "The Sun in Bogotá")}</h2><dl></dl>
 <p>{t("Cerca del ecuador el día dura casi lo mismo todo el año: entre unas 11 h 50 min y 12 h 25 min.", "Near the equator, days last almost the same all year: between about 11 h 50 min and 12 h 25 min.")}</p></section>
<section class="eph-section eph-tips" aria-labelledby="tips-title"><h2 id="tips-title">{t("Para observar mejor", "Tips for observing")}</h2>
 <ul><li>{t("Aléjate de las luces de la ciudad y deja que tus ojos se acostumbren a la oscuridad durante 20 minutos.", "Get away from city lights and give your eyes 20 minutes to adapt to the dark.")}</li>
 <li>{t("Los planetas no titilan como las estrellas: así los reconoces.", "Planets don’t twinkle like stars: that is how to spot them.")}</li>
 <li>{t("Nunca mires el Sol sin filtros certificados, ni siquiera durante un eclipse.", "Never look at the Sun without certified filters, not even during an eclipse.")}</li>
 <li>{t("¿Quieres mirar por un telescopio?", "Want to look through a telescope?")} <a href="servicios.html">{t("Consulta las visitas y noches de observación del OAN", "See the OAN’s visits and observing nights")}</a>.</li></ul></section>
<p class="eph-note">{t("Cálculos propios del Observatorio con Astronomy Engine. Las horas de fenómenos que duran varias horas, como la Luna junto a un planeta, indican un buen momento para verlos. La lista de lluvias de meteoros usa sus fechas habituales de máximo.",
   "Calculated by the Observatory with Astronomy Engine. For events that last several hours, such as the Moon near a planet, the time shown is a good moment to look. Meteor shower peaks use their usual dates.")}</p>
</div>
</main>'''
    out = ROOT / ('en/efemerides.html' if en else 'efemerides.html')
    out.write_text(head + main + foot)
    return out


if __name__ == '__main__':
    for en in (False, True):
        print('wrote', build(en).relative_to(ROOT))
