// =====================================================================
//  DATOS DEL PORTAL — este es el único archivo que hay que editar.
// =====================================================================

// Accesos directos a las plataformas de Jirka.
// Para agregar uno: copia un bloque { ... }, cambia nombre, enlace e imagen.
const PORTALES = [
  {
    nombre: "Carta digital",
    descripcion: "La carta que ven los clientes (QR de las mesas).",
    enlace: "https://kenjicarta.vercel.app",
    imagen: "img/portales/carta.png",
  },
  {
    nombre: "Reservas de mesas",
    descripcion: "Separar mesa: individual, cita, cumpleaños o grupo.",
    enlace: "https://kenjicarta.vercel.app/reservas",
    imagen: "img/portales/reservas.png",
  },
  {
    nombre: "Proformas navideñas",
    descripcion: "Cena navideña: elegir opción y generar comprobante.",
    enlace: "https://kenjicarta.vercel.app/proformas",
    imagen: "img/portales/proformas.png",
  },
];

// Promociones vigentes.
// Para agregar una: guarda la imagen en public/img/promos/ y copia un bloque.
// "hasta" (AAAA-MM-DD): pasada esa fecha la promo se oculta sola.
// "terminos" y "ventaSugerida" son opcionales.
const PROMOS = [
  {
    icono: "🍜",
    titulo: "El frío pide ramen",
    descripcion: "Por la compra de 2 Shoyu Ramen, el cliente recibe 5 cortes de Maki Furay GRATIS.",
    imagen: "img/promos/el-frio-pide-ramen.webp",
    hasta: "2026-12-31",
    terminos: [
      "Todos los días, durante todo el horario de atención.",
      "Exclusivo para consumo en salón.",
      "No aplica para delivery ni para llevar.",
    ],
  },
  {
    icono: "🛵",
    titulo: "Delivery gratis en Huaraz",
    descripcion: "El cliente recibe su pedido sin costo de envío dentro de la ciudad de Huaraz.",
    imagen: "img/promos/delivery-gratis-huaraz.webp",
    hasta: "2026-12-31",
    terminos: [
      "Disponible hasta las 6:00 p. m.",
      "Pedidos por WhatsApp al 976 388 945.",
      "Exclusivo para delivery.",
    ],
    ventaSugerida: "Ofrecer 5 cortes de Maki Acevichado por S/ 9.90 adicionales al pedido (aprobado por Jenrry).",
  },
];
