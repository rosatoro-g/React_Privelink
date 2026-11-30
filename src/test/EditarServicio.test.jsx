
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { vi, beforeEach, describe, test, expect } from "vitest";

import EditarServicio from "../pages/EditarServicio";

import {
  obtenerServicioPorId,
  actualizarServicio,
} from "../data/Servicios";

// SIMULAR EL BACKEND
vi.mock("../data/Servicios", () => ({
  obtenerServicioPorId: vi.fn(),
  actualizarServicio: vi.fn(),
}));

// DATOS DE PRUEBA
const servicioPrueba = {
  id: "1",
  perfilId: 1,
  nombre: "Acompañamiento a eventos",
  categoria: "Eventos",
  descripcion: "Acompañamiento a eventos sociales",
  precio: 45000,
  ubicacion: "Valdivia",
  imagen: "evento",
};

// PREPARAR LAS PRUEBAS
beforeEach(() => {
  localStorage.clear();
  vi.resetAllMocks();

  localStorage.setItem("rol_usuario", "colaborador");
  localStorage.setItem("perfil_usuario_id", "1");

  obtenerServicioPorId.mockResolvedValue(servicioPrueba);
  actualizarServicio.mockResolvedValue(servicioPrueba);
});

function renderizarEditar(ruta = "/editar-servicio/1") {
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <Routes>
        <Route
          path="/editar-servicio/:id"
          element={<EditarServicio />}
        />

        <Route
          path="/perfil/:id"
          element={<p>Perfil destino</p>}
        />
      </Routes>
    </MemoryRouter>
  );
}

describe("EditarServicio", () => {

  test("carga los datos actuales del servicio", async () => {
    renderizarEditar();

    expect(
      await screen.findByDisplayValue("Acompañamiento a eventos")
    ).toBeInTheDocument();

    expect(
      screen.getByDisplayValue("Eventos")
    ).toBeInTheDocument();

    expect(
      screen.getByDisplayValue("45000")
    ).toBeInTheDocument();

    expect(
      screen.getByDisplayValue("Valdivia")
    ).toBeInTheDocument();

    expect(obtenerServicioPorId).toHaveBeenCalledWith("1");
  });

  test("actualiza el estado al modificar el nombre", async () => {
    const user = userEvent.setup();

    renderizarEditar();

    const inputNombre = await screen.findByLabelText(
      "Nombre del servicio"
    );

    await user.clear(inputNombre);
    await user.type(inputNombre, "Servicio actualizado");

    expect(inputNombre).toHaveValue("Servicio actualizado");
  });

  test("impide guardar cuando faltan campos obligatorios", async () => {
    const user = userEvent.setup();

    renderizarEditar();

    const inputNombre = await screen.findByLabelText(
      "Nombre del servicio"
    );

    await user.clear(inputNombre);

    await user.click(
      screen.getByRole("button", {
        name: "Guardar cambios",
      })
    );

    expect(inputNombre).toBeInvalid();
    expect(actualizarServicio).not.toHaveBeenCalled();
  });

  test("muestra error cuando faltan campos obligatorios", async () => {
    const user = userEvent.setup();

    renderizarEditar();

    const inputNombre = await screen.findByLabelText(
      "Nombre del servicio"
    );

    await user.clear(inputNombre);

    fireEvent.submit(inputNombre.closest("form"));

    expect(
      screen.getByText("Completa todos los campos obligatorios.")
    ).toBeInTheDocument();

    expect(actualizarServicio).not.toHaveBeenCalled();
  });

  test("guarda los cambios y navega al perfil", async () => {
    const user = userEvent.setup();

    renderizarEditar();

    const inputNombre = await screen.findByLabelText(
      "Nombre del servicio"
    );

    await user.clear(inputNombre);
    await user.type(inputNombre, "Evento actualizado");
    await user.type(screen.getByLabelText("Apodo público del colaborador"), "Sofi");
    const foto = new File(["foto"], "perfil.jpg", { type: "image/jpeg" });
    await user.upload(screen.getByLabelText("Subir foto de perfil del colaborador"), foto);

    await user.click(
      screen.getByRole("button", {
        name: "Guardar cambios",
      })
    );

    expect(actualizarServicio).toHaveBeenCalledWith(
      "1",
      expect.objectContaining({
        nombre: "Evento actualizado",
        nombrePublicoColaborador: "Sofi",
        fotoPublicaColaborador: foto,
        perfilId: 1,
      })
    );

    expect(
      await screen.findByText("Perfil destino")
    ).toBeInTheDocument();
  });
});
