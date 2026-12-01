function horasDe(id) {
    return pedirReparacion(id).then((rep) => rep.horas);
}

async function horasDe(id) {
    const rep = await pedirReparacion(id);
    return rep.horas;
}