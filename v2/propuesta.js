(function () {
  "use strict";
  var L = window.LOCAL || {};
  // Precios sugeridos de la propuesta: edítalos aquí.
  var PRECIO_INICIO = (L.propuesta && L.propuesta.inicio) || 180000;
  var PRECIO_MES = (L.propuesta && L.propuesta.mensual) || 25000;
  var clp = function (n) { return "$" + Math.round(n).toLocaleString("es-CL"); };
  var $ = function (id) { return document.getElementById(id); };

  document.title = "Propuesta · " + (L.logo || L.nombre || "");
  $("p-logo").textContent = L.logo || L.nombre || "";
  var c = L.colores || {}, root = document.documentElement.style;
  var map = { fondo: "--bg", superficie: "--surface", superficie2: "--surface-2", acento: "--gold", acentoClaro: "--gold-hi", brasa: "--ember", texto: "--text", textoSuave: "--muted" };
  Object.keys(map).forEach(function (k) { if (c[k]) root.setProperty(map[k], c[k]); });

  var f = L.fuentes || {};
  if (f.logo) {
    root.setProperty("--script", '"' + f.logo + '", Georgia, serif');
    root.setProperty("--logo-style", f.logoCursiva ? "italic" : "normal");
    root.setProperty("--logo-weight", String(f.logoPeso || 400));
    root.setProperty("--logo-track", f.logoEspaciado || "0");
    var lk = document.createElement("link"); lk.rel = "stylesheet";
    lk.href = "https://fonts.googleapis.com/css2?family=" + encodeURIComponent(f.logo) + ":ital,wght@" + (f.logoCursiva ? 1 : 0) + "," + (f.logoPeso || 400) + "&display=swap";
    document.head.appendChild(lk);
  }

  $("pl-inicio").textContent = clp(PRECIO_INICIO);
  $("pl-mes").textContent = clp(PRECIO_MES) + " / mes";

  function calc() {
    var ped = +$("c-ped").value, tic = +$("c-tic").value, com = +$("c-com").value / 100;
    var mes = ped * tic * com;
    $("o-ped").textContent = ped;
    $("o-tic").textContent = clp(tic);
    $("o-com").textContent = Math.round(com * 100) + " %";
    $("r-mes").textContent = clp(mes);
    $("r-anio").textContent = clp(mes * 12) + " al año";
    var neto = mes - PRECIO_MES;
    $("pl-retorno").textContent = neto > 0
      ? "Con estos valores, la puesta en marcha se recupera en " + Math.max(1, Math.ceil(PRECIO_INICIO / neto)) + " mes(es)."
      : "Con estos valores el ahorro aún no cubre la mantención.";
  }
  ["c-ped", "c-tic", "c-com"].forEach(function (id) { $(id).addEventListener("input", calc); });
  calc();
})();
