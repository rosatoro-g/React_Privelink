import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { mostrarFecha } from "../data/FechasReserva";
import { obtenerReservasRecibidas, solicitarApiReserva } from "../data/Servicios";
import "../styles/ReservasServicio.css";

export default function ReservasRecibidas() {
  const [reservas, setReservas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [ocupada, setOcupada] = useState(null);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  useEffect(() => {
    let activo = true;
    obtenerReservasRecibidas()
      .then((datos) => { if (activo) setReservas(datos); })
      .catch((fallo) => { if (activo) setError(fallo.message); })
      .finally(() => { if (activo) setCargando(false); });
    return () => { activo = false; };
  }, []);

  async function actualizar() {
    setCargando(true);
    setError("");
    try {
      setReservas(await obtenerReservasRecibidas());
    } catch (fallo) {
      setError(fallo.message);
    } finally {
      setCargando(false);
    }
  }

  async function responder(reserva, acepta) {
    setOcupada(reserva.solicitudId);
    setMensaje("");
    setError("");
    try {
      await solicitarApiReserva(
        reserva.servicioId,
        `/solicitudes/${reserva.fecha}/${reserva.solicitudId}?acepta=${acepta}`,
        "PUT"
      );
      setReservas((lista) => acepta
        ? lista.map((item) => item.solicitudId === reserva.solicitudId
          ? { ...item, estado: "ACEPTADA" } : item)
        : lista.filter((item) => item.solicitudId !== reserva.solicitudId)
      );
      setMensaje(acepta ? "Reserva aceptada." : "Solicitud rechazada.");
      window.dispatchEvent(new Event("reservas:actualizar"));
    } catch (fallo) {
      setError(fallo.message);
    } finally {
      setOcupada(null);
    }
  }

  const pendientes = reservas.filter((reserva) => reserva.estado === "PENDIENTE");
  const confirmadas = reservas.filter((reserva) => reserva.estado === "ACEPTADA");

  return (
    <>
      <Navbar />
      <main className="container reservas-recibidas">
        <header>
          <h1>Reservas recibidas</h1>
          <button type="button" className="btn btn-outline-secondary" onClick={actualizar}
            disabled={cargando || Boolean(ocupada)}
          >Actualizar solicitudes</button>
        </header>
        {error && <p role="alert">{error}</p>}
        {mensaje && <p role="status">{mensaje}</p>}
        {cargando ? <p role="status">Cargando reservas…</p> : (
          <>
            <section aria-labelledby="reservas-pendientes">
              <h2 id="reservas-pendientes">Pendientes</h2>
              {!pendientes.length && !error && <p>No tienes solicitudes pendientes.</p>}
              <ul className="reservas-fechas">
                {pendientes.map((reserva) => (
                  <li key={reserva.solicitudId}>
                    <strong>{reserva.nombreServicio}</strong>
                    <span>{mostrarFecha(reserva.fecha)}</span>
                    <span>Cliente: {reserva.nombreCliente || "Cliente de PrivéLink"}</span>
                    <div className="reservas-respuesta">
                      <button type="button" className="btn boton-perfil" disabled={Boolean(ocupada)}
                        onClick={() => responder(reserva, true)}
                      >Aceptar</button>
                      <button type="button" className="btn btn-outline-secondary" disabled={Boolean(ocupada)}
                        onClick={() => responder(reserva, false)}
                      >Rechazar</button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
            {confirmadas.length > 0 && (
              <section aria-labelledby="reservas-confirmadas">
                <h2 id="reservas-confirmadas">Aceptadas</h2>
                <ul className="reservas-fechas">
                  {confirmadas.map((reserva) => (
                    <li key={reserva.solicitudId}>
                      <strong>{reserva.nombreServicio}</strong>
                      <span>{mostrarFecha(reserva.fecha)}</span>
                      <span>Cliente: {reserva.nombreCliente || "Cliente de PrivéLink"}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </>
        )}
      </main>
    </>
  );
}
