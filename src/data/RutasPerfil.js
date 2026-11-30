export function leerSesion() {
  try {
    return JSON.parse(localStorage.getItem("privelink_sesion") || "null");
  } catch {
    return null;
  }
}

export function rutaPerfil({ id, propietarioId, nombre }) {
  if (!propietarioId) return `/perfil/${encodeURIComponent(id)}`;
  const nombreUrl = nombre?.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60)
    .replace(/-$/, "") || "colaborador";
  return `/perfil/${nombreUrl}--${encodeURIComponent(propietarioId)}`;
}

export function propietarioDesdeRuta(id) {
  const separador = id.indexOf("--");
  return separador === -1 ? null : id.slice(separador + 2) || null;
}
