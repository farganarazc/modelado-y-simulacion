/*
 * Capa de presentación: sliders, presets, gráficos y métricas.
 *
 * Trabaja sobre los datos producidos por simulation.js y los grafica
 * con Chart.js. Todos los textos pensados para presentar en clase.
 */

const PARAM_DEFS = [
  {
    id: "alpha",
    symbol: "α",
    label: "Crecimiento de la presa",
    min: 0.1,
    max: 3,
    step: 0.05,
    fmt: (v) => v.toFixed(2),
  },
  {
    id: "beta",
    symbol: "β",
    label: "Eficiencia de caza",
    min: 0.01,
    max: 0.5,
    step: 0.005,
    fmt: (v) => v.toFixed(3),
  },
  {
    id: "gamma",
    symbol: "γ",
    label: "Mortalidad del depredador",
    min: 0.1,
    max: 3,
    step: 0.05,
    fmt: (v) => v.toFixed(2),
  },
  {
    id: "delta",
    symbol: "δ",
    label: "Conversión presa→depredador",
    min: 0.01,
    max: 0.3,
    step: 0.005,
    fmt: (v) => v.toFixed(3),
  },
  {
    id: "x0",
    symbol: "x₀",
    label: "Presa inicial",
    min: 1,
    max: 80,
    step: 1,
    fmt: (v) => v.toFixed(0),
  },
  {
    id: "y0",
    symbol: "y₀",
    label: "Depredador inicial",
    min: 1,
    max: 40,
    step: 1,
    fmt: (v) => v.toFixed(0),
  },
  {
    id: "h",
    symbol: "h",
    label: "Paso de integración",
    min: 0.001,
    max: 0.2,
    step: 0.001,
    fmt: (v) => v.toFixed(3),
  },
  {
    id: "steps",
    symbol: "n",
    label: "Cantidad de pasos",
    min: 100,
    max: 5000,
    step: 100,
    fmt: (v) => v.toFixed(0),
  },
];

const charts = { tiempo: null, fase: null, invariante: null };

const COLOR = {
  presa: "#2563eb",
  depredador: "#dc2626",
  euler: "#94a3b8",
  invRk4: "#0d9488",
  invEu: "#f59e0b",
  equilibrio: "#7c3aed",
  grilla: "#e5e7eb",
};

function buildSliders() {
  const container = document.getElementById("sliders");
  container.innerHTML = "";
  for (const def of PARAM_DEFS) {
    const row = document.createElement("div");
    row.className = "slider-row";
    row.innerHTML = `
      <label for="slider-${def.id}" title="${def.label}">${def.symbol}</label>
      <input type="range" id="slider-${def.id}"
             min="${def.min}" max="${def.max}" step="${def.step}">
      <span class="value" id="value-${def.id}"></span>
    `;
    container.appendChild(row);
    const slider = row.querySelector("input");
    const value = row.querySelector(".value");
    slider.addEventListener("input", () => {
      value.textContent = def.fmt(parseFloat(slider.value));
    });
  }
}

function setParams(p) {
  for (const def of PARAM_DEFS) {
    const slider = document.getElementById(`slider-${def.id}`);
    const value = document.getElementById(`value-${def.id}`);
    slider.value = p[def.id];
    value.textContent = def.fmt(parseFloat(slider.value));
  }
}

function getParams() {
  const p = {};
  for (const def of PARAM_DEFS) {
    p[def.id] = parseFloat(
      document.getElementById(`slider-${def.id}`).value
    );
  }
  p.steps = Math.round(p.steps);
  return p;
}

function bindPresets() {
  const buttons = document.querySelectorAll("[data-preset]");
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-preset");
      const preset = PRESETS[key];
      if (!preset) return;
      setParams(preset);
      document.getElementById("preset-actual").textContent = preset.nombre;
      document.getElementById("preset-descripcion").textContent =
        preset.descripcion;
      simular();
    });
  });
}

function bindSimular() {
  document.getElementById("btn-simular").addEventListener("click", () => {
    document.getElementById("preset-actual").textContent = "Personalizado";
    document.getElementById("preset-descripcion").textContent =
      "Parámetros ajustados manualmente.";
    simular();
  });
}

function destruirCharts() {
  for (const k of Object.keys(charts)) {
    if (charts[k]) {
      charts[k].destroy();
      charts[k] = null;
    }
  }
}

function decimar(arr, maxPuntos) {
  if (arr.length <= maxPuntos) return arr.map((_, i) => i);
  const stride = Math.ceil(arr.length / maxPuntos);
  const idx = [];
  for (let i = 0; i < arr.length; i += stride) idx.push(i);
  if (idx[idx.length - 1] !== arr.length - 1) idx.push(arr.length - 1);
  return idx;
}

