// banco.js — Lo común a las páginas de prueba de los bloques. No hace falta tocarlo.
// Cada bloque tiene su página en src/bloqueN/: index.html (el HTML del escenario) y prueba.js (conecta TUS
// funciones con ese HTML y ejecuta los ejemplos). Este fichero pinta lo demás: el registro, los resultados de los
// ejemplos, las predicciones, la caja «Prueba tu código» y la ayuda para depurar.
// Aquí casi todo es asíncrono: la página espera a cada promesa y te dice con qué se cumple y cuánto tarda.
import * as errores from "../src/modelo/errores.js";
import * as reparacion from "../src/modelo/reparacion.js";
import * as mecanico from "../src/modelo/mecanico.js";
import * as taller from "../src/modelo/taller.js";

const modelo = { ...errores, ...reparacion, ...mecanico, ...taller };

const BLOQUES = ["El event loop y los temporizadores", "Promesas", "async / await", "fetch", "JSON y localStorage", "Simulacro: recibir las reparaciones del día"];

// ── Ayudas para los ejemplos (y para la consola) ──
export const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

// pedir(ruta): los datos de la API de prueba, de verdad (mira F12 → Network). Se rechaza si no es ok
export async function pedir(ruta) {
  const res = await fetch(ruta);
  if (!res.ok) throw new Error(`HTTP ${res.status} en ${ruta}`);
  return res.json();
}
export const pedirReparacion = (id) => pedir(`/api/reparaciones/${id}`);
export const pedirCliente = (id) => pedir(`/api/clientes/${id}`);
export const pedirMecanico = (id) => pedir(`/api/mecanicos/${id}`);
export const pedirPresupuesto = (id) => pedir(`/api/presupuestos/${id}`);

// ── Mostrar un valor como lo enseñaría la consola (en corto) ──
export function mostrar(v, prof = 0) {
  if (v === undefined) return "undefined";
  if (v === null) return "null";
  if (typeof v === "string") return JSON.stringify(v);
  if (typeof v === "function") return /^class\b/.test(Function.prototype.toString.call(v)) ? `class ${v.name}` : `ƒ ${v.name || "(anónima)"}()`;
  if (typeof v !== "object") return String(v);
  if (v instanceof Element) return `<${v.tagName.toLowerCase()}>`;
  if (v instanceof Promise) return "Promise {…}";
  if (v instanceof Response) return `Response { status: ${v.status}, ok: ${v.ok}, url: ${JSON.stringify(v.url)} }`;
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? "Invalid Date" : `Date(${v.toLocaleString("es-ES")})`;
  if (v instanceof Error) return `${v.name}: ${v.message}`;
  if (prof > 3) return "…";
  if (v instanceof Map) return `Map(${v.size}) {${[...v].map(([k, x]) => ` ${mostrar(k, prof + 1)} => ${mostrar(x, prof + 1)}`).join(",")} }`;
  if (Array.isArray(v)) return `[${v.map((x) => mostrar(x, prof + 1)).join(", ")}]`;
  const clase = v.constructor && v.constructor !== Object ? `${v.constructor.name} ` : "";
  const props = Object.entries(v).map(([k, x]) => `${k}: ${mostrar(x, prof + 1)}`);
  return props.length ? `${clase}{ ${props.join(", ")} }` : `${clase}{}`;
}

// ── El texto de una función de ejemplo, para enseñarlo en la página: lo de dentro de () => … ──
function textoDe(fn) {
  const codigo = fn.toString().replace(/^(async\s*)?\(\)\s*=>\s*/, "");
  if (!codigo.startsWith("{")) return codigo;
  const lineas = codigo.slice(1, -1).split("\n");
  while (lineas.length && !lineas[0].trim()) lineas.shift();
  while (lineas.length && !lineas.at(-1).trim()) lineas.pop();
  const sangria = Math.min(...lineas.filter((l) => l.trim()).map((l) => l.match(/^\s*/)[0].length));
  return lineas.map((l) => l.slice(sangria)).join("\n");
}

const el = (etiqueta, props = {}, ...hijos) => {
  const nodo = Object.assign(document.createElement(etiqueta), props);
  nodo.append(...hijos);
  return nodo;
};

const faltaAlgo = (error) => error instanceof TypeError && / is not a (function|constructor)$/.test(error.message);
// Los errores del programa (no los que se lanzan a propósito con throw new Error o reject)
const errorDePrograma = (error) => [TypeError, ReferenceError, SyntaxError, RangeError].some((C) => error?.constructor === C);

