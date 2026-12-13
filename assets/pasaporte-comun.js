/* Pasaporte Estelar: funciones compartidas por jueves.html, mi-pasaporte.html
   y pasaporte/convertir.html. Sin dependencias externas. */
(function (global) {
  "use strict";

  var SAL = "oan-jueves-bajo-las-estrellas|";
  var NS = "http://www.w3.org/2000/svg";
  var TINTAS = ["#b8322b", "#4b3a99", "#1e5aa8", "#2f7a52"];

  /* Normaliza el correo igual que la hoja de seguimiento: sin espacios y en minúsculas. */
  function normalizarCorreo(correo) {
    return String(correo || "").trim().toLowerCase();
  }

  function correoValido(correo) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizarCorreo(correo));
  }

  /* Código del pasaporte: SHA-256 del correo normalizado con una sal fija, primeros 20 caracteres.
     El correo nunca sale del navegador ni se publica. */
  function codigoDeCorreo(correo) {
    var datos = new TextEncoder().encode(SAL + normalizarCorreo(correo));
    if (!global.crypto || !global.crypto.subtle) {
      return Promise.reject(new Error("sin-cripto"));
    }
    return global.crypto.subtle.digest("SHA-256", datos).then(function (buf) {
      var bytes = new Uint8Array(buf), hex = "";
      for (var i = 0; i < bytes.length; i++) hex += bytes[i].toString(16).padStart(2, "0");
      return hex.slice(0, 20);
    });
  }

  /* Nivel según el número de sellos. niveles: [{desde, nombre}] ordenados de menor a mayor. */
  function nivelDe(sellos, niveles) {
    var actual = null, siguiente = null;
    for (var i = 0; i < niveles.length; i++) {
      if (sellos >= niveles[i].desde) actual = niveles[i];
      else if (!siguiente) siguiente = niveles[i];
    }
    return { actual: actual, siguiente: siguiente };
  }

  /* Sello de goma en SVG (texto). */
  var contadorSellos = 0;
  function selloSVG(n, tinta) {
    var id = "pe-arco-" + (++contadorSellos);
    return '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false" style="color:' + tinta + '">' +
      '<defs><path id="' + id + '" d="M50 50 m-36 0 a36 36 0 1 1 72 0 a36 36 0 1 1 -72 0"/></defs>' +
      '<circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" stroke-width="3"/>' +
      '<circle cx="50" cy="50" r="28" fill="none" stroke="currentColor" stroke-width="1.5"/>' +
      '<text class="pe-sello-arco" font-size="8.6" letter-spacing="1.2" fill="currentColor"><textPath href="#' + id + '" startOffset="2%">OBSERVATORIO ASTRONÓMICO NACIONAL ✦ JUEVES ✦</textPath></text>' +
      '<text class="pe-sello-arco" x="50" y="47" text-anchor="middle" font-size="9" fill="currentColor">CHARLA</text>' +
      '<text class="pe-sello-num" x="50" y="66" text-anchor="middle" font-size="22" fill="currentColor">' + n + '</text></svg>';
  }

  function tinta(n) { return TINTAS[(n - 1) % TINTAS.length]; }

  /* Giro fijo por número de charla, para que cada sello caiga siempre igual. */
  function giro(n) { return ((n * 37) % 29) - 14; }

  /* Trama de seguridad (guilloche) dibujada una vez dentro de un <svg>. */
  function dibujarTrama(svg) {
    if (!svg) return;
    function roseta(cx, cy, R, r, d, vueltas, color, op) {
      var p = "", n = 1400;
      for (var i = 0; i <= n; i++) {
        var t = i / n * Math.PI * 2 * vueltas;
        var x = cx + (R - r) * Math.cos(t) + d * Math.cos((R - r) / r * t);
        var y = cy + (R - r) * Math.sin(t) - d * Math.sin((R - r) / r * t);
        p += (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
      }
      var e = document.createElementNS(NS, "path");
      e.setAttribute("d", p); e.setAttribute("fill", "none"); e.setAttribute("stroke", color);
      e.setAttribute("stroke-width", "0.6"); e.setAttribute("opacity", op);
      svg.appendChild(e);
    }
    roseta(470, 250, 210, 37, 78, 37, "#8db3a6", 0.28);
    roseta(470, 250, 150, 23, 62, 23, "#b39ad1", 0.2);
    roseta(90, 420, 180, 29, 70, 29, "#8db3a6", 0.22);
  }

  /* Franja de lectura mecánica de 44 caracteres, como en los pasaportes. */
  function lineaMRZ(texto) {
    var s = String(texto || "").normalize("NFD").replace(/[̀-ͯ]/g, "")
      .toUpperCase().replace(/[^A-Z0-9]+/g, "<");
    return (s + "<".repeat(44)).slice(0, 44);
  }

  function escapar(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  global.Pasaporte = {
    normalizarCorreo: normalizarCorreo,
    correoValido: correoValido,
    codigoDeCorreo: codigoDeCorreo,
    nivelDe: nivelDe,
    selloSVG: selloSVG,
    tinta: tinta,
    giro: giro,
    dibujarTrama: dibujarTrama,
    lineaMRZ: lineaMRZ,
    escapar: escapar
  };
})(window);
