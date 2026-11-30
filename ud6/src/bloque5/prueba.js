// prueba.js — Conecta TUS funciones de guardado.js con la página de este bloque (index.html) y
// ejecuta los ejemplos que ves en ella. No hace falta tocarlo, pero es JavaScript normal: léelo y pon puntos de
// parada aquí (F12 → Sources → src/bloque5/prueba.js) para ver con qué datos se llama a tu función.
import { guardarJSON, asignacionesATexto, textoAAsignaciones, leerJSON, reparacionAJSON, reparacionDesdeJSON, cargarReparaciones } from "./guardado.js";
import { Reparacion, ReparacionUrgente } from "../modelo/reparacion.js";
import { predicciones } from "./predicciones.js";
import textoPredicciones from "./predicciones.js?raw";
import { arrancar, anota } from "../../pagina/banco.js";

const escenario = document.querySelector("#escenario");
const $ = (selector) => escenario.querySelector(selector);

arrancar({
  n: 5,
  ficheros: "src/bloque5/guardado.js",
  funciones: { guardarJSON, asignacionesATexto, textoAAsignaciones, leerJSON, reparacionAJSON, reparacionDesdeJSON, cargarReparaciones },
  montar: [
    {
      nombre: "los botones guardan, cargan y rompen",
      codigo: () => {
        $("#guardar").addEventListener("click", () => {
          const a = new Reparacion("Ana", "BH Ultimate", 2);
          a.anadirPieza("Cadena 11v", 18);
          const b = new ReparacionUrgente("Luis", "Orbea Alma", 1);
          b.empezar();
          guardarJSON(localStorage, "taller:reparaciones", [a, b].map(reparacionAJSON));
          anota("guardadas", a.id, "y", b.id);
        });
        $("#cargar").addEventListener("click", () => {
          const lista = cargarReparaciones(localStorage);
          if (!Array.isArray(lista)) return anota("cargarReparaciones → devuelve", lista, "y tendría que ser un array (¿falta un return?)");
          anota("cargarReparaciones →", lista.map((r) => `${r.constructor.name} ${r.id} · ${r.estado} · ${r.total} €`));
        });
        $("#romper").addEventListener("click", () => { localStorage.setItem("taller:reparaciones", "{roto"); anota("roto"); });
      },
    },
  ],
  ejemplos: [
    {
      codigo: () => {
        guardarJSON(localStorage, "taller:prueba", { horas: 2 });
        return localStorage.getItem("taller:prueba");
      },
      espera: '"{\\"horas\\":2}"',
      tipo: "👀",
    },
    {
      codigo: () => asignacionesATexto(new Map([["Lucía", [1, 2]]])),
      espera: '"[[\\"Lucía\\",[1,2]]]"',
    },
    {
      codigo: () => textoAAsignaciones('[["Lucía",[1,2]]]'),
      espera: 'Map(1) { "Lucía" => [1, 2] }',
    },
    {
      codigo: () => {
        localStorage.setItem("taller:roto", "{esto no es JSON");
        return leerJSON(localStorage, "taller:roto", "por defecto");
      },
      espera: '"por defecto"',
    },
    {
      codigo: () => {
        guardarJSON(localStorage, "taller:cero", 0);
        return leerJSON(localStorage, "taller:cero", 99);
      },
      espera: "0",
    },
    {
      codigo: () => {
        const r = new ReparacionUrgente("Ana", "BH", 2, { id: 50, entrada: "2026-12-01T08:30:00.000Z" });
        r.anadirPieza("Cadena", 18);
        return reparacionAJSON(r);
      },
      espera: '{ tipo: "urgente", id: 50, cliente: "Ana", bici: "BH", horas: 2, entrada: "2026-12-01T08:30:00.000Z", estado: "pendiente", piezas: [{ nombre: "Cadena", precio: 18 }] }',
    },
    {
      codigo: () => {
        const r = new ReparacionUrgente("Eva", "Trek", 1);
        r.empezar();
        r.terminar();
        const copia = reparacionDesdeJSON(JSON.parse(JSON.stringify(reparacionAJSON(r))));
        return [copia instanceof ReparacionUrgente, copia.id === r.id, copia.estado, copia.entrada.getTime() === r.entrada.getTime()];
      },
      espera: '[true, true, "lista", true]',
    },
    {
      codigo: () => {
        localStorage.setItem("taller:reparaciones", "{roto");
        return cargarReparaciones(localStorage);
      },
      espera: "[]",
    },
  ],
  predicciones: { texto: textoPredicciones, respuestas: predicciones,
    probar: {
      p1: `JSON.stringify(new Map([["Lucía", 2]]))`,
      p2: `typeof JSON.parse(JSON.stringify({ entrada: new Date(2026, 11, 1) })).entrada`,
      p3: `JSON.stringify({ total: { importe: 50, toJSON() { return "secreto"; } } })`,
      p4: `JSON.parse(null)`,
    },
  },
});
