// Marca y textos del local. Extiende window.LOCAL (definido en menu.js) sin editarlo.
// Para adaptar la demo a otro local: cambia menu.js (carta, horario, comunas, WhatsApp) y este archivo (marca).
window.LOCAL = Object.assign(window.LOCAL || {}, {
  logo: "Mena Fusión",                       // texto del logo (cursiva serif)
  eslogan: "Los mejores sushis de la zona",
  bajada: "Sushi y cocina fusión",           // línea pequeña sobre el logo
  zonaTexto: "Despacho a La Serena, Coquimbo, Tierras Blancas y La Florida · Retiro en local",
  instagramUsuario: "@menafusionlaserena",
  zonaHoraria: "America/Santiago",
  fuenteCarta: "Precios según la carta publicada en Instagram (junio 2026).",
  colores: {
    fondo: "#0d0a08",
    superficie: "#16110d",
    superficie2: "#1f1812",
    acento: "#c8925a",       // dorado / cobre
    acentoClaro: "#e4b47e",
    brasa: "#e0723a",
    texto: "#f3ece3",
    textoSuave: "#b9ab9b",
    sobreAcento: "#1a0f06"
  },
  fuentes: { logo: "Cormorant Garamond", logoCursiva: true, logoPeso: 600, logoEspaciado: "0.01em", titulos: "Cormorant Garamond", texto: "Inter" },

  // Sugerencias del carrito (ids de producto de menu.js): salsas y extras. Vacío = sin sugerencias.
  upsell: ["s1", "s2", "s4", "s6"],

  // Íconos de línea (definidos en app.js) por id de categoría. Una categoría sin ícono muestra su número.
  // Disponibles: tabla, roll, handroll, ceviche, bowl, burger, ramen, empanada, papas, salsas, pez, palta, envoltura, chispa.
  iconos: {
    tablas: "tabla", armatu: "roll", handrolls: "handroll", ceviche: "ceviche", gohan: "bowl",
    burger: "burger", ramen: "ramen", empanadas: "empanada", bajon: "papas", extras: "salsas"
  },
  // Íconos de los 4 pasos de "Arma tu roll": proteína, relleno, envoltura, extras.
  iconosArmador: ["pez", "palta", "envoltura", "chispa"],

  // Fotos opcionales (desactivadas). Rutas relativas dentro del sitio, ej. "img/tabla-40.webp".
  // hero: foto principal; productos: id de producto destacado → foto. Vacío = se usa la ilustración.
  fotos: {
    hero: "",
    productos: {}
  }
});
