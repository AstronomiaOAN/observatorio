/* Pasaporte Estelar en jueves.html: registro de la semana con QR, pasaporte de ejemplo,
   regla de niveles y consulta por correo. */
(function () {
  "use strict";
  var P = window.Pasaporte;
  if (!P) return;

  /* ---------- Pasaporte de ejemplo ---------- */
  var demo = document.getElementById("pe-libro-demo");
  if (demo && P.libro) P.libro(demo, P.DEMO, P.DEMO.personas.demo, { ejemplo: true });

  /* Regla de niveles: marca dónde está el pasaporte de ejemplo. */
  var cursor = document.getElementById("pe-cursor");
  var tramos = document.querySelectorAll(".pe-tramo");
  var k = P.DEMO ? P.DEMO.personas.demo.sellos.length : 0;
  if (cursor) {
    cursor.style.left = ((k - 0.5) / 12 * 100) + "%";
    cursor.textContent = "Ejemplo: " + k + " sellos";
  }
  tramos.forEach(function (t, i) {
    var desde = +t.dataset.desde;
    var hasta = tramos[i + 1] ? +tramos[i + 1].dataset.desde - 1 : 12;
    t.classList.toggle("actual", k >= desde && k <= hasta);
  });

  /* ---------- Registro de esta semana ---------- */
  function qrSVG(texto) {
    if (typeof window.qrcode !== "function") return "";
    var qr = window.qrcode(0, "M");
    qr.addData(texto);
    qr.make();
    var n = qr.getModuleCount(), m = 2, d = "";
    for (var f = 0; f < n; f++) {
      for (var c = 0; c < n; c++) if (qr.isDark(f, c)) d += "M" + (c + m) + " " + (f + m) + "h1v1h-1z";
    }
    var lado = n + m * 2;
    return '<svg viewBox="0 0 ' + lado + " " + lado + '" role="img" aria-label="Código QR del formulario de registro" shape-rendering="crispEdges">' +
      '<rect width="' + lado + '" height="' + lado + '" fill="#fff"/><path d="' + d + '" fill="#18233f"/></svg>';
  }

  function fechaLarga(iso) {
    var p = iso.split("-");
    return new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString("es-CO", { weekday: "long", day: "numeric", month: "long" });
  }

  function hora(h) {
    if (!h) return "";
    var p = h.split(":"), hh = +p[0], mm = p[1] || "00";
    return (hh % 12 || 12) + ":" + mm + (hh < 12 ? " a. m." : " p. m.");
  }

  function diasHasta(iso) {
    var p = iso.split("-");
    var dia = new Date(+p[0], +p[1] - 1, +p[2]);
    var hoy = new Date(); hoy.setHours(0, 0, 0, 0);
    return Math.round((dia - hoy) / 86400000);
  }

  /* Sin charla en los próximos 6 días se ve el anuncio; con charla, el formulario y su QR. */
  function mostrarSemana(s) {
    if (!document.getElementById("pe-semana") || !s || !s.fecha) return;
    var cuando = fechaLarga(s.fecha) + (s.horaInicio ? ", " + hora(s.horaInicio) : "");
    var faltan = diasHasta(s.fecha);
    if (!s.formulario || faltan > 6 || faltan < 0) {
      document.getElementById("pe-semana-proxima").textContent = (s.n === 1 ? "Primera charla: " : "Próxima charla: ") + cuando + (s.titulo ? "\n" + s.titulo : "");
      return;
    }
    var titulo = "Charla " + s.n + (s.titulo ? ": " + s.titulo : "");
    document.getElementById("pe-semana-charla").textContent = titulo;
    var meta = [fechaLarga(s.fecha) + (s.horaInicio ? ", " + hora(s.horaInicio) + (s.horaFin ? " a " + hora(s.horaFin) : "") : "")];
    if (s.ponente) meta.push(s.ponente);
    document.getElementById("pe-semana-meta").textContent = meta.join("\n");
    document.getElementById("pe-semana-form").href = s.formulario;
    var svg = qrSVG(s.formulario);
    var qr = document.getElementById("pe-semana-qr");
    qr.innerHTML = svg + "<p>Charla " + s.n + "</p>";
    qr.hidden = false;
    document.getElementById("pe-proy-titulo").textContent = titulo;
    document.getElementById("pe-proy-qr").innerHTML = svg;
    document.getElementById("pe-semana-anuncio").hidden = true;
    document.getElementById("pe-semana-activo").hidden = false;

    var proy = document.getElementById("pe-proyeccion");
    var abrir = document.getElementById("pe-semana-proyectar");
    var cerrar = document.getElementById("pe-proy-cerrar");
    function salir() {
      proy.hidden = true;
      if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () {});
      abrir.focus();
    }
    abrir.addEventListener("click", function () {
      proy.hidden = false;
      if (proy.requestFullscreen) proy.requestFullscreen().catch(function () {});
      cerrar.focus();
    });
    cerrar.addEventListener("click", salir);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !proy.hidden) salir(); });
    document.addEventListener("fullscreenchange", function () { if (!document.fullscreenElement && !proy.hidden) { proy.hidden = true; abrir.focus(); } });
  }

  if (window.PASAPORTE_SCRIPT && document.getElementById("pe-semana")) {
    fetch(window.PASAPORTE_SCRIPT).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { if (d && d.semana) mostrarSemana(d.semana); })
      .catch(function () { /* sin bloque semanal si el script no responde */ });
  }

  /* ---------- Consulta: el correo se convierte en un código dentro del navegador ---------- */
  var form = document.getElementById("pe-form-consulta");
  if (form) {
    var campo = form.querySelector("input[type=email]");
    var aviso = document.getElementById("pe-aviso-consulta");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      aviso.textContent = "";
      aviso.classList.remove("pe-error");
      if (!P.correoValido(campo.value)) {
        aviso.textContent = "Escribe el correo completo que usaste al escanear el código, por ejemplo nombre@correo.com.";
        aviso.classList.add("pe-error");
        campo.focus();
        return;
      }
      P.codigoDeCorreo(campo.value).then(function (codigo) {
        window.location.href = form.getAttribute("action") + "#p=" + codigo;
      }).catch(function () {
        aviso.textContent = "Tu navegador no permitió consultar el pasaporte. Actualízalo o prueba con otro navegador.";
        aviso.classList.add("pe-error");
      });
    });
  }
})();
