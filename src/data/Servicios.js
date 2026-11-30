import servicioEvento from "../assets/img/servicio-evento.jpg";
import servicioCena from "../assets/img/servicio-cena.jpg";
import servicioCine from "../assets/img/servicio-cine.jpg";
import servicioConcierto from "../assets/img/servicio-concierto.jpg";
import servicioBoda from "../assets/img/servicio-boda.jpg";

// =========================================================
// CONFIGURACIÓN API
// =========================================================

import { API_URL as API_BASE_URL } from "./apiUrl";
import { leerSesion } from "./RutasPerfil";

const API_URL = `${API_BASE_URL}/api/servicios`;

export async function solicitarApiReserva(servicioId, ruta = "", method = "GET") {
  const respuesta = await fetch(
    `${API_BASE_URL}/api/reservas/servicios/${encodeURIComponent(servicioId)}${ruta}`,
    { method, headers: obtenerHeaders() }
  );
  return procesarRespuesta(respuesta);
}

export async function obtenerReservasRecibidas() {
  const respuesta = await fetch(`${API_BASE_URL}/api/reservas/recibidas`, {
    headers: obtenerHeaders(),
  });
  return procesarRespuesta(respuesta);
}

// =========================================================
// IMÁGENES LOCALES
// =========================================================

const imagenes = {
  evento: servicioEvento,
  cena: servicioCena,
  cine: servicioCine,
  concierto: servicioConcierto,
  boda: servicioBoda,
};

// =========================================================
// OBTENER TOKEN
// =========================================================

function obtenerToken() {
  const token = localStorage.getItem("privelink_token");

  if (token) {
    return token;
  }

  const sesionGuardada =
    localStorage.getItem("privelink_sesion");

  if (!sesionGuardada) {
    return null;
  }

  try {
    const sesion =
      JSON.parse(sesionGuardada);

    return sesion.token || null;
  } catch {
    return null;
  }
}

// =========================================================
// HEADERS AUTORIZADOS
// =========================================================

function obtenerHeaders() {
  const token = obtenerToken();

  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };

  if (token) {
    headers.Authorization =
      `Bearer ${token}`;
  }

  return headers;
}

// =========================================================
// MANEJO DE RESPUESTAS
// =========================================================

async function procesarRespuesta(respuesta) {
  if (respuesta.status === 204) {
    return null;
  }

  let datos;

  try {
    datos = await respuesta.json();
  } catch {
    datos = null;
  }

  if (!respuesta.ok) {
    if (respuesta.status === 401) {
      throw new Error(
        "Tu sesión expiró o no es válida. Inicia sesión nuevamente."
      );
    }

    if (respuesta.status === 403) {
      throw new Error(
        datos?.mensaje ||
          "No tienes permisos para realizar esta acción."
      );
    }

    if (respuesta.status === 404) {
      throw new Error(
        datos?.mensaje ||
          "El servicio solicitado no existe."
      );
    }

    throw new Error(
      datos?.mensaje ||
        "Ocurrió un error al comunicarse con el servidor."
    );
  }

  return datos;
}

// =========================================================
// OBTENER TODOS LOS SERVICIOS
// =========================================================

export async function obtenerServicios() {
  const respuesta = await fetch(
    API_URL,
    {
      method: "GET",
      headers: obtenerHeaders(),
    }
  );

  const datos =
    await procesarRespuesta(respuesta);

  return Array.isArray(datos)
    ? datos
    : [];
}

// =========================================================
// OBTENER SERVICIOS POR PERFIL
// =========================================================

export async function obtenerServiciosPorPerfil(
  perfilId
) {
  const respuesta = await fetch(
    `${API_URL}?perfilId=${encodeURIComponent(
      String(perfilId)
    )}`,
    {
      method: "GET",
      headers: obtenerHeaders(),
    }
  );

  const datos =
    await procesarRespuesta(respuesta);

  return Array.isArray(datos)
    ? datos
    : [];
}

export async function obtenerServiciosPorPropietario(propietarioId) {
  const respuesta = await fetch(
    `${API_URL}?propietarioId=${encodeURIComponent(propietarioId)}`,
    { headers: obtenerHeaders() }
  );
  const datos = await procesarRespuesta(respuesta);
  return Array.isArray(datos) ? datos : [];
}

// =========================================================
// OBTENER SERVICIO POR ID
// =========================================================

export async function obtenerServicioPorId(id) {
  const respuesta = await fetch(
    `${API_URL}/${id}`,
    {
      method: "GET",
      headers: obtenerHeaders(),
    }
  );

  return await procesarRespuesta(
    respuesta
  );
}

// =========================================================
// OBTENER IMAGEN
// =========================================================

export function obtenerImagenServicio(
  nombreImagen
) {
  if (typeof nombreImagen === "string" && nombreImagen.startsWith("data:image/jpeg;base64,")) {
    return nombreImagen;
  }
  return (
    imagenes[nombreImagen] ||
    servicioEvento
  );
}

