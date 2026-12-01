class Envio {
    #peso;
    constructor(peso) {this.peso = peso;}
    get precio() {return this.#peso * 2;}
}
class EnvioExpress extends Envio {
    get precio() {return super.precio + 5;}
}