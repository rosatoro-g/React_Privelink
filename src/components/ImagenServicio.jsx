export default function ImagenServicio({ imagen, onChange, disabled }) {
  const fotoPropia = imagen instanceof File || imagen.startsWith("data:image/jpeg;base64,");

  return (
    <div className="campo-formulario campo-completo">
      <label htmlFor="imagen">Imagen de referencia</label>
      <select
        id="imagen"
        value={fotoPropia ? "propia" : imagen}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
      >
        {fotoPropia && <option value="propia" disabled>Foto propia</option>}
        <option value="evento">Evento</option>
        <option value="cena">Cena</option>
        <option value="cine">Cine</option>
        <option value="concierto">Concierto</option>
        <option value="boda">Boda</option>
      </select>
      <label htmlFor="foto-servicio">Subir foto del servicio</label>
      <input
        id="foto-servicio"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        disabled={disabled}
        onChange={(event) => {
          const archivo = event.target.files[0];
          if (archivo) onChange(archivo);
          event.target.value = "";
        }}
      />
      {imagen instanceof File && <small>{imagen.name}</small>}
    </div>
  );
}