async function comprimirFoto(origen) {
  const imagen = new Image();
  imagen.src = origen;
  try {
    await imagen.decode();
  } catch {
    throw new Error("No se pudo abrir la foto. Elige otra imagen.");
  }
  const escala = Math.min(1, 480 / Math.max(imagen.naturalWidth, imagen.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(imagen.naturalWidth * escala));
  canvas.height = Math.max(1, Math.round(imagen.naturalHeight * escala));
  const contexto = canvas.getContext("2d");
  if (!contexto) throw new Error("No fue posible procesar la imagen.");
  contexto.drawImage(imagen, 0, 0, canvas.width, canvas.height);
  const foto = canvas.toDataURL("image/jpeg", 0.72);
  if (!foto.startsWith("data:image/jpeg;base64,") || foto.length > 200_000) {
    throw new Error("La imagen es demasiado grande. Elige otra foto.");
  }
  return foto;
}

async function prepararImagenServicio(imagen) {
  if (!(imagen instanceof File)) return imagen;
  if (!["image/jpeg", "image/png", "image/webp"].includes(imagen.type)) {
    throw new Error("Elige una foto JPG, PNG o WebP.");
  }
  const origen = URL.createObjectURL(imagen);
  try {
    return await comprimirFoto(origen);
  } finally {
    URL.revokeObjectURL(origen);
  }
}

// =========================================================
// CREAR SERVICIO
// =========================================================

async function obtenerDatosPublicosColaborador(servicio) {
  let perfil;
  try {
    const perfiles = JSON.parse(
      localStorage.getItem("privelink_perfiles_colaborador") || "[]"
    );
    const usuarioId = leerSesion()?.id;
    perfil = perfiles.find((item) => usuarioId
      ? String(item.usuarioId) === String(usuarioId)
      : String(item.id) === String(servicio.perfilId));
  } catch {
    perfil = undefined;
  }

  const datos = {
    nombrePublicoColaborador: (
      servicio.nombrePublicoColaborador?.trim() || perfil?.nombre?.trim()
    )?.slice(0, 100),
    descripcionPublicaColaborador: (
      servicio.descripcionPublicaColaborador?.trim() || perfil?.descripcion?.trim()
    )?.slice(0, 500),
  };
  const edad = Number(servicio.edadPublicaColaborador || perfil?.edad);
  if (Number.isInteger(edad) && edad >= 18 && edad <= 120) datos.edadPublicaColaborador = edad;
  if (servicio.fotoPublicaColaborador instanceof File) {
    datos.fotoPublicaColaborador = await prepararImagenServicio(servicio.fotoPublicaColaborador);
    return datos;
  }
  if (servicio.tieneFotoPublicaColaborador || !perfil?.imagen?.startsWith("data:image/")) {
    return datos;
  }

  try {
    datos.fotoPublicaColaborador = await comprimirFoto(perfil.imagen);
  } catch {
    return datos;
  }
  return datos;
}

export async function crearServicio(
  nuevoServicio
) {
  const servicio = {
    ...(await obtenerDatosPublicosColaborador(nuevoServicio)),
    perfilId: String(
      nuevoServicio.perfilId
    ),
    nombre:
      nuevoServicio.nombre.trim(),
    categoria:
      nuevoServicio.categoria,
    descripcion:
      nuevoServicio.descripcion.trim(),
    precio: Number(
      nuevoServicio.precio
    ),
    ubicacion:
      nuevoServicio.ubicacion.trim(),
    imagen: await prepararImagenServicio(nuevoServicio.imagen),
  };

  const respuesta = await fetch(
    API_URL,
    {
      method: "POST",
      headers: obtenerHeaders(),
      body: JSON.stringify(servicio),
    }
  );

  return await procesarRespuesta(
    respuesta
  );
}

// =========================================================
// ACTUALIZAR SERVICIO
// =========================================================

export async function actualizarServicio(
  id,
  datosActualizados
) {
  const servicio = {
    ...(await obtenerDatosPublicosColaborador(datosActualizados)),
    perfilId: String(
      datosActualizados.perfilId
    ),
    nombre:
      datosActualizados.nombre.trim(),
    categoria:
      datosActualizados.categoria,
    descripcion:
      datosActualizados.descripcion.trim(),
    precio: Number(
      datosActualizados.precio
    ),
    ubicacion:
      datosActualizados.ubicacion.trim(),
    imagen: await prepararImagenServicio(datosActualizados.imagen),
  };

  const respuesta = await fetch(
    `${API_URL}/${id}`,
    {
      method: "PUT",
      headers: obtenerHeaders(),
      body: JSON.stringify(servicio),
    }
  );

  return await procesarRespuesta(
    respuesta
  );
}

// =========================================================
// ELIMINAR SERVICIO
// =========================================================

export async function eliminarServicio(id) {
  const respuesta = await fetch(
    `${API_URL}/${id}`,
    {
      method: "DELETE",
      headers: obtenerHeaders(),
    }
  );

  return await procesarRespuesta(
    respuesta
  );
}
