"""Genera el mapa celeste de estilo antiguo del Pasaporte Estelar.

Planisferio del hemisferio norte en proyección estereográfica (hasta -42° de declinación),
con estrellas reales, líneas de constelaciones, Vía Láctea, ecuador, eclíptica y
una corona graduada con horas en números romanos.

Datos: d3-celestial (licencia BSD-3-Clause), carpeta data/.
Uso: python3 source/generar_mapa_celeste.py RUTA/A/d3-celestial/data
Escribe assets/mapa-celeste-sepia.svg y assets/mapa-celeste-oro.svg.
"""
import json
import math
import sys
from pathlib import Path

DATOS = Path(sys.argv[1])
SALIDA = Path(__file__).resolve().parent.parent / "assets"

T = 1000          # lado del lienzo
C = T / 2         # centro
R = 425           # radio de la carta
DEC_MIN = -12     # borde de la carta
MAG_MAX = 5.0     # estrellas más débiles que se dibujan
OBLICUIDAD = math.radians(23.44)

K = R / math.tan(math.radians(90 - DEC_MIN) / 2)


def proyectar(ra, dec):
    dec = max(dec, -80)
    r = K * math.tan(math.radians(90 - dec) / 2)
    a = math.radians(ra)
    return C - r * math.sin(a), C + r * math.cos(a)


def f(x):
    return f"{x:.1f}".rstrip("0").rstrip(".")


def ruta(puntos, cerrar=False):
    if len(puntos) < 2:
        return ""
    d = "M" + " L".join(f"{f(x)} {f(y)}" for x, y in puntos)
    return d + ("Z" if cerrar else "")


def linea_coords(coords):
    return [proyectar(lon, lat) for lon, lat in coords]


def dentro(ra, dec, margen=4):
    return dec >= DEC_MIN - margen


def estrella_rayos(x, y, t):
    """Estrella de ocho puntas, como en los grabados antiguos."""
    pts = []
    for i in range(16):
        ang = math.pi / 8 * i - math.pi / 2
        rad = t if i % 2 == 0 else t * (0.42 if i % 4 == 0 else 0.3)
        if i % 4 == 2:
            rad = t * 0.62
        pts.append((x + rad * math.cos(ang), y + rad * math.sin(ang)))
    return ruta(pts, cerrar=True)


def romano(n):
    valores = [(10, "X"), (9, "IX"), (5, "V"), (4, "IV"), (1, "I")]
    s = ""
    for v, l in valores:
        while n >= v:
            s += l
            n -= v
    return s


def ecuatorial(lam, beta=0.0):
    lam, beta = math.radians(lam), math.radians(beta)
    dec = math.asin(math.sin(beta) * math.cos(OBLICUIDAD) + math.cos(beta) * math.sin(OBLICUIDAD) * math.sin(lam))
    ra = math.atan2(math.sin(lam) * math.cos(OBLICUIDAD) - math.tan(beta) * math.sin(OBLICUIDAD), math.cos(lam))
    return math.degrees(ra), math.degrees(dec)


