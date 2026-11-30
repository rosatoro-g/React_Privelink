import { useId, useState } from "react";
import { solicitarApiReserva } from "../data/Servicios";
import { hoyEnChile, mostrarFecha } from "../data/FechasReserva";
import "../styles/ReservasServicio.css";

const etiquetas = {
  DISPONIBLE: "Disponible",
  PENDIENTE: "Pendiente de respuesta",
  ACEPTADA: "Aceptada",
  RECHAZADA: "Rechazada",
};

export default function ReservasServicio({ servicioId, propietario, alActualizarFechas }) {
  const id = useId();
  const [abierto, setAbierto] = useState(false);
  const [fechas, setFechas] = useState([]);
  const [fecha, setFecha] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [cargado, setCargado] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  async function ejecutar(ruta = "", metodo = "GET", confirmacion = "") {
    setOcupado(true);
    setError("");
    setMensaje("");
    try {
      if (metodo !== "GET") {
        await solicitarApiReserva(servicioId, ruta, metodo);
        if (propietario) window.dispatchEvent(new Event("reservas:actualizar"));
        setFecha("");
        setMensaje(confirmacion);
      }
      const datos = await solicitarApiReserva(servicioId);
      setFechas(datos);
      alActualizarFechas?.(datos.find((turno) => turno.estado === "DISPONIBLE")?.fecha ?? null);
      setCargado(true);
    } catch (fallo) {
      setError(fallo.message);
      setCargado(false);
    } finally {
      setOcupado(false);
    }
  }

  function abrir() {
    if (!abierto) void ejecutar();
    setAbierto(!abierto);
  }

  function guardarFecha(evento) {
    evento.preventDefault();
    if (!fecha || ocupado) return;
    void ejecutar(
      propietario ? `/disponibilidad/${fecha}` : `/solicitudes/${fecha}`,
      propietario ? "PUT" : "POST",
      propietario ? "Fecha publicada." : "Solicitud enviada. Espera la respuesta del colaborador."
    );
  }

  const disponibles = fechas.filter((turno) => turno.estado === "DISPONIBLE");
  const visibles = propietario ? fechas : fechas.filter((turno) => turno.estado !== "DISPONIBLE");

  return (
    <section className="reservas-servicio">
      <button type="button" className="btn boton-perfil" aria-controls={id}
        aria-expanded={abierto} onClick={abrir} disabled={ocupado}
      >
        {abierto ? "Ocultar fechas" : propietario ? "Gestionar disponibilidad" : "Ver fechas y reservar"}
      </button>
      {abierto && (
        <div className="reservas-panel" id={id} aria-busy={ocupado}>
          {error && <p role="alert">{error}</p>}
          {mensaje && <p role="status">{mensaje}</p>}
          {ocupado && <p role="status">Actualizando fechas…</p>}
          {!ocupado && !cargado && (
            <button type="button" className="btn btn-outline-secondary" onClick={() => ejecutar()}>
              Actualizar fechas
            </button>
          )}
          {cargado && (propietario || disponibles.length > 0) && (
            <form onSubmit={guardarFecha} className="reservas-formulario">
              <label htmlFor={`${id}-fecha`}>
                {propietario ? "Fecha disponible" : "Elige una fecha disponible"}
              </label>
              {propietario ? (
                <input id={`${id}-fecha`} type="date" min={hoyEnChile()} value={fecha}
                  onChange={(evento) => setFecha(evento.target.value)} required disabled={ocupado}
                />
              ) : (
                <select id={`${id}-fecha`} value={fecha} required disabled={ocupado}
                  onChange={(evento) => setFecha(evento.target.value)}
                >
                  <option value="">Selecciona una fecha</option>
                  {disponibles.map((turno) => (
                    <option key={turno.fecha} value={turno.fecha}>{mostrarFecha(turno.fecha)}</option>
                  ))}
                </select>
              )}
              <button type="submit" className="btn boton-perfil" disabled={!fecha || ocupado}>
                {propietario ? "Publicar fecha" : "Solicitar reserva"}
              </button>
            </form>
          )}
          {cargado && !propietario && !disponibles.length && <p>No hay fechas disponibles.</p>}
          {cargado && visibles.length > 0 && (
            <ul className="reservas-fechas">
              {visibles.map((turno) => (
                <li key={turno.fecha}>
                  <strong>{mostrarFecha(turno.fecha)}</strong>
                  <span>{etiquetas[turno.estado]}{turno.nombreCliente && ` · ${turno.nombreCliente}`}</span>
                  {propietario && turno.estado === "DISPONIBLE" && (
                    <button type="button" className="btn btn-outline-secondary" disabled={ocupado}
                      onClick={() => ejecutar(`/disponibilidad/${turno.fecha}`, "DELETE", "Fecha retirada.")}
                    >
                      Retirar fecha
                    </button>
                  )}
                  {propietario && turno.estado === "PENDIENTE" && (
                    <div className="reservas-respuesta">
                      {[true, false].map((acepta) => (
                        <button key={String(acepta)} type="button" disabled={ocupado}
                          className={acepta ? "btn boton-perfil" : "btn btn-outline-secondary"}
                          onClick={() => ejecutar(
                            `/solicitudes/${turno.fecha}/${turno.solicitudId}?acepta=${acepta}`,
                            "PUT", acepta ? "Reserva aceptada." : "Solicitud rechazada."
                          )}
                        >
                          {acepta ? "Aceptar" : "Rechazar"}
                        </button>
                      ))}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
          {cargado && !ocupado && (
            <button type="button" className="btn btn-outline-secondary" onClick={() => ejecutar()}>
              Actualizar fechas
            </button>
          )}
        </div>
      )}
    </section>
  );
}
