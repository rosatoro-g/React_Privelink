
import { useEffect, useState } from "react";

import perfiles from "../data/Perfiles";
import { obtenerServicios } from "../data/Servicios";
import { perfilDesdeServicio } from "../data/PerfilDesdeServicio";
import { etiquetaDisponibilidad, hoyEnChile, proximaFecha } from "../data/FechasReserva";

import TarjetaPerfil from "../components/TarjetaPerfil";
import Navbar from "../components/Navbar";

import "../styles/Feed.css";

// OBTENER PERFILES REGISTRADOS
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

function Feed() {
  const [busqueda, setBusqueda] = useState("");
  const [ubicacion, setUbicacion] = useState("");
  const [servicio, setServicio] = useState("");
  const [rangoPrecio, setRangoPrecio] = useState("");
  const [disponibilidad, setDisponibilidad] = useState("");
  const [precioAbierto, setPrecioAbierto] = useState(false);

  // ESTADOS PARA LOS SERVICIOS DEL BACKEND
  const [serviciosBackend, setServiciosBackend] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  // CARGAR SERVICIOS REALES
  useEffect(() => {
    let activo = true;

    async function cargarServicios() {
      try {
        setCargando(true);
        setError("");

        const datos = await obtenerServicios();

        if (activo) {
          setServiciosBackend(datos);
        }
      } catch (errorCarga) {
        if (activo) {
          setError(
            errorCarga.message ||
              "No fue posible cargar los servicios."
          );

          setServiciosBackend([]);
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
  }, []);

  // COMBINAR PERFILES EXISTENTES Y REGISTRADOS
  const perfilesCombinados = Array.from(
    new Map(
      [
        ...serviciosBackend
          .filter((servicio) => servicio.perfilId && !servicio.nombrePublicoColaborador)
          .map(perfilDesdeServicio),
        ...serviciosBackend
          .filter((servicio) => servicio.perfilId && servicio.nombrePublicoColaborador && !servicio.fotoPublicaColaborador)
          .map(perfilDesdeServicio),
        ...serviciosBackend
          .filter((servicio) => servicio.perfilId && servicio.nombrePublicoColaborador && servicio.fotoPublicaColaborador)
          .map(perfilDesdeServicio),
        ...perfiles,
        ...obtenerPerfilesLocales(),
      ].map(
        (perfil) => [perfil.propietarioId ? `propietario:${perfil.propietarioId}` : String(perfil.id), perfil]
      )
    ).values()
  );

  // RELACIONAR CADA PERFIL CON SUS SERVICIOS REALES
  const perfilesActualizados = perfilesCombinados
    .map((perfil) => {
      const serviciosPerfil = serviciosBackend.filter(
        (item) => perfil.propietarioId
          ? String(item.propietarioId) === String(perfil.propietarioId)
          : !item.propietarioId && String(item.perfilId) === String(perfil.id)
      );

      const categorias = [
        ...new Set(
          serviciosPerfil
            .map((item) => item.categoria)
            .filter(Boolean)
        ),
      ];

      return {
        ...perfil,
        servicios: categorias,
        serviciosReales: serviciosPerfil,
      };
    })
    .filter(
      (perfil) => perfil.serviciosReales.length > 0
    );

  // UBICACIONES DISPONIBLES
  const ubicaciones = [
    ...new Set(
      perfilesActualizados.flatMap((perfil) =>
        perfil.serviciosReales
          .map((item) => item.ubicacion)
          .filter(Boolean)
      )
    ),
  ].sort();

  // CATEGORÍAS DISPONIBLES
  const categorias = [
    ...new Set(
      perfilesActualizados.flatMap(
        (perfil) => perfil.servicios
      )
    ),
  ].sort();

  // VALIDAR RANGO DE PRECIO
  const coincideRangoPrecio = (precio) => {
    const valor = Number(precio);

    if (rangoPrecio === "hasta-40000") {
      return valor <= 40000;
    }

    if (rangoPrecio === "40001-45000") {
      return valor > 40000 && valor <= 45000;
    }

    if (rangoPrecio === "45001-60000") {
      return valor > 45000 && valor <= 60000;
    }

    if (rangoPrecio === "mas-60000") {
      return valor > 60000;
    }

    return true;
  };

  // FILTRAR PERFILES Y SERVICIOS
  const hoy = hoyEnChile();
  const ultimoDia = new Date(Date.parse(hoy) + 6 * 86_400_000).toISOString().slice(0, 10);
  const perfilesFiltrados = perfilesActualizados
    .map((perfil) => {
      const textoBusqueda = busqueda
        .trim()
        .toLowerCase();

      const coincidePerfil =
        String(perfil.nombre || "")
          .toLowerCase()
          .includes(textoBusqueda) ||
        String(perfil.descripcion || "")
          .toLowerCase()
          .includes(textoBusqueda);

      const serviciosFiltrados =
        perfil.serviciosReales.filter((item) => {
          const coincideBusqueda =
            coincidePerfil ||
            String(item.nombre || "")
              .toLowerCase()
              .includes(textoBusqueda) ||
            String(item.descripcion || "")
              .toLowerCase()
              .includes(textoBusqueda) ||
            String(item.categoria || "")
              .toLowerCase()
              .includes(textoBusqueda);

          const coincideUbicacion =
            ubicacion === "" ||
            item.ubicacion === ubicacion;

          const coincideServicio =
            servicio === "" ||
            item.categoria === servicio;

          const coincidePrecio =
            coincideRangoPrecio(item.precio);
          const fechaDisponible = item.proximaFechaDisponible;
          const coincideDisponibilidad = !disponibilidad || (
            fechaDisponible && fechaDisponible >= hoy &&
            fechaDisponible <= (disponibilidad === "hoy" ? hoy : ultimoDia)
          );

          return (
            coincideBusqueda &&
            coincideUbicacion &&
            coincideServicio &&
            coincidePrecio &&
            coincideDisponibilidad
          );
        });

      if (serviciosFiltrados.length === 0) {
        return null;
      }

      const edad = perfil.edad ?? perfil.serviciosReales.find((item) => item.edadPublicaColaborador)
        ?.edadPublicaColaborador;
      return { ...perfil, edad, disponibilidad: etiquetaDisponibilidad(proximaFecha(serviciosFiltrados)) };
    })
    .filter(Boolean);

  const limpiarFiltros = () => {
    setBusqueda("");
    setUbicacion("");
    setServicio("");
    setRangoPrecio("");
    setDisponibilidad("");
    setPrecioAbierto(false);
  };

  const seleccionarPrecio = (valor) => {
    setRangoPrecio(valor);
    setPrecioAbierto(false);
  };

  const opcionesPrecio = [
    { valor: "", texto: "Todos los precios" },
    { valor: "hasta-40000", texto: "Hasta $40.000" },
    {
      valor: "40001-45000",
      texto: "$40.001 a $45.000",
    },
    {
      valor: "45001-60000",
      texto: "$45.001 a $60.000",
    },
    {
      valor: "mas-60000",
      texto: "Más de $60.000",
    },
  ];

  const obtenerTextoPrecio = () => {
    return (
      opcionesPrecio.find(
        (opcion) => opcion.valor === rangoPrecio
      )?.texto || "Todos los precios"
    );
  };

  return (
    <>
      <Navbar />

      <main className="feed">
        <div className="feed-luz feed-luz-uno"></div>
        <div className="feed-luz feed-luz-dos"></div>
        <div className="feed-luz feed-luz-tres"></div>

        <section className="feed-hero container">
          <div className="feed-hero-contenido">
            <span className="feed-eyebrow">
              EXPERIENCIAS PRIVÉLINK
            </span>

            <h1>
              Encuentra la conexión ideal para cada ocasión
            </h1>

            <p>
              Explora perfiles cuidadosamente presentados y
              encuentra experiencias según ubicación,
              disponibilidad, intereses y presupuesto.
            </p>

            <div className="feed-hero-detalles d-flex flex-wrap justify-content-center gap-3">
              <span>Perfiles verificados</span>
              <span>Experiencias personalizadas</span>
              <span>Privacidad y discreción</span>
            </div>
          </div>
        </section>

        <section className="container feed-contenido">
          <div className="feed-filtros card border-0 shadow-sm">
            <div className="card-body p-4 p-lg-5">
              <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-center gap-3 mb-4">
                <div>
                  <span className="feed-seccion-etiqueta">
                    FILTRA TU EXPERIENCIA
                  </span>

                  <h2 className="feed-filtros-titulo">
                    Encuentra lo que buscas
                  </h2>
                </div>

                <button
                  type="button"
                  className="btn btn-sm boton-limpiar"
                  onClick={limpiarFiltros}
                >
                  Limpiar filtros
                </button>
              </div>

              <div className="row g-3">

                {/* BUSCADOR */}
                <div className="col-12">
                  <label
                    htmlFor="busqueda"
                    className="form-label feed-label"
                  >
                    Buscar
                  </label>

                  <input
                    id="busqueda"
                    type="text"
                    className="form-control feed-control"
                    placeholder="Nombre, interés o descripción..."
                    value={busqueda}
                    onChange={(evento) =>
                      setBusqueda(evento.target.value)
                    }
                  />
                </div>

                {/* UBICACIÓN */}
                <div className="col-12 col-md-6 col-xl">
                  <label
                    htmlFor="ubicacion"
                    className="form-label feed-label"
                  >
                    Ubicación
                  </label>

                  <select
                    id="ubicacion"
                    className="form-select feed-control"
                    value={ubicacion}
                    onChange={(evento) =>
                      setUbicacion(evento.target.value)
                    }
                  >
                    <option value="">
                      Todas las ubicaciones
                    </option>

                    {ubicaciones.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                {/* SERVICIO */}
                <div className="col-12 col-md-6 col-xl">
                  <label
                    htmlFor="servicio"
                    className="form-label feed-label"
                  >
                    Servicio
                  </label>

                  <select
                    id="servicio"
                    className="form-select feed-control"
                    value={servicio}
                    onChange={(evento) =>
                      setServicio(evento.target.value)
                    }
                  >
                    <option value="">
                      Todos los servicios
                    </option>

                    {categorias.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                {/* DISPONIBILIDAD */}
                <div className="col-12 col-md-6 col-xl">
                  <label
                    htmlFor="disponibilidad"
                    className="form-label feed-label"
                  >
                    Disponibilidad
                  </label>

                  <select
                    id="disponibilidad"
                    className="form-select feed-control"
                    value={disponibilidad}
                    onChange={(evento) =>
                      setDisponibilidad(evento.target.value)
                    }
                  >
                    <option value="">
                      Toda disponibilidad
                    </option>

                    <option value="hoy">
                      Disponible hoy
                    </option>

                    <option value="semana">
                      Próximos 7 días
                    </option>
                  </select>
                </div>

                {/* PRECIO */}
                <div className="col-12 col-md-6 col-xl">
                  <span className="form-label feed-label">
                    Precio
                  </span>

                  <div className="precio-dropdown">
                    <button
                      type="button"
                      className={`precio-dropdown-boton ${
                        precioAbierto
                          ? "precio-dropdown-boton-abierto"
                          : ""
                      }`}
                      onClick={() =>
                        setPrecioAbierto(!precioAbierto)
                      }
                      aria-expanded={precioAbierto}
                    >
                      <span>{obtenerTextoPrecio()}</span>

                      <span
                        className={`precio-dropdown-flecha ${
                          precioAbierto
                            ? "precio-dropdown-flecha-abierta"
                            : ""
                        }`}
                      >
                        ▾
                      </span>
                    </button>

                    {precioAbierto && (
                      <div className="precio-dropdown-menu">
                        {opcionesPrecio.map((opcion) => (
                          <label
                            key={opcion.valor}
                            className="precio-radio"
                          >
                            <input
                              type="radio"
                              name="rango-precio"
                              value={opcion.valor}
                              checked={
                                rangoPrecio === opcion.valor
                              }
                              onChange={() =>
                                seleccionarPrecio(
                                  opcion.valor
                                )
                              }
                            />

                            <span>{opcion.texto}</span>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* PERFILES DISPONIBLES */}
          <section className="feed-perfiles">
            <div className="feed-perfiles-encabezado d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3">
              <div>
                <span className="feed-seccion-etiqueta">
                  DESCUBRE
                </span>

                <h2>Perfiles disponibles</h2>

                <p>
                  {cargando
                    ? "Cargando perfiles..."
                    : `${perfilesFiltrados.length} ${
                        perfilesFiltrados.length === 1
                          ? "perfil encontrado"
                          : "perfiles encontrados"
                      }`}
                </p>
              </div>
            </div>

            {/* ERROR DE CONEXIÓN */}
            {error && (
              <div className="alert alert-danger" role="alert">
                {error}
              </div>
            )}

            {/* CARGANDO */}
            {!error && cargando && (
              <div className="sin-resultados card border-0 shadow-sm">
                <div className="card-body p-5 text-center">
                  <p>Cargando servicios disponibles...</p>
                </div>
              </div>
            )}

            {/* MOSTRAR PERFILES */}
            {!error &&
              !cargando &&
              perfilesFiltrados.length > 0 && (
                <div className="row g-4">
                  {perfilesFiltrados.map((perfil) => (
                    <div
                      key={perfil.propietarioId || perfil.id}
                      className="col-12 col-md-6 col-lg-4"
                    >
                      <TarjetaPerfil perfil={perfil} />
                    </div>
                  ))}
                </div>
              )}

            {/* SIN RESULTADOS */}
            {!error &&
              !cargando &&
              perfilesFiltrados.length === 0 && (
                <div className="sin-resultados card border-0 shadow-sm">
                  <div className="card-body p-5 text-center">
                    <span className="sin-resultados-icono">
                      ✦
                    </span>

                    <h3>
                      {perfilesActualizados.length === 0
                        ? "No hay perfiles con servicios disponibles"
                        : "No encontramos coincidencias"}
                    </h3>

                    <p>
                      {perfilesActualizados.length === 0
                        ? "Todavía no hay servicios asociados a los perfiles disponibles."
                        : "Prueba modificando alguno de los filtros seleccionados."}
                    </p>

                    <button
                      type="button"
                      className="btn boton-limpiar-vacio"
                      onClick={limpiarFiltros}
                    >
                      Limpiar filtros
                    </button>
                  </div>
                </div>
              )}
          </section>
        </section>
      </main>
    </>
  );
}

export default Feed;
