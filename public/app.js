function crear(tag, clase, texto) {
  const el = document.createElement(tag);
  if (clase) el.className = clase;
  if (texto) el.textContent = texto;
  return el;
}

// Accesos directos
const contPortales = document.getElementById("portales");
for (const p of PORTALES) {
  const a = crear("a", "portal");
  a.href = p.enlace;
  a.target = "_blank";
  a.rel = "noopener";
  const img = crear("img");
  img.src = p.imagen;
  img.alt = "";
  img.loading = "lazy";
  a.append(img, crear("h3", "", p.nombre));
  if (p.descripcion) a.append(crear("p", "", p.descripcion));
  contPortales.append(a);
}

// Promociones (se ocultan solas al pasar la fecha "hasta")
const hoy = new Date().toLocaleDateString("en-CA", { timeZone: "America/Lima" });
const vigentes = PROMOS.filter((p) => !p.hasta || p.hasta >= hoy);
const contPromos = document.getElementById("promos");

if (vigentes.length === 0) {
  contPromos.append(crear("p", "vacio", "Por ahora no hay promociones vigentes."));
}

const formato = new Intl.DateTimeFormat("es-PE", { day: "numeric", month: "long", timeZone: "UTC" });
for (const p of vigentes) {
  const card = crear("article", "promo");
  let portada;
  if (p.imagen) {
    portada = crear("img");
    portada.src = p.imagen;
    portada.alt = p.titulo;
    portada.loading = "lazy";
    portada.addEventListener("click", () => abrirVisor(p.imagen, p.titulo));
  } else {
    // Sin imagen: recuadro de color con el ícono y el título
    portada = crear("div", "promo-sin-imagen");
    portada.append(crear("span", "promo-icono", p.icono || "★"), crear("strong", "", p.titulo));
  }
  const cuerpo = crear("div", "promo-cuerpo");
  cuerpo.append(crear("h3", "", (p.icono ? p.icono + " " : "") + p.titulo), crear("p", "", p.descripcion));
  if (p.hasta) {
    cuerpo.append(crear("span", "vigencia", "Válida hasta el " + formato.format(new Date(p.hasta))));
  }
  if (p.terminos && p.terminos.length) {
    cuerpo.append(crear("h4", "", "Términos y condiciones"));
    const ul = crear("ul");
    for (const t of p.terminos) ul.append(crear("li", "", t));
    cuerpo.append(ul);
  }
  if (p.ventaSugerida) {
    const caja = crear("div", "venta-sugerida");
    caja.append(crear("strong", "", "💡 Venta sugerida"), crear("p", "", p.ventaSugerida));
    cuerpo.append(caja);
  }
  card.append(portada, cuerpo);
  contPromos.append(card);
}

// Visor para ver la imagen grande
const visor = document.getElementById("visor");
function abrirVisor(src, alt) {
  const img = document.getElementById("visor-img");
  img.src = src;
  img.alt = alt;
  visor.showModal();
}
document.getElementById("visor-cerrar").addEventListener("click", () => visor.close());
visor.addEventListener("click", (e) => { if (e.target === visor) visor.close(); });
