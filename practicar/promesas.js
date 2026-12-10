function horasDe(id) {
    return pedirReparacion(id).then((rep) => rep.horas);
}

async function horasDe(id) {
    const rep = await pedirReparacion(id);
    return rep.horas;
}

const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const esperar2 = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const esperar3 = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const esperar4 = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const esperar5 = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const esperar6 = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

return buscarReparacion(id)
    .then((rep) => buscarMecanico(rep.mecanico))
    .then((mec) => mec.nombre)
    .catch(() => "sin mecánico")
    .finally(() => ocultarSpinner());