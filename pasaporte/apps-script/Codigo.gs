/**
 * Pasaporte Estelar · Jueves bajo las estrellas
 *
 * Script de la hoja "Jueves bajo las estrellas · Pasaporte Estelar".
 * Publicado como aplicación web, responde a la página mi-pasaporte.html del sitio:
 * recibe el código de un correo (?p=...) y devuelve solo los datos de esa persona.
 * Nunca devuelve correos ni la lista completa de participantes.
 *
 * Instalación: Extensiones > Apps Script, pegar este código, guardar y
 * Implementar > Nueva implementación > Aplicación web
 * (Ejecutar como: Yo · Quién tiene acceso: Cualquier usuario).
 */

// Debe ser idéntica a SAL en assets/pasaporte-comun.js del sitio.
var SAL = 'oan-jueves-bajo-las-estrellas|';
var MINUTOS_CACHE = 5;

function doGet(e) {
  var codigo = String((e && e.parameter && e.parameter.p) || '').toLowerCase().replace(/[^0-9a-f]/g, '');
  var respuesta;
  try {
    respuesta = consultar(codigo);
  } catch (err) {
    respuesta = { ok: false, error: 'No se pudieron leer los datos del pasaporte.' };
  }
  return ContentService.createTextOutput(JSON.stringify(respuesta))
    .setMimeType(ContentService.MimeType.JSON);
}

/* Devuelve la temporada y, si el código coincide con alguien, sus datos. */
function consultar(codigo) {
  var datos = datosTemporada();
  var persona = (codigo && codigo.length === 20) ? (datos.mapa[codigo] || null) : null;
  return {
    ok: true,
    temporada: datos.temporada,
    actualizado: datos.actualizado,
    ajustes: datos.ajustes,
    niveles: datos.niveles,
    charlas: datos.charlas,
    total: datos.total,
    semana: datos.semana,
    persona: persona
  };
}

/* Lee la hoja (con una caché corta para no recalcular en cada consulta). */
function datosTemporada() {
  var cache = CacheService.getScriptCache();
  var guardado = cache.get('temporada');
  if (guardado) {
    try { return JSON.parse(guardado); } catch (e) { /* se recalcula */ }
  }

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var zona = ss.getSpreadsheetTimeZone();

  var cfg = ss.getSheetByName('Configuración').getRange('A1:B30').getValues();
  var ajustes = { minimoRifa: Number(cfg[2][1]) || 6, puntosPorAsistencia: Number(cfg[3][1]) || 1 };
  var temporada = String(cfg[5][1] || '');
  var enlaceFormulario = String(cfg[6][1] || '').trim();
  var niveles = [];
  for (var i = 9; i <= 13; i++) {
    if (typeof cfg[i][0] === 'number' && cfg[i][1]) niveles.push({ desde: cfg[i][0], nombre: String(cfg[i][1]) });
  }

  var charlas = [];
  var horas = [];
  ss.getSheetByName('Charlas').getRange('A2:G60').getValues().forEach(function (f) {
    if (f[0] === '' || f[0] === null) return;
    charlas.push({
      n: Number(f[0]),
      fecha: (f[1] instanceof Date) ? Utilities.formatDate(f[1], zona, 'yyyy-MM-dd') : '',
      titulo: String(f[2] || ''),
      ponente: String(f[3] || '')
    });
    horas.push([hhmm(f[5], zona), hhmm(f[6], zona)]);
  });

  // Charla de la semana: la primera con fecha de hoy en adelante.
  var hoy = Utilities.formatDate(new Date(), zona, 'yyyy-MM-dd');
  var semana = null;
  for (var j = 0; j < charlas.length; j++) {
    if (charlas[j].fecha && charlas[j].fecha >= hoy) {
      semana = {
        n: charlas[j].n, fecha: charlas[j].fecha, titulo: charlas[j].titulo, ponente: charlas[j].ponente,
        horaInicio: horas[j][0], horaFin: horas[j][1],
        formulario: enlaceFormulario ? enlaceDeCharla(enlaceFormulario, charlas[j].n) : ''
      };
      break;
    }
  }

  var hoja = ss.getSheetByName('Ranking');
  var ultima = hoja.getLastRow();
  var filas = ultima >= 8 ? hoja.getRange(8, 1, ultima - 7, 9).getValues() : [];
  var mapa = {};
  var total = 0;
  filas.forEach(function (f) {
    var correo = String(f[2] || '').trim().toLowerCase();
    if (!correo) return;
    total++;
    mapa[codigoDeCorreo(correo)] = {
      nombre: nombreCompleto(f[1]),
      corto: primerNombre(f[1]),
      sellos: String(f[8] || '').split(/\s+/).map(Number).filter(function (x) { return x > 0; }),
      extra: Number(f[4]) || 0,
      puntos: Number(f[5]) || 0,
      puesto: Number(f[0]) || null
    };
  });

  var datos = {
    temporada: temporada,
    actualizado: Utilities.formatDate(new Date(), zona, 'yyyy-MM-dd'),
    ajustes: ajustes,
    niveles: niveles,
    charlas: charlas,
    total: total,
    semana: semana,
    mapa: mapa
  };
  try { cache.put('temporada', JSON.stringify(datos), MINUTOS_CACHE * 60); } catch (e) { /* demasiado grande: sin caché */ }
  return datos;
}

/* SHA-256 de SAL + correo, primeros 20 caracteres en hexadecimal (igual que en el sitio). */
function codigoDeCorreo(correo) {
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, SAL + correo, Utilities.Charset.UTF_8);
  var hex = '';
  for (var i = 0; i < bytes.length; i++) {
    var b = (bytes[i] + 256) % 256;
    hex += (b < 16 ? '0' : '') + b.toString(16);
  }
  return hex.slice(0, 20);
}

/* El enlace prellenado se copia con la charla 1; aquí se cambia por el número de la semana. */
function enlaceDeCharla(enlace, n) {
  return enlace.replace(/(entry\.\d+=)1(?=&|#|$)/, '$1' + n);
}

function hhmm(valor, zona) {
  if (valor instanceof Date) return Utilities.formatDate(valor, zona, 'HH:mm');
  var m = String(valor || '').match(/^(\d{1,2}):(\d{2})/);
  return m ? (m[1].length === 1 ? '0' : '') + m[1] + ':' + m[2] : '';
}

/* Nombre tal como se escribió en el formulario, con mayúscula inicial en cada palabra. */
function nombreCompleto(nombre) {
  var menores = { de: 1, del: 1, la: 1, las: 1, los: 1, y: 1 };
  var partes = String(nombre || '').trim().split(/\s+/).filter(String);
  if (!partes.length) return 'Viajero';
  return partes.map(function (p, i) {
    var minus = p.toLowerCase();
    if (i > 0 && menores[minus]) return minus;
    return minus.charAt(0).toUpperCase() + minus.slice(1);
  }).join(' ');
}

function primerNombre(nombre) {
  var p = String(nombre || '').trim().split(/\s+/)[0] || 'Viajero';
  return p.charAt(0).toUpperCase() + p.slice(1).toLowerCase();
}

/* Prueba desde el editor: Ejecutar > probar. Muestra cuántas personas hay y el primer código. */
function probar() {
  CacheService.getScriptCache().remove('temporada');
  var d = datosTemporada();
  var codigos = Object.keys(d.mapa);
  Logger.log('Temporada %s: %s personas, %s charlas.', d.temporada, d.total, d.charlas.length);
  if (codigos.length) Logger.log('Ejemplo de consulta: ?p=%s → %s', codigos[0], JSON.stringify(d.mapa[codigos[0]]));
}
