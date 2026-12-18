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
// "hasta" (AAAA-MM-DD) es opcional: pasada esa fecha la promo se oculta sola.
const PROMOS = [
  // {
  //   titulo: "Nombre de la promo",
  //   descripcion: "Qué incluye, precio y condiciones.",
  //   imagen: "img/promos/mi-promo.jpg",
  //   hasta: "2026-12-31",
  // },
];
