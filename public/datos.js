// =====================================================================
//  ACCESOS DIRECTOS — para agregar uno, copia un bloque { ... } y
//  cambia nombre, emoji, descripción, enlace e imagen (en public/img/portales/).
//  "emoji" va al inicio del texto que se copia con el botón "Copiar link".
//  Las promociones ya NO van aquí: se publican desde el botón
//  "+ Nueva promo" dentro del portal.
// =====================================================================

const PORTALES = [
  {
    nombre: "Carta digital",
    emoji: "🍣",
    descripcion: "La carta que ven los clientes (QR de las mesas).",
    enlace: "https://kenjicarta.vercel.app",
    imagen: "img/portales/carta.png",
  },
  {
    nombre: "Reservas de mesas",
    emoji: "📅",
    descripcion: "Separar mesa: individual, cita, cumpleaños o grupo.",
    enlace: "https://kenjicarta.vercel.app/reservas",
    imagen: "img/portales/reservas.png",
  },
  {
    nombre: "Proformas navideñas",
    emoji: "🎄",
    descripcion: "Cena navideña: elegir opción y generar comprobante.",
    enlace: "https://kenjicarta.vercel.app/proformas",
    imagen: "img/portales/proformas.png",
  },
];
