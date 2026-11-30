
import {
  beforeEach,
  afterEach,
  describe,
  expect,
  test,
  vi,
} from "vitest";

import {
  obtenerServicios,
  obtenerServiciosPorPerfil,
  crearServicio,
  actualizarServicio,
  eliminarServicio,
} from "../data/Servicios";

const API_URL = "http://localhost:8080/api/servicios";

// DATOS SIMULADOS PARA LAS PRUEBAS
const servicioBase = {
  id: "101",
  perfilId: 1,
  nombre: "Cena y compañía",
  categoria: "Cena",
  descripcion: "Servicio de acompañamiento",
  precio: 35000,
  ubicacion: "Valdivia",
  imagen: "cena",
};

const fetchMock = vi.fn();

// SIMULAR UNA RESPUESTA HTTP EXITOSA
function respuestaExitosa(datos, status = 200) {
  return new Response(
    status === 204 ? null : JSON.stringify(datos),
    {
      status,
      headers: {
        "Content-Type": "application/json",
      },
    }
  );
}

describe("Servicios - CRUD", () => {
  beforeEach(() => {
    localStorage.clear();

    localStorage.setItem(
      "privelink_token",
      "token-de-prueba"
    );

    fetchMock.mockReset();

    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  // READ: CONSULTAR TODOS LOS SERVICIOS
  test("obtiene la lista inicial de servicios", async () => {
    fetchMock.mockResolvedValueOnce(
      respuestaExitosa([servicioBase])
    );

    const servicios = await obtenerServicios();

    expect(servicios).toHaveLength(1);

    expect(servicios[0].nombre).toBe(
      "Cena y compañía"
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);

    expect(fetchMock.mock.calls[0][0]).toBe(
      API_URL
    );
  });

  // READ: CONSULTAR SERVICIOS POR PERFIL
  test("obtiene servicios correspondientes a un perfil", async () => {
    fetchMock.mockResolvedValueOnce(
      respuestaExitosa([servicioBase])
    );

    const serviciosSofia =
      await obtenerServiciosPorPerfil(1);

    expect(serviciosSofia).toHaveLength(1);

    expect(
      serviciosSofia.every(
        (servicio) =>
          String(servicio.perfilId) === "1"
      )
    ).toBe(true);

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  // CREATE: CREAR UN NUEVO SERVICIO
  test("crea un nuevo servicio", async () => {
    const datosNuevoServicio = {
      perfilId: 1,
      nombre: "Paseo por Valdivia",
      categoria: "Experiencias",
      descripcion: "Servicio creado para testing",
      precio: 38000,
      ubicacion: "Valdivia",
      imagen: "evento",
    };

    fetchMock.mockResolvedValueOnce(
      respuestaExitosa(
        {
          id: "102",
          ...datosNuevoServicio,
        },
        201
      )
    );

    const nuevoServicio =
      await crearServicio(datosNuevoServicio);

    expect(nuevoServicio.nombre).toBe(
      "Paseo por Valdivia"
    );

    expect(nuevoServicio.precio).toBe(38000);

    expect(fetchMock).toHaveBeenCalledWith(
      API_URL,
      expect.objectContaining({
        method: "POST",
      })
    );

    const cuerpo = JSON.parse(
      fetchMock.mock.calls[0][1].body
    );

    expect(cuerpo.nombre).toBe(
      "Paseo por Valdivia"
    );

    expect(cuerpo.precio).toBe(38000);
  });

  // UPDATE: ACTUALIZAR UN SERVICIO
  test("actualiza un servicio existente", async () => {
    const datosActualizados = {
      ...servicioBase,
      nombre: "Servicio actualizado",
      precio: 50000,
    };

    fetchMock.mockResolvedValueOnce(
      respuestaExitosa(datosActualizados)
    );

    await actualizarServicio(
      servicioBase.id,
      datosActualizados
    );

    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/${servicioBase.id}`,
      expect.objectContaining({
        method: "PUT",
      })
    );

    const cuerpo = JSON.parse(
      fetchMock.mock.calls[0][1].body
    );

    expect(cuerpo.nombre).toBe(
      "Servicio actualizado"
    );

    expect(cuerpo.precio).toBe(50000);
  });

  // DELETE: ELIMINAR UN SERVICIO
  test("elimina un servicio existente", async () => {
    fetchMock.mockResolvedValueOnce(
      respuestaExitosa(null, 204)
    );

    await eliminarServicio(servicioBase.id);

    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/${servicioBase.id}`,
      expect.objectContaining({
        method: "DELETE",
      })
    );
  });
});