def construir(tinta, fondo_via):
    partes = []
    add = partes.append
    add(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {T} {T}" width="{T}" height="{T}">')
    add(f'<defs><clipPath id="c"><circle cx="{C}" cy="{C}" r="{R}"/></clipPath></defs>')
    add(f'<g fill="none" stroke="{tinta}" stroke-linecap="round" stroke-linejoin="round">')

    # Vía Láctea: capas superpuestas, cada vez más densas
    mw = json.load(open(DATOS / "mw.json"))
    add(f'<g clip-path="url(#c)" fill="{fondo_via}" stroke="none">')
    for feat in mw["features"]:
        for poligono in feat["geometry"]["coordinates"]:
            for anillo in poligono:
                # Se omiten los contornos que rodean el polo sur: invertirían el relleno.
                if min(lat for lon, lat in anillo) < DEC_MIN - 25:
                    continue
                pts = [proyectar(lon, lat) for i, (lon, lat) in enumerate(anillo) if i % 3 == 0]
                d = ruta(pts, cerrar=True)
                if d:
                    add(f'<path d="{d}" opacity=".16"/>')
    add("</g>")

    # Cuadrícula: paralelos y horas
    add('<g clip-path="url(#c)" stroke-width=".8" opacity=".55">')
    for dec in (60, 30, -30):
        r = math.dist(proyectar(0, dec), (C, C))
        add(f'<circle cx="{C}" cy="{C}" r="{f(r)}" stroke-dasharray="2 5"/>')
    for h in range(24):
        a = h * 15
        x1, y1 = proyectar(a, 80 if h % 6 else 90)
        x2, y2 = proyectar(a, DEC_MIN)
        add(f'<path d="M{f(x1)} {f(y1)}L{f(x2)} {f(y2)}" stroke-dasharray="2 5"/>')
    add("</g>")

    # Ecuador y eclíptica
    r_ec = math.dist(proyectar(0, 0), (C, C))
    add(f'<circle cx="{C}" cy="{C}" r="{f(r_ec)}" stroke-width="1.3"/>')
    ecl = [proyectar(*ecuatorial(l)) for l in range(0, 361, 3)]
    add(f'<path d="{ruta(ecl)}" stroke-width="2.2" clip-path="url(#c)"/>')
    add(f'<path d="{ruta(ecl)}" stroke-width=".6" stroke="{fondo_via}" stroke-dasharray="6 6" clip-path="url(#c)"/>')

    # Líneas de las constelaciones
    lineas = json.load(open(DATOS / "constellations.lines.json"))
    add('<g clip-path="url(#c)" stroke-width="1">')
    for feat in lineas["features"]:
        for tramo in feat["geometry"]["coordinates"]:
            if all(lat < DEC_MIN - 2 for lon, lat in tramo):
                continue
            add(f'<path d="{ruta(linea_coords(tramo))}"/>')
    add("</g>")
    add("</g>")

    # Estrellas
    estrellas = json.load(open(DATOS / "stars.6.json"))
    add(f'<g clip-path="url(#c)" fill="{tinta}">')
    for feat in estrellas["features"]:
        mag = float(feat["properties"]["mag"])
        lon, lat = feat["geometry"]["coordinates"]
        if mag > MAG_MAX or lat < DEC_MIN - 2:
            continue
        x, y = proyectar(lon, lat)
        if mag < 1.6:
            add(f'<path d="{estrella_rayos(x, y, 10.5 - 2.2 * mag)}"/>')
        else:
            add(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(max(.7, 3.4 - .55 * mag))}"/>')
    add("</g>")

    # Nombres en latín
    nombres = json.load(open(DATOS / "constellations.json"))
    add(f'<g fill="{tinta}" font-family="Georgia, \'Times New Roman\', serif" font-style="italic" font-size="13" letter-spacing="1.5" text-anchor="middle" opacity=".9">')
    for feat in nombres["features"]:
        p = feat["properties"]
        lon, lat = feat["geometry"]["coordinates"]
        if lat < DEC_MIN + 6:
            continue
        x, y = proyectar(lon, lat)
        tam = 15 if p.get("rank") == "1" else 12
        add(f'<text x="{f(x)}" y="{f(y)}" font-size="{tam}">{p["la"].upper()}</text>')
    add("</g>")

    # Corona graduada
    add(f'<g fill="none" stroke="{tinta}">')
    add(f'<circle cx="{C}" cy="{C}" r="{R}" stroke-width="2.4"/>')
    add(f'<circle cx="{C}" cy="{C}" r="{R + 14}" stroke-width=".9"/>')
    add(f'<circle cx="{C}" cy="{C}" r="{R + 34}" stroke-width="2.4"/>')
    add(f'<circle cx="{C}" cy="{C}" r="{R + 38}" stroke-width=".7"/>')
    marcas = []
    for g in range(360):
        largo = 14 if g % 15 == 0 else (9 if g % 5 == 0 else 5)
        a = math.radians(g)
        x1, y1 = C - R * math.sin(a), C + R * math.cos(a)
        x2, y2 = C - (R + largo) * math.sin(a), C + (R + largo) * math.cos(a)
        marcas.append(f"M{f(x1)} {f(y1)}L{f(x2)} {f(y2)}")
    add(f'<path d="{"".join(marcas)}" stroke-width=".8"/>')
    add("</g>")
    add(f'<g fill="{tinta}" font-family="Georgia, \'Times New Roman\', serif" font-size="14" text-anchor="middle" letter-spacing="1">')
    for h in range(24):
        a = math.radians(h * 15)
        x, y = C - (R + 25) * math.sin(a), C + (R + 25) * math.cos(a)
        rot = -h * 15 + 180
        if math.cos(a) > 0.01:
            rot += 180  # en la mitad de abajo, el número se gira para leerse derecho
        add(f'<text x="{f(x)}" y="{f(y)}" dominant-baseline="middle" transform="rotate({rot} {f(x)} {f(y)})">{romano(h) if h else "XXIV"}</text>')
    add("</g>")

    # Rosa de los vientos en las esquinas y título en cartela
    add(f'<g fill="none" stroke="{tinta}" stroke-width="1">')
    for cx, cy in ((70, 70), (930, 70), (70, 930), (930, 930)):
        add(f'<circle cx="{cx}" cy="{cy}" r="26"/><circle cx="{cx}" cy="{cy}" r="3" fill="{tinta}"/>')
        add(f'<path d="M{cx} {cy - 40}L{cx + 6} {cy}L{cx} {cy + 40}L{cx - 6} {cy}Z M{cx - 40} {cy}L{cx} {cy - 6}L{cx + 40} {cy}L{cx} {cy + 6}Z" fill="{fondo_via}" fill-opacity=".35"/>')
    add("</g>")
    add(f'<g fill="{tinta}" font-family="Georgia, \'Times New Roman\', serif" text-anchor="middle">')
    add(f'<text x="{C}" y="988" font-size="18" letter-spacing="7">HEMISPHAERIUM BOREALE</text>')
    add("</g>")
    add("</svg>")
    return "".join(partes)


(SALIDA / "mapa-celeste-sepia.svg").write_text(construir("#5b4326", "#8a6a3c"), encoding="utf-8")
(SALIDA / "mapa-celeste-oro.svg").write_text(construir("#d9b96a", "#e8cf8c"), encoding="utf-8")
print("listo")
