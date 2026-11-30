export function hoyEnChile() {
  const partes = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Santiago" })
    .formatToParts(new Date());
  const valores = Object.fromEntries(partes.map(({ type, value }) => [type, value]));
  return `${valores.year}-${valores.month.padStart(2, "0")}-${valores.day.padStart(2, "0")}`;
}

export function mostrarFecha(fecha) {
  return new Intl.DateTimeFormat("es-CL", { dateStyle: "medium", timeZone: "UTC" })
    .format(new Date(`${fecha}T00:00:00Z`));
}

export function proximaFecha(servicios) {
  const hoy = hoyEnChile();
  return servicios.reduce((primera, { proximaFechaDisponible: fecha }) =>
    fecha && fecha >= hoy && (!primera || fecha < primera) ? fecha : primera, null);
}

export function etiquetaDisponibilidad(fecha) {
  if (!fecha) return "Sin fechas disponibles";
  return fecha === hoyEnChile() ? "Disponible hoy" : `Disponible el ${mostrarFecha(fecha)}`;
}