function renderCharts(result) {
  destruirCharts();
  const { rk4, euler, params } = result;
  const idx = decimar(rk4.ts, 400);
  const ts = idx.map((i) => rk4.ts[i]);
  const xRk4 = idx.map((i) => rk4.ys[i][0]);
  const yRk4 = idx.map((i) => rk4.ys[i][1]);
  const xEu = idx.map((i) => euler.ys[i][0]);
  const yEu = idx.map((i) => euler.ys[i][1]);
  const Vrk4 = idx.map((i) => result.analysis.Vrk4[i]);
  const Veu = idx.map((i) => result.analysis.Veu[i]);

  const opcionesBase = {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 250 },
    plugins: {
      legend: { position: "bottom", labels: { boxWidth: 14, font: { size: 11 } } },
      tooltip: { mode: "index", intersect: false },
    },
    elements: { point: { radius: 0 }, line: { borderWidth: 2 } },
    scales: {
      x: { grid: { color: COLOR.grilla }, ticks: { font: { size: 10 } } },
      y: { grid: { color: COLOR.grilla }, ticks: { font: { size: 10 } } },
    },
  };

  // Gráfico 1: poblaciones vs tiempo
  charts.tiempo = new Chart(document.getElementById("chart-tiempo"), {
    type: "line",
    data: {
      labels: ts.map((t) => t.toFixed(2)),
      datasets: [
        {
          label: "Presa (RK4)",
          data: xRk4,
          borderColor: COLOR.presa,
          backgroundColor: COLOR.presa,
        },
        {
          label: "Depredador (RK4)",
          data: yRk4,
          borderColor: COLOR.depredador,
          backgroundColor: COLOR.depredador,
        },
      ],
    },
    options: {
      ...opcionesBase,
      scales: {
        ...opcionesBase.scales,
        x: { ...opcionesBase.scales.x, title: { display: true, text: "Tiempo" } },
        y: { ...opcionesBase.scales.y, title: { display: true, text: "Población" } },
      },
    },
  });

  // Gráfico 2: espacio de fases (RK4 vs Euler)
  charts.fase = new Chart(document.getElementById("chart-fase"), {
    type: "scatter",
    data: {
      datasets: [
        {
          label: "Órbita RK4",
          data: xRk4.map((x, i) => ({ x, y: yRk4[i] })),
          showLine: true,
          borderColor: COLOR.invRk4,
          backgroundColor: COLOR.invRk4,
          pointRadius: 0,
          borderWidth: 2,
        },
        {
          label: "Órbita Euler",
          data: xEu.map((x, i) => ({ x, y: yEu[i] })),
          showLine: true,
          borderColor: COLOR.euler,
          backgroundColor: COLOR.euler,
          pointRadius: 0,
          borderWidth: 1.5,
          borderDash: [4, 4],
        },
        {
          label: "Punto de equilibrio",
          data: [{ x: result.analysis.equilibrio.x, y: result.analysis.equilibrio.y }],
          backgroundColor: COLOR.equilibrio,
          borderColor: COLOR.equilibrio,
          pointRadius: 6,
          pointStyle: "rectRot",
          showLine: false,
        },
      ],
    },
    options: {
      ...opcionesBase,
      scales: {
        x: {
          ...opcionesBase.scales.x,
          title: { display: true, text: "Presa (x)" },
        },
        y: {
          ...opcionesBase.scales.y,
          title: { display: true, text: "Depredador (y)" },
        },
      },
    },
  });

  // Gráfico 3: invariante V vs tiempo
  charts.invariante = new Chart(document.getElementById("chart-invariante"), {
    type: "line",
    data: {
      labels: ts.map((t) => t.toFixed(2)),
      datasets: [
        {
          label: "V con RK4",
          data: Vrk4,
          borderColor: COLOR.invRk4,
          backgroundColor: COLOR.invRk4,
        },
        {
          label: "V con Euler",
          data: Veu,
          borderColor: COLOR.invEu,
          backgroundColor: COLOR.invEu,
        },
      ],
    },
    options: {
      ...opcionesBase,
      scales: {
        x: { ...opcionesBase.scales.x, title: { display: true, text: "Tiempo" } },
        y: { ...opcionesBase.scales.y, title: { display: true, text: "V (debería ser constante)" } },
      },
    },
  });
}

function fmtPct(v) {
  if (!Number.isFinite(v)) return "—";
  if (v < 0.001) return "< 0.001 %";
  if (v < 1) return v.toFixed(3) + " %";
  if (v < 10) return v.toFixed(2) + " %";
  return v.toFixed(1) + " %";
}

