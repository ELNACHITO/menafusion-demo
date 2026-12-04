// Marca y textos del local. Extiende window.LOCAL (definido en menu.js) sin editarlo.
// Para adaptar la demo a otro local: cambia menu.js (carta, horario, comunas, WhatsApp) y este archivo (marca).
window.LOCAL = Object.assign(window.LOCAL || {}, {
  logo: "Mena Fusión",                       // texto del logo manuscrito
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
  fuentes: { logo: "Great Vibes", titulos: "Cormorant Garamond", texto: "Inter" }
});
