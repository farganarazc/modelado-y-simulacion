/*
 * Modelo Lotka-Volterra (depredador-presa) y análisis de la corrida.
 *
 * Sistema:
 *   dx/dt = α x − β x y          (presa)
 *   dy/dt = δ x y − γ y          (depredador)
 *
 * Invariante (conservada exactamente por el sistema continuo):
 *   V = δ x − γ ln(x) + β y − α ln(y)
 */

const PRESETS = {
  "liebres-linces": {
    nombre: "Liebres y linces",
    descripcion:
      "Parámetros realistas que reproducen el ciclo histórico canadiense (Hudson's Bay Co., 1845-1935).",
    alpha: 1.0,
    beta: 0.1,
    gamma: 1.5,
    delta: 0.075,
    x0: 10,
    y0: 5,
    h: 0.01,
    steps: 2000,
  },
  equilibrio: {
    nombre: "Equilibrio estable",
    descripcion:
      "Las poblaciones iniciales coinciden con el punto fijo (γ/δ, α/β). El sistema no oscila.",
    alpha: 1.0,
    beta: 0.1,
    gamma: 1.5,
    delta: 0.075,
    x0: 20,
    y0: 10,
    h: 0.01,
    steps: 1500,
  },
  amplio: {
    nombre: "Oscilación amplia",
    descripcion:
      "Lejos del equilibrio: ciclos grandes con casi-extinciones momentáneas en cada vuelta.",
    alpha: 1.0,
    beta: 0.1,
    gamma: 1.5,
    delta: 0.075,
    x0: 40,
    y0: 9,
    h: 0.01,
    steps: 3000,
  },
  comparacion: {
    nombre: "RK4 vs Euler (paso grande)",
    descripcion:
      "Mismo problema pero con paso h grande. Hace evidente cómo Euler abre la órbita en espiral.",
    alpha: 1.0,
    beta: 0.1,
    gamma: 1.5,
    delta: 0.075,
    x0: 10,
    y0: 5,
    h: 0.08,
    steps: 400,
  },
};

function lvSystem(alpha, beta, gamma, delta) {
  return function (_t, Y) {
    const x = Y[0];
    const y = Y[1];
    return [alpha * x - beta * x * y, delta * x * y - gamma * y];
  };
}

function lvInvariant(x, y, alpha, beta, gamma, delta) {
  if (x <= 0 || y <= 0) return NaN;
  return delta * x - gamma * Math.log(x) + beta * y - alpha * Math.log(y);
}

function runSimulation(params) {
  const { alpha, beta, gamma, delta, x0, y0, h, steps } = params;
  const f = lvSystem(alpha, beta, gamma, delta);
  const Y0 = [x0, y0];

  const rk4 = integrate(rk4Step, f, 0, Y0, h, steps);
  const euler = integrate(eulerStep, f, 0, Y0, h, steps);

  const analysis = analyzeRun(rk4, euler, params);
  return { rk4, euler, params, analysis };
}

function analyzeRun(rk4, euler, params) {
  const { alpha, beta, gamma, delta } = params;

  const xs = rk4.ys.map((y) => y[0]);
  const ys = rk4.ys.map((y) => y[1]);

  const xMin = Math.min(...xs);
  const xMax = Math.max(...xs);
  const yMin = Math.min(...ys);
  const yMax = Math.max(...ys);

  // Período: distancia temporal entre dos máximos consecutivos de la presa.
  const peakTimes = [];
  for (let i = 2; i < xs.length - 2; i++) {
    if (
      xs[i] > xs[i - 1] &&
      xs[i] > xs[i - 2] &&
      xs[i] > xs[i + 1] &&
      xs[i] > xs[i + 2]
    ) {
      peakTimes.push(rk4.ts[i]);
    }
  }
  const periodo =
    peakTimes.length >= 2 ? peakTimes[1] - peakTimes[0] : null;

  // Invariante a lo largo del tiempo.
  const Vrk4 = rk4.ys.map((y) => lvInvariant(y[0], y[1], alpha, beta, gamma, delta));
  const Veu = euler.ys.map((y) => lvInvariant(y[0], y[1], alpha, beta, gamma, delta));

  const V0 = Vrk4[0];
  const finiteRk4 = Vrk4.filter(Number.isFinite);
  const finiteEu = Veu.filter(Number.isFinite);

  const driftRk4 =
    finiteRk4.length > 0
      ? (Math.abs(finiteRk4[finiteRk4.length - 1] - V0) / Math.abs(V0)) * 100
      : NaN;
  const driftEu =
    finiteEu.length > 0
      ? (Math.abs(finiteEu[finiteEu.length - 1] - V0) / Math.abs(V0)) * 100
      : NaN;

  const equilibrio = { x: gamma / delta, y: alpha / beta };

  return {
    xMin,
    xMax,
    yMin,
    yMax,
    periodo,
    Vrk4,
    Veu,
    V0,
    driftRk4,
    driftEu,
    equilibrio,
    tFinal: rk4.ts[rk4.ts.length - 1],
  };
}

if (typeof module !== "undefined") {
  module.exports = { PRESETS, lvSystem, lvInvariant, runSimulation, analyzeRun };
}
