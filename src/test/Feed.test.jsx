
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BrowserRouter } from "react-router-dom";
import { vi, beforeEach, describe, expect, test } from "vitest";
import Feed from "../pages/Feed";
import { obtenerServicios } from "../data/Servicios";

// SIMULAR LA RESPUESTA DEL BACKEND
vi.mock("../data/Servicios", () => ({
  obtenerServicios: vi.fn(),
}));

const serviciosPrueba = [
  {
    id: "101",
    perfilId: 1,
    nombre: "Acompañamiento a eventos",
    categoria: "Eventos",
    descripcion: "Eventos sociales",
    precio: 40000,
    ubicacion: "Valdivia",
  },
  {
    id: "102",
    perfilId: 2,
    nombre: "Cena y compañía",
    categoria: "Cena",
    descripcion: "Cena y conversación",
    precio: 35000,
    ubicacion: "Valdivia",
  },
  {
    id: "103",
    perfilId: 3,
    nombre: "Salida al cine",
    categoria: "Acompañamiento",
    descripcion: "Salida al cine",
    precio: 45000,
    ubicacion: "Temuco",
  },
];

// PREPARAR LOS DATOS ANTES DE CADA PRUEBA
beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();

  obtenerServicios.mockResolvedValue(
    serviciosPrueba
  );
});

function renderizarFeed() {
  render(
    <BrowserRouter>
      <Feed />
    </BrowserRouter>
  );
}

describe("Feed", () => {
  test("separa las cuentas aunque sus servicios antiguos usen el mismo perfil de ejemplo", async () => {
    obtenerServicios.mockResolvedValue([
      { ...serviciosPrueba[0], propietarioId: "cuenta-a", nombrePublicoColaborador: "Vale" },
      { ...serviciosPrueba[1], perfilId: 1, propietarioId: "cuenta-b", nombrePublicoColaborador: "Vale" },
    ]);

    renderizarFeed();

    const enlaces = await screen.findAllByRole("link", { name: /ver perfil/i });
    expect(enlaces.map((enlace) => enlace.getAttribute("href"))).toEqual([
      "/perfil/vale--cuenta-a",
      "/perfil/vale--cuenta-b",
    ]);
  });

  test("muestra servicios de perfiles registrados en otro navegador", async () => {
    obtenerServicios.mockResolvedValue([
      { ...serviciosPrueba[0], perfilId: "987654321" },
    ]);

    renderizarFeed();

    expect(
      await screen.findByRole("heading", { name: "Colaborador de PrivéLink" })
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /ver perfil/i }))
      .toHaveAttribute("href", "/perfil/987654321");
  });

  test("muestra el nombre público aunque el perfil tenga servicios antiguos", async () => {
    const servicio = { ...serviciosPrueba[0], perfilId: "987654321" };
    const foto = "data:image/jpeg;base64,AA==";
    obtenerServicios.mockResolvedValue([
      {
        ...servicio,
        nombrePublicoColaborador: "Sofi",
        fotoPublicaColaborador: foto,
        descripcionPublicaColaborador: "Me gusta caminar por la ciudad.",
      },
      { ...servicio, id: "102", nombrePublicoColaborador: "Sofi" },
    ]);

    renderizarFeed();

    expect(await screen.findByRole("heading", { name: "Sofi" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Foto de Sofi" })).toHaveAttribute("src", foto);
    expect(screen.getByText("Me gusta caminar por la ciudad.")).toBeInTheDocument();
    expect(screen.queryByText("Eventos sociales")).not.toBeInTheDocument();
  });

  test("renderiza los tres perfiles disponibles", async () => {
    renderizarFeed();

    expect(
      await screen.findByRole("heading", {
        name: /Sofía.*25/i,
      })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", {
        name: /Amanda.*27/i,
      })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", {
        name: /Emilia.*24/i,
      })
    ).toBeInTheDocument();

    expect(obtenerServicios).toHaveBeenCalled();
  });

  test("filtra perfiles por nombre", async () => {
    const user = userEvent.setup();

    renderizarFeed();

    await screen.findByRole("heading", {
      name: /Sofía.*25/i,
    });

    const buscador = screen.getByRole("textbox");

    await user.type(buscador, "Sofía");

    expect(
      screen.getByRole("heading", {
        name: /Sofía.*25/i,
      })
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("heading", {
        name: /Amanda.*27/i,
      })
    ).not.toBeInTheDocument();

    expect(
      screen.queryByRole("heading", {
        name: /Emilia.*24/i,
      })
    ).not.toBeInTheDocument();
  });

  test("filtra perfiles por ubicación", async () => {
    const user = userEvent.setup();

    renderizarFeed();

    await screen.findByRole("heading", {
      name: /Emilia.*24/i,
    });

    const selectUbicacion =
      screen.getByDisplayValue(
        "Todas las ubicaciones"
      );

    await user.selectOptions(
      selectUbicacion,
      "Temuco"
    );

    expect(
      screen.getByRole("heading", {
        name: /Emilia.*24/i,
      })
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("heading", {
        name: /Sofía.*25/i,
      })
    ).not.toBeInTheDocument();

    expect(
      screen.queryByRole("heading", {
        name: /Amanda.*27/i,
      })
    ).not.toBeInTheDocument();
  });

  test("no muestra perfiles cuando la búsqueda no tiene resultados", async () => {
    const user = userEvent.setup();

    renderizarFeed();

    await screen.findByRole("heading", {
      name: /Sofía.*25/i,
    });

    const buscador = screen.getByRole("textbox");

    await user.type(buscador, "NoExiste");

    expect(
      screen.queryByRole("heading", {
        name: /Sofía.*25/i,
      })
    ).not.toBeInTheDocument();

    expect(
      screen.queryByRole("heading", {
        name: /Amanda.*27/i,
      })
    ).not.toBeInTheDocument();

    expect(
      screen.queryByRole("heading", {
        name: /Emilia.*24/i,
      })
    ).not.toBeInTheDocument();

    expect(
      screen.getByRole("heading", {
        name: "No encontramos coincidencias",
      })
    ).toBeInTheDocument();
  });

  test("muestra un error cuando falla el backend", async () => {
    obtenerServicios.mockRejectedValueOnce(
      new Error("Error de conexión")
    );

    renderizarFeed();

    expect(
      await screen.findByRole("alert")
    ).toHaveTextContent("Error de conexión");
  });

  test("no muestra perfiles si no existen servicios", async () => {
    obtenerServicios.mockResolvedValueOnce([]);

    renderizarFeed();

    expect(
      await screen.findByRole("heading", {
        name: "No hay perfiles con servicios disponibles",
      })
    ).toBeInTheDocument();
  });
});
