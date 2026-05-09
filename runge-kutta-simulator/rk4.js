/*
 * Motor numérico: Runge-Kutta 4 y Euler para sistemas de EDOs.
 *
 * f(t, Y) recibe el tiempo t y el vector de estado Y, y devuelve dY/dt
 * como un arreglo de la misma longitud.
 */

function rk4Step(f, t, Y, h) {
  const k1 = f(t, Y);
  const Y2 = Y.map((y, i) => y + (h * k1[i]) / 2);
  const k2 = f(t + h / 2, Y2);
  const Y3 = Y.map((y, i) => y + (h * k2[i]) / 2);
  const k3 = f(t + h / 2, Y3);
  const Y4 = Y.map((y, i) => y + h * k3[i]);
  const k4 = f(t + h, Y4);
  return Y.map(
    (y, i) => y + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i])
  );
}

function eulerStep(f, t, Y, h) {
  const k = f(t, Y);
  return Y.map((y, i) => y + h * k[i]);
}

function integrate(stepFn, f, t0, Y0, h, steps) {
  const ts = new Array(steps + 1);
  const ys = new Array(steps + 1);
  ts[0] = t0;
  ys[0] = Y0.slice();
  let t = t0;
  let Y = Y0.slice();
  for (let i = 1; i <= steps; i++) {
    Y = stepFn(f, t, Y, h);
    t += h;
    ts[i] = t;
    ys[i] = Y;
  }
  return { ts, ys };
}

if (typeof module !== "undefined") {
  module.exports = { rk4Step, eulerStep, integrate };
}
