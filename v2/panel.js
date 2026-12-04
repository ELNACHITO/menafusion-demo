(function () {
  var KEY = "mf_orders";
  var FLOW = ["nuevo", "preparando", "listo", "entregado"];
  var LABEL = { nuevo: "Nuevos", preparando: "Preparando", listo: "Listos", entregado: "Entregados", cancelado: "Cancelados" };
  var NEXT_BTN = { nuevo: "Aceptar y preparar", preparando: "Marcar listo", listo: "Marcar entregado" };
  var $ = function (id) { return document.getElementById(id); };
  var known = null, tab = "nuevo", audio = null, lastSig = "";

  var CFG = Object.assign({ comision: 0.25 }, window.LOCAL || {}, window.CONFIG || {});
  function str(v, n) { return typeof v === "string" || typeof v === "number" ? String(v).slice(0, n) : ""; }
  function num(v) { v = Number(v); return isFinite(v) && v >= 0 && v < 1e9 ? v : 0; }
  // Los pedidos los escribe el cliente: se validan y recortan al leer; los malformados se descartan.
  function cleanSin(v) {
    if (!Array.isArray(v) || v.length > 10) return [];
    var r = v.filter(function (s) { return typeof s === "string" && s.trim() && s.length <= 30; });
    return r.length === v.length ? r.map(function (s) { return s.trim(); }) : [];
  }
  function cleanUnidades(v) {
    if (!Array.isArray(v) || v.length > 10) return [];
    var r = v.map(function (u) {
      if (!u || typeof u !== "object" || typeof u.opcion !== "string" || !u.opcion.trim() || u.opcion.length > 60) return null;
      return { opcion: u.opcion.trim(), sin: u.sin === undefined ? [] : cleanSin(u.sin) };
    });
    return r.indexOf(null) < 0 ? r : [];
  }
  function clean(o) {
    if (!o || typeof o !== "object" || Array.isArray(o)) return null;
    var id = str(o.id, 40);
    if (!id || isNaN(new Date(o.fecha))) return null;
    if (FLOW.concat("cancelado").indexOf(o.estado) < 0) return null;
    if (!Array.isArray(o.items)) return null;
    var c = o.cliente && typeof o.cliente === "object" ? o.cliente : {};
    return {
      id: id, fecha: str(o.fecha, 40), estado: o.estado,
      cliente: { nombre: str(c.nombre, 80), telefono: str(c.telefono, 25) },
      tipo: o.tipo === "despacho" ? "despacho" : "retiro",
      direccion: str(o.direccion, 160), comuna: str(o.comuna, 60),
      items: o.items.slice(0, 60).filter(function (i) { return i && typeof i === "object"; }).map(function (i) {
        return { nombre: str(i.nombre, 100), detalle: str(i.detalle, 200), sin: cleanSin(i.sin), unidades: cleanUnidades(i.unidades), rolls: cleanRolls(i.rolls), precio: num(i.precio), cantidad: Math.min(99, Math.max(1, Math.floor(num(i.cantidad)) || 1)) };
      }),
      subtotal: num(o.subtotal), envio: num(o.envio), total: num(o.total), pago: str(o.pago, 60), nota: str(o.nota, 300)
    };
  }
  // Rolls de tabla: cada dato se valida contra window.CORTES; lo que no calza queda null ("dato no válido").
  function cleanRolls(v) {
    var C = window.CORTES;
    if (!Array.isArray(v) || v.length > 10 || !C) return [];
    var prem = (C.envolturasPremium || []).map(function (e) { return e.nombre; });
    var mej = (C.extras || []).concat(C.toppings || []).map(function (e) { return e.nombre; });
    function ok(s, lista) { if (typeof s !== "string") return null; s = s.trim().slice(0, 60); return lista.indexOf(s) > -1 ? s : null; }
    return v.map(function (r) {
      r = r && typeof r === "object" ? r : {};
      var m = Array.isArray(r.mejoras) && r.mejoras.length <= 10 ? r.mejoras.map(function (x) { return ok(x, mej); }) : (r.mejoras === undefined ? [] : [null]);
      return { relleno: ok(r.relleno, C.rellenos || []), envoltura: ok(r.envoltura, (C.envolturas || []).concat(prem)), mejoras: m };
    });
  }
  function load() {
    try {
      var a = JSON.parse(localStorage.getItem(KEY) || "[]");
      return Array.isArray(a) ? a.map(clean).filter(Boolean) : [];
    } catch (e) { return []; }
  }
  function save(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} }
  function clp(n) { return "$" + Math.round(n || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function dayKey(d) { return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  function isToday(o) { var d = new Date(o.fecha); return !isNaN(d) && dayKey(d) === dayKey(new Date()); }
  function hora(o) { var d = new Date(o.fecha); return isNaN(d) ? "" : d.toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit", hour12: false }); }

  function waPhone(t) {
    var d = String(t || "").replace(/\D/g, "");
    if (!d) return "";
    d = d.replace(/^00/, "");
    if (!(d.length === 11 && d.indexOf("56") === 0)) {
      d = d.replace(/^0+/, "");
      if (d.length === 9) d = "56" + d;
      else if (d.length === 8) d = "569" + d;
    }
    return /^56\d{9}$/.test(d) ? d : "";
  }
  function waLink(o) {
    var p = waPhone(o.cliente && o.cliente.telefono);
    if (!p) return "";
    var nom = (o.cliente && o.cliente.nombre) || "";
    var txt = "Hola " + nom + ", tu pedido " + o.id + " está " + o.estado;
    return "https://wa.me/" + p + "?text=" + encodeURIComponent(txt);
  }

  function card(o, fresh) {
    var c = o.cliente || {}, wa = waLink(o), nx = FLOW.indexOf(o.estado) > -1 ? FLOW[FLOW.indexOf(o.estado) + 1] : null;
    var items = (o.items || []).map(function (i) {
      return "<li><span>" + esc(i.cantidad) + "× " + esc(i.nombre) + (i.detalle ? "<small>" + esc(i.detalle) + "</small>" : "") +
        (i.unidades && i.unidades.length ? '<ol class="uni">' + i.unidades.map(function (u, n) {
          return "<li>" + (n + 1) + " · " + esc(u.opcion) + (u.sin.length ? ' — <b class="sin">' + u.sin.map(function (s) { return "SIN " + esc(s.toUpperCase()); }).join(" · ") + "</b>" : "") + "</li>";
        }).join("") + "</ol>" : "") +
        (i.rolls && i.rolls.length ? '<ol class="rolls">' + i.rolls.map(function (r, n) {
          function d(x) { return x === null ? '<em class="inv">dato no válido</em>' : esc(x); }
          return "<li><b>Roll " + (n + 1) + ":</b> " + d(r.relleno) + " · " + d(r.envoltura) + r.mejoras.map(function (x) { return ' · <span class="mej">+ ' + d(x) + "</span>"; }).join("") + "</li>";
        }).join("") + "</ol>" : "") +
        (i.sin && i.sin.length ? '<b class="sin">' + i.sin.map(function (s) { return "SIN " + esc(s.toUpperCase()); }).join(" · ") + "</b>" : "") +
        "</span><span>" + clp(i.precio * i.cantidad) + "</span></li>";
    }).join("");
    var mod = (o.items || []).some(function (i) { return (i.sin && i.sin.length) || (i.unidades || []).some(function (u) { return u.sin.length; }); });
    var dir = o.tipo === "despacho" ? '<div class="dir">' + esc(o.direccion) + (o.comuna ? ", " + esc(o.comuna) : "") + "</div>" : "";
    return '<article class="card' + (fresh ? " flash" : "") + '" data-id="' + esc(o.id) + '">' +
      '<div class="top"><span class="id">' + esc(o.id) + '</span><span class="hora">' + hora(o) + "</span></div>" +
      '<div class="cli">' + esc(c.nombre) + ' <span class="tel">· ' + esc(c.telefono) + "</span></div>" +
      '<span class="tag">' + (o.tipo === "despacho" ? "Despacho" : "Retiro") + '</span><span class="tag">' + esc(o.pago) + "</span>" + (mod ? '<span class="tag mod">Con modificaciones</span>' : "") + dir +
      '<ul class="items">' + items + "</ul>" +
      '<div class="tot"><span>Total <span class="sub">' + (o.envio ? "(envío " + clp(o.envio) + ")" : "") + "</span></span><span>" + clp(o.total) + "</span></div>" +
      (o.nota ? '<div class="nota">Nota: ' + esc(o.nota) + "</div>" : "") +
      '<div class="btns">' +
      (nx ? '<button class="btn-gold" data-act="next" data-id="' + esc(o.id) + '">' + NEXT_BTN[o.estado] + "</button>" : "") +
      (wa ? '<a class="wa" target="_blank" rel="noopener noreferrer" href="' + wa + '">WhatsApp</a>' : "") +
      (o.estado !== "entregado" && o.estado !== "cancelado" ? '<button class="btn-danger" data-act="cancel" data-id="' + esc(o.id) + '">Cancelar</button>' : "") +
      "</div></article>";
  }

  function render(newIds) {
    var all = load();
    var today = all.filter(isToday), valid = today.filter(function (o) { return o.estado !== "cancelado"; });
    var ventas = valid.reduce(function (s, o) { return s + (o.total || 0); }, 0);
    $("stN").textContent = valid.length;
    $("stV").textContent = clp(ventas);
    $("stT").textContent = clp(valid.length ? ventas / valid.length : 0);
    $("stC").textContent = clp(ventas * (Number(CFG.comision) || 0.25));

    var states = FLOW.concat("cancelado");
    $("tabs").innerHTML = states.map(function (s) {
      var n = all.filter(function (o) { return o.estado === s; }).length;
      return '<button class="tab' + (s === tab ? " on" : "") + '" data-tab="' + s + '">' + LABEL[s] + '<span class="n">' + n + "</span></button>";
    }).join("");
    $("cols").innerHTML = states.map(function (s) {
      var l = all.filter(function (o) { return o.estado === s; }).sort(function (a, b) { return new Date(b.fecha) - new Date(a.fecha); });
      return '<section class="col' + (s === tab ? " on" : "") + (s === "cancelado" ? " cancel" : "") + '"><h2>' + LABEL[s] + " (" + l.length + ')</h2><div class="list">' +
        (l.length ? l.map(function (o) { return card(o, newIds && newIds.indexOf(o.id) > -1); }).join("") : '<div class="empty">Sin pedidos</div>') + "</div></section>";
    }).join("");
  }

  function beep() {
    if (!audio) return;
    try {
      var o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
      o.type = "sine"; o.frequency.setValueAtTime(880, t); o.frequency.setValueAtTime(1175, t + 0.12);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + 0.4);
    } catch (e) {}
  }
  function enableAudio() {
    if (audio) return;
    try { audio = new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === "suspended") audio.resume(); $("snd").textContent = "· sonido activado"; } catch (e) {}
  }

  function refresh(silent) {
    var all = load(), sig = JSON.stringify(all);
    var ids = all.map(function (o) { return o.id; });
    var fresh = known ? ids.filter(function (id) { return known.indexOf(id) < 0; }) : [];
    known = ids;
    if (sig === lastSig) return;
    lastSig = sig;
    render(silent ? [] : fresh);
    if (!silent && fresh.length) { beep(); document.title = "(" + fresh.length + ") Nuevo pedido"; setTimeout(function () { document.title = "Panel del local · " + str(CFG.nombreMostrar || CFG.logo || CFG.nombre, 60); }, 4000); }
  }

  function setState(id, st) {
    var a = load();
    a.forEach(function (o) { if (o.id === id) o.estado = st; });
    save(a); refresh(true);
  }

  // Pedidos de ejemplo
  function seed() {
    var prods = [];
    (window.MENU || []).forEach(function (c) { (c.items || []).forEach(function (p) { prods.push(p); }); });
    function P(id) { return prods.filter(function (p) { return p.id === id; })[0]; }
    function it(id, q, det, sin, uni) { var p = P(id); return p ? { nombre: p.nombre, detalle: det || "", sin: sin || [], unidades: uni || [], precio: p.precio, cantidad: q } : null; }
    var env = (window.LOCAL && window.LOCAL.despacho) || { "La Serena": 2000, "Coquimbo": 3000 };
    var defs = [
      { n: "Camila Rojas", t: "+56 9 8123 4567", tipo: "despacho", dir: "Los Almendros 1234, Depto 21", com: "La Serena", pago: "Tarjeta al recibir", nota: "Tocar el timbre 21, por favor", mins: 8, est: "nuevo", it: [it("t40", 1, "", ["Jengibre", "Palta"]), it("h2", 1, "", [], [{ opcion: "Pollo queso cebollín", sin: ["Cebollín"] }, { opcion: "Camarón queso" }]), it("s1", 2)] },
      { n: "Matías Pizarro", t: "987654321", tipo: "retiro", pago: "Efectivo", mins: 22, est: "nuevo", it: [it("hb3", 2, "", ["Cebolla"]), it("p2", 1)] },
      { n: "Javiera Soto", t: "09 5555 1212", tipo: "despacho", dir: "Av. del Mar 3050, Casa 5", com: "Coquimbo", pago: "Transferencia", nota: "Llamar al llegar", mins: 41, est: "preparando", it: [it("t60", 1), it("gy1", 1), it("s4", 2)] },
      { n: "Diego Araya", t: "56 9 7211 3344", tipo: "retiro", pago: "Tarjeta al recibir", mins: 63, est: "listo", it: [it("ra3", 1), it("g6", 1), it("e2", 2)] },
      { n: "Francisca Muñoz", t: "+56912345678", tipo: "despacho", dir: "Pasaje Las Rosas 88", com: "La Florida", pago: "Efectivo (pago exacto)", mins: 95, est: "entregado", it: [it("cv4", 1), it("sb1", 1), it("h1", 1)] },
      { n: "Tomás Cortés", t: "962223344", tipo: "despacho", dir: "Calle Cordovez 450", com: "La Serena", pago: "Transferencia", mins: 120, est: "cancelado", it: [it("t30", 1)] }
    ];
    var now = Date.now(), a = load(), base = a.length;
    defs.forEach(function (d, i) {
      var items = d.it.filter(Boolean); if (!items.length) return;
      var sub = items.reduce(function (s, x) { return s + x.precio * x.cantidad; }, 0);
      var envio = d.tipo === "despacho" ? (env[d.com] || 2000) : 0;
      var ts = new Date(now - d.mins * 60000);
      var startOfDay = new Date(); startOfDay.setHours(0, 0, 1, 0);
      if (ts < startOfDay) ts = startOfDay;
      a.push({
        id: "MF-" + (1000 + base + i + 1), fecha: ts.toISOString(),
        cliente: { nombre: d.n, telefono: d.t }, tipo: d.tipo, direccion: d.dir || "", comuna: d.com || "",
        items: items, subtotal: sub, envio: envio, total: sub + envio, pago: d.pago, nota: d.nota || "", estado: d.est
      });
    });
    save(a); lastSig = ""; refresh(true);
  }

  document.addEventListener("pointerdown", enableAudio, { once: true });
  document.addEventListener("keydown", enableAudio, { once: true });
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-tab],[data-act]");
    if (!t) return;
    if (t.dataset.tab) { tab = t.dataset.tab; lastSig = ""; refresh(true); return; }
    var id = t.dataset.id, o = load().filter(function (x) { return x.id === id; })[0];
    if (!o) return;
    if (t.dataset.act === "cancel") setState(id, "cancelado");
    else { var nx = FLOW.indexOf(o.estado) > -1 ? FLOW[FLOW.indexOf(o.estado) + 1] : null; if (nx) setState(id, nx); }
  });
  $("btnSeed").addEventListener("click", seed);
  $("btnClear").addEventListener("click", function () { $("dlg").showModal(); });
  $("dlgNo").addEventListener("click", function () { $("dlg").close(); });
  $("dlgYes").addEventListener("click", function () { save([]); $("dlg").close(); lastSig = ""; refresh(true); });
  window.addEventListener("storage", function (e) { if (!e.key || e.key === KEY) refresh(false); });
  setInterval(function () { refresh(false); }, 5000);
  function applyConfig() {
    CFG = Object.assign({ comision: 0.25 }, window.LOCAL || {}, window.CONFIG || {});
    var nombre = str(CFG.nombreMostrar || CFG.logo || CFG.nombre, 60);
    if (nombre) { $("logo").firstChild.nodeValue = nombre; document.title = "Panel del local · " + nombre; }
    var col = CFG.colores || {}, map = { fondo: "--bg", panel: "--panel", tarjeta: "--card", linea: "--line", texto: "--tx", acento: "--gold", acento2: "--gold2", acentoClaro: "--gold2", superficie: "--panel", superficie2: "--card" };
    Object.keys(map).forEach(function (k) { if (/^#[0-9a-f]{3,8}$/i.test(col[k] || "")) document.documentElement.style.setProperty(map[k], col[k]); });
    var cm = Math.round((Number(CFG.comision) || 0.25) * 100);
    $("stCnote").textContent = "estimado (" + cm + " %), comisión típica 20–30 %";
    lastSig = ""; refresh(true);
  }
  // config.js es opcional: se carga dinámicamente y el panel funciona igual si no existe.
  var cs = document.createElement("script");
  cs.src = "data/config.js"; cs.onload = cs.onerror = applyConfig;
  document.head.appendChild(cs);
  refresh(true);
})();
