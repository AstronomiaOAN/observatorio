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
    document.title = "Pasaporte de " + persona.nombre + " · OAN Colombia";
    raiz.innerHTML =
      '<div id="pe-libro"></div>' +
      '<div class="pe-acciones" style="justify-content:center"><a class="pe-boton pe-boton-claro" href="#">Consultar otro correo</a><a class="pe-boton pe-boton-claro" href="jueves.html#pasaporte-estelar">Cómo funciona el pasaporte</a></div>' +
      (d.actualizado && !esDemo ? '<p class="pe-actualizado" style="text-align:center">Datos al ' + esc(fechaLarga(d.actualizado)) + ". Si fuiste a una charla hace poco y tu sello no aparece, vuelve a consultar más tarde.</p>" : "") +
      (esDemo ? '<p class="pe-actualizado" style="text-align:center">Este es un pasaporte de ejemplo.</p>' : "");
    P.libro(document.getElementById("pe-libro"), d, persona, { ejemplo: esDemo });
  }

  function noEncontrado(d) {
    var cuando = d && d.actualizado ? " La última actualización fue el " + fechaLarga(d.actualizado) + "." : "";
    formulario("No encontramos sellos para ese correo. Revisa que sea el mismo que usaste al escanear el código. Si fuiste a tu primera charla hace poco, tu sello aparecerá en la próxima actualización." + cuando, true);
  }

  function mostrar() {
    var codigo = codigoActual();
    if (!codigo) { formulario(); return; }
    if (codigo === "demo") { pasaporte(P.DEMO, P.DEMO.personas.demo, true); window.scrollTo(0, 0); return; }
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
