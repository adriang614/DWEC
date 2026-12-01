class Pedido {
    static #contador = 0;
    constrtuctor(cliente, {id} = {}) {
        if (typeof cliente !== "string") throw new TypeError("Cliente");
        if (id !== undefined) {
            this.id = id;
            Pedido.#contador = Math.max(Pedido.#contador, id);
        } else {
            this.id = ++Pedido.#contador;
        }
        this.cliente = cliente;
    }
}