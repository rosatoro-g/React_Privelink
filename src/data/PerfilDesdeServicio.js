import portada from "../assets/img/servicio-evento.jpg";

export function perfilDesdeServicio(servicio) {
  return {
    id: servicio.perfilId,
    propietarioId: servicio.propietarioId,
    nombre: servicio.nombrePublicoColaborador || "Colaborador de PrivéLink",
    descripcion: servicio.descripcionPublicaColaborador,
    edad: servicio.edadPublicaColaborador,
    imagen: servicio.fotoPublicaColaborador || portada,
  };
}
