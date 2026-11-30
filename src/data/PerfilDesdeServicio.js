import portada from "../assets/img/servicio-evento.jpg";

export function perfilDesdeServicio(servicio) {
  return {
    id: servicio.perfilId,
    nombre: "Colaborador de PrivéLink",
    ubicacion: servicio.ubicacion,
    descripcion: servicio.descripcion,
    imagen: portada,
    disponibilidad: "Disponibilidad no informada",
  };
}