function textoError(error, codigo) {
  if (error?.message === "Sin hacer") return ["pendiente", "⏳ Sin hacer todavía"];
  // «x is not a function»: casi siempre, algo que tu función tenía que devolver y no devuelve
  const pista = faltaAlgo(error) ? "   ¿Tu función devuelve lo que debe? (¿falta un return?)" : "";
  // A la consola, con su pila: pinchando en el enlace (src/bloqueN/…:línea) vas directo a la línea que falla
  console.error(`💥 al ejecutar: ${codigo.split("\n").at(-1)}\n`, error);
  return ["mal", `💥 ${error?.name ?? "Error"}: ${error?.message ?? error}${pista}   (más detalle en la consola, F12)`];
}

const tiempo = (ms) => (ms >= 20 ? `   · ${ms} ms` : "");

// Ejecuta una función, espera si da una promesa y, si se pide, apunta los console.log que salgan mientras tanto
// (y un poco después, para que salgan los setTimeout(…, 0) pendientes)
async function ejecutar(fn, { capturar = false } = {}) {
  const logs = [];
  const original = console.log;
  if (capturar)
    console.log = (...partes) => {
      logs.push(partes.map((p) => (typeof p === "string" ? p : mostrar(p))).join(" "));
      original(...partes);
    };
  const t = performance.now();
  let r;
  try {
    r = { ok: true, valor: await fn() };
  } catch (error) {
    r = { ok: false, error };
  }
  r.ms = Math.round(performance.now() - t);
  if (capturar) {
    await esperar(60);
    console.log = original;
  }
  r.logs = logs;
  return r;
}

// Para la caja «Prueba tu código» y el botón «Probar» de las predicciones: el código escrito a mano se ejecuta como
// en la consola (con await, y el resultado es la última línea) y ve por su nombre lo que hay en window.
function comoFuncionAsync(codigo) {
  const lineas = codigo.trim().split("\n");
  const ultima = lineas.pop().replace(/;\s*$/, "");
  try {
    // ¿La última línea es una expresión? Si no (un for, un const…), se ejecuta todo y el resultado es undefined
    new Function(`return async () => {\n${lineas.join("\n")}\nreturn (${ultima});\n}`);
    return `(async () => {\n${lineas.join("\n")}\nreturn (${ultima});\n})()`;
  } catch {
    return `(async () => {\n${codigo}\n})()`;
  }
}
const enLaConsola = (codigo, opciones) => ejecutar(() => (0, eval)(comoFuncionAsync(codigo)), opciones);

// ── El registro: lo que van haciendo tus funciones cuando usas el escenario ──
const registro = el("ul", { className: "registro" });
export function anota(...partes) {
  const texto = partes.map((p) => (typeof p === "string" ? p : mostrar(p))).join(" ");
  registro.prepend(el("li", { textContent: `${new Date().toLocaleTimeString("es-ES")} · ${texto}` }));
  console.info("📝", ...partes);
}

// ── Las secciones de la página ──
async function seccionConexiones(montar) {
  const filas = [];
  for (const { nombre, codigo } of montar) {
    const r = await ejecutar(codigo);
    const [clase, texto] = r.ok ? ["bien", "✔ conectado"] : textoError(r.error, nombre);
    filas.push(el("li", { className: clase, textContent: `${nombre}  →  ${texto}` }));
  }
  if (filas.length === 0) return "";
  return el("div", { className: "panel" }, el("h2", { textContent: "📝 Lo que pasa en el escenario" }), el("ul", { className: "conexiones" }, ...filas), registro);
}

async function filaEjemplo({ codigo, espera, tipo = "✍️", nota, maxMs }, lista) {
  const texto = textoDe(codigo);
  const resultado = el("div", { className: "resultado", textContent: "→ … ejecutando" });
  const fila = el("li", { className: "ejemplo" }, el("span", { className: "tipo", textContent: tipo }), el("pre", { className: "codigo", textContent: texto }), resultado);
  lista.append(fila);
  const r = await ejecutar(codigo);
  let clase;
  let salida;
  const lento = maxMs && r.ms > maxMs ? `   ✘ tarda demasiado (más de ${maxMs} ms)${nota ? `: ${nota}` : ""}` : "";
  if (espera === "💥") {
    if (r.ok) [clase, salida] = ["mal", `se cumple con ${mostrar(r.valor)}, y debería rechazarse${tiempo(r.ms)}`];
    else if (r.error?.message === "Sin hacer" || errorDePrograma(r.error)) [clase, salida] = textoError(r.error, texto);
    else [clase, salida] = lento ? ["mal", `💥 se rechaza con ${mostrar(r.error)}${tiempo(r.ms)}${lento}`] : ["bien", `💥 se rechaza con ${mostrar(r.error)}  ✔${tiempo(r.ms)}`];
  } else if (r.ok) {
    const sale = mostrar(r.valor);
    if (sale !== espera) [clase, salida] = ["mal", `${sale}   ✘ se esperaba ${espera}${nota && !maxMs ? ` (${nota})` : ""}${tiempo(r.ms)}`];
    else [clase, salida] = lento ? ["mal", `${sale}${tiempo(r.ms)}${lento}`] : ["bien", `${sale}  ✔${tiempo(r.ms)}`];
  } else {
    [clase, salida] = textoError(r.error, texto);
  }
  fila.classList.add(clase);
  resultado.textContent = `→ ${salida}`;
}

