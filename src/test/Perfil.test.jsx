
import {
  beforeEach,
  describe,
  expect,
  test,
  vi,
} from "vitest";

import {
  render,
  screen,
  waitFor,
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import {
  MemoryRouter,
  Route,
  Routes,
} from "react-router-dom";

import Perfil from "../pages/Perfil";

import {
  obtenerServiciosPorPerfil,
  eliminarServicio,
} from "../data/Servicios";

// SIMULAR LAS FUNCIONES DEL BACKEND
vi.mock("../data/Servicios", async (importOriginal) => {
  const moduloOriginal = await importOriginal();

  return {
    ...moduloOriginal,
    obtenerServiciosPorPerfil: vi.fn(),
    eliminarServicio: vi.fn(),
  };
});

// SERVICIOS SIMULADOS PARA LAS PRUEBAS
const serviciosPrueba = [
  {
    id: "101",
    perfilId: 1,
    nombre: "Acompañamiento a eventos",
    categoria: "Eventos",
    descripcion: "Eventos sociales",
    precio: 40000,
    ubicacion: "Valdivia",
    imagen: "evento",
  },
  {
    id: "102",
    perfilId: 1,
    nombre: "Cena y compañía",
    categoria: "Cena",
    descripcion: "Cena y conversación",
    precio: 35000,
    ubicacion: "Valdivia",
    imagen: "cena",
  },
  {
    id: "103",
    perfilId: 1,
    nombre: "Salida al cine",
    categoria: "Acompañamiento",
    descripcion: "Salida al cine",
    precio: 45000,
    ubicacion: "Valdivia",
    imagen: "cine",
  },
];

function renderizarPerfil(ruta = "/perfil/1") {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <Routes>
        <Route
          path="/perfil/:id"
          element={<Perfil />}
        />
      </Routes>
    </MemoryRouter>
  );
}

describe("Perfil", () => {
  beforeEach(() => {
    localStorage.clear();

    vi.restoreAllMocks();
    vi.resetAllMocks();

    obtenerServiciosPorPerfil.mockImplementation(
      async (perfilId) =>
        serviciosPrueba.filter(
          (servicio) =>
            String(servicio.perfilId) ===
            String(perfilId)
        )
    );

    eliminarServicio.mockResolvedValue(undefined);
  });

  test("renderiza correctamente el perfil de Sofía", async () => {
    renderizarPerfil("/perfil/1");

    await screen.findByRole("heading", {
      name: "Acompañamiento a eventos",
    });

    expect(
      screen.getByRole("heading", {
        name: /Sofía.*25/i,
      })
    ).toBeInTheDocument();

    expect(
      screen.getByText("✓ Verificado")
    ).toBeInTheDocument();

    expect(
      screen.getAllByText(/Valdivia/i).length
    ).toBeGreaterThan(0);
  });

  test("muestra los servicios asociados al perfil", async () => {
    renderizarPerfil("/perfil/1");

    expect(
      await screen.findByRole("heading", {
        name: "Acompañamiento a eventos",
      })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", {
        name: "Cena y compañía",
      })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", {
        name: "Salida al cine",
      })
    ).toBeInTheDocument();

    expect(
      obtenerServiciosPorPerfil
    ).toHaveBeenCalledWith("1");
  });

  test("muestra mensaje cuando el perfil no existe", async () => {
    renderizarPerfil("/perfil/999");

    expect(
      await screen.findByRole("heading", {
        name: "Perfil no encontrado",
      })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("link", {
        name: "Volver a explorar",
      })
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(
        obtenerServiciosPorPerfil
      ).toHaveBeenCalledWith("999");
    });
  });

  test("elimina un servicio cuando la colaboradora propietaria confirma", async () => {
    const user = userEvent.setup();

    localStorage.setItem(
      "rol_usuario",
      "colaborador"
    );

    localStorage.setItem(
      "perfil_usuario_id",
      "1"
    );

    const confirmar = vi
      .spyOn(window, "confirm")
      .mockReturnValue(true);

    renderizarPerfil("/perfil/1");

    const botonesEliminar =
      await screen.findAllByRole("button", {
        name: "Eliminar",
      });

    const cantidadInicial =
      botonesEliminar.length;

    expect(cantidadInicial).toBe(3);

    await user.click(botonesEliminar[0]);

    expect(confirmar).toHaveBeenCalledTimes(1);

    expect(
      eliminarServicio
    ).toHaveBeenCalledWith("101");

    await waitFor(() => {
      expect(
        screen.queryAllByRole("button", {
          name: "Eliminar",
        })
      ).toHaveLength(cantidadInicial - 1);
    });

    expect(
      screen.queryByRole("heading", {
        name: "Acompañamiento a eventos",
      })
    ).not.toBeInTheDocument();
  });

  test("el cliente puede ver servicios pero no puede agregar, editar ni eliminar", async () => {
    localStorage.setItem(
      "rol_usuario",
      "cliente"
    );

    renderizarPerfil("/perfil/1");

    expect(
      screen.getByRole("heading", {
        name: "Servicios disponibles",
      })
    ).toBeInTheDocument();

    expect(
      await screen.findByRole("heading", {
        name: "Acompañamiento a eventos",
      })
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("link", {
        name: /Agregar servicio/i,
      })
    ).not.toBeInTheDocument();

    expect(
      screen.queryByRole("link", {
        name: "Editar",
      })
    ).not.toBeInTheDocument();

    expect(
      screen.queryByRole("button", {
        name: "Eliminar",
      })
    ).not.toBeInTheDocument();
  });

  test("una colaboradora no puede administrar un perfil ajeno", async () => {
    localStorage.setItem(
      "rol_usuario",
      "colaborador"
    );

    localStorage.setItem(
      "perfil_usuario_id",
      "2"
    );

    renderizarPerfil("/perfil/1");

    expect(
      await screen.findByRole("heading", {
        name: "Acompañamiento a eventos",
      })
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("link", {
        name: /Agregar servicio/i,
      })
    ).not.toBeInTheDocument();

    expect(
      screen.queryByRole("link", {
        name: "Editar",
      })
    ).not.toBeInTheDocument();

    expect(
      screen.queryByRole("button", {
        name: "Eliminar",
      })
    ).not.toBeInTheDocument();
  });
});