function fmtNum(v, dec = 2) {
  if (v === null || !Number.isFinite(v)) return "—";
  return v.toFixed(dec);
}

function renderMetricas(result) {
  const a = result.analysis;
  const cards = [
    {
      label: "Período de oscilación",
      value: a.periodo ? fmtNum(a.periodo, 2) + " ut" : "no oscila",
    },
    {
      label: "Punto de equilibrio (γ/δ, α/β)",
      value: `(${fmtNum(a.equilibrio.x, 2)}, ${fmtNum(a.equilibrio.y, 2)})`,
    },
    {
      label: "Rango de presa",
      value: `${fmtNum(a.xMin, 1)} – ${fmtNum(a.xMax, 1)}`,
    },
    {
      label: "Rango de depredador",
      value: `${fmtNum(a.yMin, 1)} – ${fmtNum(a.yMax, 1)}`,
    },
    {
      label: "Deriva de V con RK4",
      value: fmtPct(a.driftRk4),
    },
    {
      label: "Deriva de V con Euler",
      value: fmtPct(a.driftEu),
    },
  ];
  const html = cards
    .map(
      (c) =>
        `<div class="metric"><span class="label">${c.label}</span><span class="value">${c.value}</span></div>`
    )
    .join("");
  document.getElementById("metricas-panel").innerHTML = html;
}

function renderConclusionDinamica(result) {
  const a = result.analysis;
  const p = result.params;
  const enEquilibrio =
    Math.abs(p.x0 - a.equilibrio.x) < 0.5 &&
    Math.abs(p.y0 - a.equilibrio.y) < 0.5;

  const partes = [];

  if (enEquilibrio) {
    partes.push(
      `Las condiciones iniciales (${p.x0}, ${p.y0}) coinciden con el punto fijo (${fmtNum(a.equilibrio.x, 1)}, ${fmtNum(a.equilibrio.y, 1)}), por eso las poblaciones se mantienen constantes.`
    );
  } else if (a.periodo) {
    partes.push(
      `Con estos parámetros el sistema oscila con período ≈ <strong>${fmtNum(a.periodo, 2)}</strong> unidades de tiempo. La presa se mueve entre <strong>${fmtNum(a.xMin, 1)}</strong> y <strong>${fmtNum(a.xMax, 1)}</strong>; el depredador entre <strong>${fmtNum(a.yMin, 1)}</strong> y <strong>${fmtNum(a.yMax, 1)}</strong>.`
    );
  } else {
    partes.push(
      `En esta corrida no se alcanzó a completar un ciclo entero. Aumentá la cantidad de pasos o el paso h para ver oscilaciones completas.`
    );
  }

  partes.push(
    `RK4 conserva la invariante V con una deriva de <strong>${fmtPct(a.driftRk4)}</strong>, mientras que Euler acumula <strong>${fmtPct(a.driftEu)}</strong> de deriva en la misma corrida.`
  );

  let veredicto = "";
  if (Number.isFinite(a.driftEu) && Number.isFinite(a.driftRk4)) {
    const ratio = a.driftEu / Math.max(a.driftRk4, 1e-12);
    if (ratio > 100) {
      veredicto =
        "Euler comete <strong>órdenes de magnitud</strong> más error que RK4: la órbita en el espacio de fases se abre artificialmente, dando la falsa impresión de que la población crece.";
    } else if (ratio > 5) {
      veredicto =
        "RK4 supera a Euler claramente. La diferencia se nota mejor en el espacio de fases: la órbita Euler se va abriendo, RK4 la mantiene cerrada.";
    } else {
      veredicto =
        "Con un paso pequeño Euler se acerca a RK4, pero pagás un costo computacional alto. RK4 logra la misma calidad con mucho menos pasos.";
    }
  }
  partes.push(veredicto);

  document.getElementById("conclusion-dinamica").innerHTML = partes
    .map((t) => `<p>${t}</p>`)
    .join("");
}

function simular() {
  const params = getParams();
  const result = runSimulation(params);
  renderCharts(result);
  renderMetricas(result);
  renderConclusionDinamica(result);
}

function init() {
  buildSliders();
  bindPresets();
  bindSimular();
  // Carga inicial: el preset estrella
  const preset = PRESETS["liebres-linces"];
  setParams(preset);
  document.getElementById("preset-actual").textContent = preset.nombre;
  document.getElementById("preset-descripcion").textContent =
    preset.descripcion;
  simular();
}

document.addEventListener("DOMContentLoaded", init);