// Las predicciones: las claves y las expresiones salen de los comentarios de predicciones.js; «probar» es cada una
// escrita para poder ejecutarla
function seccionPredicciones({ texto, respuestas, probar = {} }) {
  const lista = [...texto.matchAll(/^\s*(p\d+):.*?\/\/\s*(.+)$/gm)].map(([, clave, expresion]) => ({ clave, expresion: expresion.trim(), tuya: respuestas?.[clave] }));
  if (lista.length === 0) return "";
  const filas = lista.map(({ clave, expresion, tuya }) => {
    const codigo = probar[clave];
    const salida = el("td", { className: "real" });
    const boton = codigo ? el("button", { type: "button", textContent: "Probar", title: codigo }) : el("span", { textContent: "(se piensa)" });
    if (codigo)
      boton.addEventListener("click", async () => {
        salida.textContent = "…";
        const r = await enLaConsola(codigo, { capturar: true });
        // Si es una promesa, la página ya ha esperado: lo que sale es el valor con el que se cumple
        const valor = r.ok ? (r.valor === undefined && r.logs.length ? "" : mostrar(r.valor)) : `💥 se rechaza con ${mostrar(r.error)}`;
        const consola = r.logs.length ? `consola: ${r.logs.join(",")}` : "";
        salida.textContent = [consola, valor].filter(Boolean).join(" · ") + tiempo(r.ms);
        console.info(`🔮 ${clave}:\n${codigo}`);
      });
    return el("tr", {}, el("td", { textContent: clave }), el("td", {}, el("code", { textContent: expresion })), el("td", { textContent: tuya === undefined ? "(sin contestar)" : mostrar(tuya) }), el("td", {}, boton), salida);
  });
  return el(
    "div",
    { className: "panel" },
    el("h2", { textContent: "🔮 Predicciones" }),
    el("p", { textContent: "Contesta primero en predicciones.js. Después pulsa «Probar»: sale lo que da, lo que escribe en la consola y cuánto tarda. El código exacto, en la consola (F12) y al pasar el ratón por el botón. El PORQUÉ te lo da docker compose run --rm web npm run comprobar." }),
    el("table", {}, el("thead", {}, el("tr", {}, ...["", "Expresión", "Tu respuesta", "", "Lo que da"].map((t) => el("th", { textContent: t })))), el("tbody", {}, ...filas)),
  );
}

function seccionProbar(inicial) {
  const area = el("textarea", { rows: 5, spellcheck: false, value: inicial });
  const salida = el("pre", { className: "salida" });
  const boton = el("button", { type: "button", textContent: "▶ Ejecutar" });
  boton.addEventListener("click", async () => {
    salida.className = "salida";
    salida.textContent = "… ejecutando";
    const r = await enLaConsola(area.value, { capturar: true });
    const consola = r.logs.length ? `\nconsola: ${r.logs.join(" | ")}` : "";
    salida.className = `salida ${r.ok ? "bien" : "mal"}`;
    salida.textContent = (r.ok ? `→ ${mostrar(r.valor)}` : textoError(r.error, area.value)[1]) + tiempo(r.ms) + consola;
  });
  return el(
    "div",
    { className: "panel" },
    el("h2", { textContent: "🧪 Prueba tu código" }),
    el("p", { textContent: "Puedes usar await; se enseña lo que da la última línea, cuánto tarda y lo que sale por console.log. Tienes todo lo del bloque, pedir(ruta), esperar(ms), las clases del modelo (Taller, Reparacion…), fetch y localStorage." }),
    area,
    boton,
    salida,
  );
}

