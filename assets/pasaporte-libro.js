/* Pasaporte Estelar: libreta que se abre pasando páginas.
   Uso: Pasaporte.libro(contenedor, datos, persona, { ejemplo: true|false })
   Requiere assets/pasaporte-comun.js. */
(function () {
  "use strict";
  var P = window.Pasaporte;
  if (!P) return;
  var esc = P.escapar;

  /* ---------- Datos de ejemplo (jueves.html y mi-pasaporte.html#demo) ---------- */
  P.DEMO = {
    temporada: "Ejemplo",
    actualizado: "",
    ajustes: { minimoRifa: 6, puntosPorAsistencia: 1 },
    niveles: [{ desde: 1, nombre: "Observador" }, { desde: 4, nombre: "Explorador" }, { desde: 7, nombre: "Navegante" }, { desde: 10, nombre: "Astrónomo del Jueves" }],
    charlas: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (n) {
      var d = new Date(Date.UTC(2027, 1, 4 + (n - 1) * 7));
      var titulos = ["El regreso a la Luna", "Asteroides: ciencia y riesgo", "Cielos del desierto de Atacama", "Agujeros negros supermasivos", "", "Exoplanetas habitables", "La historia del OAN", "", "Meteoritos colombianos", "Ondas gravitacionales"];
      return { n: n, fecha: d.toISOString().slice(0, 10), titulo: titulos[n - 1] || "", ponente: "" };
    }),
    total: 87,
    personas: { demo: { nombre: "Valentina", sellos: [1, 2, 4, 6, 7, 9, 10], extra: 3, puntos: 10, puesto: 4 } }
  };

  /* ---------- Utilidades ---------- */
  function fecha(iso, opciones) {
    if (!iso) return "";
    var p = iso.split("-");
    return new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString("es-CO", opciones).replace(".", "");
  }
  function faltan(n, que) { return "Te " + (n === 1 ? "falta 1 sello" : "faltan " + n + " sellos") + " " + que; }
  function hoyISO() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  var CHIP = '<svg viewBox="0 0 40 26" aria-hidden="true" focusable="false"><rect x="1" y="1" width="38" height="24" rx="3" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="20" cy="13" r="5.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M1 13h13.5M25.5 13H39" stroke="currentColor" stroke-width="1.6"/></svg>';

  /* Esfera armilar: anillos del ecuador, la eclíptica, los trópicos y el meridiano, con su eje y su pie. */
  var ARMILAR = '<svg viewBox="0 0 200 240" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="2.2">' +
    '<circle cx="100" cy="100" r="78"/><circle cx="100" cy="100" r="72" stroke-width="1"/>' +
    '<ellipse cx="100" cy="100" rx="78" ry="20"/><ellipse cx="100" cy="72" rx="68" ry="16" stroke-width="1.2"/><ellipse cx="100" cy="128" rx="68" ry="16" stroke-width="1.2"/>' +
    '<ellipse cx="100" cy="100" rx="78" ry="26" transform="rotate(-23.4 100 100)" stroke-width="5"/>' +
    '<ellipse cx="100" cy="100" rx="22" ry="78"/><ellipse cx="100" cy="100" rx="58" ry="78" stroke-width="1"/>' +
    '<path d="M100 8v184M70 206h60M84 192h32l6 14H78z"/><path d="M100 192v-6"/>' +
    '</g><circle cx="100" cy="100" r="11" fill="currentColor"/><circle cx="100" cy="8" r="4" fill="currentColor"/>' +
    '<g fill="currentColor" font-family="Arial" font-size="9"><text x="150" y="80">♈</text><text x="38" y="128">♎</text></g></svg>';

  /* Cielo de la portada: puntos y estrellas doradas, siempre en el mismo lugar. */
  var CIELO = (function () {
    var semilla = 7, puntos = "", estrellas = "";
    function azar() { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; }
    for (var i = 0; i < 70; i++) {
      var x = (azar() * 100).toFixed(1), y = (azar() * 140).toFixed(1), r = (0.15 + azar() * 0.35).toFixed(2), o = (0.25 + azar() * 0.6).toFixed(2);
      puntos += '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" opacity="' + o + '"/>';
    }
    [[12, 18, 2.4], [86, 12, 1.8], [91, 52, 2.6], [8, 70, 1.6], [80, 96, 1.9], [16, 118, 2.2], [62, 128, 1.5], [44, 6, 1.4]].forEach(function (e) {
      var x = e[0], y = e[1], t = e[2], c = t * 0.28;
      estrellas += '<path d="M' + x + " " + (y - t) + "L" + (x + c) + " " + (y - c) + "L" + (x + t) + " " + y + "L" + (x + c) + " " + (y + c) + "L" + x + " " + (y + t) + "L" + (x - c) + " " + (y + c) + "L" + (x - t) + " " + y + "L" + (x - c) + " " + (y - c) + 'Z"/>';
    });
    return '<svg class="pl-cielo" viewBox="0 0 100 142" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">' +
      '<g fill="#f3e3b5">' + puntos + '</g><g fill="#caa65a">' + estrellas + "</g></svg>";
  })();

  /* ---------- Páginas ---------- */
  function paginas(d, persona, ejemplo, foto) {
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
    var temporada = d.temporada ? "Temporada " + esc(d.temporada) : "";

    var portada =
      CIELO +
      '<div class="pl-portada">' +
        '<img class="pl-logo" src="assets/logo-oan-fondo-oscuro.png" alt="Observatorio Astronómico Nacional de Colombia">' +
        '<div class="pl-portada-titulo">Pasaporte<br>Estelar</div>' +
        '<div class="pl-portada-sub">Jueves bajo las estrellas</div>' +
        '<div class="pl-portada-chip">' + CHIP + "</div>" +
        '<div class="pl-portada-pie">' + (ejemplo ? "Ejemplo" : temporada) + "</div>" +
        '<span class="pl-abrir">Toca para abrir</span>' +
      "</div>";

    var mrz1 = P.lineaMRZ("P COL " + persona.nombre + " OAN JUEVES");
    var mrz2 = P.lineaMRZ("SELLOS " + k + " " + (nv.actual ? nv.actual.nombre : "SIN NIVEL") + " " + (d.temporada || ""));
    var datos =
      '<div class="pl-interior">' +
        '<svg class="pe-trama pl-trama" aria-hidden="true" preserveAspectRatio="xMidYMid slice" viewBox="0 0 600 460"></svg>' +
        '<div class="pl-armilar">' + ARMILAR + "</div>" +
        '<div class="pl-cab"><span>Pasaporte Estelar</span><span>' + temporada + "</span></div>" +
        '<div class="pl-bio">' +
          '<div class="pl-foto">' + (foto ? '<img src="' + foto + '" alt="Foto del titular">' : "<span>" + esc(String(persona.nombre || "?").charAt(0)) + "</span>") + "</div>" +
          '<dl class="pl-campos">' +
            "<div><dt>Titular</dt><dd class=\"pl-nombre\">" + esc(persona.nombre) + "</dd></div>" +
            "<div><dt>Nivel</dt><dd>" + esc(nv.actual ? nv.actual.nombre : "Sin nivel") + "</dd></div>" +
          "</dl>" +
        "</div>" +
        '<dl class="pl-campos pl-cifras">' +
          "<div><dt>Sellos</dt><dd>" + k + " <small>de " + charlas.length + "</small></dd></div>" +
          "<div><dt>Puntos</dt><dd>" + (persona.puntos != null ? persona.puntos : k) + (persona.extra ? " <small>" + persona.extra + " extra</small>" : "") + "</dd></div>" +
          "<div><dt>Puesto</dt><dd>" + (persona.puesto || "–") + (d.total ? " <small>de " + d.total + "</small>" : "") + "</dd></div>" +
          "<div><dt>Expedido por</dt><dd class=\"pl-texto\">OAN, Bogotá</dd></div>" +
        "</dl>" +
        '<div class="pe-mrz pl-mrz" aria-hidden="true">' + esc(mrz1) + "<br>" + esc(mrz2) + "</div>" +
        '<span class="pl-num">2</span>' +
      "</div>";

    var casillas = charlas.map(function (c) {
      var on = sellos.indexOf(c.n) !== -1;
      return '<div class="pe-casilla' + (on ? " sellada" : "") + '" style="--giro:' + P.giro(c.n) + 'deg" role="listitem" aria-label="Charla ' + c.n + (on ? ": sellada" : ": sin sello") + '">' +
        '<span class="pe-n">' + c.n + (c.fecha ? '<span class="pe-fecha">' + esc(fecha(c.fecha, { day: "numeric", month: "short" })) + "</span>" : "") + "</span>" +
        (on ? P.selloSVG(c.n, P.tinta(c.n)) : "") + "</div>";
    }).join("");
    var paginaSellos =
      '<div class="pl-interior">' +
        '<svg class="pe-trama pl-trama" aria-hidden="true" preserveAspectRatio="xMidYMid slice" viewBox="0 0 600 460"></svg>' +
        '<div class="pl-armilar">' + ARMILAR + "</div>" +
        '<div class="pl-cab"><span>Sellos</span><span>' + k + " de " + charlas.length + "</span></div>" +
        '<div class="pe-sellos pl-sellos" role="list">' + casillas + "</div>" +
        '<span class="pl-num">3</span>' +
      "</div>";

    var lista = sellos.map(function (n) {
      var c = porNumero[n] || {};
      return "<li><b>" + n + "</b><span>" + (c.titulo ? esc(c.titulo) : "Charla " + n) +
        (c.fecha ? "<small>" + esc(fecha(c.fecha, { weekday: "long", day: "numeric", month: "long" })) + "</small>" : "") + "</span></li>";
    }).join("");
    var visitadas =
      '<div class="pl-interior">' +
        '<svg class="pe-trama pl-trama" aria-hidden="true" preserveAspectRatio="xMidYMid slice" viewBox="0 0 600 460"></svg>' +
        '<div class="pl-armilar">' + ARMILAR + "</div>" +
        '<div class="pl-cab"><span>Charlas visitadas</span><span>' + k + "</span></div>" +
        (lista ? '<ul class="pl-lista">' + lista + "</ul>" : '<p class="pl-vacio">Todavía no hay sellos en este pasaporte. El primero llega con tu primera charla.</p>') +
        '<span class="pl-num">4</span>' +
      "</div>";

    var rifa = k >= minimo ? "Estás en la rifa con " + k + (k === 1 ? " boleto." : " boletos.") : faltan(minimo - k, "para entrar a la rifa.");
    var siguiente = nv.siguiente ? faltan(nv.siguiente.desde - k, "para ser " + esc(nv.siguiente.nombre) + ".") : "Llegaste al nivel más alto de la temporada.";
    var escalera = niveles.map(function (n) {
      var alcanzado = k >= n.desde;
      return '<li class="' + (alcanzado ? "ok" : "") + (nv.actual && nv.actual.nombre === n.nombre ? " actual" : "") + '"><span>' + n.desde + "+</span>" + esc(n.nombre) + "</li>";
    }).join("");
    var final =
      '<div class="pl-interior">' +
        '<svg class="pe-trama pl-trama" aria-hidden="true" preserveAspectRatio="xMidYMid slice" viewBox="0 0 600 460"></svg>' +
        '<div class="pl-armilar">' + ARMILAR + "</div>" +
        '<div class="pl-cab"><span>Rifa y niveles</span><span></span></div>' +
        '<p class="pl-destacado">' + rifa + "</p>" +
        "<p>" + siguiente + "</p>" +
        '<ol class="pl-escalera">' + escalera + "</ol>" +
        (proxima && !ejemplo ? '<p class="pl-proxima"><b>Próxima charla</b><br>' + esc(fecha(proxima.fecha, { weekday: "long", day: "numeric", month: "long" })) + ", 6:30 p. m." + (proxima.titulo ? "<br>" + esc(proxima.titulo) : "") + "</p>" : "") +
        '<span class="pl-num">5</span>' +
      "</div>";

    return { portada: portada, datos: datos, sellos: paginaSellos, visitadas: visitadas, final: final };
  }

  /* ---------- Libreta ---------- */
  P.libro = function (contenedor, d, persona, opciones) {
    opciones = opciones || {};
    var pg = paginas(d, persona, !!opciones.ejemplo, opciones.foto);
    var modo = null, k = 0, hojas = [], libro, aviso, botones;

    function construir(nuevoModo) {
      var logico = modo === null ? 0 : (modo === "doble" ? [0, 1, 3][k] : k);
      modo = nuevoModo;
      var espec = modo === "doble"
        ? { hojas: [[pg.portada, pg.datos], [pg.sellos, pg.visitadas]], base: pg.final }
        : { hojas: [[pg.portada, ""], [pg.datos, ""], [pg.sellos, ""], [pg.visitadas, ""]], base: pg.final };
      k = modo === "doble" ? (logico === 0 ? 0 : logico <= 2 ? 1 : 2) : Math.min(logico, 4);

      contenedor.innerHTML =
        '<div class="pl-escena ' + modo + '">' +
          '<div class="pl-libro" role="group" aria-roledescription="libreta" aria-label="Pasaporte Estelar de ' + esc(persona.nombre) + '" tabindex="0">' +
            '<div class="pl-base pl-cara-der">' + espec.base + "</div>" +
            espec.hojas.map(function (h, i) {
              return '<div class="pl-hoja" data-i="' + i + '">' +
                '<div class="pl-cara pl-frente' + (i === 0 ? " pl-tapa" : " pl-cara-der") + '">' + h[0] + "</div>" +
                '<div class="pl-cara pl-reverso pl-cara-izq">' + h[1] + "</div></div>";
            }).join("") +
          "</div>" +
        "</div>" +
        '<div class="pl-controles">' +
          '<button type="button" class="pe-boton pe-boton-claro pl-ant">Página anterior</button>' +
          '<span class="pl-estado" aria-live="polite"></span>' +
          '<button type="button" class="pe-boton pl-sig">Abrir el pasaporte</button>' +
        "</div>";

      libro = contenedor.querySelector(".pl-libro");
      hojas = Array.prototype.slice.call(contenedor.querySelectorAll(".pl-hoja"));
      aviso = contenedor.querySelector(".pl-estado");
      botones = { ant: contenedor.querySelector(".pl-ant"), sig: contenedor.querySelector(".pl-sig") };
      contenedor.querySelectorAll(".pl-trama").forEach(P.dibujarTrama);

      botones.ant.addEventListener("click", function () { ir(k - 1); });
      botones.sig.addEventListener("click", function () { ir(k + 1); });
      libro.addEventListener("click", function (e) {
        var hoja = e.target.closest(".pl-hoja");
        var r = libro.getBoundingClientRect();
        var izquierda = modo === "doble" ? e.clientX < r.left + r.width / 2 : e.clientX < r.left + r.width * 0.3;
        if (hoja && +hoja.dataset.i < k) ir(k - 1);
        else if (izquierda && k > 0) ir(k - 1);
        else ir(k + 1);
      });
      libro.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight") { e.preventDefault(); ir(k + 1); }
        if (e.key === "ArrowLeft") { e.preventDefault(); ir(k - 1); }
      });
      var x0 = null;
      libro.addEventListener("pointerdown", function (e) { x0 = e.clientX; });
      libro.addEventListener("pointerup", function (e) {
        if (x0 === null) return;
        var dx = e.clientX - x0; x0 = null;
        if (Math.abs(dx) > 50) { e.stopPropagation(); ir(dx < 0 ? k + 1 : k - 1); libro.dataset.arrastre = "1"; setTimeout(function () { delete libro.dataset.arrastre; }, 0); }
      }, true);
      libro.addEventListener("click", function (e) { if (libro.dataset.arrastre) e.stopImmediatePropagation(); }, true);
      pintar();
    }

    function ir(nuevo) {
      var max = hojas.length;
      if (nuevo < 0 || nuevo > max || nuevo === k) return;
      k = nuevo;
      pintar();
    }

    function pintar() {
      var n = hojas.length;
      hojas.forEach(function (h, i) {
        var volteada = i < k;
        h.classList.toggle("volteada", volteada);
        h.style.zIndex = volteada ? (10 + i) : (10 + n - i);
        h.querySelector(".pl-frente").setAttribute("aria-hidden", volteada || i !== k ? "true" : "false");
        h.querySelector(".pl-reverso").setAttribute("aria-hidden", !volteada || i !== k - 1 ? "true" : "false");
      });
      contenedor.querySelector(".pl-base").setAttribute("aria-hidden", k === n ? "false" : "true");
      libro.dataset.k = k;
      libro.classList.toggle("cerrado", k === 0);
      botones.ant.disabled = k === 0;
      botones.sig.disabled = k === n;
      botones.sig.textContent = k === 0 ? "Abrir el pasaporte" : "Página siguiente";
      var total = modo === "doble" ? 3 : 5;
      aviso.textContent = k === 0 ? "Portada" : (modo === "doble" ? ["", "Páginas 2 y 3", "Páginas 4 y 5"][k] : "Página " + (k + 1)) + " de " + (total === 3 ? "5" : total);
    }

    function modoSegunAncho() { return contenedor.clientWidth >= 620 ? "doble" : "sencillo"; }
    construir(modoSegunAncho());

    /* Versión para imprimir o guardar en PDF: una página del pasaporte por hoja (A6). */
    function imprimir() {
      var viejo = document.getElementById("pl-impresion");
      if (viejo) viejo.remove();
      var hojas = [["pl-tapa", pg.portada], ["", pg.datos], ["", pg.sellos], ["", pg.visitadas], ["", pg.final]];
      var caja = document.createElement("div");
      caja.id = "pl-impresion";
      caja.className = "pl-impresion";
      caja.innerHTML = hojas.map(function (h) { return '<div class="pl-pagina-impresa ' + h[0] + '">' + h[1] + "</div>"; }).join("");
      document.body.appendChild(caja);
      caja.querySelectorAll(".pl-trama").forEach(P.dibujarTrama);
      var estilo = document.createElement("style");
      estilo.id = "pl-impresion-pagina";
      estilo.textContent = "@page{size:105mm 148mm;margin:0}";
      document.head.appendChild(estilo);
      document.documentElement.classList.add("pe-imprimiendo");
      function limpiar() {
        document.documentElement.classList.remove("pe-imprimiendo");
        estilo.remove();
        caja.remove();
        window.removeEventListener("afterprint", limpiar);
      }
      window.addEventListener("afterprint", limpiar);
      var imagenes = Array.prototype.slice.call(caja.querySelectorAll("img")).map(function (img) {
        return img.decode ? img.decode().catch(function () {}) : Promise.resolve();
      });
      Promise.all(imagenes).then(function () { window.print(); });
    }

    return {
      foto: function (url) {
        opciones.foto = url || "";
        pg = paginas(d, persona, !!opciones.ejemplo, opciones.foto);
        construir(modo);
      },
      imprimir: imprimir
    };
    if (window.ResizeObserver) {
      new ResizeObserver(function () {
        var m = modoSegunAncho();
        if (m !== modo) construir(m);
      }).observe(contenedor);
    }
  };
})();
