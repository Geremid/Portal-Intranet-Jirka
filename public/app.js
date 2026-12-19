function crear(tag, clase, texto) {
  const el = document.createElement(tag);
  if (clase) el.className = clase;
  if (texto) el.textContent = texto;
  return el;
}

// Fecha de hoy en Perú (AAAA-MM-DD)
const hoy = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Lima" });
const formato = new Intl.DateTimeFormat("es-PE", { day: "numeric", month: "long", timeZone: "UTC" });

// ---------- Accesos directos ----------
const contPortales = document.getElementById("portales");
for (const p of PORTALES) {
  const a = crear("a", "portal");
  a.href = p.enlace;
  a.target = "_blank";
  a.rel = "noopener";
  const img = crear("img");
  img.src = p.imagen;
  img.alt = "";
  a.append(img, crear("h3", "", p.nombre));
  if (p.descripcion) a.append(crear("p", "", p.descripcion));

  // Botón para copiar "emoji + título" y el link debajo, listo para WhatsApp.
  const copiar = crear("button", "btn-copiar", "📋 Copiar link");
  copiar.type = "button";
  copiar.addEventListener("click", async () => {
    const texto = `${p.emoji ? p.emoji + " " : ""}${p.nombre}\n${p.enlace}`;
    const ok = await copiarTexto(texto);
    copiar.textContent = ok ? "✅ ¡Copiado!" : "No se pudo copiar";
    copiar.classList.toggle("copiado", ok);
    clearTimeout(copiar._t);
    copiar._t = setTimeout(() => {
      copiar.textContent = "📋 Copiar link";
      copiar.classList.remove("copiado");
    }, 2000);
  });

  const item = crear("div", "portal-item");
  item.append(a, copiar);
  contPortales.append(item);
}

async function copiarTexto(texto) {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    // Respaldo para navegadores que no dejan usar el portapapeles moderno.
    const area = crear("textarea");
    area.value = texto;
    area.setAttribute("readonly", "");
    area.style.cssText = "position:fixed;top:0;left:0;opacity:0";
    document.body.append(area);
    area.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch {}
    area.remove();
    return ok;
  }
}

// ---------- Promociones ----------
const contVigentes = document.getElementById("promos");
const contFinalizadas = document.getElementById("finalizadas");
const seccionFinalizadas = document.getElementById("seccion-finalizadas");

async function api(url, opciones) {
  const r = await fetch(url, opciones);
  if (r.status === 401) {
    location.replace("/");
    throw new Error("Sesión vencida");
  }
  const datos = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(datos.error || "Algo salió mal");
  return datos;
}

function tarjeta(p, finalizada) {
  const card = crear("article", "promo" + (finalizada ? " finalizada" : ""));

  const portada = crear("div", "promo-portada");
  const img = crear("img");
  img.src = p.imagen;
  img.alt = p.titulo;
  img.loading = "lazy";
  img.addEventListener("click", () => abrirVisor(p.imagen, p.titulo));
  portada.append(img);
  if (finalizada) portada.append(crear("span", "sello", "Finalizada"));

  const cuerpo = crear("div", "promo-cuerpo");
  cuerpo.append(crear("h3", "", p.titulo), crear("p", "", p.descripcion));

  const fecha = formato.format(new Date(p.hasta));
  let etiqueta = (finalizada ? "Terminó el " : "Válida hasta el ") + fecha;
  if (!finalizada && p.hasta === hoy()) etiqueta = "¡Último día! · " + fecha;
  cuerpo.append(crear("span", "vigencia", etiqueta));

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

  const quitar = crear("button", "btn-quitar", "Quitar promo");
  quitar.type = "button";
  quitar.addEventListener("click", async () => {
    if (!confirm(`¿Quitar "${p.titulo}" del portal? Esto no se puede deshacer.`)) return;
    quitar.disabled = true;
    try {
      pintar(await api("/api/promos/" + p.id, { method: "DELETE" }));
    } catch (e) {
      alert(e.message);
      quitar.disabled = false;
    }
  });
  cuerpo.append(quitar);

  card.append(portada, cuerpo);
  return card;
}

function pintar(promos) {
  const d = hoy();
  const vigentes = promos.filter((p) => p.hasta >= d).sort((a, b) => a.hasta.localeCompare(b.hasta));
  const finalizadas = promos.filter((p) => p.hasta < d).sort((a, b) => b.hasta.localeCompare(a.hasta));

  contVigentes.replaceChildren(...vigentes.map((p) => tarjeta(p, false)));
  if (!vigentes.length) contVigentes.append(crear("p", "vacio", "Por ahora no hay promociones vigentes."));

  contFinalizadas.replaceChildren(...finalizadas.map((p) => tarjeta(p, true)));
  seccionFinalizadas.hidden = finalizadas.length === 0;
}

api("/api/promos")
  .then(pintar)
  .catch((e) => contVigentes.replaceChildren(crear("p", "vacio", "No se pudieron cargar las promociones: " + e.message)));

// ---------- Nueva promo ----------
const dialogo = document.getElementById("dialogo-promo");
const form = document.getElementById("form-promo");
const vista = document.getElementById("vista-previa");
const errorPromo = document.getElementById("error-promo");
const btnPublicar = document.getElementById("publicar");

document.getElementById("nueva-promo").addEventListener("click", () => {
  form.reset();
  vista.hidden = true;
  errorPromo.textContent = "";
  form.hasta.min = hoy();
  dialogo.showModal();
});
document.getElementById("cancelar-promo").addEventListener("click", () => dialogo.close());

form.imagen.addEventListener("change", () => {
  const f = form.imagen.files[0];
  if (!f) return (vista.hidden = true);
  vista.src = URL.createObjectURL(f);
  vista.hidden = false;
});

// Achica la imagen antes de subirla (máx. 1600 px) para que cargue rápido en el celular.
async function achicar(archivo) {
  const bmp = await createImageBitmap(archivo);
  const escala = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * escala);
  canvas.height = Math.round(bmp.height * escala);
  canvas.getContext("2d").drawImage(bmp, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((ok) => canvas.toBlob(ok, "image/webp", 0.85));
  return blob && blob.type === "image/webp" ? blob : await new Promise((ok) => canvas.toBlob(ok, "image/jpeg", 0.85));
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  errorPromo.textContent = "";
  btnPublicar.disabled = true;
  btnPublicar.textContent = "Publicando…";
  try {
    const datos = new FormData(form);
    const imagen = await achicar(form.imagen.files[0]);
    datos.set("imagen", imagen, "promo." + (imagen.type === "image/webp" ? "webp" : "jpg"));
    pintar(await api("/api/promos", { method: "POST", body: datos }));
    dialogo.close();
  } catch (err) {
    errorPromo.textContent = err.message;
  } finally {
    btnPublicar.disabled = false;
    btnPublicar.textContent = "Publicar";
  }
});

// ---------- Salir ----------
document.getElementById("salir").addEventListener("click", async () => {
  await fetch("/api/logout", { method: "POST" });
  location.replace("/");
});

// ---------- Visor de imagen ----------
const visor = document.getElementById("visor");
function abrirVisor(src, alt) {
  const img = document.getElementById("visor-img");
  img.src = src;
  img.alt = alt;
  visor.showModal();
}
document.getElementById("visor-cerrar").addEventListener("click", () => visor.close());
visor.addEventListener("click", (e) => { if (e.target === visor) visor.close(); });