function seccionDepurar(n, ficheros, nombres) {
  return el(
    "div",
    { className: "panel depurar" },
    el("h2", { textContent: "🐞 Depurar en el navegador" }),
    el(
      "ol",
      {},
      el("li", { textContent: `Esta página son dos ficheros de src/bloque${n}/: index.html (el HTML del escenario) y prueba.js (conecta tus funciones con ese HTML y ejecuta los ejemplos de arriba). Tu código está en ${ficheros}.` }),
      el("li", { textContent: "F12 → Consola: están tus funciones con su nombre, y pedir, esperar, las clases del modelo, escenario y $. En la consola se puede usar await directamente: " }, el("code", { textContent: nombres.join(", ") })),
      el("li", { textContent: "F12 → Network (Red): cada fetch con su código (200, 404, 500…), sus cabeceras, lo que se envía y lo que responde. En la columna Waterfall ves si las peticiones van a la vez o en fila. Con «No throttling → Offline» simulas que no hay red." }),
      el("li", { textContent: "F12 → Application (Aplicación) → Local Storage: lo que guardan tus funciones. Puedes cambiarlo o borrarlo a mano y recargar." }),
      el("li", { textContent: "Si algo sale 💥, en la consola está el error: pincha en el enlace azul (src/bloque…:línea). Un await sin try/catch que se rechaza sale como «Uncaught (in promise)»." }),
      el("li", { textContent: `Paso a paso: F12 → Sources (Fuentes) → src/bloque${n}/ → punto de parada en tu fichero, o en prueba.js para parar justo antes de que se llame a tu función (o debugger; en tu función). Con await, F10 salta a la línea siguiente cuando la promesa termina: así ves el orden real.` }),
    ),
  );
}

// ── Arrancar la página del bloque: la llama prueba.js ──
//   n, ficheros:   el número del bloque y dónde está tu código (para la ayuda)
//   funciones:     las tuyas, para tenerlas en la consola por su nombre
//   montar:        cómo se conectan tus funciones al escenario: [{ nombre, codigo: () => { … } }]
//   ejemplos:      [{ codigo: () => …, espera, tipo, nota, maxMs }]; «espera» es lo que debería salir y "💥"
//                  que lo correcto es que se rechace; «maxMs» = no debe tardar más
//   predicciones:  { texto, respuestas, probar } de predicciones.js
export async function arrancar({ n, ficheros, funciones, montar = [], ejemplos = [], predicciones }) {
  const escenario = document.querySelector("#escenario");
  const $ = (selector) => escenario.querySelector(selector);
  const ayudas = { esperar, pedir, pedirReparacion, pedirCliente, pedirMecanico, pedirPresupuesto };
  Object.assign(window, ayudas, modelo, funciones, { escenario, $, anota });
  const nombres = Object.keys(funciones);
  console.info(`Bloque ${n}: tienes en la consola ${nombres.join(", ")}, ${Object.keys(ayudas).join(", ")}, ${Object.keys(modelo).join(", ")}, escenario y $`);

  // Lo que falla al usar el escenario (un error en un listener, una promesa rechazada sin catch) sale también en el
  // registro, no solo en la consola
  window.addEventListener("error", (e) => anota(e.error?.message === "Sin hacer" ? "⏳ Sin hacer todavía" : "💥 Error sin capturar:", e.error ?? e.message, "(la pila, en la consola: F12)"));
  window.addEventListener("unhandledrejection", (e) => anota(e.reason?.message === "Sin hacer" ? "⏳ Sin hacer todavía" : "💥 Promesa rechazada sin catch:", e.reason, "(la pila, en la consola: F12)"));
  document.querySelector("#aviso-carga")?.remove();

  document.querySelector("#bloques").append(...BLOQUES.map((titulo, i) => el("a", { href: `../bloque${i + 1}/`, className: i + 1 === n ? "activo" : "", textContent: `${i + 1} · ${titulo}` })));

  const app = document.querySelector("#app");
  const conexiones = await seccionConexiones(montar);
  const anotadoAlMontar = registro.children.length;
  const lista = el("ul", { className: "ejemplos" });
  const ultimo = ejemplos.length ? textoDe(ejemplos.at(-1).codigo).replace(/^return (.*);$/m, "$1") : "";
  app.append(
    conexiones,
    el(
      "div",
      { className: "panel" },
      el("h2", { textContent: "▶ Tus funciones, en marcha" }),
      el("p", { textContent: `prueba.js ejecuta estos ejemplos con TU código, uno detrás de otro, cada vez que guardas. 👀 = ejemplo resuelto. docker compose run --rm web npm run comprobar ${n} prueba muchos casos más.` }),
      lista,
    ),
    predicciones ? seccionPredicciones(predicciones) : "",
    seccionProbar(ultimo),
    seccionDepurar(n, ficheros, nombres),
  );
  const guardado = Object.entries(localStorage);
  for (const ejemplo of ejemplos) await filaEjemplo(ejemplo, lista); // en orden: algunos comparten localStorage
  // Lo que guarden los ejemplos tampoco cuenta: localStorage vuelve a quedar como lo tenías
  localStorage.clear();
  for (const [clave, valor] of guardado) localStorage.setItem(clave, valor);
  // Lo que hayan anotado los ejemplos no cuenta: en el registro solo queda el montaje y lo que hagas tú
  while (registro.children.length > anotadoAlMontar) registro.firstElementChild.remove();
  document.body.dataset.listo = "si";
}
