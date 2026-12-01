class Mecanico {
    contructor(nombre, max =2) {
        if (typeof nombre !== "string" || nombre.trim() == "") throw new TypeError("Necesita nombre valido");
        if (typeof max !== "number") throw new TypeError("El máximo debe ser numero");
        if (!Number.isInteger(max)|| max < 1)throw new RangeError("EL rango del máximo no es válido");
        this.nombre = nombre.trim();
        this.max = max;
    }
}