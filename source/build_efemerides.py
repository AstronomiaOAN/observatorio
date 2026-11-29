"""Compute monthly ephemerides for Bogotá and write assets/efemerides-data.js.

Requires `pip install astronomy-engine` (in .venv). Run from the project root, e.g. once a year:
    .venv/bin/python source/build_efemerides.py 2026-12 2027-12
Times are Colombia time (UTC−5, no daylight saving). Location: OAN academic campus.
"""
import datetime as dt
import json
import sys
from pathlib import Path

import astronomy as A

ROOT = Path(__file__).resolve().parent.parent
LAT, LON, ELEV = 4.6383, -74.0833, 2600
OBS = A.Observer(LAT, LON, ELEV)
TZ = dt.timezone(dt.timedelta(hours=-5))
PLANETS = [A.Body.Mercury, A.Body.Venus, A.Body.Mars, A.Body.Jupiter, A.Body.Saturn]
PNAME = {'Mercury': ('Mercurio', 'Mercury'), 'Venus': ('Venus', 'Venus'), 'Mars': ('Marte', 'Mars'), 'Jupiter': ('Júpiter', 'Jupiter'), 'Saturn': ('Saturno', 'Saturn')}
CONST_ES = {'Aries': 'Aries', 'Taurus': 'Tauro', 'Gemini': 'Géminis', 'Cancer': 'Cáncer', 'Leo': 'Leo', 'Virgo': 'Virgo', 'Libra': 'Libra',
            'Scorpius': 'Escorpio', 'Ophiuchus': 'Ofiuco', 'Sagittarius': 'Sagitario', 'Capricornus': 'Capricornio', 'Aquarius': 'Acuario',
            'Pisces': 'Piscis', 'Cetus': 'Ceto', 'Orion': 'Orión', 'Sextans': 'Sextante', 'Hydra': 'Hidra', 'Crater': 'Copa', 'Corvus': 'Cuervo',
            'Auriga': 'Auriga', 'Pegasus': 'Pegaso', 'Aquila': 'Águila', 'Serpens': 'Serpiente', 'Scutum': 'Escudo', 'Monoceros': 'Unicornio', 'Canis Minor': 'Can Menor'}
# Annual showers: (es, en, peak month, peak day, typical rate in a dark sky per hour, direction to look es/en)
SHOWERS = [('Cuadrántidas', 'Quadrantids', 1, 4, 80, 'noreste', 'northeast'), ('Líridas', 'Lyrids', 4, 22, 18, 'noreste', 'northeast'),
           ('Eta Acuáridas', 'Eta Aquariids', 5, 6, 50, 'este', 'east'), ('Delta Acuáridas', 'Delta Aquariids', 7, 30, 20, 'sureste', 'southeast'),
           ('Perseidas', 'Perseids', 8, 12, 100, 'noreste', 'northeast'), ('Oriónidas', 'Orionids', 10, 21, 20, 'este', 'east'),
           ('Leónidas', 'Leonids', 11, 17, 15, 'este', 'east'), ('Gemínidas', 'Geminids', 12, 14, 120, 'noreste', 'northeast'),
           ('Úrsidas', 'Ursids', 12, 22, 10, 'norte', 'north')]
MONTHS_ES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']


def local(t):
    return t.Utc().replace(tzinfo=dt.timezone.utc).astimezone(TZ)


def at_local(y, m, d, h=0, mi=0):
    return A.Time.Make(y, m, d, h + 5, mi, 0) if h + 5 < 24 else A.Time.Make(y, m, d, h, mi, 0).AddDays(5 / 24)


def hhmm(t, round_to=1):
    d = local(t)
    minutes = int(round((d.hour * 60 + d.minute + d.second / 60) / round_to) * round_to) % 1440
    return f'{minutes // 60}:{minutes % 60:02d}'


def sep(a, b, t):
    return A.AngleBetween(A.Equator(a, t, OBS, True, True).vec, A.Equator(b, t, OBS, True, True).vec)


