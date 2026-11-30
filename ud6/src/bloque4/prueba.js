// prueba.js — Conecta TUS funciones de api.js con la página de este bloque (index.html) y
// ejecuta los ejemplos que ves en ella. No hace falta tocarlo, pero es JavaScript normal: léelo y pon puntos de
// parada aquí (F12 → Sources → src/bloque4/prueba.js) para ver con qué datos se llama a tu función.
import { estadoDe, opcionesPOST, pedirJSON, enviarReparacion, cargarCatalogo, traerReparaciones } from "./api.js";
import { Reparacion, ReparacionUrgente } from "../modelo/reparacion.js";
import { predicciones } from "./predicciones.js";
import textoPredicciones from "./predicciones.js?raw";
import { arrancar, anota } from "../../pagina/banco.js";

const escenario = document.querySelector("#escenario");
const $ = (selector) => escenario.querySelector(selector);

arrancar({
  n: 4,
  ficheros: "src/bloque4/api.js",
  funciones: { estadoDe, opcionesPOST, pedirJSON, enviarReparacion, cargarCatalogo, traerReparaciones },
  montar: [
    {
      nombre: "los botones llaman a cargarCatalogo",
      codigo: () => {
        const pintar = (e) => {
          anota("pintar(", e, ")");
          const caja = $(".estado");
          if (e.estado === "cargando") caja.textContent = "⏳ Cargando…";
          else if (e.estado === "vacio") caja.textContent = "📭 El proveedor no tiene piezas";
          else if (e.estado === "error") caja.textContent = "💥 " + e.mensaje;
          else if (e.estado === "datos") caja.textContent = "🔧 " + e.piezas.map((p) => p.nombre + " (" + p.precio + " €)").join(" · ");
        };
        for (const b of escenario.querySelectorAll("[data-url]")) b.addEventListener("click", () => cargarCatalogo(b.dataset.url, pintar, { limite: 2000 }));
      },
    },
    {
      nombre: "el botón llama a enviarReparacion",
      codigo: () => {
        $("#enviar").addEventListener("click", async () => {
          const r = new ReparacionUrgente("Ana", "BH Ultimate", 2);
          r.anadirPieza("Cadena 11v", 18);
          r.empezar();
          r.terminar();
          try { anota("enviarReparacion →", await enviarReparacion(r, "/api/facturas")); } catch (e) { anota("💥", e); }
        });
      },
    },
  ],
  ejemplos: [
    {
      codigo: () => estadoDe("/api/no-existe"),
      espera: "404",
      tipo: "👀",
    },
    {
      codigo: () => opcionesPOST({ id: 7 }),
      espera: '{ method: "POST", headers: { Content-Type: "application/json" }, body: "{\\"id\\":7}" }',
    },
    {
      codigo: () => pedirJSON("/piezas.json"),
      espera: '[{ ref: "P-1", nombre: "Cadena 11v", precio: 18 }, { ref: "P-2", nombre: "Cámara 29", precio: 6.5 }, { ref: "P-3", nombre: "Pastillas de freno", precio: 14 }]',
    },
    {
      codigo: () => pedirJSON("/api/caido"),
      espera: "💥",
    },
    {
      codigo: () => pedirJSON("/api/no-existe"),
      espera: "💥",
      nota: "un 404 no rechaza fetch: hay que mirar res.ok",
    },
    {
      codigo: async () => {
        const r = new Reparacion("Ana", "BH", 2);
        r.empezar();
        r.terminar();
        const respuesta = await enviarReparacion(r, "/api/facturas");
        return [respuesta.ticket === "T-" + r.id, respuesta.recibido.total];
      },
      espera: "[true, 50]",
    },
    {
      codigo: () => enviarReparacion(new Reparacion("Ana", "BH", 2), "/api/facturas"),
      espera: "💥",
      nota: "no está lista",
    },
    {
      codigo: async () => {
        const estados = [];
        await cargarCatalogo("/vacio.json", (e) => estados.push(e.estado));
        return estados;
      },
      espera: '["cargando", "vacio"]',
    },
    {
      codigo: async () => {
        const estados = [];
        await cargarCatalogo("/api/lento", (e) => estados.push(e.estado + (e.mensaje ? ": " + e.mensaje : "")), { limite: 500 });
        return estados;
      },
      espera: '["cargando", "error: El proveedor tarda demasiado"]',
      maxMs: 1500,
    },
    {
      codigo: async () => (await traerReparaciones("/pendientes.json")).map((r) => [r.id, r.tipo, r.total]),
      espera: '[[70, "urgente", 65], [71, "normal", 25]]',
    },
  ],
  predicciones: { texto: textoPredicciones, respuestas: predicciones,
    probar: {
      p1: `new Response("[]", { status: 404 }).ok`,
      p2: `(async () => { const r = new Response("[1]"); await r.json(); try { await r.json(); return "dos veces"; } catch { return "error"; } })()`,
      p3: `String({ cliente: "Ana" })`,
      p4: `new Response("<h1>Hola</h1>").json().then(() => "json", (e) => e.name)`,
    },
  },
});
