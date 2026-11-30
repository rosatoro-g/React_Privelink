import portada from "../assets/img/servicio-evento.jpg";

export function perfilDesdeServicio(servicio) {
  return {
    id: servicio.perfilId,
    nombre: servicio.nombrePublicoColaborador || "Colaborador de PrivéLink",
    ubicacion: servicio.ubicacion,
    descripcion: servicio.descripcion,
    imagen: servicio.fotoPublicaColaborador || portada,
    disponibilidad: "Disponibilidad no informada",
  };
}
