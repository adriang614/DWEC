const r = {cliente: "Pepe", bici: "BH"};

const lista = document.querySelector("#lista");

const tarjeta = document.createElement("li");

const nombre = document.createElement("h3");
nombre.textContent = r.cliente;

const bici = document.createElement("p");
bici.textContent = r.bici;

terjeta.append(nombre, bici);
lista.append(tarjeta);

lista.replaceChildren()