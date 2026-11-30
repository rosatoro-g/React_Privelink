
import {
  Link,
  useLocation,
} from "react-router-dom";
import { leerSesion, propietarioDesdeRuta, rutaPerfil } from "../data/RutasPerfil";

function Navbar() {
  const location = useLocation();

  const rolUsuario =
    localStorage.getItem("rol_usuario") || "cliente";

  const sesion = leerSesion();
  const esColaborador = rolUsuario === "colaborador" && Boolean(sesion?.id);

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
