# Simulador Runge-Kutta 4 · Lotka-Volterra

Simulador didáctico del modelo depredador-presa de Lotka-Volterra resuelto con
RK4 y comparado contra Euler. Pensado para mostrar en pantalla vertical de
celular durante la presentación de Modelado y Simulación.

## Contenido

| Archivo          | Rol                                                        |
| ---------------- | ---------------------------------------------------------- |
| `index.html`     | Página única con toda la teoría, sliders, gráficos y conclusión |
| `style.css`      | Estilos mobile-first, columna vertical                     |
| `rk4.js`         | Motor numérico: paso RK4, paso Euler, integrador genérico  |
| `simulation.js`  | Sistema Lotka-Volterra, invariante, presets, análisis      |
| `ui.js`          | Sliders, presets, gráficos (Chart.js), métricas dinámicas  |

Sin backend, sin build tools. Dos dependencias por CDN: **Chart.js** (gráficos)
y **KaTeX** (renderizado de fórmulas).

## Cómo abrirlo

### Opción A · GitHub Pages (recomendada para mostrar en clase)

1. En GitHub, ir a `Settings` → `Pages`.
2. Source: `Deploy from a branch` · Branch: `main` (después de mergear) o
   `claude/runge-kutta-mobile-simulator-n24RT` (para probar).
3. Folder: `/ (root)`.
4. Esperar al primer deploy (1–2 min).
5. URL final:

   ```
   https://farganarazc.github.io/modelado-y-simulacion/runge-kutta-simulator/
   ```

### Opción B · Abrir el archivo local

Cualquier navegador puede abrir `index.html` directamente. No hace falta
servidor.

## Los cuatro experimentos pre-cargados

| Botón                | Qué muestra                                                          |
| -------------------- | -------------------------------------------------------------------- |
| Liebres y linces     | Ciclo histórico canadiense (1845-1935). Oscilación clásica.          |
| Equilibrio estable   | Condiciones iniciales en el punto fijo. No oscila.                   |
| Oscilación amplia    | Lejos del equilibrio: ciclos enormes con casi-extinciones.           |
| RK4 vs Euler         | Paso h grande para que Euler abra la órbita en espiral visiblemente. |

## Las matemáticas en una línea

Sistema:

    dx/dt = α x − β x y          (presa)
    dy/dt = δ x y − γ y          (depredador)

Invariante (debería ser constante):

    V = δ x − γ ln(x) + β y − α ln(y)

RK4 conserva V con error < 10⁻⁶ %; Euler con paso similar acumula entre 4 % y
260 % de deriva según los parámetros.
