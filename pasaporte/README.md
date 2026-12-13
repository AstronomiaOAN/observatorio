# Pasaporte Estelar

Programa de asistencia de Jueves bajo las estrellas: cada charla presencial suma un sello y quienes más sellos junten reciben premios.

## Piezas

- `jueves.html`, sección `#pasaporte-estelar`: presentación del programa y campo para consultar el pasaporte con el correo.
- `mi-pasaporte.html`: página personal con sellos, nivel, puntos, puesto en el ranking y estado de la rifa. `mi-pasaporte.html#demo` muestra un pasaporte de ejemplo.
- `pasaporte/temporada.json`: datos publicados. Se reemplaza cada semana.
- `pasaporte/convertir.html`: herramienta que genera `temporada.json` a partir de la pestaña Exportar de la hoja de seguimiento.
- `assets/pasaporte.css`, `assets/pasaporte-comun.js`, `assets/pasaporte.js`, `assets/mi-pasaporte.js`: estilos y código, sin dependencias externas.
- `assets/fonts/`: Big Shoulders Display, con su licencia SIL Open Font License.
- `source/pasaporte-seccion.html`: copia de la sección insertada en `jueves.html`.

## Actualizar los datos cada semana

1. En la hoja de seguimiento, abre la pestaña Exportar y descárgala como CSV.
2. Abre `pasaporte/convertir.html` (en el sitio publicado o en local), carga el CSV, revisa la temporada y pulsa «Generar archivo».
3. Reemplaza `pasaporte/temporada.json` en el repositorio por el archivo descargado.

## Privacidad

Los correos nunca se publican. Cada correo se normaliza (sin espacios, en minúsculas) y se convierte en un código con SHA-256 y una sal fija (`assets/pasaporte-comun.js`); `temporada.json` solo guarda ese código, el primer nombre, los números de las charlas, los puntos y el puesto. La consulta repite el mismo cálculo en el navegador de la persona y busca su código; el correo no sale de su equipo. Quien conozca el correo de otra persona puede ver su pasaporte, que solo contiene datos de asistencia.

Si se cambia la sal, hay que volver a generar `temporada.json`.

## Créditos de imágenes

- Rho Ophiuchi (`assets/rho-ophiuchi.jpg`): NASA, ESA, CSA, STScI, K. Pontoppidan (STScI), A. Pagan (STScI).
- Acantilados Cósmicos, Nebulosa de Carina (`assets/cosmic-cliffs.jpg`): NASA, ESA, CSA, STScI.
