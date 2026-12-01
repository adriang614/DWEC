boton.addEventListener("click", alPulsar);

boton.addEventListener("click", (e) => {
    console.log("pulsado");
})

lista.addEventListener("click", (e) => {
  const boton = e.target.closest("[data-accion]");
  console.log(boton.dataset.accion);   // "terminar" en los dos casos
});



lista.addEventListener("click", (e) => {
  const boton = e.target.closest("[data-accion]");            // 1. ¿qué botón?
  if (!boton) return;                                         // 2. si no hay botón, salir
  const id = Number(boton.closest("[data-id]").dataset.id);   // 3. ¿qué reparación? (número)
  const accion = boton.dataset.accion;                        // 4. ¿qué acción? ("terminar")
  console.log(accion, id);                                    // prueba: "terminar" 7
});