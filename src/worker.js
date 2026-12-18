// Servidor del Portal Intranet Jirka (Cloudflare Worker).
// - Pide el PIN general antes de mostrar cualquier cosa.
// - Guarda las promociones y sus imágenes en Cloudflare KV.

const COOKIE = "jirka_sesion";
const DIAS_SESION = 30;
const MAX_IMAGEN = 5 * 1024 * 1024; // 5 MB
const MAX_INTENTOS = 10; // intentos fallidos de PIN antes de bloquear 15 minutos

// Archivos que se pueden ver sin haber ingresado el PIN (pantalla de inicio).
const PUBLICOS = new Set(["/login", "/login.html", "/login.js", "/styles.css", "/img/logo-blanco.png", "/img/logo.png", "/robots.txt"]);

// Promos iniciales: se cargan solo la primera vez que el almacenamiento está vacío.
const PROMOS_INICIALES = [
  {
    id: "el-frio-pide-ramen",
    titulo: "🍜 El frío pide ramen",
    descripcion: "Por la compra de 2 Shoyu Ramen, el cliente recibe 5 cortes de Maki Furay GRATIS.",
    imagen: "/img/promos/el-frio-pide-ramen.webp",
    hasta: "2026-12-31",
    terminos: [
      "Todos los días, durante todo el horario de atención.",
      "Exclusivo para consumo en salón.",
      "No aplica para delivery ni para llevar.",
    ],
    ventaSugerida: "",
    creada: "2026-12-18",
  },
  {
    id: "delivery-gratis-huaraz",
    titulo: "🛵 Delivery gratis en Huaraz",
    descripcion: "El cliente recibe su pedido sin costo de envío dentro de la ciudad de Huaraz.",
    imagen: "/img/promos/delivery-gratis-huaraz.webp",
    hasta: "2026-12-31",
    terminos: [
      "Disponible hasta las 6:00 p. m.",
      "Pedidos por WhatsApp al 976 388 945.",
      "Exclusivo para delivery.",
    ],
    ventaSugerida: "Ofrecer 5 cortes de Maki Acevichado por S/ 9.90 adicionales al pedido (aprobado por Jenrry).",
    creada: "2026-12-18",
  },
];

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const ruta = url.pathname;

    if (ruta === "/api/login" && request.method === "POST") return login(request, env);
    if (ruta === "/api/logout" && request.method === "POST") return salir();

    if (PUBLICOS.has(ruta)) return env.ASSETS.fetch(request);

    const conSesion = await sesionValida(request, env);
    if (!conSesion) {
      if (ruta.startsWith("/api/")) return json({ error: "Ingresa el PIN" }, 401);
      if (ruta === "/" || ruta === "/index.html") {
        return env.ASSETS.fetch(new Request(new URL("/login", url), request));
      }
      return new Response("No autorizado", { status: 401 });
    }

    if (ruta === "/api/promos" && request.method === "GET") return json(await leerPromos(env));
    if (ruta === "/api/promos" && request.method === "POST") return crearPromo(request, env);
    const borrar = ruta.match(/^\/api\/promos\/([\w-]+)$/);
    if (borrar && request.method === "DELETE") return borrarPromo(borrar[1], env);
    const imagen = ruta.match(/^\/api\/imagen\/([\w-]+)$/);
    if (imagen && request.method === "GET") return verImagen(imagen[1], env);
    if (ruta.startsWith("/api/")) return json({ error: "No encontrado" }, 404);

    return env.ASSETS.fetch(request);
  },
};

// ---------- PIN y sesión ----------

