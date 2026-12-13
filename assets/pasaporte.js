/* Pasaporte Estelar en jueves.html: pasaporte de ejemplo, regla de niveles y consulta por correo. */
(function () {
  "use strict";
  var P = window.Pasaporte;
  if (!P) return;

  P.dibujarTrama(document.getElementById("pe-trama"));

  /* Pasaporte de ejemplo: se sella al tocar cada casilla. */
  var cont = document.getElementById("pe-sellos");
  var cursor = document.getElementById("pe-cursor");
  var tramos = document.querySelectorAll(".pe-tramo");

  function actualizar() {
    var k = cont.querySelectorAll(".sellada").length;
    if (cursor) {
      cursor.style.left = (k ? ((k - 0.5) / 12 * 100) : 0) + "%";
      cursor.style.opacity = k ? 1 : 0;
      cursor.textContent = "Ejemplo: " + k + (k === 1 ? " sello" : " sellos");
    }
    tramos.forEach(function (t, i) {
      var desde = +t.dataset.desde;
      var hasta = tramos[i + 1] ? +tramos[i + 1].dataset.desde - 1 : 12;
      t.classList.toggle("actual", k >= desde && k <= hasta);
    });
  }

  if (cont) {
    for (var i = 1; i <= 12; i++) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "pe-casilla";
      b.style.setProperty("--giro", P.giro(i) + "deg");
      b.setAttribute("aria-label", "Charla " + i);
      b.setAttribute("aria-pressed", "false");
      b.innerHTML = '<span class="pe-n">' + i + "</span>" + P.selloSVG(i, P.tinta(i));
      if (i <= 5) { b.classList.add("sellada"); b.setAttribute("aria-pressed", "true"); }
      b.addEventListener("click", function () {
        var on = this.classList.toggle("sellada");
        this.setAttribute("aria-pressed", on ? "true" : "false");
        actualizar();
      });
      cont.appendChild(b);
    }
    actualizar();
  }

  /* Consulta: el correo se convierte en un código dentro del navegador y solo ese código va en el enlace. */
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
