const RATES = [
  { label: "0 - 1.1 km", min: 0, max: 1.1, price: 1 },
  { label: "1.2 - 1.5 km", min: 1.1, max: 1.5, price: 1.25 },
  { label: "1.6 - 2.5 km", min: 1.5, max: 2.5, price: 1.5 },
  { label: "2.6 - 4 km", min: 2.5, max: 4, price: 2 },
  { label: "4.1 - 4.5 km", min: 4, max: 4.5, price: 2.25 },
  { label: "4.6 - 5 km", min: 4.5, max: 5, price: 2.5 },
  { label: "5.1 - 6 km", min: 5, max: 6, price: 2.75 },
  { label: "6.1 - 6.5 km", min: 6, max: 6.5, price: 3 },
  { label: "6.6 - 7 km", min: 6.5, max: 7, price: 3.25 },
  { label: "7.1 - 7.5 km", min: 7, max: 7.5, price: 3.5 },
  { label: "7.6 - 8.5 km", min: 7.5, max: 8.5, price: 3.75 },
  { label: "8.6 - 9.5 km", min: 8.5, max: 9.5, price: 4 },
  { label: "9.6 - 10 km", min: 9.5, max: 10, price: 4.5 },
  { label: "10.1 - 12 km", min: 10, max: 12, price: 5 },
];

const state = {
  carreras: [],
};

const els = {
  kmInput: document.querySelector("#kmInput"),
  especialNombre: document.querySelector("#especialNombre"),
  especialPrecio: document.querySelector("#especialPrecio"),
  resultado: document.querySelector("#resultado"),
  resumen: document.querySelector("#resumen"),
  historial: document.querySelector("#historial"),
  heroTotal: document.querySelector("#heroTotal"),
  statCarreras: document.querySelector("#statCarreras"),
  statUltima: document.querySelector("#statUltima"),
  toast: document.querySelector("#toast"),
  dialog: document.querySelector("#tabuladorDialog"),
  tabuladorLista: document.querySelector("#tabuladorLista"),
};

function parseAmount(value) {
  const normalized = String(value).trim().replace(",", ".");
  if (!normalized) return NaN;
  return Number(normalized);
}

function money(value) {
  return `$${Number(value).toFixed(2)}`;
}

function priceByKm(distance) {
  const rate = RATES.find((item, index) => {
    if (index === 0) return distance >= item.min && distance <= item.max;
    return distance > item.min && distance <= item.max;
  });

  return rate ? rate.price : null;
}

function totalGeneral() {
  return state.carreras.reduce((sum, item) => sum + item.price, 0);
}

function focusKm() {
  window.setTimeout(() => {
    els.kmInput.focus();
    els.kmInput.select();
  }, 0);
}

function toast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("show");
  window.clearTimeout(toast.timer);
  toast.timer = window.setTimeout(() => els.toast.classList.remove("show"), 1900);
}

function buildSummaryText() {
  if (!state.carreras.length) return "";

  const lines = state.carreras.map((item, index) => {
    return `${index + 1}) ${item.description} - ${money(item.price)}`;
  });

  return [
    "*RESUMEN DELIVERY*",
    "",
    ...lines,
    "",
    `Total carreras: ${state.carreras.length}`,
    `Total general: ${money(totalGeneral())}`,
  ].join("\n");
}

function render() {
  const total = totalGeneral();
  els.heroTotal.textContent = money(total);
  els.statCarreras.textContent = state.carreras.length;
  els.statUltima.textContent = state.carreras.length ? money(state.carreras[state.carreras.length - 1].price) : "--";

  const summary = buildSummaryText();
  els.resumen.textContent = summary || "Todavia no hay carreras agregadas.";
  els.resumen.classList.toggle("emptyState", !summary);
}

function renderHistory() {
  const history = loadHistory();
  if (!history.length) {
    els.historial.textContent = "Sin historial guardado.";
    els.historial.classList.add("emptyState");
    return;
  }

  els.historial.textContent = history
    .map((item) => `${item.date} | Carreras: ${item.count} | Total: ${money(item.total)}`)
    .join("\n");
  els.historial.classList.remove("emptyState");
}

function calcularUno() {
  const distance = parseAmount(els.kmInput.value);

  if (!Number.isFinite(distance)) {
    toast("Coloca un kilometraje valido");
    focusKm();
    return;
  }

  const price = priceByKm(distance);
  if (price === null) {
    toast("Rango permitido: 0 a 12 km");
    focusKm();
    return;
  }

  els.resultado.innerHTML = `<span>Resultado individual</span><strong>${money(price)}</strong>`;
  focusKm();
}

