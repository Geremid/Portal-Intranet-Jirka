const input = document.getElementById("pin");
const puntos = document.querySelectorAll(".puntos i");
const mensaje = document.getElementById("mensaje");
let enviando = false;

function pintar() {
  puntos.forEach((p, i) => p.classList.toggle("lleno", i < input.value.length));
  if (input.value.length === 4) entrar();
}

async function entrar() {
  if (enviando) return;
  enviando = true;
  mensaje.textContent = "";
  try {
    const r = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin: input.value }),
    });
    if (r.ok) {
      location.replace("/");
      return;
    }
    const datos = await r.json().catch(() => ({}));
    mensaje.textContent = datos.error || "No se pudo ingresar";
    document.querySelector(".puntos").classList.add("error");
    setTimeout(() => document.querySelector(".puntos").classList.remove("error"), 450);
  } catch {
    mensaje.textContent = "Sin conexión. Intenta de nuevo.";
  }
  input.value = "";
  pintar();
  enviando = false;
  input.focus();
}

input.addEventListener("input", () => {
  input.value = input.value.replace(/\D/g, "").slice(0, 4);
  pintar();
});

function tecla(b) {
  if (enviando) return;
  if (b.hasAttribute("data-borrar")) input.value = input.value.slice(0, -1);
  else if (input.value.length < 4) input.value += b.textContent;
  pintar();
}

document.querySelectorAll(".teclado button").forEach((b) => {
  // Responde apenas el dedo toca la tecla (sin esperar al "click"),
  // así se puede marcar rápido sin que se pierdan números.
  b.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    b.classList.add("pulsado");
    tecla(b);
  });
  const soltar = () => b.classList.remove("pulsado");
  b.addEventListener("pointerup", soltar);
  b.addEventListener("pointerleave", soltar);
  b.addEventListener("pointercancel", soltar);
  // Teclado físico (Tab + Enter): el "click" llega sin toque previo.
  b.addEventListener("click", (e) => { if (e.detail === 0) tecla(b); });
});

// En computadora también se puede escribir el PIN con los números del teclado.
document.addEventListener("keydown", (e) => {
  if (document.activeElement === input) return;
  if (/^\d$/.test(e.key) && input.value.length < 4) { input.value += e.key; pintar(); }
  else if (e.key === "Backspace") { input.value = input.value.slice(0, -1); pintar(); }
});

document.getElementById("form-pin").addEventListener("submit", (e) => e.preventDefault());
