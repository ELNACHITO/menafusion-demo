// Carta de MenaFusion La Serena (fuente: Instagram, carta de junio 2026). Precios en CLP.
window.LOCAL = {
  nombre: "MenaFusion",
  ciudad: "La Serena",
  direccion: "Av. Juan Cisternas #3409, La Serena",
  whatsapp: "56978576603",
  instagram: "https://www.instagram.com/menafusionlaserena/",
  // 0 = domingo ... 6 = sábado. Cierre después de medianoche se expresa como 25:00.
  horario: {
    0: ["12:30", "23:00"], 1: ["12:30", "23:00"], 2: null, 3: ["12:30", "23:00"],
    4: ["12:30", "23:00"], 5: ["12:30", "25:00"], 6: ["12:30", "25:00"]
  },
  // Valores de ejemplo para la demo: el local los define.
  despacho: { "La Serena": 2000, "Coquimbo": 3000, "Tierras Blancas": 3000, "La Florida": 2500 },
  pedidoMinimoDespacho: 8000
};

window.MENU = [
  { id: "tablas", nombre: "Tablas de sushi", icono: "🍣", items: [
    { id: "t20", nombre: "Tabla 20 cortes", precio: 9900 },
    { id: "t30", nombre: "Tabla 30 cortes", precio: 13300 },
    { id: "t40", nombre: "Tabla 40 cortes", precio: 15500, destacado: true },
    { id: "t50", nombre: "Tabla 50 cortes", precio: 17500 },
    { id: "t60", nombre: "Tabla 60 cortes", precio: 18500 },
    { id: "t70", nombre: "Tabla 70 cortes", precio: 21800 },
    { id: "t80", nombre: "Tabla 80 cortes", precio: 23500 },
    { id: "t90", nombre: "Tabla 90 cortes", precio: 26500 },
    { id: "t100", nombre: "Tabla 100 cortes", precio: 29990 },
    { id: "rcarne", nombre: "Roll de carne", precio: 4500 },
    { id: "rsalmon", nombre: "Roll de salmón", precio: 5000 }
  ]},
  { id: "armatu", nombre: "Arma tu tabla", icono: "✨", configurador: true, items: [] },
  { id: "handrolls", nombre: "Promo handrolls", icono: "🌯", items: [
    { id: "h1", nombre: "1 handroll", desc: "Pollo queso cebollín o kanikama queso cebollín", precio: 4000, opciones: ["Pollo queso cebollín", "Kanikama queso cebollín"] },
    { id: "h2", nombre: "2 handrolls", desc: "Pollo queso cebollín o kanikama queso cebollín", precio: 7000, destacado: true, opciones: ["Pollo queso cebollín", "Kanikama queso cebollín", "Uno de cada uno"] },
    { id: "h3", nombre: "3 handrolls", desc: "Pollo queso cebollín o kanikama queso cebollín", precio: 10000, opciones: ["Pollo queso cebollín", "Kanikama queso cebollín", "Mixto"] }
  ]},
  { id: "ceviche", nombre: "Ceviches", icono: "🍋", items: [
    { id: "cv1", nombre: "Ceviche reineta", precio: 9990, antes: 12990 },
    { id: "cv2", nombre: "Ceviche camarón", precio: 9990, antes: 12990 },
    { id: "cv3", nombre: "Ceviche salmón", precio: 13500, antes: 14990 },
    { id: "cv4", nombre: "Ceviche mixto", precio: 13500, antes: 16990, destacado: true }
  ]},
  { id: "gohan", nombre: "Gohan", icono: "🥗", items: [
    { id: "g1", nombre: "Gohan pollo", precio: 4500 },
    { id: "g2", nombre: "Gohan pollo apanado", precio: 4990 },
    { id: "g3", nombre: "Gohan camarón", precio: 4990 },
    { id: "g4", nombre: "Gohan camarón apanado", precio: 5490 },
    { id: "g5", nombre: "Gohan salmón", precio: 5500 },
    { id: "g6", nombre: "Gohan mixto", precio: 6100 }
  ]},
  { id: "burger", nombre: "Sushi burger", icono: "🍔", items: [
    { id: "sb1", nombre: "Sushi burger pollo", desc: "Pollo, queso crema, cebollín y palta", precio: 8990 },
    { id: "sb2", nombre: "Sushi burger camarón", desc: "Camarón, queso crema, cebollín y palta", precio: 8990 }
  ]},
  { id: "ramen", nombre: "Ramen", icono: "🍜", items: [
    { id: "ra1", nombre: "Ramen pollo", precio: 6500 },
    { id: "ra2", nombre: "Ramen cerdo", precio: 6500 },
    { id: "ra3", nombre: "Ramen camarones", precio: 7500 }
  ]},
  { id: "empanadas", nombre: "Empanadas fritas", icono: "🥟", items: [
    { id: "e1", nombre: "Empanada queso", precio: 2500 },
    { id: "e2", nombre: "Empanada queso camarón", precio: 3000 },
    { id: "e3", nombre: "Empanada queso choclo", precio: 3000 },
    { id: "e4", nombre: "Empanada queso pollo", precio: 3000 },
    { id: "e5", nombre: "Empanada queso champiñón", precio: 3000 },
    { id: "e6", nombre: "Empanada queso ostión", precio: 3500 },
    { id: "e7", nombre: "Empanada queso macha", precio: 3500 }
  ]},
  { id: "bajon", nombre: "El bajón", icono: "🔥", items: [
    { id: "hb1", nombre: "Hamburguesa italiana", precio: 6990 },
    { id: "hb2", nombre: "Hamburguesa pepinillo", precio: 7990 },
    { id: "hb3", nombre: "Hamburguesa Mena Fusion", precio: 8500, destacado: true },
    { id: "hb4", nombre: "Hamburguesa tocino cheddar", precio: 8990 },
    { id: "co1", nombre: "Completo italiano", precio: 2000 },
    { id: "co2", nombre: "Completo", precio: 2200 },
    { id: "co3", nombre: "As italiano", precio: 3200 },
    { id: "ch1", nombre: "Chorrillana 2 personas", precio: 9000 },
    { id: "ch2", nombre: "Chorrillana 4 a 6 personas", precio: 14000 },
    { id: "p1", nombre: "Papas fritas", precio: 3500 },
    { id: "p2", nombre: "Papas con cheddar", precio: 4000 },
    { id: "p3", nombre: "Papas con champiñón", precio: 4500 },
    { id: "p4", nombre: "Salchipapas", precio: 4500 },
    { id: "p5", nombre: "Papas bacon", precio: 4990 }
  ]},
  { id: "extras", nombre: "Extras y salsas", icono: "🥢", items: [
    { id: "f1", nombre: "Furay pollo x6", precio: 5500 },
    { id: "f2", nombre: "Furay camarón x6", precio: 6000 },
    { id: "gy1", nombre: "Gyozas pollo x6", precio: 4500 },
    { id: "gy2", nombre: "Gyozas cerdo x6", precio: 4500 },
    { id: "gy3", nombre: "Gyozas verduras x6", precio: 4000 },
    { id: "hm1", nombre: "Hosomaki camarón", precio: 6000 },
    { id: "hm2", nombre: "Hosomaki salmón", precio: 6000 },
    { id: "s1", nombre: "Salsa teriyaki", precio: 600 },
    { id: "s2", nombre: "Salsa soya", precio: 600 },
    { id: "s3", nombre: "Salsa maracuyá", precio: 600 },
    { id: "s4", nombre: "Salsa acevichada", precio: 1000 },
    { id: "s5", nombre: "Jengibre", precio: 500 },
    { id: "s6", nombre: "Wasabi", precio: 500 }
  ]},
  { id: "bebidas", nombre: "Jugos y bebidas", icono: "🥤", items: [
    { id: "j1", nombre: "Jugo natural de piña", precio: 3000 },
    { id: "j2", nombre: "Jugo natural de maracuyá", precio: 3000 },
    { id: "j3", nombre: "Jugo natural de mango", precio: 3000 },
    { id: "j4", nombre: "Jugo natural de frutilla", precio: 3000 },
    { id: "fr1", nombre: "Frappuccino oreo", precio: 4000 },
    { id: "fr2", nombre: "Frappuccino frutilla", precio: 4500 },
    { id: "fr3", nombre: "Frappuccino vainilla", precio: 4000 },
    { id: "te1", nombre: "Té tradicional", precio: 1200 },
    { id: "te2", nombre: "Té manzanilla", precio: 1200 },
    { id: "b250", nombre: "Bebida 250 ml", desc: "Coca-Cola, Coca-Cola Zero, Limón Soda, Pap, Bilz o Pepsi", precio: 990, opciones: ["Coca-Cola", "Coca-Cola Zero", "Limón Soda", "Pap", "Bilz", "Pepsi"] },
    { id: "b600", nombre: "Bebida 591 / 600 ml", desc: "Coca-Cola, Coca-Cola Zero, Sprite, Limón Soda, Pap, Bilz o Pepsi", precio: 1900, opciones: ["Coca-Cola", "Coca-Cola Zero", "Sprite", "Limón Soda", "Pap", "Bilz", "Pepsi"] },
    { id: "b1l", nombre: "Coca-Cola 1 L", precio: 2500, opciones: ["Coca-Cola", "Coca-Cola Zero"] },
    { id: "bp175", nombre: "Pepsi 1,75 L", precio: 2990 },
    { id: "agua", nombre: "Agua Benedictino 500 ml", precio: 1200, opciones: ["Con gas", "Sin gas"] }
  ]}
];
