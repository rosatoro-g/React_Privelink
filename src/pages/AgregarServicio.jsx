import ImagenServicio from "../components/ImagenServicio";
import DatosPublicosColaborador from "../components/DatosPublicosColaborador";
import { useState } from "react";

import {
  Link,
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import Navbar from "../components/Navbar";
import perfiles from "../data/Perfiles";
import { leerSesion, rutaPerfil } from "../data/RutasPerfil";

import {
  crearServicio,
} from "../data/Servicios";

import "../styles/Servicio.css";

// =========================================================
// OBTENER PERFILES CREADOS POR COLABORADORES
// =========================================================

function obtenerPerfilesLocales() {
  try {
    return JSON.parse(
      localStorage.getItem(
        "privelink_perfiles_colaborador"
      ) || "[]"
    );
  } catch {
    return [];
  }
}

// =========================================================
// COMPONENTE
// =========================================================

function AgregarServicio() {
  const navigate =
    useNavigate();

  const [searchParams] =
    useSearchParams();

  const sesion = leerSesion();
  const perfilId = sesion?.id || searchParams.get("perfil") || "";

  // =====================================================
  // BUSCAR PERFIL
  // =====================================================

  const perfilesLocales =
    obtenerPerfilesLocales();

  const perfilLocal =
    perfilesLocales.find(
      (perfilActual) => sesion?.id
        ? String(perfilActual.usuarioId) === String(sesion.id)
        : String(perfilActual.id) === perfilId
    );

  const perfilDemo =
    perfiles.find(
      (perfilActual) => !sesion?.id && String(perfilActual.id) === perfilId
    );

  const perfil =
    perfilLocal ||
    perfilDemo ||
    (sesion?.id && { nombre: sesion.nombre || "Mi perfil" });
  const enlacePerfil = rutaPerfil({
    id: perfilId,
    propietarioId: sesion?.id,
    nombre: perfilLocal?.nombre || sesion?.apodoPublico,
  });

  // =====================================================
  // FORMULARIO
  // =====================================================

  const [
    formulario,
    setFormulario,
  ] = useState({
    nombre: "",
    categoria: "",
    descripcion: "",
    precio: "",
    ubicacion:
      perfil?.ubicacion || "",
    imagen: "evento",
    nombrePublicoColaborador: perfilLocal?.nombre || sesion?.apodoPublico || "",
    descripcionPublicaColaborador: perfilLocal?.descripcion || "",
    edadPublicaColaborador: perfilLocal?.edad ?? "",
  });

  const [
    error,
    setError,
  ] = useState("");

  const [
    guardando,
    setGuardando,
  ] = useState(false);

  // =====================================================
  // CAMBIAR CAMPO
  // =====================================================

  function manejarCambio(evento) {
    const {
      name,
      value,
    } = evento.target;
    const nuevoValor = evento.target.type === "file" ? evento.target.files[0] : value;

    setFormulario(
      (anterior) => ({
        ...anterior,
        [name]: nuevoValor,
      })
    );

    setError("");
  }

  // =====================================================
  // GUARDAR SERVICIO
  // =====================================================

  async function manejarSubmit(
    evento
  ) {
    evento.preventDefault();

    setError("");

    if (
      !formulario.nombre.trim() ||
      !formulario.categoria ||
      !formulario.descripcion.trim() ||
      !formulario.precio ||
      !formulario.ubicacion.trim()
    ) {
      setError(
        "Completa todos los campos obligatorios."
      );

      return;
    }

    if (
      Number(
        formulario.precio
      ) <= 0
    ) {
      setError(
        "El precio debe ser mayor a $0."
      );

      return;
    }

    try {
      setGuardando(true);

      await crearServicio({
        ...formulario,
        perfilId,
      });

      navigate(
        rutaPerfil({
          id: perfilId,
          propietarioId: sesion?.id,
          nombre: formulario.nombrePublicoColaborador || sesion?.apodoPublico,
        }),
        {
          replace: true,
        }
      );

    } catch (errorCrear) {
      console.error(
        "Error al crear servicio:",
        errorCrear
      );

      setError(
        errorCrear.message ||
          "No fue posible publicar el servicio."
      );

    } finally {
      setGuardando(false);
    }
  }

  // =====================================================
  // PERFIL NO ENCONTRADO
  // =====================================================

  if (!perfil) {
    return (
      <>
        <Navbar />

        <main className="servicio-no-encontrado">

          <h2>
            Perfil no encontrado
          </h2>

          <Link to="/feed">
            Volver al feed
          </Link>

        </main>
      </>
    );
  }

  // =====================================================
  // INTERFAZ
  // =====================================================

  return (
    <>
      <Navbar />

      <main className="agregar-servicio">

        <section className="agregar-servicio-contenedor">

          <div className="agregar-servicio-titulo">

            <p className="servicio-etiqueta">
              NUEVO SERVICIO
            </p>

            <h1>
              Publicar experiencia
            </h1>

            <p>
              Agrega un nuevo servicio
              al perfil de{" "}
              <strong>
                {perfil.nombre}
              </strong>
              .
            </p>

          </div>

          <form
            className="formulario-servicio"
            onSubmit={
              manejarSubmit
            }
          >

            {error && (
              <p className="mensaje-error">
                {error}
              </p>
            )}

            {/* NOMBRE */}

            <div className="campo-formulario">

              <label htmlFor="nombre">
                Nombre del servicio
              </label>

              <input
                id="nombre"
                name="nombre"
                type="text"
                value={
                  formulario.nombre
                }
                onChange={
                  manejarCambio
                }
                placeholder="Ej: Cena y compañía"
                disabled={
                  guardando
                }
                required
              />

            </div>

            {/* CATEGORÍA */}

            <div className="campo-formulario">

              <label htmlFor="categoria">
                Categoría
              </label>

              <select
                id="categoria"
                name="categoria"
                value={
                  formulario.categoria
                }
                onChange={
                  manejarCambio
                }
                disabled={
                  guardando
                }
                required
              >

                <option value="">
                  Selecciona una categoría
                </option>

                <option value="Acompañamiento">
                  Acompañamiento
                </option>

                <option value="Eventos">
                  Eventos
                </option>

                <option value="Cena">
                  Cena
                </option>

                <option value="Compañía">
                  Compañía
                </option>

                <option value="Experiencias">
                  Experiencias
                </option>

              </select>

            </div>

            {/* DESCRIPCIÓN */}

            <div className="campo-formulario campo-completo">

              <label htmlFor="descripcion">
                Descripción
              </label>

              <textarea
                id="descripcion"
                name="descripcion"
                value={
                  formulario.descripcion
                }
                onChange={
                  manejarCambio
                }
                placeholder="Describe brevemente la experiencia..."
                rows="5"
                disabled={
                  guardando
                }
                required
              />

            </div>

            {/* PRECIO */}

            <div className="campo-formulario">

              <label htmlFor="precio">
                Precio
              </label>

              <input
                id="precio"
                name="precio"
                type="number"
                min="1"
                value={
                  formulario.precio
                }
                onChange={
                  manejarCambio
                }
                placeholder="40000"
                disabled={
                  guardando
                }
                required
              />

            </div>

            {/* UBICACIÓN */}

            <div className="campo-formulario">

              <label htmlFor="ubicacion">
                Ubicación
              </label>

              <input
                id="ubicacion"
                name="ubicacion"
                type="text"
                value={
                  formulario.ubicacion
                }
                onChange={
                  manejarCambio
                }
                placeholder="Valdivia"
                disabled={
                  guardando
                }
                required
              />

            </div>

            {/* IMAGEN */}

            <ImagenServicio
              imagen={formulario.imagen}
              onChange={(imagen) => setFormulario((anterior) => ({ ...anterior, imagen }))}
              disabled={guardando}
            />
            <DatosPublicosColaborador
              nombre={formulario.nombrePublicoColaborador}
              descripcion={formulario.descripcionPublicaColaborador}
              edad={formulario.edadPublicaColaborador}
              onChange={manejarCambio}
              disabled={guardando}
            />

            {/* ACCIONES */}

            <div className="acciones-formulario">

              <Link
                to={enlacePerfil}
                className="boton-cancelar"
              >
                Cancelar
              </Link>

              <button
                type="submit"
                className="boton-guardar"
                disabled={
                  guardando
                }
              >
                {guardando
                  ? "Publicando..."
                  : "Publicar servicio"}
              </button>

            </div>

          </form>

        </section>

      </main>
    </>
  );
}

export default AgregarServicio;
