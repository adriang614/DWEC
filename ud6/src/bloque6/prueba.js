// prueba.js — Conecta TUS funciones de simulacro.js con la página de este bloque (index.html) y
// ejecuta los ejemplos que ves en ella. No hace falta tocarlo, pero es JavaScript normal: léelo y pon puntos de
// parada aquí (F12 → Sources → src/bloque6/prueba.js) para ver con qué datos se llama a tu función.
import { crearRecepcion } from "./simulacro.js";
import { Taller } from "../modelo/taller.js";
import { arrancar, anota } from "../../pagina/banco.js";

const escenario = document.querySelector("#escenario");
const $ = (selector) => escenario.querySelector(selector);

arrancar({
  n: 6,
  ficheros: "src/bloque6/simulacro.js",
  funciones: { crearRecepcion },
  montar: [
    {
      nombre: "los botones usan TU crearRecepcion",
      codigo: () => {
        const taller = new Taller();
        const verTaller = () => { $(".estado").textContent = "🚲 En el taller: " + (taller.reparaciones().map((r) => r.cliente + " (" + r.tipo + ")").join(" · ") || "nada"); };
        const recepcion = crearRecepcion(taller, { url: "/api/del-dia", storage: localStorage, limite: 2000 });
        const recibir = async (r) => {
          try { anota("recibir() →", await r.recibir()); } catch (e) { anota("💥 se rechaza con", e); }
          verTaller();
        };
        $("#recibir").addEventListener("click", () => recibir(recepcion));
        $("#doble").addEventListener("click", () => { recibir(recepcion); recibir(recepcion); });
        $("#caido").addEventListener("click", () => recibir(crearRecepcion(taller, { url: "/api/caido", storage: localStorage })));
        $("#olvidar").addEventListener("click", () => { localStorage.removeItem("taller:recibidas"); anota('localStorage.removeItem("taller:recibidas")'); });
      },
    },
  ],
  ejemplos: [
    {
      codigo: async () => {
        localStorage.removeItem("taller:recibidas");
        const taller = new Taller();
        const r = await crearRecepcion(taller, { url: "/api/del-dia", storage: localStorage }).recibir();
        return [r, taller.reparaciones().length];
      },
      espera: "[{ nuevas: 3, repetidas: 0, saltadas: 1 }, 3]",
    },
    {
      codigo: () => crearRecepcion(new Taller(), { url: "/api/del-dia", storage: localStorage }).recibir(),
      espera: "{ nuevas: 0, repetidas: 3, saltadas: 1 }",
      nota: "como si recargaras: las refs ya recibidas están en localStorage",
    },
    {
      codigo: async () => {
        const recepcion = crearRecepcion(new Taller(), { url: "/api/del-dia", storage: localStorage });
        const [a, b] = await Promise.all([recepcion.recibir(), recepcion.recibir()]);
        return a === b;
      },
      espera: "true",
      nota: "la segunda llamada reutiliza la promesa de la primera",
    },
    {
      codigo: () => crearRecepcion(new Taller(), { url: "/api/caido", storage: localStorage }).recibir(),
      espera: "💥",
    },
    {
      codigo: () => crearRecepcion(new Taller(), { url: "/api/no-json", storage: localStorage }).recibir(),
      espera: "💥",
    },
    {
      codigo: () => crearRecepcion(new Taller(), { url: "/api/lento", storage: localStorage, limite: 500 }).recibir(),
      espera: "💥",
      maxMs: 1500,
    },
  ],
});
