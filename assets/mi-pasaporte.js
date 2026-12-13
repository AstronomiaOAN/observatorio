/* mi-pasaporte.html: muestra los sellos de una persona a partir del código de su correo.
   Datos: el script de Google de la hoja de seguimiento (pasaporte/config.js) o, si no está
   configurado, pasaporte/temporada.json generado con pasaporte/convertir.html. */
(function () {
  "use strict";
  var P = window.Pasaporte;
  var raiz = document.getElementById("pe-contenido");
  if (!P || !raiz) return;

  var URL_DATOS = "pasaporte/temporada.json";
  var esc = P.escapar;
  var datosCache = null;

  var DEMO = {
    temporada: "Ejemplo",
    actualizado: "2027-04-16",
    ajustes: { minimoRifa: 6, puntosPorAsistencia: 1 },
    niveles: [{ desde: 1, nombre: "Observador" }, { desde: 4, nombre: "Explorador" }, { desde: 7, nombre: "Navegante" }, { desde: 10, nombre: "Astrónomo del Jueves" }],
    charlas: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (n) {
      var d = new Date(Date.UTC(2027, 1, 4 + (n - 1) * 7));
      return { n: n, fecha: d.toISOString().slice(0, 10), titulo: n <= 4 ? ["El regreso a la Luna", "Asteroides: ciencia y riesgo", "Cielos de Chile", "Agujeros negros supermasivos"][n - 1] : "", ponente: "" };
    }),
    total: 87,
    personas: { demo: { nombre: "Valentina", sellos: [1, 2, 4, 6, 7, 9, 10], extra: 3, puntos: 10, puesto: 4 } }
  };

  function hoyISO() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function fechaLarga(iso) {
    if (!iso) return "";
    var p = iso.split("-");
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return d.toLocaleDateString("es-CO", { weekday: "long", day: "numeric", month: "long" });
  }

  function fechaCorta(iso) {
    if (!iso) return "";
    var p = iso.split("-");
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return d.toLocaleDateString("es-CO", { day: "numeric", month: "short" }).replace(".", "");
  }

  function plural(n, uno, varios) { return n + " " + (n === 1 ? uno : varios); }

  function codigoActual() {
    var h = window.location.hash.replace(/^#/, "");
    if (h === "demo") return "demo";
    var m = h.match(/(?:^|&)p=([0-9a-f]{20})(?:&|$)/);
    return m ? m[1] : null;
  }

  /* Con el script de Google configurado, se pide solo el pasaporte del código consultado. */
  function consultarScript(codigo) {
    var url = window.PASAPORTE_SCRIPT + (window.PASAPORTE_SCRIPT.indexOf("?") === -1 ? "?" : "&") + "p=" + encodeURIComponent(codigo);
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error("http");
      return r.json();
    }).then(function (d) {
      if (!d || d.ok === false) throw new Error("script");
      return { datos: d, persona: d.persona || null };
    });
  }

  function buscar(codigo) {
    if (window.PASAPORTE_SCRIPT) return consultarScript(codigo);
    return cargar().then(function (d) {
      return { datos: d, persona: (d.personas && d.personas[codigo]) || null };
    });
  }

  function cargar() {
    if (datosCache) return Promise.resolve(datosCache);
    return fetch(URL_DATOS, { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error("http");
      return r.json();
    }).then(function (d) { datosCache = d; return d; });
  }

  /* ---------- Formulario ---------- */
  function formulario(mensaje, esError) {
    document.title = "Mi pasaporte estelar · OAN Colombia";
    raiz.innerHTML =
      '<div class="pe-buscar">' +
      '<h3>Consulta tus sellos</h3>' +
      '<p>Escribe el correo que usaste al escanear el código QR en las charlas.</p>' +
      '<form id="pe-form" novalidate>' +
      '<label class="pe-visualmente-oculto" for="pe-correo" style="position:absolute;left:-9999px">Correo electrónico</label>' +
      '<input id="pe-correo" type="email" autocomplete="email" placeholder="nombre@correo.com" required>' +
      '<button class="pe-boton" type="submit">Ver mis sellos</button></form>' +
      '<p id="pe-aviso" role="status" aria-live="polite"' + (esError ? ' class="pe-error"' : "") + ">" +
      (mensaje || "Tu correo no se envía a ningún lado: se convierte en un código dentro de tu navegador.") + "</p>" +
      '<p class="pe-ayuda"><a href="#demo">Ver un pasaporte de ejemplo</a></p>' +
      "</div>";
    var form = document.getElementById("pe-form");
    var campo = document.getElementById("pe-correo");
    var aviso = document.getElementById("pe-aviso");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!P.correoValido(campo.value)) {
        aviso.textContent = "Escribe el correo completo, por ejemplo nombre@correo.com.";
        aviso.className = "pe-error";
        campo.focus();
        return;
      }
      P.codigoDeCorreo(campo.value).then(function (codigo) {
        window.location.hash = "p=" + codigo;
      }).catch(function () {
        aviso.textContent = "Tu navegador no permitió consultar el pasaporte. Actualízalo o prueba con otro navegador.";
        aviso.className = "pe-error";
      });
    });
    if (!esError) campo.focus({ preventScroll: true });
  }

  /* ---------- Pasaporte ---------- */
  function pasaporte(d, persona, esDemo) {
    var niveles = (d.niveles || []).slice().sort(function (a, b) { return a.desde - b.desde; });
    var sellos = (persona.sellos || []).slice().sort(function (a, b) { return a - b; });
    var k = sellos.length;
    var nv = P.nivelDe(k, niveles);
    var minimo = (d.ajustes && d.ajustes.minimoRifa) || 6;
    var charlas = d.charlas && d.charlas.length ? d.charlas : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (n) { return { n: n }; });
    var porNumero = {};
    charlas.forEach(function (c) { porNumero[c.n] = c; });
    var hoy = hoyISO();
    var proxima = charlas.filter(function (c) { return c.fecha && c.fecha >= hoy; })[0];

    document.title = "Pasaporte de " + persona.nombre + " · OAN Colombia";

    var rifa = k >= minimo
      ? "Estás en la rifa con " + plural(k, "boleto", "boletos") + "."
      : "Te " + (minimo - k === 1 ? "falta 1 sello" : "faltan " + (minimo - k) + " sellos") + " para entrar a la rifa.";
    var siguiente = nv.siguiente
      ? "Te " + (nv.siguiente.desde - k === 1 ? "falta 1 sello" : "faltan " + (nv.siguiente.desde - k) + " sellos") + " para ser " + nv.siguiente.nombre + "."
      : "Llegaste al nivel más alto de la temporada.";

    var casillas = charlas.map(function (c) {
      var on = sellos.indexOf(c.n) !== -1;
      return '<div class="pe-casilla' + (on ? " sellada" : "") + '" style="--giro:' + P.giro(c.n) + 'deg" role="listitem" aria-label="Charla ' + c.n + (on ? ": asististe" : ": sin sello") + '">' +
        '<span class="pe-n">' + c.n + (c.fecha ? '<span class="pe-fecha">' + esc(fechaCorta(c.fecha)) + "</span>" : "") + "</span>" +
        (on ? P.selloSVG(c.n, P.tinta(c.n)) : "") + "</div>";
    }).join("");

    var asistidas = sellos.map(function (n) {
      var c = porNumero[n] || {};
      var linea = c.titulo ? esc(c.titulo) : "Charla " + n;
      var meta = [c.fecha ? fechaLarga(c.fecha) : "", c.ponente || ""].filter(Boolean).map(esc).join(", ");
      return "<li><b>" + n + "</b><span>" + linea + (meta ? '<br><small style="color:var(--pe-suave)">' + meta + "</small>" : "") + "</span></li>";
    }).join("");

    var emblema = '<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="#4d5a72" stroke-width="1.2"><circle cx="32" cy="32" r="27"/><ellipse cx="32" cy="32" rx="27" ry="10"/><ellipse cx="32" cy="32" rx="10" ry="27"/></g><path fill="#b8322b" d="M32 20l3 8.5 9 .3-7.1 5.5 2.6 8.7L32 38l-7.5 5 2.6-8.7-7.1-5.5 9-.3z"/></svg>';

    var mrz1 = P.lineaMRZ("P COL " + persona.nombre + " OAN JUEVES");
    var mrz2 = P.lineaMRZ("SELLOS " + k + " " + (nv.actual ? nv.actual.nombre : "SIN NIVEL") + " " + (d.temporada || ""));

    raiz.innerHTML =
      '<div class="pe-libro">' +
        '<div class="pe-datos">' +
          '<svg class="pe-trama" id="pe-trama" aria-hidden="true" preserveAspectRatio="xMidYMid slice" viewBox="0 0 600 460"></svg>' +
          '<div class="pe-datos-cab"><div class="pe-emblema">' + emblema + "</div>" +
            '<div><span style="font-size:.8rem;color:var(--pe-suave)">Titular del pasaporte' + (esDemo ? " (ejemplo)" : "") + '</span><h2 class="pe-nombre">' + esc(persona.nombre) + "</h2></div></div>" +
          '<dl class="pe-campos">' +
            "<div><dt>Sellos</dt><dd>" + k + " <small>de " + charlas.length + "</small></dd></div>" +
            "<div><dt>Nivel</dt><dd>" + esc(nv.actual ? nv.actual.nombre : "Sin nivel") + "</dd></div>" +
            "<div><dt>Puntos</dt><dd>" + (persona.puntos != null ? persona.puntos : k) + (persona.extra ? " <small>" + persona.extra + " extra</small>" : "") + "</dd></div>" +
            "<div><dt>Puesto en el ranking</dt><dd>" + (persona.puesto || "–") + (d.total ? " <small>de " + d.total + "</small>" : "") + "</dd></div>" +
            '<div class="pe-ancho"><dt>Rifa final</dt><dd class="pe-texto">' + rifa + "</dd></div>" +
            '<div class="pe-ancho"><dt>Siguiente nivel</dt><dd class="pe-texto">' + siguiente + "</dd></div>" +
          "</dl>" +
        "</div>" +
        '<div class="pe-hoja">' +
          '<div class="pe-hoja-cab"><b>Temporada ' + esc(d.temporada || "") + "</b><span>Observatorio Astronómico Nacional, Bogotá</span></div>" +
          '<div class="pe-sellos" role="list">' + casillas + "</div>" +
          '<div class="pe-mrz" aria-hidden="true">' + esc(mrz1) + "<br>" + esc(mrz2) + "</div>" +
        "</div>" +
      "</div>" +
      '<div class="pe-proximo">' +
        (asistidas ? "<h3>Charlas a las que fuiste</h3><ul class=\"pe-asistidas\">" + asistidas + "</ul>" : "") +
        (proxima ? '<p style="margin-top:24px"><strong>Próxima charla:</strong> ' + esc(fechaLarga(proxima.fecha)) + " a las 6:30 p. m." + (proxima.titulo ? ": " + esc(proxima.titulo) : ".") + "</p>" : "") +
        '<div class="pe-acciones"><a class="pe-boton pe-boton-claro" href="#">Consultar otro correo</a><a class="pe-boton pe-boton-claro" href="jueves.html#pasaporte-estelar">Cómo funciona el pasaporte</a></div>' +
        (d.actualizado ? '<p class="pe-actualizado">Datos al ' + esc(fechaLarga(d.actualizado)) + ". Si fuiste a una charla hace poco y tu sello no aparece, vuelve a consultar más tarde.</p>" : "") +
      "</div>";

    P.dibujarTrama(document.getElementById("pe-trama"));
  }

  function noEncontrado(d) {
    var cuando = d && d.actualizado ? " La última actualización fue el " + fechaLarga(d.actualizado) + "." : "";
    formulario("No encontramos sellos para ese correo. Revisa que sea el mismo que usaste al escanear el código. Si fuiste a tu primera charla hace poco, tu sello aparecerá en la próxima actualización." + cuando, true);
  }

  function mostrar() {
    var codigo = codigoActual();
    if (!codigo) { formulario(); return; }
    if (codigo === "demo") { pasaporte(DEMO, DEMO.personas.demo, true); window.scrollTo(0, 0); return; }
    raiz.innerHTML = '<p role="status">Buscando tu pasaporte…</p>';
    buscar(codigo).then(function (res) {
      if (res.persona) pasaporte(res.datos, res.persona, false); else noEncontrado(res.datos);
    }).catch(function () {
      formulario("No pudimos cargar los datos del pasaporte. Revisa tu conexión e inténtalo de nuevo.", true);
    });
  }

  window.addEventListener("hashchange", mostrar);
  mostrar();
})();
