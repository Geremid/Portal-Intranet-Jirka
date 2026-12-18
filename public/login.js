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

document.querySelectorAll(".teclado button").forEach((b) =>
  b.addEventListener("click", () => {
    if (b.hasAttribute("data-borrar")) input.value = input.value.slice(0, -1);
    else if (input.value.length < 4) input.value += b.textContent;
    pintar();
  })
);

document.getElementById("form-pin").addEventListener("submit", (e) => e.preventDefault());
