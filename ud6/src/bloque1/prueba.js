// prueba.js — Conecta TUS funciones de tiempo.js con la página de este bloque (index.html) y
// ejecuta los ejemplos que ves en ella. No hace falta tocarlo, pero es JavaScript normal: léelo y pon puntos de
// parada aquí (F12 → Sources → src/bloque1/prueba.js) para ver con qué datos se llama a tu función.
import { esperar, avisoDeRecogida, programarAvisos, cancelable } from "./tiempo.js";
import { predicciones } from "./predicciones.js";
import textoPredicciones from "./predicciones.js?raw";
import { arrancar, anota } from "../../pagina/banco.js";

const escenario = document.querySelector("#escenario");
const $ = (selector) => escenario.querySelector(selector);

arrancar({
  n: 1,
  ficheros: "src/bloque1/tiempo.js",
  funciones: { esperar, avisoDeRecogida, programarAvisos, cancelable },
  montar: [
    {
      nombre: "el botón llama a programarAvisos",
      codigo: () => {
        $("#avisos").addEventListener("click", async () => {
          anota("programarAvisos: encargados (mira la consola)");
          const orden = await programarAvisos([{ ms: 1500, texto: "C · recoger la Orbea" }, { ms: 500, texto: "A · llamar a Ana" }, { ms: 1000, texto: "B · pedir cadenas" }]);
          anota("✔ se cumple con", orden);
        });
      },
    },
    {
      nombre: "los botones pedir y cancelar usan cancelable",
      codigo: () => {
        let actual = null;
        $("#pedir").addEventListener("click", async () => {
          actual = cancelable(3000, "presupuesto: 45 €");
          anota("⏳ pidiendo…");
          try { anota("✔", await actual.promesa); } catch (e) { anota("💥 se rechaza con", e); }
        });
        $("#cancelar").addEventListener("click", () => actual?.cancelar());
      },
    },
  ],
  ejemplos: [
    {
      codigo: () => esperar(200),
      espera: "undefined",
      tipo: "👀",
    },
    {
      codigo: () => avisoDeRecogida({ cliente: "Ana", bici: "BH" }, 300),
      espera: '"Ana: tu BH está lista"',
    },
    {
      codigo: () => programarAvisos([{ ms: 300, texto: "B" }, { ms: 100, texto: "A" }, { ms: 200, texto: "C" }]),
      espera: '["A", "C", "B"]',
    },
    {
      codigo: async () => {
        const c = cancelable(100, "a tiempo");
        return await c.promesa;
      },
      espera: '"a tiempo"',
    },
    {
      codigo: async () => {
        const c = cancelable(1000, "tarde");
        setTimeout(() => c.cancelar(), 100);
        return await c.promesa;
      },
      espera: "💥",
      nota: "al cancelar se rechaza enseguida",
      maxMs: 500,
    },
  ],
  predicciones: { texto: textoPredicciones, respuestas: predicciones,
    probar: {
      p1: `console.log("A");
setTimeout(() => console.log("B"), 0);
queueMicrotask(() => console.log("C"));
Promise.resolve().then(() => console.log("D"));
console.log("E");`,
      p2: `new Promise((resolve) => { console.log("A"); resolve("C"); }).then((v) => console.log(v));
console.log("B");`,
      p3: `async function f() { console.log("B"); await null; console.log("D"); }
console.log("A");
f();
console.log("C");`,
      p4: `setTimeout(() => console.log("B"), 20);
setTimeout(() => console.log("A"), 0);
Promise.resolve().then(() => console.log("C")).then(() => console.log("D"));`,
    },
  },
});
