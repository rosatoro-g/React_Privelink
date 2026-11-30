import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { describe, expect, test } from "vitest";
import TarjetaPerfil from "../components/TarjetaPerfil";

const perfilPrueba = {
  id: 1,
  nombre: "Sofía",
  edad: 25,
  ubicacion: "Valdivia",
  imagen: "sofia.jpg",
  descripcion: "Música, viajes y buenas conversaciones.",
  servicios: ["Acompañamiento", "Eventos", "Cena"],
  precio: 40000,
  disponibilidad: "Disponible hoy",
  verificado: true,
};

function renderizarTarjeta() {
  render(
    <BrowserRouter>
      <TarjetaPerfil perfil={perfilPrueba} />
    </BrowserRouter>
  );
}

describe("TarjetaPerfil", () => {
  test("renderiza correctamente el nombre y edad del perfil", () => {
    renderizarTarjeta();

    expect(
      screen.getByRole("heading", {
        name: /Sofía.*25/i,
      })
    ).toBeInTheDocument();
  });

  test("muestra el perfil como verificado", () => {
    renderizarTarjeta();

    expect(
      screen.getByText("✓ Verificado")
    ).toBeInTheDocument();
  });

  test("muestra la biografía y deja el precio y las categorías en la ficha del servicio", () => {
    renderizarTarjeta();

    expect(
      screen.getByText("Música, viajes y buenas conversaciones.")
    ).toBeInTheDocument();

    expect(screen.queryByText("$40.000")).not.toBeInTheDocument();
    expect(screen.queryByText("Acompañamiento")).not.toBeInTheDocument();
  });
});
