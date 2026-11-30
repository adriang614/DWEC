// prueba.js — Conecta TUS funciones de promesas.js con la página de este bloque (index.html) y
// ejecuta los ejemplos que ves en ella. No hace falta tocarlo, pero es JavaScript normal: léelo y pon puntos de
// parada aquí (F12 → Sources → src/bloque2/prueba.js) para ver con qué datos se llama a tu función.
import { stockDe, nombreDelMecanico, promisificar, conTiempoLimite, compararProveedores } from "./promesas.js";
import { predicciones } from "./predicciones.js";
import textoPredicciones from "./predicciones.js?raw";
import { arrancar, anota, pedir, pedirReparacion, pedirMecanico, pedirPresupuesto } from "../../pagina/banco.js";

const escenario = document.querySelector("#escenario");
const $ = (selector) => escenario.querySelector(selector);

arrancar({
  n: 2,
  ficheros: "src/bloque2/promesas.js",
  funciones: { stockDe, nombreDelMecanico, promisificar, conTiempoLimite, compararProveedores },
  montar: [
    {
      nombre: "los botones llaman a tus funciones",
      codigo: () => {
        const probar = async (texto, promesa) => {
          const t = performance.now();
          try { anota(texto, "→ se cumple con", await promesa, `(${Math.round(performance.now() - t)} ms)`); }
          catch (e) { anota(texto, "→ 💥 se rechaza con", e, `(${Math.round(performance.now() - t)} ms)`); }
        };
        const proveedores = {
          "Bicis Sur": () => pedirPresupuesto(2).then((p) => p.importe),
          Pedal: () => pedir("/api/caido"),
          Rueda: () => pedirPresupuesto(1).then((p) => p.importe),
        };
        $("#mecanico").addEventListener("click", () => probar("nombreDelMecanico", nombreDelMecanico(1, pedirReparacion, pedirMecanico)));
        $("#proveedores").addEventListener("click", () => probar("compararProveedores", compararProveedores("Cadena", proveedores)));
        $("#limite").addEventListener("click", () => probar("conTiempoLimite", conTiempoLimite(pedir("/api/lento"), 1000)));
      },
    },
  ],
  ejemplos: [
    {
      codigo: async () => {
        const consultarStock = (pieza, cb) => setTimeout(() => (pieza === "Cadena" ? cb(null, 4) : cb(new Error("No hay " + pieza))), 200);
        return await stockDe("Cadena", consultarStock);
      },
      espera: "4",
      tipo: "👀",
    },
    {
      codigo: async () => {
        const consultarStock = (pieza, cb) => setTimeout(() => (pieza === "Cadena" ? cb(null, 4) : cb(new Error("No hay " + pieza))), 200);
        return await stockDe("Sillín", consultarStock);
      },
      espera: "💥",
      tipo: "👀",
    },
    {
      codigo: () => nombreDelMecanico(1, pedirReparacion, pedirMecanico),
      espera: '"Lucía"',
    },
    {
      codigo: async () => {
        const stock = promisificar((pieza, cb) => setTimeout(() => cb(null, pieza.length), 100));
        return await stock("Cadena");
      },
      espera: "6",
    },
    {
      codigo: () => conTiempoLimite(pedirPresupuesto(1), 2000),
      espera: "{ id: 1, importe: 15 }",
    },
    {
      codigo: () => conTiempoLimite(pedir("/api/lento"), 500),
      espera: "💥",
      maxMs: 1000,
    },
    {
      codigo: () => {
        const proveedores = {
          "Bicis Sur": () => pedirPresupuesto(2).then((p) => p.importe),
          Pedal: () => pedir("/api/caido"),
          Rueda: () => pedirPresupuesto(1).then((p) => p.importe),
        };
        return compararProveedores("Cadena", proveedores);
      },
      espera: '{ proveedor: "Rueda", precio: 15, sinRespuesta: ["Pedal"] }',
      nota: "a la vez: unos 300 ms, no 900",
      maxMs: 800,
    },
  ],
  predicciones: { texto: textoPredicciones, respuestas: predicciones,
    probar: {
      p1: `Promise.resolve(2).then((x) => { x * 10; }).then((x) => String(x))`,
      p2: `Promise.reject(new Error("pinchazo")).then(() => "A").then(() => "B").catch((e) => e.message).then((m) => m + "!")`,
      p3: `Promise.resolve("ok").finally(() => "otro")`,
      p4: `Promise.any([Promise.reject(new Error("a")), esperar(20).then(() => "b"), esperar(50).then(() => "c")])`,
      p5: `Promise.allSettled([Promise.resolve(1), Promise.reject(new Error("x"))]).then((r) => r.map((x) => x.status).join(","))`,
    },
  },
});