function agregarCarrera() {
  const distance = parseAmount(els.kmInput.value);

  if (!Number.isFinite(distance)) {
    toast("Coloca un kilometraje valido");
    focusKm();
    return;
  }

  const price = priceByKm(distance);
  if (price === null) {
    toast("Rango permitido: 0 a 12 km");
    focusKm();
    return;
  }

  state.carreras.push({
    description: `Delivery: ${String(els.kmInput.value).trim().replace(".", ",")} km`,
    price,
    type: "km",
  });

  els.kmInput.value = "";
  els.resultado.innerHTML = `<span>Agregado</span><strong>${money(price)}</strong>`;
  render();
  focusKm();
}

function agregarEspecial() {
  const name = els.especialNombre.value.trim();
  const price = parseAmount(els.especialPrecio.value);

  if (!name) {
    toast("Coloca el nombre de la carrera");
    els.especialNombre.focus();
    return;
  }

  if (!Number.isFinite(price) || price <= 0) {
    toast("Coloca un monto valido");
    els.especialPrecio.focus();
    return;
  }

  state.carreras.push({
    description: name,
    price,
    type: "special",
  });

  els.especialNombre.value = "";
  els.especialPrecio.value = "";
  render();
  toast("Especial agregada");
  focusKm();
}

function eliminarUltima() {
  if (!state.carreras.length) {
    toast("No hay carreras para eliminar");
    focusKm();
    return;
  }

  state.carreras.pop();
  render();
  toast("Ultima carrera eliminada");
  focusKm();
}

async function copiarResumen() {
  const text = buildSummaryText();
  if (!text) {
    toast("No hay resumen para copiar");
    focusKm();
    return;
  }

  try {
    await navigator.clipboard.writeText(text);
    toast("Resumen copiado para WhatsApp");
  } catch (error) {
    const area = document.createElement("textarea");
    area.value = text;
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    area.remove();
    toast("Resumen copiado");
  }

  focusKm();
}

function loadHistory() {
  try {
    return JSON.parse(localStorage.getItem("deliveryLqncHistory") || "[]");
  } catch (error) {
    return [];
  }
}

function guardarSumatoria() {
  if (!state.carreras.length) {
    toast("No hay sumatoria para guardar");
    focusKm();
    return;
  }

  const history = loadHistory();
  history.unshift({
    date: new Date().toLocaleString("es-VE"),
    count: state.carreras.length,
    total: totalGeneral(),
  });

  localStorage.setItem("deliveryLqncHistory", JSON.stringify(history.slice(0, 4)));
  renderHistory();
  toast("Sumatoria guardada");
  focusKm();
}

function limpiarTodo() {
  state.carreras = [];
  els.kmInput.value = "";
  els.especialNombre.value = "";
  els.especialPrecio.value = "";
  els.resultado.innerHTML = "<span>Resultado individual</span><strong>Listo para calcular</strong>";
  render();
  toast("Pantalla limpia");
  focusKm();
}

function renderRateList() {
  els.tabuladorLista.innerHTML = RATES.map((rate) => {
    return `<div class="rateItem"><span>${rate.label}</span><strong>${money(rate.price)}</strong></div>`;
  }).join("");
}

function openRates() {
  if (typeof els.dialog.showModal === "function") {
    els.dialog.showModal();
  } else {
    alert(RATES.map((rate) => `${rate.label} = ${money(rate.price)}`).join("\n"));
  }
}

function bindEvents() {
  document.querySelector("#btnCalcular").addEventListener("click", calcularUno);
  document.querySelector("#btnSumar").addEventListener("click", agregarCarrera);
  document.querySelector("#btnEspecial").addEventListener("click", agregarEspecial);
  document.querySelector("#btnEliminar").addEventListener("click", eliminarUltima);
  document.querySelector("#btnCopiar").addEventListener("click", copiarResumen);
  document.querySelector("#btnGuardar").addEventListener("click", guardarSumatoria);
  document.querySelector("#btnLimpiar").addEventListener("click", limpiarTodo);
  document.querySelector("#btnTabulador").addEventListener("click", openRates);
  document.querySelector("#btnCerrarTabulador").addEventListener("click", () => els.dialog.close());

  els.kmInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") agregarCarrera();
  });

  els.especialPrecio.addEventListener("keydown", (event) => {
    if (event.key === "Enter") agregarEspecial();
  });
}

function registerServiceWorker() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
}

renderRateList();
bindEvents();
render();
renderHistory();
focusKm();
registerServiceWorker();
