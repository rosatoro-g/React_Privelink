
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { vi, beforeEach, describe, test, expect } from "vitest";

import AgregarServicio from "../pages/AgregarServicio";
import { crearServicio } from "../data/Servicios";

// SIMULAR EL BACKEND
vi.mock("../data/Servicios", () => ({
  crearServicio: vi.fn(),
}));

// PREPARAR LAS PRUEBAS
beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
});

function renderizarAgregar() {
  render(
    <MemoryRouter initialEntries={["/agregar-servicio?perfil=1"]}>
      <AgregarServicio />
    </MemoryRouter>
  );
}

describe("AgregarServicio", () => {

  // COMPROBAR QUE SE PUEDE ESCRIBIR EL NOMBRE
  test("actualiza el estado al escribir en el nombre del servicio", async () => {
    const user = userEvent.setup();

    renderizarAgregar();

    const inputNombre = screen.getByLabelText(
      "Nombre del servicio"
    );

    await user.type(inputNombre, "Nuevo servicio");

    expect(inputNombre).toHaveValue("Nuevo servicio");
  });

  // COMPROBAR LA VALIDACIÓN NATIVA
  test("impide enviar el formulario vacío", async () => {
    const user = userEvent.setup();

    renderizarAgregar();

    const inputNombre = screen.getByLabelText(
      "Nombre del servicio"
    );

    await user.click(
      screen.getByRole("button", {
        name: "Publicar servicio",
      })
    );

    expect(inputNombre).toBeInvalid();
    expect(crearServicio).not.toHaveBeenCalled();
  });

  // COMPROBAR LA VALIDACIÓN PERSONALIZADA
  test("muestra error cuando faltan campos obligatorios", () => {
    renderizarAgregar();

    const inputNombre = screen.getByLabelText(
      "Nombre del servicio"
    );

    fireEvent.submit(inputNombre.closest("form"));

    expect(
      screen.getByText("Completa todos los campos obligatorios.")
    ).toBeInTheDocument();

    expect(crearServicio).not.toHaveBeenCalled();
  });
});
