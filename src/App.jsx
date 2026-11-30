
import {
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Home from "./pages/Home";
import Feed from "./pages/Feed";
import Perfil from "./pages/Perfil";
import AgregarServicio from "./pages/AgregarServicio";
import Login from "./pages/Login";
import RegistroColaborador from "./pages/RegistroColaborador";
import InicioAdmin from "./pages/InicioAdmin";
import Admin from "./pages/Admin";
import EditarServicio from "./pages/EditarServicio";
import RegistroUsuario from "./pages/RegistroUsuario";
import ReservasRecibidas from "./pages/ReservasRecibidas";

// OBTENER SESIÓN EXISTENTE
function obtenerSesion() {
  try {
    return JSON.parse(
      localStorage.getItem("privelink_sesion") || "null"
    );
  } catch {
    return null;
  }
}

// PROTEGER RUTAS SEGÚN SESIÓN Y ROL
function RutaProtegida({
  children,
  rolesPermitidos,
}) {
  const sesion = obtenerSesion();

  const token =
    localStorage.getItem("privelink_token") ||
    sesion?.token;

  // USUARIO SIN SESIÓN
  if (!sesion || !token) {
    return <Navigate to="/login" replace />;
  }

  // USUARIO SIN PERMISOS
  if (
    rolesPermitidos &&
    !rolesPermitidos.includes(sesion.rol)
  ) {
    return <Navigate to="/feed" replace />;
  }

  return children;
}

function App() {
  return (
    <Routes>

      {/* RUTAS PÚBLICAS */}

      <Route
        path="/"
        element={<Home />}
      />

      <Route
        path="/login"
        element={<Login />}
      />

      <Route
        path="/registro-colaborador"
        element={<RegistroColaborador />}
      />

      <Route
        path="/registro-usuario"
        element={<RegistroUsuario />}
      />

      {/* RUTAS PARA USUARIOS AUTENTICADOS */}

      <Route
        path="/feed"
        element={
          <RutaProtegida>
            <Feed />
          </RutaProtegida>
        }
      />

      <Route
        path="/perfil/:id"
        element={
          <RutaProtegida>
            <Perfil />
          </RutaProtegida>
        }
      />

      <Route
        path="/reservas"
        element={
          <RutaProtegida rolesPermitidos={["colaborador"]}>
            <ReservasRecibidas />
          </RutaProtegida>
        }
      />

      {/* RUTAS DE ADMINISTRACIÓN DE SERVICIOS */}

      <Route
        path="/agregar-servicio"
        element={
          <RutaProtegida
            rolesPermitidos={[
              "colaborador",
              "administrador",
            ]}
          >
            <AgregarServicio />
          </RutaProtegida>
        }
      />

      <Route
        path="/editar-servicio/:id"
        element={
          <RutaProtegida
            rolesPermitidos={[
              "colaborador",
              "administrador",
            ]}
          >
            <EditarServicio />
          </RutaProtegida>
        }
      />

      {/* RUTAS ADMINISTRADOR */}

      <Route
        path="/inicio-admin"
        element={
          <RutaProtegida
            rolesPermitidos={["administrador"]}
          >
            <InicioAdmin />
          </RutaProtegida>
        }
      />

      <Route
        path="/admin"
        element={
          <RutaProtegida
            rolesPermitidos={["administrador"]}
          >
            <Admin />
          </RutaProtegida>
        }
      />

    </Routes>
  );
}

export default App;