def month(y, m):
    start = at_local(y, m, 1)
    ny, nm = (y + 1, 1) if m == 12 else (y, m + 1)
    end = at_local(ny, nm, 1)
    inside = lambda t: start.ut <= t.ut < end.ut
    events = []

    def add(t, kind, es, en, note_es='', note_en='', score=0):
        d = local(t)
        events.append(dict(day=d.day, time=hhmm(t), kind=kind, es=es, en=en, note_es=note_es, note_en=note_en, score=score))

    # Moon phases
    q = A.SearchMoonQuarter(start.AddDays(-8))
    full_moons = []
    while q.time.ut < end.ut:
        if inside(q.time):
            names = [('Luna nueva', 'New moon'), ('Cuarto creciente', 'First quarter'), ('Luna llena', 'Full moon'), ('Cuarto menguante', 'Last quarter')][q.quarter]
            note = ('Las noches más oscuras del mes.', 'The darkest nights of the month.') if q.quarter == 0 else ('', '')
            add(q.time, 'moon', *names, *note, score=1)
            if q.quarter == 2:
                full_moons.append(q.time)
        q = A.NextMoonQuarter(q)
    # Perigee / apogee; a full moon within a day of perigee is worth highlighting.
    ap = A.SearchLunarApsis(start.AddDays(-30))
    while ap.time.ut < end.ut:
        if inside(ap.time):
            km = f'{ap.dist_km:,.0f}'.replace(',', ' ')
            if ap.kind == A.ApsisKind.Pericenter:
                near = [f for f in full_moons if abs(f.ut - ap.time.ut) < 1.5]
                if near:
                    add(ap.time, 'star', f'Superluna: perigeo a {km} km', f'Supermoon: perigee at {km} km',
                        'La Luna llena coincide con el punto más cercano de su órbita y se ve un poco más grande y brillante.',
                        'The full Moon coincides with the closest point of its orbit and looks slightly larger and brighter.', score=5)
                else:
                    add(ap.time, 'moon', f'Perigeo: la Luna a {km} km', f'Perigee: the Moon at {km} km', score=0)
            else:
                add(ap.time, 'moon', f'Apogeo: la Luna a {km} km', f'Apogee: the Moon at {km} km', score=0)
        ap = A.NextLunarApsis(ap)
    # Equinoxes and solstices
    s = A.Seasons(y)
    for t, es, en in [(s.mar_equinox, 'Equinoccio de marzo', 'March equinox'), (s.jun_solstice, 'Solsticio de junio', 'June solstice'),
                      (s.sep_equinox, 'Equinoccio de septiembre', 'September equinox'), (s.dec_solstice, 'Solsticio de diciembre', 'December solstice')]:
        if inside(t):
            add(t, 'star', es, en, 'Cerca del ecuador la duración del día cambia poco a lo largo del año.',
                'Near the equator, day length barely changes through the year.', score=4)
    # Eclipses visible from Bogotá
    le = A.SearchLunarEclipse(start)
    if inside(le.peak):
        alt = A.Horizon(le.peak, OBS, *(lambda e: (e.ra, e.dec))(A.Equator(A.Body.Moon, le.peak, OBS, True, True)), A.Refraction.Normal).altitude
        kind = {'Penumbral': ('penumbral', 'penumbral'), 'Partial': ('parcial', 'partial'), 'Total': ('total', 'total')}[le.kind.name]
        if alt > 0:
            add(le.peak, 'star', f'Eclipse {kind[0]} de Luna', f'{kind[1].capitalize()} lunar eclipse',
                ('Visible desde Bogotá si el cielo está despejado.' + (' Es sutil: la Luna solo se oscurece un poco.' if le.kind.name == 'Penumbral' else '')),
                ('Visible from Bogotá if skies are clear.' + (' It is subtle: the Moon only dims slightly.' if le.kind.name == 'Penumbral' else '')),
                score=3 if le.kind.name == 'Penumbral' else 10)
    se = A.SearchLocalSolarEclipse(start, OBS)
    if inside(se.peak.time) and se.peak.altitude > 0:
        pct = round(se.obscuration * 100)
        add(se.peak.time, 'star', f'Eclipse solar: el Sol cubierto en un {pct} %', f'Solar eclipse: {pct}% of the Sun covered',
            'Nunca mires el Sol sin filtros certificados.', 'Never look at the Sun without certified filters.', score=10)
    # Meteor showers, rated by moonlight at the peak.
    for es, en, mm, dd, zhr, dir_es, dir_en in SHOWERS:
        if mm != m:
            continue
        t = at_local(y, mm, dd, 3)
        lit = A.Illumination(A.Body.Moon, t).phase_fraction
        good = lit < 0.45
        note_es = (f'Noche del {dd - 1} al {dd}, mejor de madrugada mirando al {dir_es}. '
                   + ('La Luna apenas molesta: buena noche para verlas.' if good else 'La Luna ilumina el cielo y oculta los meteoros más débiles.'))
        note_en = (f'Night of the {dd - 1}–{dd}, best before dawn looking {dir_en}. '
                   + ('Little moonlight: a good night to watch.' if good else 'Moonlight hides the fainter meteors.'))
        add(at_local(y, mm, dd - 1, 23), 'star' if good else 'sky', f'Máximo de las {es}', f'{en} peak', note_es, note_en,
            score=(zhr / 20 if good else 0.5))
        events[-1].update(shower=dict(es=es, en=en, zhr=zhr, dir_es=dir_es, dir_en=dir_en, moon=round(lit, 2), night=dd - 1))
    # Oppositions and greatest elongations: the best moments to see each planet.
    for b in PLANETS:
        name = PNAME[b.name]
        if b in (A.Body.Mercury, A.Body.Venus):
            me = A.SearchMaxElongation(b, start)
            if inside(me.time):
                evening = me.visibility == A.Visibility.Evening
                add(me.time, 'sky', f'{name[0]} en su máxima separación del Sol ({me.elongation:.0f}°)',
                    f'{name[1]} at greatest elongation ({me.elongation:.0f}°)',
                    'El mejor momento para verlo ' + ('al anochecer, hacia el oeste.' if evening else 'antes del amanecer, hacia el este.'),
                    'The best time to see it ' + ('after dusk, in the west.' if evening else 'before dawn, in the east.'),
                    score=3.5 if b == A.Body.Venus else 2.5)
        else:
            o = A.SearchRelativeLongitude(b, 0, start)
            if inside(o):
                add(o, 'star', f'{name[0]} en oposición', f'{name[1]} at opposition',
                    'Está en su punto más cercano y brillante del año: sale al anochecer y se ve toda la noche.',
                    'At its closest and brightest for the year: it rises at dusk and is up all night.', score=6)
    # Full moon is the fallback highlight for quiet months.
    for e in events:
        if e['es'] == 'Luna llena':
            e['score'] = 1.5
            e['note_es'] = e['note_es'] or 'Buena noche para mirar la Luna con binoculares, sobre todo en sus bordes.'
            e['note_en'] = e['note_en'] or 'A good night to look at the Moon through binoculars, especially along its edge.'
    # Moon close to bright planets (< 4°), described for the dark part of the night when the planet is up.
    for b in PLANETS:
        t, best = start, None
        series = []
        while t.ut < end.ut:
            series.append((t, sep(A.Body.Moon, b, t)))
            t = t.AddDays(1 / 24)
        for i in range(1, len(series) - 1):
            if series[i][1] < series[i - 1][1] and series[i][1] < series[i + 1][1] and series[i][1] < 4:
                tt, sp = series[i]
                if A.Elongation(b, tt).elongation < 20:
                    continue
                deg = f'{sp:.0f}°' if sp >= 1 else ('menos de 1°', 'less than 1°')
                name = PNAME[b.name]
                # Report it at the nearest dark hour (19:00 or 4:30) when the planet is well above the horizon.
                d = local(tt)
                options = []
                for k in (-1, 0, 1):
                    day = d + dt.timedelta(days=k)
                    for hour, minute in ((19, 0), (4, 30)):
                        o = at_local(day.year, day.month, day.day, hour, minute)
                        eqp = A.Equator(b, o, OBS, True, True)
                        hor = A.Horizon(o, OBS, eqp.ra, eqp.dec, A.Refraction.Normal)
                        if hor.altitude > 12:
                            options.append((abs(o.ut - tt.ut), o, hor.azimuth))
                if not options:
                    continue
                _, tt, az = min(options, key=lambda x: x[0])
                if not inside(tt):
                    continue
                sp = sep(A.Body.Moon, b, tt)  # the separation people will actually see at that hour
                if sp > 5:
                    continue
                deg = f'{sp:.0f}°' if sp >= 1 else ('menos de 1°', 'less than 1°')
                deg_es, deg_en = (deg, deg) if isinstance(deg, str) else deg
                side_es, side_en = ('este', 'east') if az < 180 else ('oeste', 'west')
                dawn = local(tt).hour < 12
                when_es = ('Antes del amanecer' if dawn else 'Al anochecer') + f', hacia el {side_es}.'
                when_en = ('Before dawn' if dawn else 'After dusk') + f', to the {side_en}.'
                add(tt, 'sky' if sp >= 2 else 'star', f'La Luna a {deg_es} de {name[0]}', f'The Moon {deg_en} from {name[1]}', when_es, when_en,
                    score=3 - sp / 2 + (1 if b in (A.Body.Venus, A.Body.Jupiter) else 0))
    events.sort(key=lambda e: (e['day'], int(e['time'].split(':')[0]) * 60 + int(e['time'].split(':')[1])))

    # Planets on the 15th
    mid = at_local(y, m, 15, 21)
    planets = []
    for b in PLANETS:
        el = A.Elongation(b, mid)
        eq = A.Equator(b, mid, OBS, True, True)
        con = A.Constellation(eq.ra, eq.dec).name
        mag = A.Illumination(b, mid).mag
        name = PNAME[b.name]
        rise = A.SearchRiseSet(b, OBS, A.Direction.Rise, at_local(y, m, 15, 12), 1)
        sett = A.SearchRiseSet(b, OBS, A.Direction.Set, at_local(y, m, 15, 12), 1)
        if el.elongation < 15:
            when = ('No se ve: está demasiado cerca del Sol.', 'Not visible: too close to the Sun.')
            visible = False
        elif el.elongation > 150:
            when = ('Toda la noche: sale al anochecer y se oculta al amanecer.', 'All night: rises at dusk and sets at dawn.')
            visible = True
        elif el.visibility == A.Visibility.Evening:
            when = (f'Al anochecer, hacia el oeste. Se oculta hacia las {hhmm(sett, 10)}.', f'After dusk, in the west. Sets around {hhmm(sett, 10)}.') if el.elongation < 90 else \
                   (f'Desde el anochecer, alto en el cielo. Se oculta hacia las {hhmm(sett, 10)}.', f'From dusk, high in the sky. Sets around {hhmm(sett, 10)}.')
            visible = True
        else:
            when = (f'Antes del amanecer, hacia el este. Sale hacia las {hhmm(rise, 10)}.', f'Before dawn, in the east. Rises around {hhmm(rise, 10)}.') if el.elongation < 90 else \
                   (f'Sale hacia las {hhmm(rise, 10)} y se ve hasta el amanecer.', f'Rises around {hhmm(rise, 10)} and stays up until dawn.')
            visible = True
        if b == A.Body.Mercury and visible and el.elongation < 20:
            when = (when[0] + ' Muy bajo y difícil.', when[1] + ' Very low and hard to spot.')
        bright = ('Deslumbrante', 'Dazzling') if mag < -3 else ('Muy brillante', 'Very bright') if mag < -1.5 else ('Brillante', 'Bright') if mag < 0.8 else ('Moderado', 'Moderate')
        planets.append(dict(es=name[0], en=name[1], when_es=when[0], when_en=when[1], const_es=CONST_ES.get(con, con), const_en=con,
                            bright_es=bright[0], bright_en=bright[1], mag=round(mag, 1), visible=visible))
    planets.sort(key=lambda p: (not p['visible'], p['mag']))

    # Sun at the start and end of the month
    last = (dt.date(ny, nm, 1) - dt.timedelta(days=1)).day
    sun = []
    for d in (1, last):
        r = A.SearchRiseSet(A.Body.Sun, OBS, A.Direction.Rise, at_local(y, m, d), 1)
        st = A.SearchRiseSet(A.Body.Sun, OBS, A.Direction.Set, at_local(y, m, d), 1)
        length = (st.ut - r.ut) * 24
        sun.append(dict(day=d, rise=hhmm(r), set=hhmm(st), length=f'{int(length)} h {round((length % 1) * 60):02d} min'))

    # Daily moon phase (0 = new, 0.5 = full) at 21:00 for the calendar
    phases = [round(A.MoonPhase(at_local(y, m, d, 21)) / 360, 3) for d in range(1, last + 1)]
    lights = [round(A.Illumination(A.Body.Moon, at_local(y, m, d, 21)).phase_fraction, 2) for d in range(1, last + 1)]

    top = max(events, key=lambda e: e['score'])
    highlight = dict(day=top['day'], es=top['es'], en=top['en'], note_es=top['note_es'], note_en=top['note_en'], shower=top.get('shower'))
    for e in events:
        e.pop('score')
    return dict(id=f'{y}-{m:02d}', year=y, month=m, label_es=f'{MONTHS_ES[m - 1]} de {y}', label_en=f'{MONTHS_EN[m - 1]} {y}',
                days=last, first_weekday=dt.date(y, m, 1).weekday(), phases=phases, lights=lights,
                highlight=highlight, events=events, planets=planets, sun=sun)


def main(a, b):
    y, m = map(int, a.split('-'))
    y1, m1 = map(int, b.split('-'))
    out = []
    while (y, m) <= (y1, m1):
        out.append(month(y, m))
        print('computed', out[-1]['id'], len(out[-1]['events']), 'events')
        y, m = (y + 1, 1) if m == 12 else (y, m + 1)
    data = dict(location=dict(lat=LAT, lon=LON, label_es='Sede académica del OAN, Bogotá', label_en='OAN academic campus, Bogotá'),
                generated=dt.date.today().isoformat(), source='Astronomy Engine (Don Cross), cálculo propio', months=out)
    # A script (not JSON) so the page also works when opened straight from disk, where fetch() is blocked.
    (ROOT / 'assets/efemerides-data.js').write_text('window.OAN_EFEMERIDES=' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')


if __name__ == '__main__':
    main(*(sys.argv[1:3] if len(sys.argv) > 2 else ('2026-12', '2027-12')))