async function sha256(texto) {
  const datos = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texto));
  return [...new Uint8Array(datos)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function tokenSesion(env) {
  // Si se cambia el PIN, todas las sesiones anteriores dejan de valer.
  return sha256("sesion:" + env.PIN_HASH);
}

async function sesionValida(request, env) {
  const cookies = request.headers.get("Cookie") || "";
  const valor = cookies.split(/;\s*/).find((c) => c.startsWith(COOKIE + "="));
  return !!valor && valor.slice(COOKIE.length + 1) === (await tokenSesion(env));
}

async function login(request, env) {
  const ip = request.headers.get("CF-Connecting-IP") || "local";
  const claveIntentos = "intentos:" + ip;
  const intentos = Number((await env.PROMOS.get(claveIntentos)) || 0);
  if (intentos >= MAX_INTENTOS) {
    return json({ error: "Demasiados intentos. Espera 15 minutos." }, 429);
  }

  let pin = "";
  try {
    pin = String((await request.json()).pin || "");
  } catch {}

  if ((await sha256("jirka-portal:" + pin)) !== env.PIN_HASH) {
    await env.PROMOS.put(claveIntentos, String(intentos + 1), { expirationTtl: 15 * 60 });
    return json({ error: "PIN incorrecto" }, 401);
  }

  const seguro = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return json({ ok: true }, 200, {
    "Set-Cookie": `${COOKIE}=${await tokenSesion(env)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${DIAS_SESION * 86400}${seguro}`,
  });
}

function salir() {
  return json({ ok: true }, 200, { "Set-Cookie": `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0` });
}

// ---------- Promociones ----------

async function leerPromos(env) {
  const guardadas = await env.PROMOS.get("promos", "json");
  if (guardadas) return guardadas;
  await env.PROMOS.put("promos", JSON.stringify(PROMOS_INICIALES));
  return PROMOS_INICIALES;
}

async function crearPromo(request, env) {
  let form;
  try {
    form = await request.formData();
  } catch {
    return json({ error: "Datos inválidos" }, 400);
  }

  const texto = (k, max) => String(form.get(k) || "").trim().slice(0, max);
  const titulo = texto("titulo", 120);
  const descripcion = texto("descripcion", 1500);
  const hasta = texto("hasta", 10);
  const ventaSugerida = texto("ventaSugerida", 600);
  const terminos = texto("terminos", 2000).split("\n").map((t) => t.replace(/^[-*•\s]+/, "").trim()).filter(Boolean);
  const archivo = form.get("imagen");

  if (!titulo || !descripcion) return json({ error: "Falta el título o la descripción" }, 400);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(hasta)) return json({ error: "Falta la fecha de vigencia" }, 400);
  if (!archivo || typeof archivo === "string" || !archivo.type.startsWith("image/")) {
    return json({ error: "Falta la imagen" }, 400);
  }
  if (archivo.size > MAX_IMAGEN) return json({ error: "La imagen pesa más de 5 MB" }, 400);

  const id = Date.now().toString(36) + "-" + crypto.randomUUID().slice(0, 6);
  await env.PROMOS.put("img:" + id, await archivo.arrayBuffer(), { metadata: { tipo: archivo.type } });

  const promos = await leerPromos(env);
  promos.unshift({
    id,
    titulo,
    descripcion,
    imagen: "/api/imagen/" + id,
    hasta,
    terminos,
    ventaSugerida,
    creada: new Date().toISOString().slice(0, 10),
  });
  await env.PROMOS.put("promos", JSON.stringify(promos));
  return json(promos, 201);
}

async function borrarPromo(id, env) {
  const promos = await leerPromos(env);
  const restantes = promos.filter((p) => p.id !== id);
  await env.PROMOS.put("promos", JSON.stringify(restantes));
  await env.PROMOS.delete("img:" + id);
  return json(restantes);
}

async function verImagen(id, env) {
  const { value, metadata } = await env.PROMOS.getWithMetadata("img:" + id, "arrayBuffer");
  if (!value) return new Response("No encontrada", { status: 404 });
  return new Response(value, {
    headers: {
      "Content-Type": metadata?.tipo || "image/webp",
      "Cache-Control": "private, max-age=31536000, immutable",
    },
  });
}

function json(datos, estado = 200, extra = {}) {
  return new Response(JSON.stringify(datos), {
    status: estado,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...extra },
  });
}
