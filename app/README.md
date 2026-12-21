# App móvil del OAN

App web instalable (PWA) del Observatorio Astronómico Nacional de Colombia. Se publica en
`https://astronomiaoan.co/observatorio/app/` y se instala desde el navegador del celular:

- **Android (Chrome):** menú ⋮ → «Instalar app» (o el botón «Instalar app» en la pestaña Más).
- **iPhone (Safari):** botón Compartir → «Añadir a pantalla de inicio».

## Qué incluye

- **Inicio:** cielo animado, fase de la Luna y horas de amanecer y atardecer en Bogotá (calculadas en el teléfono), accesos rápidos, sedes, últimas charlas, eventos y comunidad.
- **Explorar:** las 16 páginas del portal (profesores, academia, investigación, laboratorios, instrumentos, visitas, patrimonio, divulgación, Jueves, eSPECTRA, medios, isleIA, eventos, egresados, amigos, fuentes) con su contenido completo, índice de secciones y botón para compartir.
- **Charlas:** las conferencias de Jueves bajo las estrellas con búsqueda, filtro por año y charlas guardadas.
- **Visítanos:** solicitar visita, llamar, escribir, cómo llegar, horarios y preguntas frecuentes.
- **Más:** idioma, instalación, Pasaporte Estelar, FACSAT-2, contacto y redes.
- Búsqueda en todo el contenido, versión en español e inglés y funcionamiento sin conexión.

## Actualizar el contenido

La app lee `app/data/es.json` y `app/data/en.json`, que se generan a partir de las páginas HTML del portal.
Después de cambiar cualquier página, ejecuta desde la raíz del repositorio:

```
pip install beautifulsoup4 lxml
python3 source/build_app_data.py
```

Si cambias `app.js`, `app.css` o las imágenes de `app/img/`, sube también el número de `VERSION` en `app/sw.js`
para que los teléfonos que ya tienen la app descarguen la versión nueva.

## Archivos

- `index.html`, `app.css`, `app.js`: la app, sin dependencias externas.
- `manifest.webmanifest`, `sw.js`, `icons/`: instalación y modo sin conexión.
- `img/`: versiones livianas de las imágenes del portal.
- `data/`: contenido generado por `source/build_app_data.py`.
