"""Shared research-area and faculty rules for the publications page (title keywords, first match wins)."""
import html, re, unicodedata

def norm(s):
    return unicodedata.normalize('NFD', html.unescape(s)).encode('ascii', 'ignore').decode().lower()

AREAS = [
    ('historia', 'Historia y sociedad', 'History & society',
     r'histor|geocentr|circunnaveg|heritage|patrimon|siglo|manuscrit|santafe|nuevo reino|granada|flammarion|benito|ramirez|aurora|1687|1859|astronomy in colombia|colombian astronomer|'
     r'inclus|women|diversi|communicat|astrotour|scientific culture|redlcc|educa|teaching|ensenanza|outreach|divulg|light poll|lighting|potential sites'),
    ('estrellas', 'Estrellas y variabilidad', 'Stars & variability',
     r'\bstars?\b|stellar|variable star|binar|open cluster|globular cluster|double cluster|cepheid|rr lyrae|tess|young stellar|t tauri|herbig|pulsat|estrella|eclipsing|nova\b|white dwarf|cumulo'),
    ('solar', 'Sol y clima espacial', 'Sun & space weather',
     r'\bsun\b|solar|sunspot|sunquake|flare|corona|chromospher|photospher|space weather|heliospher|\bsol\b|granul|\bcme|ionospher|geomagnet|'
     r'radio burst|reconnection|separatrix|active region|plasma|turbulen|spacecraft|magnetic flux'),
    ('sistema', 'Sistema solar y mecánica celeste', 'Solar system & celestial mechanics',
     r'asteroid|comet|planet|orbit|celestial mechanic|meteor|lunar|moon|kuiper|trojan|resonan|exoplanet|mecanica celeste|asteroide|dos cuerpos|tres cuerpos|body problem|satelite|ecuaciones de movimiento'),
    ('gravitacion', 'Gravitación y física teórica', 'Gravitation & theoretical physics',
     r'black hole|agujero|gravit|relativ|wormhole|spacetime|kerr|schwarzschild|einstein|gauge|scalar field|quantum|cuantic|lens|hawking|hawing|unruh|compact object|black shell|dirac|entanglement'),
    ('cosmologia', 'Galaxias y cosmología', 'Galaxies & cosmology',
     r'galax|cosmolog|universe|dark|\bagn|quasar|cuasar|redshift|large.scale|inflat|inflac|cmb|halo|baryon|hubble'),
    ('computo', 'Instrumentación y cómputo', 'Instrumentation & computing',
     r'instrument|telescop|detector|camera|pipeline|machine learning|neural|deep learning|software|algorithm|photometr|calibrat|hydrodynamic|numerical|simulation|computacional'),
]
OTHER = ('otros', 'Astroquímica y astrobiología', 'Astrochemistry & astrobiology')

def area(title):
    t = norm(title)
    for key, *_ , rx in AREAS:
        if re.search(rx, t):
            return key
    return OTHER[0]

# Full-time faculty (source/faculty-cvlac.json) with the name forms used in publication records.
FACULTY = [
    ('calvo', 'Benjamín Calvo Mozo', r'calvo', 'b'),
    ('larranaga', 'Eduard Alexis Larrañaga Rubio', r'larranaga', 'e'),
    ('pinzon', 'Giovanni Pinzón Estrada', r'pinzon', 'g'),
    ('garcia-farieta', 'Jorge Enrique García Farieta', r'garcia-farieta|garcia farieta|farieta', 'j'),
    ('portilla', 'José Gregorio Portilla Barbosa', r'portilla', 'j'),
    ('arenas', 'José Robel Arenas Salazar', r'arenas', 'j'),
    ('tejeiro', 'Juan Manuel Tejeiro Sarmiento', r'tejeiro', 'j'),
    ('castaneda', 'Leonardo Castañeda Colorado', r'castaneda', 'l'),
    ('higuera', 'Mario Armando Higuera Garzón', r'higuera', 'm'),
    ('vargas', 'Santiago Vargas Domínguez', r'vargas', 's'),
]

def faculty(authors):
    found = []
    for key, _, sur, ini in FACULTY:
        for a in authors:
            na = norm(a)
            if re.search(r'\b(' + sur + r')\b', na) and na.split()[0][0] == ini:
                found.append(key)
                break
    return found
