class Reparacion {
    static #ultimoId = 0;
    #horas;

    constructor(cliente, horas) {
        if (typeof cliente !== "string" || cliente.trim() === "") throw new TypeError("Cliente");
        this.horas = horas;
        this.id = ++Reparacion.#ultimoId;
        this.cliente = cliente.trim();
    }
    get horas() {return this.#horas}
    set horas(v) {
        if (typeof v !== "number") throw new TypeError("Horas: número");
        if (v <= 0) throw new RangeError("Horas > 0");
        this.horas = v;
    }

    get total() {return }
}