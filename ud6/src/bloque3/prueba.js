// prueba.js — Conecta TUS funciones de asincrono.js con la página de este bloque (index.html) y
// ejecuta los ejemplos que ves en ella. No hace falta tocarlo, pero es JavaScript normal: léelo y pon puntos de
// parada aquí (F12 → Sources → src/bloque3/prueba.js) para ver con qué datos se llama a tu función.
import { horasDe, fichaCompleta, cargarEnPantalla, presupuestosDelDia, enviarEnOrden, reintentar } from "./asincrono.js";
import { predicciones } from "./predicciones.js";
import textoPredicciones from "./predicciones.js?raw";
import { arrancar, anota, esperar, pedirReparacion, pedirCliente, pedirPresupuesto } from "../../pagina/banco.js";

const escenario = document.querySelector("#escenario");
const $ = (selector) => escenario.querySelector(selector);

arrancar({
  n: 3,
  ficheros: "src/bloque3/asincrono.js",
  funciones: { horasDe, fichaCompleta, cargarEnPantalla, presupuestosDelDia, enviarEnOrden, reintentar },
  montar: [
    {
      nombre: "los botones: en paralelo (TU función), en serie y la pantalla",
      codigo: () => {
        const medir = async (texto, fn) => {
          const t = performance.now();
          try {
            const r = await fn();
            if (!Array.isArray(r)) return anota(texto, "→ devuelve", r, "y tendría que ser un array (¿falta un return?)");
            anota(texto, "→", r.map((p) => p.importe), `· ${Math.round(performance.now() - t)} ms`);
          }
          catch (e) { anota(texto, "→ 💥", e); }
        };
        $("#paralelo").addEventListener("click", () => medir("presupuestosDelDia", () => presupuestosDelDia([1, 2, 3, 4, 5, 6], pedirPresupuesto)));
        $("#serie").addEventListener("click", () => medir("en serie", async () => {
          const lista = [];
          for (const id of [1, 2, 3, 4, 5, 6]) lista.push(await pedirPresupuesto(id));
          return lista;
        }));
        $("#pantalla").addEventListener("click", async () => {
          const pantalla = {};
          const p = cargarEnPantalla(9, pedirReparacion, pantalla);
          anota("nada más llamarla:", { ...pantalla });
          await p;
          anota("al terminar:", pantalla);
        });
      },
    },
  ],
  ejemplos: [
    {
      codigo: () => horasDe(1, pedirReparacion),
      espera: "2",
      tipo: "👀",
    },
    {
      codigo: () => fichaCompleta(1, pedirReparacion, pedirCliente),
      espera: '{ id: 1, cliente: "c1", bici: "BH Ultimate", horas: 2, mecanico: "m1", telefono: "600111222" }',
    },
    {
      codigo: async () => {
        const pantalla = {};
        await cargarEnPantalla(9, pedirReparacion, pantalla);
        return pantalla;
      },
      espera: '{ ocupada: false, error: "HTTP 404 en /api/reparaciones/9" }',
    },
    {
      codigo: () => presupuestosDelDia([1, 2, 3], pedirPresupuesto),
      espera: "[{ id: 1, importe: 15 }, { id: 2, importe: 30 }, { id: 3, importe: 45 }]",
      nota: "a la vez: unos 300 ms, no 900",
      maxMs: 750,
    },
    {
      codigo: async () => {
        const enviadas = [];
        await enviarEnOrden([{ id: 1 }, { id: 2 }, { id: 3 }], async (r) => { await esperar(100); enviadas.push(r.id); });
        return enviadas;
      },
      espera: "[1, 2, 3]",
    },
    {
      codigo: async () => {
        let n = 0;
        return await reintentar(async () => { n++; if (n < 3) throw new Error("falla " + n); return "bien al " + n; }, 5, 200);
      },
      espera: '"bien al 3"',
    },
  ],
  predicciones: { texto: textoPredicciones, respuestas: predicciones,
    probar: {
      p1: `(async () => { let suma = 0; [1, 2, 3].forEach(async (n) => { await esperar(10); suma += n; }); return suma; })()`,
      p2: `(async () => { const precio = (async () => 30)(); return precio + 5; })()`,
      p3: `(async () => { try { return Promise.reject(new Error("x")); } catch { return "pillado"; } })().then((v) => v, () => "se escapa")`,
      p4: `(async () => { try { return await Promise.reject(new Error("x")); } catch { return "pillado"; } })().then((v) => v, () => "se escapa")`,
      p5: `(async () => { const v = []; const tarea = async (n) => { v.push("+" + n); await esperar(10); v.push("-" + n); }; await Promise.all([tarea(1), tarea(2)]); return v.join(","); })()`,
    },
  },
});
