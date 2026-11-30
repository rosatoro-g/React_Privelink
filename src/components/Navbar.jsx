
import {
  Link,
  useLocation,
} from "react-router-dom";
import { leerSesion, propietarioDesdeRuta, rutaPerfil } from "../data/RutasPerfil";
import { useEffect, useState } from "react";
import { obtenerReservasRecibidas } from "../data/Servicios";

function Navbar() {
  const location = useLocation();

  const rolUsuario =
    localStorage.getItem("rol_usuario") || "cliente";

  const sesion = leerSesion();
  const esColaborador = rolUsuario === "colaborador" && Boolean(sesion?.id);
  const [pendientes, setPendientes] = useState(0);

  useEffect(() => {
    if (!esColaborador) return undefined;
    let activo = true;
    async function actualizarPendientes() {
      try {
        const reservas = await obtenerReservasRecibidas();
        if (activo) setPendientes(reservas.filter((reserva) => reserva.estado === "PENDIENTE").length);
      } catch {
        // El panel permite volver a intentar si falla la consulta.
      }
    }
    void actualizarPendientes();
    const intervalo = window.setInterval(actualizarPendientes, 30_000);
    window.addEventListener("focus", actualizarPendientes);
    window.addEventListener("reservas:actualizar", actualizarPendientes);
    return () => {
      activo = false;
      window.clearInterval(intervalo);
      window.removeEventListener("focus", actualizarPendientes);
      window.removeEventListener("reservas:actualizar", actualizarPendientes);
    };
  }, [esColaborador]);

  const rutaMiPerfil = esColaborador
    ? rutaPerfil({ propietarioId: sesion.id, nombre: sesion.apodoPublico })
    : null;

  // ELIMINAR LOS DATOS DE LA SESIÓN
  const cerrarSesion = () => {
    localStorage.removeItem("rol_usuario");
    localStorage.removeItem("perfil_usuario_id");
    localStorage.removeItem("privelink_token");
    localStorage.removeItem("privelink_sesion");
  };

  return (
    <nav className="navbar-privelink">
      <div className="container navbar-contenido">

        <div className="navbar-links">

          <Link
            to="/feed"
            className={`navbar-link ${
              location.pathname === "/feed"
                ? "navbar-link-activo"
                : ""
            }`}
          >
            Explorar
          </Link>

          {esColaborador && (
            <Link
              to={rutaMiPerfil}
              className={`navbar-link ${
                propietarioDesdeRuta(location.pathname) === String(sesion.id)
                  ? "navbar-link-activo"
                  : ""
              }`}
            >
              Mi perfil
            </Link>
          )}
          {esColaborador && (
            <Link to="/reservas" className={`navbar-link ${location.pathname === "/reservas" ? "navbar-link-activo" : ""}`}>
              Reservas{pendientes > 0 ? ` (${pendientes})` : ""}
            </Link>
          )}

          {rolUsuario === "administrador" && (
            <Link
              to="/admin"
              className={`navbar-link ${
                location.pathname === "/admin"
                  ? "navbar-link-activo"
                  : ""
              }`}
            >
              Administración
            </Link>
          )}

        </div>

        <Link
          to="/"
          className="navbar-cerrar"
          onClick={cerrarSesion}
        >
          Cerrar sesión
        </Link>

      </div>
    </nav>
  );
}

export default Navbar;
