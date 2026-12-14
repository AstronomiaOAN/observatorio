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

  /* ---------- Foto: se guarda solo en este navegador ---------- */
  function leerFoto(clave) { try { return localStorage.getItem("pe-foto-" + clave) || ""; } catch (e) { return ""; } }
  function guardarFoto(clave, url) {
    try {
      if (url) localStorage.setItem("pe-foto-" + clave, url); else localStorage.removeItem("pe-foto-" + clave);
      return true;
    } catch (e) { return false; }
  }
  /* Recorta al formato de foto de pasaporte y la reduce para que pese poco. */
  function prepararFoto(archivo) {
    return new Promise(function (ok, mal) {
      var url = URL.createObjectURL(archivo);
      var img = new Image();
      img.onload = function () {
        var W = 360, H = 462, r = W / H;
        var sw = img.naturalWidth, sh = img.naturalHeight, sx = 0, sy = 0;
        if (sw / sh > r) { sx = (sw - sh * r) / 2; sw = sh * r; } else { sy = (sh - sw / r) / 3; sh = sw / r; }
        var c = document.createElement("canvas");
        c.width = W; c.height = H;
        c.getContext("2d").drawImage(img, sx, sy, sw, sh, 0, 0, W, H);
        URL.revokeObjectURL(url);
        ok(c.toDataURL("image/jpeg", 0.85));
      };
      img.onerror = function () { URL.revokeObjectURL(url); mal(new Error("imagen")); };
      img.src = url;
    });
  }

  /* ---------- Pasaporte ---------- */
  function pasaporte(d, persona, esDemo, clave) {
    document.title = "Pasaporte de " + (persona.corto || persona.nombre) + " · OAN Colombia";
    var foto = leerFoto(clave);
    raiz.innerHTML =
      '<div id="pe-libro"></div>' +
      '<div class="pe-herramientas">' +
        '<button type="button" class="pe-boton" id="pe-imprimir">Imprimir o guardar en PDF</button>' +
        '<input type="file" id="pe-foto-archivo" accept="image/*">' +
        '<label class="pe-boton pe-boton-claro" for="pe-foto-archivo" id="pe-foto-poner">' + (foto ? "Cambiar mi foto" : "Poner mi foto") + "</label>" +
        '<button type="button" class="pe-boton pe-boton-claro" id="pe-foto-quitar"' + (foto ? "" : " hidden") + ">Quitar la foto</button>" +
      "</div>" +
      '<p class="pe-nota-foto" id="pe-nota-foto" role="status" aria-live="polite">Tu foto se guarda solo en este dispositivo: no se sube a internet.</p>' +
      '<div class="pe-acciones" style="justify-content:center"><a class="pe-boton pe-boton-claro" href="#">Consultar otro correo</a><a class="pe-boton pe-boton-claro" href="jueves.html#pasaporte-estelar">Cómo funciona el pasaporte</a></div>' +
      (d.actualizado && !esDemo ? '<p class="pe-actualizado" style="text-align:center">Datos al ' + esc(fechaLarga(d.actualizado)) + ". Si fuiste a una charla hace poco y tu sello no aparece, vuelve a consultar más tarde.</p>" : "") +
      (esDemo ? '<p class="pe-actualizado" style="text-align:center">Este es un pasaporte de ejemplo.</p>' : "");
    var libro = P.libro(document.getElementById("pe-libro"), d, persona, { ejemplo: esDemo, foto: foto });

    var archivo = document.getElementById("pe-foto-archivo");
    var poner = document.getElementById("pe-foto-poner");
    var quitar = document.getElementById("pe-foto-quitar");
    var nota = document.getElementById("pe-nota-foto");
    document.getElementById("pe-imprimir").addEventListener("click", function () { libro.imprimir(); });
    archivo.addEventListener("change", function () {
      var f = archivo.files && archivo.files[0];
      archivo.value = "";
      if (!f) return;
      if (!/^image\//.test(f.type)) { nota.textContent = "Elige una imagen (JPG, PNG o similar)."; return; }
      prepararFoto(f).then(function (url) {
        var guardada = guardarFoto(clave, url);
        libro.foto(url);
        poner.textContent = "Cambiar mi foto";
        quitar.hidden = false;
        nota.textContent = guardada ? "Foto lista. Se guarda solo en este dispositivo: no se sube a internet." : "Foto lista, pero este navegador no permite guardarla: se perderá al cerrar la página.";
      }).catch(function () { nota.textContent = "No se pudo abrir esa imagen. Prueba con otra foto."; });
    });
    quitar.addEventListener("click", function () {
      guardarFoto(clave, "");
      libro.foto("");
      poner.textContent = "Poner mi foto";
      quitar.hidden = true;
      nota.textContent = "Quitamos la foto de este dispositivo.";
      poner.focus();
    });
  }

  function noEncontrado(d) {
    var cuando = d && d.actualizado ? " La última actualización fue el " + fechaLarga(d.actualizado) + "." : "";
    formulario("No encontramos sellos para ese correo. Revisa que sea el mismo que usaste al escanear el código. Si fuiste a tu primera charla hace poco, tu sello aparecerá en la próxima actualización." + cuando, true);
  }

  function mostrar() {
    var codigo = codigoActual();
    if (!codigo) { formulario(); return; }
    if (codigo === "demo") { pasaporte(P.DEMO, P.DEMO.personas.demo, true, "demo"); window.scrollTo(0, 0); return; }
    raiz.innerHTML = '<p role="status">Buscando tu pasaporte…</p>';
    buscar(codigo).then(function (res) {
      if (res.persona) pasaporte(res.datos, res.persona, false, codigo); else noEncontrado(res.datos);
    }).catch(function () {
      formulario("No pudimos cargar los datos del pasaporte. Revisa tu conexión e inténtalo de nuevo.", true);
    });
  }

  window.addEventListener("hashchange", mostrar);
  mostrar();
})();
