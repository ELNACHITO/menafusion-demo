(function () {
  "use strict";

  var L = window.LOCAL || {};
  var MENU = window.MENU || [];
  var C = window.CORTES || null;
  var TZ = L.zonaHoraria || "America/Santiago";
  var DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
  var LIM = { nombre: 60, direccion: 120, nota: 200 };

  // ---------- utilidades ----------
  function $(id) { return document.getElementById(id); }
  function clp(n) { return "$" + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  // Crea elementos siempre con textContent: los datos nunca pasan por innerHTML.
  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === "text") el.textContent = v;
      else if (k === "class") el.className = v;
      else if (k.slice(0, 2) === "on") el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? "" : v);
    });
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c == null || c === false) continue;
      el.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    }
    return el;
  }
  var PLUS_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg>';
  // Íconos de línea propios (24×24, trazo currentColor). Se dibujan con createElementNS, sin innerHTML.
  var ICONOS = {
    tabla: [["path", "M2.5 16.5h19M4 16.5V19h16v-2.5"], ["circle", 7, 12, 2.6], ["circle", 12, 12, 2.6], ["circle", 17, 12, 2.6], ["circle", 7, 12, .7], ["circle", 12, 12, .7], ["circle", 17, 12, .7]],
    roll: [["circle", 12, 12, 9], ["circle", 12, 12, 6], ["path", "M10 11.5c.8-1.6 3.2-1.6 4 0-.8 1.8-3.2 1.8-4 0z"], ["path", "M5 8.5l.6.4M18.4 15.1l.6.4M16 4.8l-.3.6"]],
    handroll: [["path", "M5 7.5c3.5-2.5 10.5-2.5 14 0L11 21z"], ["path", "M6.5 6.8c.8-2 2.6-2.6 3.8-1.2 1.2-1.6 3.2-1.4 4 .2 1-1 2.6-.6 3 .8"], ["path", "M9.5 11l4.5 1.5M8.5 14l3.5 1.2"]],
    ceviche: [["path", "M3 12h18a9 8 0 0 1-18 0z"], ["path", "M9 20.2h6"], ["path", "M14 12a3.6 3.6 0 0 1 7-1.4"], ["path", "M17.5 9v3"], ["path", "M6 12V9.5h3V12M10 9l1.5-2 2 1.5"]],
    bowl: [["path", "M3 12h18a9 8 0 0 1-18 0z"], ["path", "M9 20.2h6"], ["path", "M5.5 12c.8-2.5 3.5-3.6 6.5-3.6s5.7 1.1 6.5 3.6"], ["path", "M13 2.5l8 5.5M11.5 4l8 5.5"]],
    burger: [["path", "M4 10.5a8 6.5 0 0 1 16 0z"], ["path", "M3 13.5c1.5-1 3-1 4.5 0s3 1 4.5 0 3-1 4.5 0 3 1 4.5 0"], ["path", "M4 16.5h16v.8a2.2 2.2 0 0 1-2.2 2.2H6.2A2.2 2.2 0 0 1 4 17.3z"], ["path", "M9 7.5h.01M12.5 6.5h.01M15 8h.01"]],
    ramen: [["path", "M2.5 12h19a9.5 8.5 0 0 1-19 0z"], ["path", "M9 20.4h6"], ["path", "M6 12c.6-2 1.6-2 2.2 0s1.6 2 2.2 0 1.6-2 2.2 0"], ["path", "M14 11l3-8.5M17 11l4-7.5"], ["circle", 6.5, 8.5, 1.5]],
    empanada: [["path", "M3 16a9 8.5 0 0 1 18 0z"], ["path", "M6.5 16a5.5 5 0 0 1 11 0"], ["path", "M3.8 12l1.7.7M6 8.6l1.2 1.4M9.3 6.4l.6 1.7M14.7 6.4l-.6 1.7M18 8.6l-1.2 1.4M20.2 12l-1.7.7"]],
    papas: [["path", "M5.5 10.5h13L17 21H7z"], ["path", "M8 10.5V4.5M10.7 10.5V3M13.4 10.5V4M16 10.5V5.5"], ["path", "M9.5 14.5a2.5 2.5 0 0 0 5 0"]],
    salsas: [["path", "M10 2.5h4V5l2 3v11.5a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V8l2-3z"], ["path", "M8 11.5h8M8 16h8"]],
    vaso: [["path", "M6 7h12l-1.5 12.3a1.6 1.6 0 0 1-1.6 1.4H9.1a1.6 1.6 0 0 1-1.6-1.4z"], ["path", "M6.8 12h10.4"], ["path", "M13 7l1.6-4.5H18"], ["path", "M9.5 15.5h.01M13 16.5h.01"]],
    pez: [["path", "M2.5 12c3-4.8 10-5.8 14.5 0-4.5 5.8-11.5 4.8-14.5 0z"], ["path", "M17 12l4.5-3.8v7.6z"], ["circle", 7, 11.2, .6], ["path", "M11 9.2c.8 1.8.8 3.8 0 5.6"]],
    palta: [["path", "M12 2.8c-3 0-5.2 5.8-6.2 9.8a6.2 6.2 0 0 0 12.4 0c-1-4-3.2-9.8-6.2-9.8z"], ["circle", 12, 14.8, 2.6]],
    envoltura: [["circle", 12, 12, 9], ["path", "M12 12a1.5 1.5 0 0 1 3 0 3 3 0 0 1-6 0 4.5 4.5 0 0 1 9 0 6 6 0 0 1-12 0"]],
    chispa: [["path", "M11 4c.7 3.8 3.2 6.3 7 7-3.8.7-6.3 3.2-7 7-.7-3.8-3.2-6.3-7-7 3.8-.7 6.3-3.2 7-7z"], ["path", "M19 2.5v4M17 4.5h4"]]
  };
  var SVGNS = "http://www.w3.org/2000/svg";
  function icon(name, cls) {
    var def = ICONOS[name];
    if (!def) return null;
    var svg = document.createElementNS(SVGNS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.setAttribute("class", "ico" + (cls ? " " + cls : ""));
    def.forEach(function (d) {
      var el = document.createElementNS(SVGNS, d[0]);
      if (d[0] === "path") el.setAttribute("d", d[1]);
      else { el.setAttribute("cx", d[1]); el.setAttribute("cy", d[2]); el.setAttribute("r", d[3]); }
      svg.appendChild(el);
    });
    return svg;
  }
  function iconFor(catId, cls) { return icon((L.iconos || {})[catId], cls); }
  // Solo rutas relativas a imágenes del propio sitio (la CSP además limita img-src a 'self').
  function safeImg(src) {
    return typeof src === "string" && /^[\w\-\/]+\.(jpe?g|png|webp|avif)$/i.test(src) && src.indexOf("..") < 0 && src.charAt(0) !== "/" ? src : null;
  }
  function store(key, val) {
    try {
      if (val === undefined) return JSON.parse(localStorage.getItem(key) || "null");
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) { return null; }
  }
  var toastTimer;
  function toast(msg) {
    var t = $("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); }, 2200);
  }
  function clean(s, max) { return String(s || "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max); }

  // ---------- marca desde config ----------
  function applyBrand() {
    var c = L.colores || {}, root = document.documentElement.style;
    var map = { fondo: "--bg", superficie: "--surface", superficie2: "--surface-2", acento: "--gold", acentoClaro: "--gold-hi", brasa: "--ember", texto: "--text", textoSuave: "--muted", sobreAcento: "--on-gold" };
    Object.keys(map).forEach(function (k) { if (c[k]) root.setProperty(map[k], c[k]); });
    if (c.acento) root.setProperty("--line", hexA(c.acento, .22)), root.setProperty("--line-strong", hexA(c.acento, .5));
    var f = L.fuentes || {};
    if (f.logo) root.setProperty("--script", '"' + f.logo + '", cursive');
    if (f.titulos) root.setProperty("--serif", '"' + f.titulos + '", Georgia, serif');
    if (f.texto) root.setProperty("--sans", '"' + f.texto + '", system-ui, sans-serif');
    var fams = [];
    if (f.titulos) fams.push("family=" + encodeURIComponent(f.titulos) + ":ital,wght@0,500;0,600;0,700;1,500");
    if (f.logo) {
      var li = f.logoCursiva ? 1 : 0, lw = f.logoPeso || 400;
      root.setProperty("--logo-style", f.logoCursiva ? "italic" : "normal");
      root.setProperty("--logo-weight", String(lw));
      root.setProperty("--logo-track", f.logoEspaciado || "0");
      fams.push("family=" + encodeURIComponent(f.logo) + (f.logoCursiva || f.logoPeso ? ":ital,wght@" + li + "," + lw : ""));
    }
    if (f.texto) fams.push("family=" + encodeURIComponent(f.texto) + ":wght@400;500;600;700");
    if (fams.length) document.head.appendChild(h("link", { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?" + fams.join("&") + "&display=swap" }));
    var meta = document.querySelector('meta[name="theme-color"]') || document.head.appendChild(h("meta", { name: "theme-color" }));
    meta.setAttribute("content", c.fondo || "#000");

    var nombre = [L.nombre, L.ciudad].filter(Boolean).join(" ");
    document.title = nombre + " · Carta y pedidos";
    $("hero-kicker").textContent = [L.bajada, L.ciudad].filter(Boolean).join(" · ");
    $("hero-logo").textContent = L.logo || L.nombre || "";
    $("hero-slogan").textContent = L.eslogan || "";
    $("hero-addr").textContent = L.direccion || "";
    $("hero-meta").textContent = L.zonaTexto || "";
    renderFacts();
    $("footer-logo").textContent = L.logo || L.nombre || "";
    $("footer-addr").textContent = L.direccion || "";
    $("footer-fine").textContent = "Sitio de demostración preparado como propuesta, no oficial. " + (L.fuenteCarta || "");
    var heroFoto = safeImg((L.fotos || {}).hero);
    if (heroFoto) {
      var art = document.querySelector(".hero__art");
      var img = h("img", { class: "hero__foto", src: heroFoto, alt: L.eslogan || L.nombre || "", onerror: function () { img.replaceWith(art); } });
      art.replaceWith(img);
    }
    var ig = $("ig-link");
    if (L.instagram) { ig.href = L.instagram; ig.textContent = "Instagram " + (L.instagramUsuario || ""); }
    else ig.parentNode.hidden = true;
  }
  function renderFacts() {
    var ul = $("hero-facts"), costs = Object.keys(L.despacho || {}).map(function (k) { return L.despacho[k]; }), f = [];
    if (costs.length) f.push(["Despacho desde", clp(Math.min.apply(null, costs))]);
    if (L.pedidoMinimoDespacho) f.push(["Pedido mínimo", clp(L.pedidoMinimoDespacho)]);
    f.push(["Retiro en local", "Sin costo"]);
    f.forEach(function (x) { ul.appendChild(h("li", null, h("b", { text: x[1] }), h("span", { text: x[0] }))); });
  }
  function hexA(hex, a) {
    var m = /^#?([0-9a-f]{6})$/i.exec(hex);
    if (!m) return hex;
    var n = parseInt(m[1], 16);
    return "rgba(" + (n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")";
  }

  // ---------- horario (zona del local; cierres > 24:00 pasan al día siguiente) ----------
  function nowLocal() {
    var parts = {};
    new Intl.DateTimeFormat("en-US", { timeZone: TZ, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    var day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(parts.weekday);
    return { day: day, min: (+parts.hour % 24) * 60 + (+parts.minute) };
  }
  function toMin(s) { var p = s.split(":"); return (+p[0]) * 60 + (+p[1]); }
  function fmtHora(s) { var m = toMin(s) % 1440; return pad(Math.floor(m / 60)) + ":" + pad(m % 60); }
  function openState() {
    var hor = L.horario || {}, n = nowLocal();
    var today = hor[n.day], yest = hor[(n.day + 6) % 7];
    if (yest && toMin(yest[1]) > 1440 && n.min < toMin(yest[1]) - 1440) return { open: true, until: yest[1] };
    if (today && n.min >= toMin(today[0]) && n.min < toMin(today[1])) return { open: true, until: today[1] };
    // próxima apertura
    for (var i = 0; i < 8; i++) {
      var d = (n.day + i) % 7, t = hor[d];
      if (!t) continue;
      if (i === 0 && n.min >= toMin(t[0])) continue;
      return { open: false, next: (i === 0 ? "hoy" : i === 1 ? "mañana" : DIAS[d].toLowerCase()) + " a las " + fmtHora(t[0]) };
    }
    return { open: false };
  }
  function renderStatus() {
    var s = openState(), el = $("status");
    el.classList.toggle("is-open", s.open);
    el.classList.toggle("is-closed", !s.open);
    $("status-text").textContent = s.open ? "Abierto · pedidos hasta las " + fmtHora(s.until) : "Cerrado ahora" + (s.next ? " · abre " + s.next : "");
    return s;
  }
  function renderHours() {
    var dl = $("hours"), today = nowLocal().day, hor = L.horario || {};
    [1, 2, 3, 4, 5, 6, 0].forEach(function (d) {
      var t = hor[d], cls = d === today ? "is-today" : null;
      dl.appendChild(h("dt", { class: cls, text: DIAS[d] }));
      dl.appendChild(h("dd", { class: cls, text: t ? fmtHora(t[0]) + " – " + fmtHora(t[1]) : "Cerrado" }));
    });
  }

  // ---------- detalles: descripción e ingredientes quitables (data/detalles.js) ----------
  document.documentElement.classList.add("js");
  var DET = window.DETALLES || {};
  function quitables(id) { var q = (DET[id] || {}).quitar; return Array.isArray(q) ? q.filter(function (x) { return typeof x === "string"; }) : []; }
  // Solo valores presentes en DETALLES[id].quitar (nunca texto libre); orden canónico y sin repetidos.
  function sinValido(id, arr) {
    var q = quitables(id), a = Array.isArray(arr) ? arr : [];
    return q.filter(function (x) { return a.indexOf(x) >= 0; });
  }
  function sinTxt(sin) { return sin.map(function (s, i) { return (i ? "sin " : "Sin ") + s.toLowerCase(); }).join(", "); }
  // Promos de varias unidades: DETALLES[id].unidades (N) + opcionesUnidad; una elección por unidad.
  function unidadesInfo(id) {
    var d = DET[id] || {}, n = d.unidades, ops = d.opcionesUnidad;
    if (!(n >= 2 && n <= 10) || !Array.isArray(ops) || !ops.length) return null;
    return { n: n | 0, ops: ops.filter(function (x) { return typeof x === "string"; }), nombre: typeof d.unidadNombre === "string" ? d.unidadNombre : "Unidad" };
  }
  function descDe(it) { var d = (DET[it.id] || {}).desc; return typeof d === "string" && d ? d : (it.desc || ""); }

  // ---------- precios recalculados siempre desde MENU / ARMA_ROLL ----------
  var PRODUCTOS = {};
  MENU.forEach(function (cat) { (cat.items || []).forEach(function (it) { PRODUCTOS[it.id] = it; }); });

  // Una línea del carrito guarda solo referencias; nombre y precio salen de la carta.
  function resolve(line) {
    if (!line || typeof line !== "object") return null;
    var qty = Math.max(1, Math.min(50, parseInt(line.cantidad, 10) || 1));
    if (line.tabla !== undefined) { var t = tablaInfo(line); if (t) t.cantidad = qty; return t; }
    var p = PRODUCTOS[line.id];
    if (!p || (C && Object.prototype.hasOwnProperty.call(C.tablas, p.id))) return null; // las tablas solo entran por el armador
    var ui = unidadesInfo(p.id);
    if (ui) {
      var us = Array.isArray(line.unidades) ? line.unidades : [];
      if (us.length !== ui.n) return null;
      var un = [];
      for (var k = 0; k < ui.n; k++) {
        var u = us[k] || {};
        if (ui.ops.indexOf(u.opcion) < 0) return null;
        un.push({ opcion: u.opcion, sin: sinValido(p.id, u.sin) });
      }
      var lineas = un.map(function (u, k) { return ui.nombre + " " + (k + 1) + ": " + u.opcion + (u.sin.length ? " (" + sinTxt(u.sin).toLowerCase() + ")" : ""); });
      return { key: p.id + "|u:" + un.map(function (u) { return u.opcion + (u.sin.length ? "~" + u.sin.join(",") : ""); }).join("/"), id: p.id, opcion: null, sin: [], unidades: un,
        nombre: p.nombre, detalle: lineas.join("\n"), precio: p.precio, cantidad: qty };
    }
    var op = null;
    if (p.opciones) { op = p.opciones.indexOf(line.opcion) >= 0 ? line.opcion : null; if (!op) return null; }
    var sin = sinValido(p.id, line.sin);
    return { key: p.id + (op ? ":" + op : "") + (sin.length ? "|sin:" + sin.join(",") : ""), id: p.id, opcion: op, sin: sin, nombre: p.nombre,
      detalle: [op, sin.length ? sinTxt(sin) : ""].filter(Boolean).join(" · "), precio: p.precio, cantidad: qty };
  }

  // ---------- carrito ----------
  var cart = (store("mf_cart") || []);
  cart = (Array.isArray(cart) ? cart : []).map(resolve).filter(Boolean);
  function saveCart() {
    store("mf_cart", cart.map(function (l) { return l.tabla ? { tabla: l.tabla, rolls: l.rolls, cantidad: l.cantidad } : { id: l.id, opcion: l.opcion, sin: l.sin, unidades: l.unidades, cantidad: l.cantidad }; }));
  }
  saveCart(); // purga de localStorage lo que no calzó con la carta
  function subtotal() { return cart.reduce(function (s, l) { return s + l.precio * l.cantidad; }, 0); }
  function count() { return cart.reduce(function (s, l) { return s + l.cantidad; }, 0); }
  function addLine(ref) {
    var line = resolve(Object.assign({ cantidad: 1 }, ref));
    if (!line) return;
    var ex = cart.filter(function (l) { return l.key === line.key; })[0];
    if (ex) ex.cantidad = Math.min(50, ex.cantidad + line.cantidad); else cart.push(line);
    saveCart(); renderCart();
    var fab = $("cart-fab");
    fab.classList.remove("bump"); void fab.offsetWidth; fab.classList.add("bump");
    toast(line.nombre + (line.detalle && !line.tabla ? " · " + line.detalle.replace(/\n/g, " · ") : "") + " agregado");
    if (line.id) Array.prototype.forEach.call(document.querySelectorAll('.add[data-pid="' + line.id + '"]'), function (b) {
      b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop");
    });
  }
  // Contador sobre cada botón "+" con lo que ya hay en el pedido.
  function refreshBadges() {
    var q = {};
    cart.forEach(function (l) { if (l.id) q[l.id] = (q[l.id] || 0) + l.cantidad; });
    Array.prototype.forEach.call(document.querySelectorAll(".add[data-pid]"), function (b) {
      var n = q[b.getAttribute("data-pid")] || 0, badge = b.querySelector(".add__n");
      badge.textContent = n ? String(n) : "";
      b.classList.toggle("is-in", n > 0);
      b.setAttribute("aria-label", b.getAttribute("data-label") + (n ? ", ya tienes " + n : ""));
    });
  }
  function setQty(key, delta) {
    cart = cart.filter(function (l) {
      if (l.key !== key) return true;
      l.cantidad = Math.min(50, l.cantidad + delta);
      return l.cantidad > 0;
    });
    saveCart(); renderCart();
  }
  function renderCart() {
    var n = count(), fab = $("cart-fab");
    fab.hidden = n === 0;
    document.body.classList.toggle("has-fab", n > 0);
    $("fab-count").textContent = n;
    $("fab-total").textContent = clp(subtotal());
    fab.setAttribute("aria-label", "Ver pedido: " + n + (n === 1 ? " producto" : " productos") + ", total " + clp(subtotal()));
    var list = $("cart-list");
    list.textContent = "";
    cart.forEach(function (l) {
      var minus = h("button", { type: "button", "aria-label": "Quitar uno de " + l.nombre, text: "−", onclick: function () { setQty(l.key, -1); } });
      var plus = h("button", { type: "button", "aria-label": "Agregar uno de " + l.nombre, text: "+", onclick: function () { setQty(l.key, 1); } });
      list.appendChild(h("li", { class: "cart-item" },
        h("div", null, h("p", { class: "cart-item__name", text: l.nombre }), l.detalle ? h("p", { class: "cart-item__detail", text: l.lineas ? [l.detalle].concat(l.lineas).join("\n") : l.detalle }) : null,
          l.cantidad > 1 ? h("p", { class: "cart-item__unit", text: clp(l.precio) + " c/u" }) : null),
        h("span", { class: "cart-item__price", text: clp(l.precio * l.cantidad) }),
        h("div", { class: "qty" }, minus, h("output", { "aria-label": "Cantidad", text: String(l.cantidad) }), plus),
        h("button", { type: "button", class: "remove", text: "Quitar", "aria-label": "Quitar " + l.nombre + " del pedido", onclick: function () { setQty(l.key, -999); } })
      ));
    });
    $("cart-empty").hidden = cart.length > 0;
    $("cart-foot").hidden = cart.length === 0;
    $("cart-subtotal").textContent = clp(subtotal());
    var min = L.pedidoMinimoDespacho || 0, sub = subtotal();
    $("cart-hint").textContent = min && sub < min ? "Retiro en local no tiene mínimo." : "";
    $("go-checkout").textContent = "Continuar · " + clp(sub);
    var meter = $("cart-meter");
    meter.hidden = !min || !cart.length || sub >= min;
    if (min && cart.length) {
      $("meter-txt").textContent = sub >= min ? "Listo: tu pedido califica para despacho." : "Te faltan " + clp(min - sub) + " para despacho (mínimo " + clp(min) + ").";
      $("meter-fill").style.width = Math.min(100, Math.round(sub / min * 100)) + "%";
      meter.classList.toggle("is-ok", sub >= min);
    }
    renderUpsell();
    refreshBadges();
  }
  function renderUpsell() {
    var ids = (L.upsell || []).filter(function (id) { return PRODUCTOS[id] && !cart.some(function (l) { return l.id === id; }); }).slice(0, 4);
    var box = $("upsell"), ul = $("upsell-list");
    ul.textContent = "";
    box.hidden = !cart.length || !ids.length;
    ids.forEach(function (id) {
      var p = PRODUCTOS[id];
      ul.appendChild(h("li", null, h("button", { type: "button", class: "upsell__btn", "aria-label": "Agregar " + p.nombre + ", " + clp(p.precio), onclick: function () { addLine({ id: id }); } },
        h("span", { text: "+ " + p.nombre }), h("small", { text: clp(p.precio) }))));
    });
  }

  // ---------- carta ----------
  var optTarget = null;
  function renderMenu() {
    var nav = $("catnav"), root = $("menu");
    MENU.forEach(function (cat, i) {
      var num = pad(i + 1);
      nav.appendChild(h("li", null, h("a", { class: "chip", href: "#sec-" + cat.id, "data-sec": cat.id },
        iconFor(cat.id, "chip__ico") || h("span", { class: "chip__n", "aria-hidden": "true", text: num }), cat.nombre)));
      var n = cat.configurador ? null : (cat.items || []).length;
      var head = h("div", { class: "section__head" },
        h("span", { class: "section__mark", "aria-hidden": "true" }, h("span", { class: "section__num", text: num }), iconFor(cat.id, "section__ico")),
        h("h2", { class: "section__title", text: cat.nombre }),
        h("p", { class: "section__meta", text: cat.configurador ? "Roll por roll" : n + (n === 1 ? " opción" : " opciones") }));
      var sec = h("section", { class: "section", id: "sec-" + cat.id, "aria-labelledby": "h-" + cat.id }, head);
      head.querySelector("h2").id = "h-" + cat.id;
      if (cat.configurador) sec.appendChild(buildTablaEntry());
      else {
        var ul = h("ul", { class: "list" });
        cat.items.forEach(function (it) { ul.appendChild(itemRow(it)); });
        sec.appendChild(ul);
      }
      root.appendChild(sec);
    });
  }
  function needsSheet(it) { return !!it.opciones || !!unidadesInfo(it.id) || quitables(it.id).length > 0; }
  function addBtn(it) {
    var label = "Agregar " + it.nombre + ", " + clp(it.precio) + (it.opciones || unidadesInfo(it.id) ? " (elegir opción)" : quitables(it.id).length ? " (personalizar)" : "");
    var tabla = !!(C && Object.prototype.hasOwnProperty.call(C.tablas, it.id));
    if (tabla) label = "Armar " + it.nombre + ", " + clp(it.precio) + " (elegir cada roll)";
    var add = h("button", { type: "button", class: "add", "aria-label": label, "data-label": label, "data-pid": it.id,
      "aria-haspopup": tabla || needsSheet(it) ? "dialog" : null,
      onclick: function () { tabla ? openTabla(it.id) : needsSheet(it) ? openOptions(it) : addLine({ id: it.id }); } });
    add.innerHTML = PLUS_SVG; // constante, sin datos
    add.appendChild(h("span", { class: "add__n", "aria-hidden": "true" }));
    return add;
  }
  function renderPicks() {
    var all = [];
    MENU.forEach(function (c) { (c.items || []).forEach(function (it) { if (it.destacado) all.push({ it: it, cat: c }); }); });
    if (!all.length) return;
    var ul = $("rail");
    all.forEach(function (x) {
      var it = x.it;
      ul.appendChild(h("li", { class: "pick" },
        h("p", { class: "pick__cat", text: x.cat.nombre }),
        h("h3", { class: "pick__name", text: it.nombre }),
        descDe(it) ? h("p", { class: "pick__desc", text: descDe(it) }) : null,
        h("div", { class: "pick__foot" },
          h("span", { class: "pick__prices" }, it.antes ? h("s", { class: "price-old", text: clp(it.antes) }) : null, h("span", { class: "price", text: clp(it.precio) })),
          addBtn(it))));
    });
    $("picks").hidden = false;
  }
  function itemRow(it) {
    var add = addBtn(it);
    var foto = it.destacado ? safeImg(((L.fotos || {}).productos || {})[it.id]) : null;
    var tags = null;
    if (it.destacado || it.antes) {
      tags = h("p", { class: "tag" + (it.destacado ? "" : " tag--sale"), text: it.destacado ? "Más pedido" : "Oferta" });
    }
    return h("li", { class: "item" + (it.destacado ? " item--hot" : "") + (it.antes ? " item--sale" : "") + (foto ? " item--foto" : "") },
      foto ? h("img", { class: "item__foto", src: foto, alt: it.nombre, loading: "lazy", width: "96", height: "96", onerror: function (e) { e.target.remove(); } }) : null,
      h("div", null,
        tags,
        h("div", { class: "item__line" },
          h("h3", { class: "item__name", text: it.nombre }),
          h("span", { class: "item__dots", "aria-hidden": "true" }),
          h("span", { class: "item__prices" },
            it.antes ? h("s", { class: "price-old", "aria-label": "Antes " + clp(it.antes), text: clp(it.antes) }) : null,
            h("span", { class: "price", text: clp(it.precio) }))),
        descDe(it) ? h("p", { class: "item__desc", text: descDe(it) }) : null),
      add);
  }
  var optQty = 1, optSin = [];
  function optPrice() { return optTarget ? optTarget.precio * optQty : 0; }
  function updateOpt() {
    $("opt-add").textContent = "Agregar · " + clp(optPrice());
    $("opt-qty").textContent = String(optQty);
    $("opt-minus").disabled = optQty <= 1;
    $("opt-plus").disabled = optQty >= 50;
  }
  // ----- promos de varias unidades: un paso por unidad, avanza solo al elegir -----
  var wiz = null; // { ui, sel: [{opcion, sin}], i: paso (n = resumen), editing }
  var reduceMotion = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function wizDone() { return wiz && wiz.sel.every(function (u) { return !!u.opcion; }); }
  function wizGo(i, dir) {
    wiz.i = i; renderWiz(dir);
    var t = $("wiz-step").querySelector(".wiz__q");
    if (t) t.focus({ preventScroll: true });
  }
  function wizChips(k) {
    var q = quitables(optTarget.id), u = wiz.sel[k];
    if (!q.length) return null;
    var box = h("div", { class: "chips wiz__chips", role: "group", "aria-label": "Quitar ingredientes del " + wiz.ui.nombre.toLowerCase() + " " + (k + 1) });
    q.forEach(function (ing) {
        var on = u.sin.indexOf(ing) >= 0;
        box.appendChild(h("button", { type: "button", class: "chipq", "aria-pressed": on ? "true" : "false", text: "Sin " + ing.toLowerCase(),
          onclick: function (e) {
            var b = e.currentTarget, now = u.sin.indexOf(ing) < 0;
            if (now) u.sin.push(ing); else u.sin.splice(u.sin.indexOf(ing), 1);
            b.setAttribute("aria-pressed", now ? "true" : "false");
            if (wiz.i === wiz.ui.n) renderWizSummaryLine(k);
          } }));
    });
    return box;
  }
  function lineTxt(k) {
    var u = wiz.sel[k];
    return u.opcion + (u.sin.length ? " · " + sinTxt(sinValido(optTarget.id, u.sin)).toLowerCase() : "");
  }
  function renderWizSummaryLine(k) { var el = $("wiz-step").querySelector('[data-line="' + k + '"]'); if (el) el.textContent = lineTxt(k); }
  function renderWiz(dir) {
    var ui = wiz.ui, n = ui.n, i = wiz.i, box = $("wiz-step"), sumry = i >= n;
    box.textContent = "";
    box.className = "wiz__step" + (dir && !reduceMotion ? " wiz__step--" + dir : "");
    $("wiz-back").hidden = i === 0;
    $("wiz-count").textContent = sumry ? "Resumen" : ui.nombre + " " + (i + 1) + " de " + n;
    var dots = $("wiz-dots"); dots.textContent = "";
    for (var d = 0; d < n; d++) dots.appendChild(h("li", { class: d < i || sumry ? "is-done" : d === i ? "is-on" : "" }));
    $("opt-qtybox").hidden = !sumry;
    $("opt-foot").hidden = !sumry;
    if (!sumry) {
      var u = wiz.sel[i];
      box.appendChild(h("h3", { class: "wiz__q", tabindex: "-1", text: ui.nombre + " " + (i + 1) + " de " + n + " · Elige el relleno" }));
      var fs = h("fieldset", { class: "choices wiz__choices" }, h("legend", { class: "sr-only", text: "Relleno del " + ui.nombre.toLowerCase() + " " + (i + 1) }));
      ui.ops.forEach(function (o) {
        fs.appendChild(h("label", { class: "choice choice--card" },
          h("input", { type: "radio", name: "wiz-op", value: o, checked: u.opcion === o,
            onchange: function () {
              var first = !u.opcion;
              u.opcion = o;
              if (!first && !wiz.editing) return;
              setTimeout(function () { if (wiz && wiz.i === i) wizGo(i + 1, "next"); }, reduceMotion ? 0 : 320);
            } }), o));
      });
      box.appendChild(fs);
      var ch = wizChips(i);
      if (ch) box.appendChild(h("div", { class: "wiz__sin" }, h("p", { class: "wiz__hint", text: "¿Sin algo en este " + ui.nombre.toLowerCase() + "? Toca antes de elegir el relleno." }), ch));
      if (u.opcion) box.appendChild(h("button", { type: "button", class: "btn btn--ghost btn--block", text: "Continuar", onclick: function () { wizGo(i + 1, "next"); } }));
    } else {
      box.appendChild(h("h3", { class: "wiz__q", tabindex: "-1", text: "Revisa tu pedido" }));
      var ol = h("ol", { class: "wiz__sum" });
      wiz.sel.forEach(function (u, k) {
        ol.appendChild(h("li", null,
          h("div", { class: "wiz__row" },
            h("div", null, h("b", { text: ui.nombre + " " + (k + 1) }), h("span", { "data-line": String(k), text: lineTxt(k) })),
            h("button", { type: "button", class: "wiz__edit", text: "Cambiar", "aria-label": "Cambiar " + ui.nombre.toLowerCase() + " " + (k + 1), onclick: function () { wiz.editing = true; wizGo(k, "back"); } })),
          wizChips(k)));
      });
      box.appendChild(ol);
    }
  }
  function openOptions(it) {
    optTarget = it; optQty = 1; optSin = [];
    var ui = unidadesInfo(it.id);
    wiz = ui ? { ui: ui, sel: Array.apply(null, Array(ui.n)).map(function () { return { opcion: null, sin: [] }; }), i: 0, editing: false } : null;
    $("opt-wiz").hidden = !wiz;
    $("opt-qtybox").hidden = !!wiz; $("opt-foot").hidden = false;
    $("opt-title").textContent = it.nombre;
    $("opt-sub").textContent = (descDe(it) ? descDe(it) + " · " : "") + clp(it.precio);
    var trae = (DET[it.id] || {}).trae, ul = $("opt-trae");
    ul.textContent = "";
    ul.hidden = !(Array.isArray(trae) && trae.length);
    (Array.isArray(trae) ? trae : []).slice(0, 20).forEach(function (t) { if (typeof t === "string") ul.appendChild(h("li", { text: t.slice(0, 80) })); });
    var fs = $("opt-choices");
    Array.prototype.slice.call(fs.querySelectorAll(".choice")).forEach(function (c) { c.remove(); });
    fs.hidden = !it.opciones || !!wiz;
    (wiz ? [] : it.opciones || []).forEach(function (o, i) {
      fs.appendChild(h("label", { class: "choice" }, h("input", { type: "radio", name: "opcion", value: o, checked: i === 0 }), o));
    });
    var q = quitables(it.id), box = $("opt-quitar"), chips = $("opt-chips");
    chips.textContent = "";
    box.hidden = !q.length || !!wiz;
    (wiz ? [] : q).forEach(function (ing) {
      var b = h("button", { type: "button", class: "chipq", "aria-pressed": "false", text: "Sin " + ing.toLowerCase(),
        onclick: function () {
          var on = optSin.indexOf(ing) < 0;
          if (on) optSin.push(ing); else optSin.splice(optSin.indexOf(ing), 1);
          b.setAttribute("aria-pressed", on ? "true" : "false");
        } });
      chips.appendChild(b);
    });
    updateOpt();
    if (wiz) renderWiz();
    $("opt-dialog").showModal();
    if (wiz) { var t = $("wiz-step").querySelector(".wiz__q"); if (t) t.focus({ preventScroll: true }); }
  }
  $("opt-minus").addEventListener("click", function () { optQty = Math.max(1, optQty - 1); updateOpt(); });
  $("opt-plus").addEventListener("click", function () { optQty = Math.min(50, optQty + 1); updateOpt(); });

  // ---------- Arma tu tabla: roll por roll ----------
  var TB = null; // { id, rolls: [{relleno, envoltura, mejoras}], i: paso (0 tamaño, 1..n rolls, n+1 resumen), editing, qty }
  var GRUPOS = ["Pollo", "Camarón", "Kanikama", "Veggie"];
  function nRolls() { return TB && TB.id ? C.tablas[TB.id] : 0; }
  function mejorasDef() { return (C.extras || []).concat(C.toppings || []); }
  function premiumDe(nombre) { return (C.envolturasPremium || []).filter(function (e) { return e.nombre === nombre; })[0] || null; }
  function grupoDe(r) { var w = r.split(" ")[0]; return GRUPOS.slice(0, 3).indexOf(w) >= 0 ? w : "Veggie"; }
  function rollTxt(r, i) { return "Roll " + (i + 1) + ": " + r.relleno + " · " + r.envoltura + r.mejoras.map(function (m) { return " · + " + m; }).join(""); }
  function rollExtra(r) {
    var p = r.envoltura ? premiumDe(r.envoltura) : null, defs = mejorasDef();
    return (p ? p.precio : 0) + r.mejoras.reduce(function (s, m) { var d = defs.filter(function (x) { return x.nombre === m; })[0]; return s + (d ? d.precio : 0); }, 0);
  }
  function tbExtras() { return TB.rolls.reduce(function (s, r) { return s + rollExtra(r); }, 0); }
  function tbUnit() { return TB.id ? PRODUCTOS[TB.id].precio + tbExtras() : 0; }
  function tbListo(r) { return !!(r.relleno && r.envoltura); }
  function tbPrimerIncompleto() { for (var k = 0; k < TB.rolls.length; k++) if (!tbListo(TB.rolls[k])) return k + 1; return 0; }
  function tbSetSize(id) {
    var n = C.tablas[id];
    TB.id = id;
    while (TB.rolls.length < n) TB.rolls.push({ relleno: null, envoltura: null, mejoras: [] });
    TB.rolls.length = n;
  }
  function openTabla(id) {
    if (!C) return;
    if (id) { if (!TB || TB.id !== id) { TB = { id: null, rolls: [], i: 0, editing: false, qty: 1 }; tbSetSize(id); } }
    else if (!TB) TB = { id: null, rolls: [], i: 0, editing: false, qty: 1 };
    $("tabla-dialog").showModal();
    tbGo(TB.i);
  }
  function tbGo(i, dir) { TB.i = i; renderTb(dir); var q = $("tb-step").querySelector(".wiz__q"); if (q) q.focus({ preventScroll: true }); $("tabla-dialog").scrollTop = 0; }
  // Valida la tabla ya resuelta: devuelve la línea normalizada o null si algo no calza con CORTES / MENU.
  function tablaInfo(ref) {
    if (!C || !ref || typeof ref.tabla !== "string" || !Array.isArray(ref.rolls)) return null;
    var id = ref.tabla, own = Object.prototype.hasOwnProperty;
    if (!own.call(C.tablas, id) || !own.call(PRODUCTOS, id) || ref.rolls.length !== C.tablas[id]) return null;
    var defs = mejorasDef(), precio = PRODUCTOS[id].precio, out = [];
    for (var k = 0; k < ref.rolls.length; k++) {
      var r = ref.rolls[k], m = r && r.mejoras === undefined ? [] : r && r.mejoras;
      if (!r || typeof r !== "object" || C.rellenos.indexOf(r.relleno) < 0 || !Array.isArray(m) || m.length > 8) return null;
      var prem = premiumDe(r.envoltura);
      if (C.envolturas.indexOf(r.envoltura) < 0 && !prem) return null;
      if (prem) precio += prem.precio;
      for (var j = 0; j < m.length; j++) {
        var d = defs.filter(function (x) { return x.nombre === m[j]; })[0];
        if (!d || m.indexOf(m[j]) !== j) return null;
        precio += d.precio;
      }
      out.push({ relleno: r.relleno, envoltura: r.envoltura, mejoras: m.slice() });
    }
    return { key: "tabla:" + id + ":" + out.map(function (r) { return [r.relleno, r.envoltura, r.mejoras.join(",")].join("~"); }).join("/"),
      id: id, tabla: id, rolls: out, nombre: PRODUCTOS[id].nombre, detalle: out.length + " rolls a elección", lineas: out.map(rollTxt),
      sin: [], unidades: [], precio: precio };
  }
  function opcion(tipo, name, value, checked, onchange, extra) {
    return h("label", { class: "opt" },
      h("input", { type: tipo, name: name, value: value, checked: checked, onchange: onchange }),
      h("span", null, value, extra ? h("small", { text: "+" + clp(extra) }) : null));
  }
  function tbLegend(ico, txt, hint) {
    return h("legend", { class: "tb__legend" }, icon(ico, "tb__ico"), h("span", { text: txt }), hint ? h("small", { text: hint }) : null);
  }
  function renderTb(dir) {
    var n = nRolls(), i = TB.i, last = n + 1, box = $("tb-step"), r = i >= 1 && i <= n ? TB.rolls[i - 1] : null;
    box.textContent = "";
    box.className = "wiz__step tb" + (dir && !reduceMotion ? " wiz__step--" + dir : "");
    $("tb-back").hidden = i === 0;
    $("tb-count").textContent = i === 0 ? "Tamaño" : i === last ? "Resumen" : "Roll " + i + " de " + n;
    var dots = $("tb-dots"); dots.textContent = "";
    for (var d = 1; d <= n; d++) dots.appendChild(h("li", { class: d < i || i === last ? "is-done" : d === i ? "is-on" : "" }));
    $("tb-surprise").hidden = i === last;
    if (i === 0) {
      box.appendChild(h("h3", { class: "wiz__q", tabindex: "-1", text: "¿De qué tamaño es tu tabla?" }));
      box.appendChild(h("p", { class: "wiz__hint", text: "Cada roll trae " + C.cortesPorRoll + " cortes y tú eliges el relleno y la envoltura de cada uno." }));
      var fs = h("fieldset", { class: "choices" }, h("legend", { class: "sr-only", text: "Tamaño de la tabla" }));
      Object.keys(C.tablas).filter(function (id) { return PRODUCTOS[id]; }).forEach(function (id) {
        fs.appendChild(h("label", { class: "choice choice--card tb__size" },
          h("input", { type: "radio", name: "tb-size", value: id, checked: TB.id === id, onchange: function () { tbSetSize(id); tbErr(""); tbFoot(); } }),
          h("span", null, h("b", { text: C.tablas[id] * C.cortesPorRoll + " cortes" }), h("small", { text: C.tablas[id] + " rolls" })),
          h("span", { class: "price", text: clp(PRODUCTOS[id].precio) })));
      });
      box.appendChild(fs);
    } else if (r) {
      box.appendChild(h("h3", { class: "wiz__q", tabindex: "-1", text: "Roll " + i + " de " + n }));
      var now = h("p", { class: "tb__now", "aria-hidden": "true" });
      function paintNow() { now.textContent = r.relleno || r.envoltura ? [r.relleno || "Falta el relleno", r.envoltura || "falta la envoltura"].join(" · ") : C.cortesPorRoll + " cortes. Elige relleno y envoltura."; }
      paintNow();
      box.appendChild(now);
      // Relleno agrupado por proteína
      var frel = h("fieldset", { class: "tb__set" }, tbLegend("palta", "Relleno"));
      GRUPOS.forEach(function (g) {
        var ops = C.rellenos.filter(function (x) { return grupoDe(x) === g; });
        if (!ops.length) return;
        frel.appendChild(h("p", { class: "tb__gh", text: g }));
        var ul = h("div", { class: "opts" });
        ops.forEach(function (x) { ul.appendChild(opcion("radio", "tb-relleno", x, r.relleno === x, function () { r.relleno = x; paintNow(); tbFoot(); })); });
        frel.appendChild(ul);
      });
      box.appendChild(frel);
      // Envoltura: incluidas y premium
      var fenv = h("fieldset", { class: "tb__set" }, tbLegend("envoltura", "Envoltura"));
      fenv.appendChild(h("p", { class: "tb__gh", text: "Incluidas" }));
      var o1 = h("div", { class: "opts" });
      C.envolturas.forEach(function (x) { o1.appendChild(opcion("radio", "tb-envoltura", x, r.envoltura === x, function () { r.envoltura = x; paintNow(); tbFoot(); })); });
      fenv.appendChild(o1);
      fenv.appendChild(h("p", { class: "tb__gh", text: "Premium, con costo" }));
      var o2 = h("div", { class: "opts" });
      (C.envolturasPremium || []).forEach(function (x) { o2.appendChild(opcion("radio", "tb-envoltura", x.nombre, r.envoltura === x.nombre, function () { r.envoltura = x.nombre; paintNow(); tbFoot(); }, x.precio)); });
      fenv.appendChild(o2);
      box.appendChild(fenv);
      // Mejoras opcionales con precio (multi-selección) y "Sin mejoras" explícito
      var fmej = h("fieldset", { class: "tb__set" }, tbLegend("chispa", "Mejoras", "Opcional"));
      var o3 = h("div", { class: "opts" }), none;
      function syncNone() { none.checked = r.mejoras.length === 0; }
      none = h("input", { type: "checkbox", name: "tb-mejoras-none", value: "", checked: r.mejoras.length === 0,
        onchange: function () {
          r.mejoras = [];
          Array.prototype.forEach.call(o3.querySelectorAll("input"), function (inp) { inp.checked = inp === none; });
          tbFoot();
        } });
      o3.appendChild(h("label", { class: "opt opt--none" }, none, h("span", { text: "Sin mejoras" })));
      mejorasDef().forEach(function (m) {
        o3.appendChild(opcion("checkbox", "tb-mejoras", m.nombre, r.mejoras.indexOf(m.nombre) >= 0, function (e) {
          if (e.target.checked) { if (r.mejoras.indexOf(m.nombre) < 0) r.mejoras.push(m.nombre); } else r.mejoras.splice(r.mejoras.indexOf(m.nombre), 1);
          syncNone(); tbFoot();
        }, m.precio));
      });
      fmej.appendChild(o3);
      box.appendChild(fmej);
    } else {
      box.appendChild(h("h3", { class: "wiz__q", tabindex: "-1", text: "Revisa tu tabla" }));
      box.appendChild(h("p", { class: "wiz__hint", text: PRODUCTOS[TB.id].nombre + " · " + clp(PRODUCTOS[TB.id].precio) + ". Toca “Cambiar” para volver a un roll." }));
      var ol = h("ol", { class: "wiz__sum" });
      TB.rolls.forEach(function (x, k) {
        var ex = rollExtra(x);
        ol.appendChild(h("li", null, h("div", { class: "wiz__row" },
          h("div", null, h("b", { text: "Roll " + (k + 1) }),
            h("span", { text: tbListo(x) ? x.relleno + " · " + x.envoltura + x.mejoras.map(function (m) { return " · + " + m; }).join("") : "Falta elegir" }),
            ex ? h("small", { class: "tb__plus", text: "+" + clp(ex) }) : null),
          h("button", { type: "button", class: "wiz__edit", text: "Cambiar", "aria-label": "Cambiar roll " + (k + 1), onclick: function () { TB.editing = true; tbGo(k + 1, "back"); } }))));
      });
      box.appendChild(ol);
      box.appendChild(h("div", { class: "tb__sizechange" },
        h("button", { type: "button", class: "wiz__edit", text: "Cambiar tamaño", onclick: function () { TB.editing = true; tbGo(0, "back"); } })));
      var out = h("output", { "aria-label": "Cantidad de tablas", "aria-live": "polite", text: String(TB.qty) });
      var minus = h("button", { type: "button", "aria-label": "Quitar una tabla", text: "−", disabled: TB.qty <= 1 });
      var plus = h("button", { type: "button", "aria-label": "Agregar otra tabla", text: "+" });
      function setQ(v) { TB.qty = Math.max(1, Math.min(50, v)); out.textContent = String(TB.qty); minus.disabled = TB.qty <= 1; plus.disabled = TB.qty >= 50; tbFoot(); }
      minus.addEventListener("click", function () { setQ(TB.qty - 1); });
      plus.addEventListener("click", function () { setQ(TB.qty + 1); });
      box.appendChild(h("div", { class: "optqty" }, h("span", { id: "tb-qty-l", text: "Cantidad de tablas" }), h("div", { class: "qty", role: "group", "aria-labelledby": "tb-qty-l" }, minus, out, plus)));
    }
    box.appendChild(h("p", { id: "tb-err", class: "tb__err", role: "alert" }));
    tbFoot();
  }
  function tbFoot() {
    var n = nRolls(), i = TB.i, last = n + 1, next = $("tb-next"), ok;
    var er = $("tb-err"); if (er) er.textContent = ""; // cualquier cambio válido borra el aviso
    $("tb-total").textContent = TB.id ? clp(tbUnit() * (i === last ? TB.qty : 1)) : "—";
    $("tb-surprise").setAttribute("aria-disabled", TB.id ? "false" : "true");
    if (i === 0) { ok = !!TB.id; next.textContent = TB.editing && !tbPrimerIncompleto() ? "Ver resumen" : "Elegir rolls"; }
    else if (i <= n) {
      ok = tbListo(TB.rolls[i - 1]);
      next.textContent = TB.editing || i === n ? (TB.editing && tbPrimerIncompleto() ? "Siguiente roll" : "Ver resumen") : "Siguiente roll";
    } else { ok = TB.rolls.every(tbListo); next.textContent = "Agregar al pedido · " + clp(tbUnit() * TB.qty); }
    next.setAttribute("aria-disabled", ok ? "false" : "true");
  }
  function tbErr(msg, focusSel) {
    var e = $("tb-err"); if (e) e.textContent = msg;
    var f = focusSel && $("tb-step").querySelector(focusSel); if (f) f.focus();
  }
  function tbNext() {
    var n = nRolls(), i = TB.i;
    if (i === 0) {
      if (!TB.id) { tbErr("Elige el tamaño de la tabla para seguir.", "input[name=tb-size]"); return; }
      var inc0 = tbPrimerIncompleto();
      TB.editing ? tbGo(inc0 || n + 1, "next") : tbGo(1, "next");
    } else if (i <= n) {
      var r = TB.rolls[i - 1];
      if (!r.relleno) { tbErr("Elige el relleno de este roll.", "input[name=tb-relleno]"); return; }
      if (!r.envoltura) { tbErr("Elige la envoltura de este roll.", "input[name=tb-envoltura]"); return; }
      if (TB.editing) { var inc = tbPrimerIncompleto(); if (!inc) TB.editing = false; tbGo(inc || n + 1, "next"); }
      else tbGo(i + 1, "next");
    } else {
      if (!TB.rolls.every(tbListo)) { tbErr("Faltan rolls por completar.", ".wiz__edit"); return; }
      addLine({ tabla: TB.id, rolls: TB.rolls.map(function (x) { return { relleno: x.relleno, envoltura: x.envoltura, mejoras: x.mejoras.slice() }; }), cantidad: TB.qty });
      TB = null; $("tabla-dialog").close();
    }
  }
  function tbBack() {
    var n = nRolls();
    if (TB.i === 0) return;
    if (TB.editing) { TB.editing = false; tbGo(n + 1, "back"); return; }
    tbGo(TB.i - 1, "back");
  }
  // Sorpréndeme: completa solo lo que falta (relleno y envoltura incluida); no agrega mejoras.
  function tbSurprise() {
    if (!TB.id) { tbErr("Elige primero el tamaño de la tabla.", "input[name=tb-size]"); return; }
    function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
    TB.rolls.forEach(function (r) { if (!r.relleno) r.relleno = pick(C.rellenos); if (!r.envoltura) r.envoltura = pick(C.envolturas); });
    TB.editing = false;
    tbGo(nRolls() + 1, "next");
    toast("Listo: completamos los rolls que faltaban");
  }
  $("tb-next").addEventListener("click", tbNext);
  $("tb-back").addEventListener("click", tbBack);
  $("tb-surprise").addEventListener("click", tbSurprise);
  function buildTablaEntry() {
    if (!C) return h("p", { class: "section__note", text: "Armador no disponible." });
    return h("div", { class: "tentry" },
      h("div", { class: "tentry__body" },
        h("div", { class: "tentry__head" }, icon("tabla", "tentry__ico"), h("h3", { class: "tentry__t", text: "Roll por roll" })),
        h("p", { class: "tentry__p", text: "Cada roll trae " + C.cortesPorRoll + " cortes. Elige el tamaño y, para cada roll, su relleno y su envoltura. Puedes sumar mejoras o dejar que te sorprendamos." }),
        h("ol", { class: "tentry__steps" },
          h("li", null, h("b", { text: "1" }), " Tamaño"), h("li", null, h("b", { text: "2" }), " Relleno y envoltura"), h("li", null, h("b", { text: "3" }), " Resumen"))),
      h("button", { type: "button", class: "btn btn--gold", "aria-haspopup": "dialog", text: "Armar mi tabla", onclick: function () { openTabla(); } }));
  }

  // ---------- categoría activa ----------
  function trackSections() {
    var chips = Array.prototype.slice.call(document.querySelectorAll(".chip"));
    var secs = MENU.map(function (c) { return $("sec-" + c.id); });
    var list = $("catnav"), current = null, ticking = false;
    function update() {
      ticking = false;
      var y = document.querySelector(".catnav").getBoundingClientRect().bottom + 40, act = null;
      secs.forEach(function (s) { if (s.getBoundingClientRect().top <= y) act = s.id.slice(4); });
      if (act === current) return;
      current = act;
      chips.forEach(function (c) {
        var on = c.getAttribute("data-sec") === act;
        if (on) {
          c.setAttribute("aria-current", "true");
          var left = c.offsetLeft - (list.clientWidth - c.offsetWidth) / 2;
          list.scrollTo({ left: left, behavior: "smooth" });
        } else c.removeAttribute("aria-current");
      });
    }
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  // ---------- diálogos ----------
  Array.prototype.forEach.call(document.querySelectorAll("[data-close]"), function (b) {
    b.addEventListener("click", function () { b.closest("dialog").close(); });
  });
  Array.prototype.forEach.call(document.querySelectorAll("dialog"), function (d) {
    d.addEventListener("click", function (e) { if (e.target === d) d.close(); }); // clic en el fondo
  });
  $("cart-fab").addEventListener("click", function () { $("cart").showModal(); });
  $("empty-go").addEventListener("click", function () { $("cart").close(); $("carta").scrollIntoView(); });
  $("wiz-back").addEventListener("click", function () { if (wiz && wiz.i > 0) { wiz.editing = true; wizGo(wiz.i - 1, "back"); } });
  $("opt-form").addEventListener("submit", function (e) {
    var sub = e.submitter;
    if (sub && sub.value === "cancel") return;
    if (wiz) {
      e.preventDefault();
      if (!optTarget || wiz.i < wiz.ui.n || !wizDone()) return;
      addLine({ id: optTarget.id, unidades: wiz.sel.map(function (u) { return { opcion: u.opcion, sin: u.sin.slice() }; }), cantidad: optQty });
      wiz = null; $("opt-dialog").close();
      return;
    }
    var sel = $("opt-form").querySelector("input[name=opcion]:checked");
    if (!optTarget) return;
    if (optTarget.opciones && !sel) return;
    addLine({ id: optTarget.id, opcion: sel && optTarget.opciones ? sel.value : null, sin: optSin.slice(), cantidad: optQty });
  });

  // ---------- checkout ----------
  var form = $("co-form");
  function tipo() { return form.querySelector("input[name=tipo]:checked").value; }
  function envio() { return tipo() === "despacho" ? ((L.despacho || {})[$("co-comuna").value] || 0) : 0; }
  function setupCheckout() {
    var sel = $("co-comuna");
    Object.keys(L.despacho || {}).forEach(function (c) {
      sel.appendChild(h("option", { value: c, text: c + " · " + clp(L.despacho[c]) }));
    });
    $("co-pickup").textContent = "Retiras en " + (L.direccion || "el local") + ".";
    Array.prototype.forEach.call(form.querySelectorAll("input[name=tipo]"), function (r) { r.addEventListener("change", updateCheckout); });
    sel.addEventListener("change", updateCheckout);
    form.addEventListener("input", function (e) { if (e.target.getAttribute("aria-invalid")) { e.target.removeAttribute("aria-invalid"); var er = $("err-" + e.target.name); if (er) er.textContent = ""; } });
    $("go-checkout").addEventListener("click", function () {
      $("cart").close();
      showStep(1);
      var st = openState();
      var cl = $("co-closed");
      cl.hidden = st.open;
      cl.textContent = st.open ? "" : "El local está cerrado ahora. Puedes enviar igual tu pedido como pedido programado" + (st.next ? ": abre " + st.next + "." : ".");
      updateCheckout();
      $("checkout").showModal();
    });
    $("co-back").addEventListener("click", function () { if (coStep === 2) { showStep(1); return; } $("checkout").close(); $("cart").showModal(); });
    form.addEventListener("submit", submitOrder);
  }
  var coStep = 1;
  function showStep(n) {
    coStep = n;
    $("co-s1").hidden = n !== 1;
    $("co-s2").hidden = n !== 2;
    Array.prototype.forEach.call(document.querySelectorAll(".steps__i"), function (li) {
      var on = +li.getAttribute("data-s") === n;
      li.classList.toggle("is-on", on);
      li.classList.toggle("is-done", +li.getAttribute("data-s") < n);
      if (on) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
    });
    $("co-submit").textContent = n === 1 ? "Continuar" : "Confirmar pedido";
    $("co-back").setAttribute("aria-label", n === 1 ? "Volver al pedido" : "Volver a la entrega");
  }
  function validStep1() {
    var d = tipo() === "despacho", first = null, ok = true;
    if (d) {
      var dir = clean($("co-dir").value, LIM.direccion);
      if (!fieldErr("direccion", $("co-dir"), dir.length < 5 ? "Escribe la dirección de despacho." : "")) { ok = false; first = $("co-dir"); }
      if (!Object.prototype.hasOwnProperty.call(L.despacho || {}, $("co-comuna").value)) { ok = false; first = first || $("co-comuna"); }
      if (subtotal() < (L.pedidoMinimoDespacho || 0)) { ok = false; first = first || $("co-submit"); }
    }
    return ok ? null : first;
  }
  function updateCheckout() {
    var rl = $("co-recap-list"); rl.textContent = "";
    cart.forEach(function (l) { rl.appendChild(h("li", null, h("span", { text: l.cantidad + " × " + l.nombre }), h("span", { text: clp(l.precio * l.cantidad) }))); });
    $("co-recap-t").textContent = "Tu pedido · " + count() + (count() === 1 ? " producto" : " productos");
    $("co-recap-p").textContent = clp(subtotal());
    var d = tipo() === "despacho";
    $("co-delivery").hidden = !d;
    $("co-pickup").hidden = d;
    $("co-dir").required = d;
    var sub = subtotal(), env = envio();
    $("co-subtotal").textContent = clp(sub);
    $("co-envio").textContent = d ? clp(env) : "Sin costo";
    $("co-total").textContent = clp(sub + env);
    var min = L.pedidoMinimoDespacho || 0;
    $("err-minimo").textContent = d && sub < min ? "El pedido mínimo para despacho es " + clp(min) + " (te faltan " + clp(min - sub) + "). Puedes elegir retiro." : "";
  }
  function fieldErr(name, input, msg) {
    $("err-" + name).textContent = msg;
    if (msg) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid");
    return !msg;
  }
  function normPhone(raw) {
    var d = String(raw || "").replace(/[\s\-().]/g, "");
    if (!/^\+?\d+$/.test(d)) return null;
    d = d.replace(/^\+/, "");
    if (/^56\d{9}$/.test(d)) d = d.slice(2);
    return /^[2-9]\d{8}$/.test(d) ? "+56" + d : null;
  }
  // Teléfono: prefijo fijo "+56 9" fuera del input; el input muestra "XXXX XXXX".
  function telDigits(v) { return String(v || "").replace(/\D/g, "").slice(0, 8); }
  function telFromPasted(t) {
    var d = String(t || "").replace(/\D/g, "");
    if (d.indexOf("0056") === 0) d = d.slice(2);
    if (d.length >= 10 && d.indexOf("56") === 0) d = d.slice(2);
    if (d.length === 9 && d.charAt(0) === "9") d = d.slice(1);
    return d.slice(0, 8);
  }
  function telFmt(d) { return d.length > 4 ? d.slice(0, 4) + " " + d.slice(4) : d; }
  function telSet(el, digits, nBefore) {
    el.value = telFmt(digits);
    var pos = nBefore > 4 ? nBefore + 1 : nBefore;
    try { el.setSelectionRange(pos, pos); } catch (e) {}
  }
  function initTel() {
    var el = $("co-tel");
    el.addEventListener("input", function (ev) {
      var caret = el.selectionStart == null ? el.value.length : el.selectionStart;
      var before = el.value.slice(0, caret).replace(/\D/g, "").length;
      var raw = el.value.replace(/\D/g, "");
      // autocompletado o texto largo: normaliza como un teléfono completo
      var typed = ev && /^(insertText|deleteContent|deleteByCut|insertCompositionText|historyUndo)/.test(ev.inputType || "x");
      var d = raw.length > 8 && !typed ? telFromPasted(raw) : raw.slice(0, 8);
      if (raw.length > 8 && !typed) before = d.length;
      telSet(el, d, Math.min(before, d.length));
    });
    el.addEventListener("paste", function (e) {
      var t = (e.clipboardData || window.clipboardData).getData("text");
      e.preventDefault();
      var full = telFromPasted(t), raw = String(t).replace(/\D/g, "");
      var s = el.selectionStart || 0, en = el.selectionEnd || 0, cur = el.value;
      var d, n;
      if (raw.length > 8 || (raw.length === 8 && s === 0 && en === cur.length)) { d = full; n = d.length; }
      else {
        var a = cur.slice(0, s).replace(/\D/g, ""), z = cur.slice(en).replace(/\D/g, "");
        d = (a + raw + z).slice(0, 8); n = Math.min(a.length + raw.length, d.length);
      }
      telSet(el, d, n);
      el.dispatchEvent(new Event("input", { bubbles: true }));
    });
    el.addEventListener("keydown", function (e) {
      var s = el.selectionStart, en = el.selectionEnd;
      if (s !== en) return;
      if (e.key === "Backspace" && s > 0 && el.value.charAt(s - 1) === " ") el.setSelectionRange(s - 1, s - 1);
      else if (e.key === "Delete" && el.value.charAt(s) === " ") el.setSelectionRange(s + 1, s + 1);
    });
  }
  function newId(orders) {
    var used = {}; orders.forEach(function (o) { used[o.id] = 1; });
    for (var i = 0; i < 50; i++) {
      var id = "MF-" + (1000 + Math.floor(Math.random() * 9000));
      if (!used[id]) return id;
    }
    return "MF-" + Date.now().toString().slice(-6);
  }
  function submitOrder(e) {
    e.preventDefault();
    // Recalcula todo desde la carta antes de confirmar.
    cart = cart.map(resolve).filter(Boolean);
    updateCheckout();
    var d = tipo() === "despacho";
    var f1 = validStep1();
    if (coStep === 1) {
      if (f1) { f1.focus(); return; }
      if (!cart.length) return;
      showStep(2); $("co-nombre").focus(); return;
    }
    if (f1) { showStep(1); f1.focus(); return; }
    var nombre = clean($("co-nombre").value, LIM.nombre);
    var tel = normPhone("+569" + telDigits($("co-tel").value));
    var dir = clean($("co-dir").value, LIM.direccion);
    var comuna = $("co-comuna").value;
    var ok = true, first = null;
    function chk(valid, el) { if (!valid) { ok = false; first = first || el; } }
    chk(fieldErr("nombre", $("co-nombre"), nombre.length < 2 ? "Escribe tu nombre." : ""), $("co-nombre"));
    chk(fieldErr("telefono", $("co-tel"), tel ? "" : "El teléfono debe tener 8 números después de +56 9, por ejemplo 1234 5678."), $("co-tel"));
    if (!cart.length) ok = false;
    if (!ok) { if (first) first.focus(); return; }
    var btn = $("co-submit");
    if (btn.disabled) return;
    btn.disabled = true; btn.textContent = "Confirmando…";
    setTimeout(function () { btn.disabled = false; finishOrder(d, nombre, tel, dir, comuna); }, 450);
  }
  function finishOrder(d, nombre, tel, dir, comuna) {
    var orders = store("mf_orders");
    if (!Array.isArray(orders)) orders = [];
    var sub = subtotal(), env = envio();
    var order = {
      id: newId(orders),
      fecha: new Date().toISOString(),
      cliente: { nombre: nombre, telefono: tel },
      tipo: d ? "despacho" : "retiro",
      direccion: d ? dir : "",
      comuna: d ? comuna : "",
      items: cart.map(function (l) { return { nombre: l.nombre, detalle: l.detalle.replace(/\n/g, " · "), sin: l.sin ? l.sin.slice() : [], unidades: (l.unidades || []).map(function (u) { return { opcion: u.opcion, sin: u.sin.slice() }; }), precio: l.precio, cantidad: l.cantidad,
        rolls: l.tabla ? l.rolls.map(function (r) { return { relleno: r.relleno, envoltura: r.envoltura, mejoras: r.mejoras.slice() }; }) : undefined }; }),
      subtotal: sub,
      envio: env,
      total: sub + env,
      pago: form.querySelector("input[name=pago]:checked").value,
      nota: clean($("co-nota").value, LIM.nota),
      estado: "nuevo"
    };
    var programado = !openState().open;
    orders.push(order);
    store("mf_orders", orders);
    cart = []; saveCart(); renderCart();
    form.reset(); showStep(1); updateCheckout();
    $("checkout").close();
    showDone(order, programado);
  }
  function waText(o, programado) {
    var lines = ["Hola " + (L.nombre || "") + ", quiero hacer un pedido" + (programado ? " (pedido programado)" : "") + ".", "Pedido " + o.id, ""];
    o.items.forEach(function (it) {
      lines.push("• " + it.cantidad + " x " + it.nombre + " — " + clp(it.precio * it.cantidad));
      if (it.detalle) (it.unidades && it.unidades.length ? it.detalle.split(" · ") : [it.detalle]).forEach(function (t) { lines.push("   " + t); });
      (it.rolls || []).forEach(function (r, k) { lines.push("  " + rollTxt(r, k)); });
    });
    lines.push("", "Subtotal: " + clp(o.subtotal));
    if (o.tipo === "despacho") lines.push("Envío (" + o.comuna + "): " + clp(o.envio));
    lines.push("Total: " + clp(o.total), "");
    lines.push(o.tipo === "despacho" ? "Despacho a: " + o.direccion + ", " + o.comuna : "Retiro en local");
    lines.push("Pago: " + o.pago, "Nombre: " + o.cliente.nombre, "Teléfono: " + o.cliente.telefono);
    if (o.nota) lines.push("Nota: " + o.nota);
    return lines.join("\n");
  }
  function showDone(o, programado) {
    $("done-id").textContent = o.id;
    $("done-lead").textContent = programado
      ? "El local está cerrado: quedó como pedido programado. Envíalo por WhatsApp y lo confirman al abrir."
      : "Envíalo por WhatsApp para que el local lo confirme.";
    var ul = $("done-items"); ul.textContent = "";
    o.items.forEach(function (it) {
      ul.appendChild(h("li", null, h("span", null, it.cantidad + " × " + it.nombre, it.detalle ? h("small", { text: it.rolls ? [it.detalle].concat(it.rolls.map(rollTxt)).join("\n") : it.unidades && it.unidades.length ? it.detalle.split(" · ").join("\n") : it.detalle }) : null), h("span", { text: clp(it.precio * it.cantidad) })));
    });
    var dl = $("done-meta"); dl.textContent = "";
    function row(k, v, cls) { dl.appendChild(h("dt", { text: k })); dl.appendChild(h("dd", { class: cls, text: v })); }
    row("Entrega", o.tipo === "despacho" ? "Despacho · " + o.comuna : "Retiro en local");
    if (o.tipo === "despacho") row("Dirección", o.direccion);
    row("Pago", o.pago);
    if (o.envio) row("Envío", clp(o.envio));
    row("Total", clp(o.total), "total");
    $("done-wa").href = "https://wa.me/" + encodeURIComponent(String(L.whatsapp || "").replace(/\D/g, "")) + "?text=" + encodeURIComponent(waText(o, programado));
    $("done").showModal();
  }

  // ---------- inicio ----------
  applyBrand();
  initTel();
  renderStatus();
  setInterval(renderStatus, 60000);
  renderHours();
  renderMenu();
  renderPicks();
  renderCart();
  setupCheckout();
  trackSections();
  setupMotion();

  // ---------- movimiento: revelado al hacer scroll y parallax sutil (solo transform/opacity) ----------
  function setupMotion() {
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) return;
    var sel = ".section__head, .item, .tentry, .picks__title, .picks__sub, .rail, .footer__inner > div, .footer__fine";
    var els = Array.prototype.slice.call(document.querySelectorAll(sel));
    var io = new IntersectionObserver(function (entries) {
      var k = 0;
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.style.transitionDelay = Math.min(k++, 4) * 70 + "ms";
        el.classList.add("in");
        io.unobserve(el);
        setTimeout(function () { el.style.transitionDelay = ""; }, 1200);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    els.forEach(function (el) { el.classList.add("rv"); io.observe(el); });

    var hero = document.querySelector(".hero"), busy = false;
    function par() {
      busy = false;
      var y = window.scrollY || 0;
      if (y > hero.offsetHeight + 100) return;
      hero.style.setProperty("--py", String(Math.round(y * 10) / 10));
    }
    window.addEventListener("scroll", function () { if (!busy) { busy = true; requestAnimationFrame(par); } }, { passive: true });
  }
})();
