# Pasaporte Estelar

Programa de asistencia de Jueves bajo las estrellas: cada charla presencial suma un sello y quienes más sellos junten reciben premios.

## Piezas

- `jueves.html`, sección `#pasaporte-estelar`: presentación del programa y campo para consultar el pasaporte con el correo.
- `mi-pasaporte.html`: página personal con sellos, nivel, puntos, puesto en el ranking y estado de la rifa. `mi-pasaporte.html#demo` muestra un pasaporte de ejemplo.
- `pasaporte/config.js`: dirección del script de Google. Vacía: se usa `temporada.json`.
- `pasaporte/apps-script/Codigo.gs`: script de la hoja de Google que responde a las consultas.
- `pasaporte/temporada.json`: datos publicados para la alternativa sin script.
- `pasaporte/convertir.html`: herramienta que genera `temporada.json` a partir de la pestaña Exportar de la hoja de seguimiento.
- `assets/pasaporte.css`, `assets/pasaporte-comun.js`, `assets/pasaporte.js`, `assets/mi-pasaporte.js`: estilos y código, sin dependencias externas.
- `assets/pasaporte-libro.js`: la libreta del pasaporte (portada con el logo del OAN y cielo estrellado, páginas con esfera armilar), la foto opcional y la versión para imprimir o guardar en PDF (una página A6 por hoja).
- `assets/logo-oan-fondo-oscuro.png`: logo del Observatorio para fondo oscuro, usado en la portada.
- La foto del titular se guarda solo en el navegador de la persona (localStorage); nunca se envía ni se publica.
- `assets/vendor/qrcode.js`: generador de códigos QR de Kazuhiko Arase (licencia MIT, encabezado en el archivo).
- `assets/fonts/`: Big Shoulders Display, con su licencia SIL Open Font License.
- `source/pasaporte-seccion.html`: copia de la sección insertada en `jueves.html`.

## Datos en vivo desde Google Sheets (recomendado)

La hoja de seguimiento en Google Drive recibe las respuestas del Google Form y calcula el Ranking. El script `pasaporte/apps-script/Codigo.gs`, instalado en esa hoja como aplicación web, responde a cada consulta de `mi-pasaporte.html` con los datos de una sola persona.

1. En la hoja: Extensiones > Apps Script, pegar `Codigo.gs`, guardar.
2. Implementar > Nueva implementación > Aplicación web. Ejecutar como: Yo. Quién tiene acceso: Cualquier usuario. Autorizar.
3. Copiar la dirección que termina en `/exec` en `pasaporte/config.js` (`window.PASAPORTE_SCRIPT`).

4. En la hoja, pega en Configuración B7 el enlace prellenado del formulario con la charla 1 (Formulario > ⋮ > Obtener enlace rellenado previamente). El script lo cambia por el número de la charla de la semana, y `jueves.html` muestra ese enlace y su código QR en «Registro de esta semana».

Si se cambia el código del script, hay que publicar una versión nueva (Implementar > Gestionar implementaciones > Editar > Nueva versión) para conservar la misma dirección.

## Alternativa sin script: archivo semanal

1. En la hoja de seguimiento, abre la pestaña Exportar y descárgala como CSV.
2. Abre `pasaporte/convertir.html` (en el sitio publicado o en local), carga el CSV, revisa la temporada y pulsa «Generar archivo».
3. Reemplaza `pasaporte/temporada.json` en el repositorio por el archivo descargado.

## Privacidad

Los correos nunca se publican. Cada correo se normaliza (sin espacios, en minúsculas) y se convierte en un código con SHA-256 y una sal fija (`assets/pasaporte-comun.js`); `temporada.json` solo guarda ese código, el primer nombre, los números de las charlas, los puntos y el puesto. La consulta repite el mismo cálculo en el navegador de la persona y busca su código; el correo no sale de su equipo. Quien conozca el correo de otra persona puede ver su pasaporte, que solo contiene datos de asistencia.

Si se cambia la sal, hay que volver a generar `temporada.json`.

## Créditos de imágenes

- Mapa celeste antiguo (`assets/mapa-celeste-sepia.svg` y `assets/mapa-celeste-oro.svg`): generado con `source/generar_mapa_celeste.py` a partir de los datos de d3-celestial (estrellas Hipparcos, líneas de constelaciones y Vía Láctea; licencia BSD-3-Clause). Para regenerarlo: `npm i d3-celestial` y `python3 source/generar_mapa_celeste.py node_modules/d3-celestial/data`.

- Rho Ophiuchi (`assets/rho-ophiuchi.jpg`): NASA, ESA, CSA, STScI, K. Pontoppidan (STScI), A. Pagan (STScI).
- Acantilados Cósmicos, Nebulosa de Carina (`assets/cosmic-cliffs.jpg`): NASA, ESA, CSA, STScI.
