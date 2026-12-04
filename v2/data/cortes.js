// "Arma tus cortes" según el catálogo de WhatsApp Business del local (revisado 2026-12-04).
// Las tablas se arman por rolls de 10 cortes: para cada roll se elige relleno + envoltura (+ mejoras opcionales).
window.CORTES = {
  cortesPorRoll: 10,
  // id de producto de tabla -> cantidad de rolls de 10
  tablas: { t20: 2, t30: 3, t40: 4, t50: 5, t60: 6, t70: 7, t80: 8, t90: 9, t100: 10 },
  rellenos: [
    "Pollo queso aceituna", "Pollo queso albahaca", "Pollo queso cebollín", "Pollo queso champiñón",
    "Pollo queso choclo", "Pollo queso frutilla", "Pollo queso nuez", "Pollo queso palta",
    "Pollo cebollín palta", "Pollo queso pimentón", "Pollo queso pepinillo",
    "Camarón queso albahaca", "Camarón queso cebollín", "Camarón queso nuez", "Camarón queso palta",
    "Camarón queso palmito", "Camarón queso pimentón",
    "Kanikama queso champiñón", "Kanikama queso cebollín", "Kanikama queso choclito", "Kanikama queso palta", "Kanikama queso palmito",
    "Champiñón queso palta", "Frutilla queso nuez", "Mango queso frutilla", "Pimentón queso aceituna",
    "Choclito queso palmito", "Piña queso palta", "Pepinillo queso palta"
  ],
  // Envolturas incluidas en el precio
  envolturas: ["Tempura panko (caliente)", "Panko merkén", "Sésamo tostado", "Ciboulette", "Amapola", "Merkén", "Nori", "Coco", "Chía"],
  // Envolturas premium (reemplazan la incluida, con costo)
  envolturasPremium: [ { nombre: "Envoltura salmón", precio: 2500 }, { nombre: "Envoltura palta", precio: 1500 }, { nombre: "Envoltura queso", precio: 1500 } ],
  // Extra dentro del relleno
  extras: [ { nombre: "Extra salmón", precio: 2500 }, { nombre: "Extra queso", precio: 1500 }, { nombre: "Extra palta", precio: 1500 } ],
  // Toppings sobre el roll
  toppings: [ { nombre: "Topping acevichado", precio: 2500 }, { nombre: "Topping kakiage", precio: 2000 }, { nombre: "Topping dinamita", precio: 2000 }, { nombre: "Topping papas hilo", precio: 1000 }, { nombre: "Salsa acevichada", precio: 1000 } ]
};
