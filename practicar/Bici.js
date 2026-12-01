class Bici {
    #talla;
    constructor(talla) {
        this.talla = talla;
    }
    get talla() {return this.#talla;}
    set talla(v) {
        if (typeof v !== "number") throw new TypeError("La talla debe ser numero");
        if (v < 40 || v > 64) throw new RangeError("La talla está fuera de rango");
        this.#talla = v;
    }
}