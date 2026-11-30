import portada from "../assets/img/servicio-evento.jpg";

export function perfilDesdeServicio(servicio) {
  return {
    id: servicio.perfilId,
    nombre: servicio.nombrePublicoColaborador || "Colaborador de PrivéLink",
    descripcion: servicio.descripcionPublicaColaborador,
    imagen: servicio.fotoPublicaColaborador || portada,
    disponibilidad: "Disponibilidad no informada",
  };
}
