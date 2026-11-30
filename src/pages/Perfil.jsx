
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import Navbar from "../components/Navbar";
import TarjetaServicio from "../components/TarjetaServicio";

import perfiles from "../data/Perfiles";
import { perfilDesdeServicio } from "../data/PerfilDesdeServicio";

import {
  obtenerServiciosPorPerfil,
  eliminarServicio,
} from "../data/Servicios";

import "../styles/Perfil.css";

// OBTENER PERFILES LOCALES
function obtenerPerfilesLocales() {
  try {
    const datos = JSON.parse(
      localStorage.getItem(
        "privelink_perfiles_colaborador"
      ) || "[]"
    );

    return Array.isArray(datos) ? datos : [];
  } catch {
    return [];
  }
}

function Perfil() {
  const { id } = useParams();

  const perfilId = String(id);

  // BUSCAR PERFIL
  const perfilesLocales = obtenerPerfilesLocales();

  const perfilLocal = perfilesLocales.find(
    (perfilActual) =>
      String(perfilActual.id) === perfilId
  );

  const perfilDemo = perfiles.find(
    (perfilActual) =>
      String(perfilActual.id) === perfilId
  );

  // ESTADOS
  const [serviciosPerfil, setServiciosPerfil] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const serviciosDelPerfil = serviciosPerfil.filter(
    (servicio) => String(servicio.perfilId) === perfilId
  );
  const servicioDelPerfil = serviciosDelPerfil.find(
    (servicio) => servicio.nombrePublicoColaborador && servicio.fotoPublicaColaborador
  ) || serviciosDelPerfil.find(
    (servicio) => servicio.nombrePublicoColaborador
  ) || serviciosDelPerfil[0];
  const perfil = perfilLocal || perfilDemo ||
    (servicioDelPerfil && perfilDesdeServicio(servicioDelPerfil));

  // SESIÓN Y PERMISOS
  const rolUsuario =
    localStorage.getItem("rol_usuario") || "cliente";

  const perfilUsuarioId =
    localStorage.getItem("perfil_usuario_id");

  const perfilLocalPropio =
    perfilUsuarioId !== null &&
    String(perfilUsuarioId) === perfilId;
  let usuarioId;
  try {
    usuarioId = JSON.parse(localStorage.getItem("privelink_sesion") || "null")?.id;
  } catch {
    usuarioId = undefined;
  }
  const puedeAdministrarServicio = (servicio) =>
    rolUsuario === "colaborador" &&
    (servicio.propietarioId
      ? Boolean(usuarioId) && String(servicio.propietarioId) === String(usuarioId)
      : perfilLocalPropio);
  const esPropietaria = rolUsuario === "colaborador" &&
    (perfilLocalPropio || serviciosDelPerfil.some(puedeAdministrarServicio));

  // CARGAR SERVICIOS REALES DEL BACKEND
  useEffect(() => {
    let activo = true;

    async function cargarServicios() {
      try {
        setCargando(true);
        setError("");
        setServiciosPerfil([]);

        const servicios =
          await obtenerServiciosPorPerfil(perfilId);

        if (activo) {
          setServiciosPerfil(
            Array.isArray(servicios) ? servicios : []
          );
        }
      } catch (errorCarga) {
        console.error(
          "Error al cargar servicios:",
          errorCarga
        );

        if (activo) {
          setError(
            errorCarga.message ||
              "No fue posible cargar los servicios."
          );

          setServiciosPerfil([]);
        }
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    }

    cargarServicios();

    return () => {
      activo = false;
    };
  }, [perfilId]);

  // ELIMINAR SERVICIO: SOLO PROPIETARIA
  async function manejarEliminar(servicioId) {
    const servicio = serviciosPerfil.find((item) => String(item.id) === String(servicioId));
    if (!servicio || !puedeAdministrarServicio(servicio)) {
      return;
    }

    const confirmar = window.confirm(
      "¿Deseas eliminar este servicio?"
    );

    if (!confirmar) {
      return;
    }

    try {
      setError("");

      await eliminarServicio(servicioId);

      setServiciosPerfil((serviciosActuales) =>
        serviciosActuales.filter(
          (servicio) =>
            String(servicio.id) !== String(servicioId)
        )
      );
    } catch (errorEliminar) {
      console.error(
        "Error al eliminar servicio:",
        errorEliminar
      );

      setError(
        errorEliminar.message ||
          "No fue posible eliminar el servicio."
      );
    }
  }

  // PERFIL NO ENCONTRADO
  if (!perfil) {
    return (
      <>
        <Navbar />

        <main className="perfil-page">
          <div className="perfil-container">
            <section className="servicio-no-encontrado">
              <h2>{cargando ? "Cargando perfil…" : error || "Perfil no encontrado"}</h2>

              {!cargando && !error && (
                <p>El perfil que buscas no se encuentra disponible.</p>
              )}

              <Link to="/feed">
                Volver a explorar
              </Link>
            </section>
          </div>
        </main>
      </>
    );
  }

  // CALCULAR PRECIO DESDE LOS SERVICIOS REALES
  const precios = serviciosPerfil
    .map((servicio) => Number(servicio.precio))
    .filter(Number.isFinite);

  const precioPerfil =
    precios.length > 0
      ? Math.min(...precios)
      : null;

  // OBTENER CATEGORÍAS REALES
  const experiencias = [
    ...new Set(
      serviciosPerfil
        .map((servicio) => servicio.categoria)
        .filter(Boolean)
    ),
  ];

  return (
    <>
      <Navbar />

      <main className="perfil-page">
        <div className="perfil-container">
          <div className="perfil-layout">

            {/* INFORMACIÓN DEL PERFIL */}
            <aside className="perfil-sidebar">
              <section className="perfil-card">
                <div className="perfil-portada">
                  <div className="perfil-imagen-wrap">
                    <img
                      src={perfil.imagen}
                      alt={`Foto de ${perfil.nombre}`}
                      className="perfil-imagen"
                    />
                  </div>

                  <div className="perfil-portada-degradado"></div>

                  <div className="perfil-portada-etiqueta">
                    PRIVÉLINK
                  </div>
                </div>

                <div className="perfil-card-info">
                  <div className="perfil-identidad">
                    <p className="perfil-seccion-label">
                      {esPropietaria
                        ? "MI PERFIL"
                        : "PERFIL DESTACADO"}
                    </p>

                    <div className="perfil-titulo-fila">
                      <h1 className="perfil-nombre">
                        {perfil.nombre}

                        {perfil.edad
                          ? `, ${perfil.edad}`
                          : ""}
                      </h1>

                      {perfil.verificado && (
                        <span className="perfil-badge">
                          ✓ Verificado
                        </span>
                      )}
                    </div>

                    {perfil.ubicacion && (
                      <p className="perfil-ubicacion"><span>📍</span>{perfil.ubicacion}</p>
                    )}
                  </div>

                  <div className="perfil-separador"></div>

                  {perfil.descripcion && <div className="perfil-sobre-mi">
                    <span className="perfil-mini-label">
                      SOBRE MÍ
                    </span>

                    <p className="perfil-descripcion">
                      {perfil.descripcion}
                    </p>
                  </div>}

                  <div className="perfil-disponibilidad">
                    <span className="perfil-disponibilidad-punto"></span>

                    {perfil.disponibilidad ||
                      "Disponibilidad no informada"}
                  </div>

                  {/* CATEGORÍAS REALES */}
                  {experiencias.length > 0 && (
                    <div className="perfil-experiencias">
                      <span className="perfil-mini-label">
                        EXPERIENCIAS
                      </span>

                      <div className="perfil-tags">
                        {experiencias.map((experiencia) => (
                          <span
                            key={experiencia}
                            className="perfil-tag"
                          >
                            {experiencia}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="perfil-resumen">
                    <div className="perfil-resumen-item">
                      <span className="perfil-resumen-label">
                        Desde
                      </span>

                      <strong>
                        {cargando
                          ? "..."
                          : precioPerfil !== null
                          ? `$${precioPerfil.toLocaleString("es-CL")}`
                          : "Sin precio"}
                      </strong>
                    </div>

                    <div className="perfil-resumen-item">
                      <span className="perfil-resumen-label">
                        Servicios
                      </span>

                      <strong>
                        {cargando
                          ? "..."
                          : serviciosPerfil.length}
                      </strong>
                    </div>

                    <div className="perfil-resumen-item">
                      <span className="perfil-resumen-label">
                        Estado
                      </span>

                      <strong className="perfil-resumen-estado">
                        Activo
                      </strong>
                    </div>
                  </div>
                </div>
              </section>
            </aside>

            {/* SERVICIOS DEL COLABORADOR */}
            <section className="perfil-main">
              <div className="perfil-servicios-superior">
                <div>
                  <p className="perfil-seccion-label">
                    EXPERIENCIAS
                  </p>

                  <h2 className="perfil-servicios-titulo">
                    {esPropietaria
                      ? "Mis servicios"
                      : "Servicios disponibles"}
                  </h2>

                  <p className="perfil-servicios-descripcion">
                    {esPropietaria
                      ? "Administra las experiencias que tienes publicadas en tu perfil."
                      : "Descubre las experiencias disponibles, sus características, valores y ubicaciones."}
                  </p>
                </div>

                {/* SOLO COLABORADORA PROPIETARIA */}
                {esPropietaria && (
                  <Link
                    to={`/agregar-servicio?perfil=${perfil.id}`}
                    className="boton-agregar-servicio"
                  >
                    <span>+</span>
                    Agregar servicio
                  </Link>
                )}
              </div>

              {/* ERROR */}
              {error && (
                <div className="sin-servicios">
                  <p>{error}</p>
                </div>
              )}

              {/* CARGANDO */}
              {!error && cargando && (
                <div className="sin-servicios">
                  <p>Cargando servicios...</p>
                </div>
              )}

              {/* MOSTRAR SERVICIOS REALES */}
              {!error &&
                !cargando &&
                serviciosPerfil.length > 0 && (
                  <div className="perfil-servicios-grid">
                    {serviciosPerfil.map((servicio) => (
                      <TarjetaServicio
                        key={servicio.id}
                        servicio={servicio}
                        puedeEditar={puedeAdministrarServicio(servicio)}
                        puedeReservar={rolUsuario === "cliente"}
                        onEliminar={
                          puedeAdministrarServicio(servicio)
                            ? manejarEliminar
                            : undefined
                        }
                      />
                    ))}
                  </div>
                )}

              {/* SIN SERVICIOS */}
              {!error &&
                !cargando &&
                serviciosPerfil.length === 0 && (
                  <div className="sin-servicios">
                    <p>
                      {esPropietaria
                        ? "Todavía no tienes servicios publicados."
                        : "Este perfil todavía no tiene servicios disponibles."}
                    </p>
                  </div>
                )}
            </section>
          </div>
        </div>
      </main>
    </>
  );
}

export default Perfil;
