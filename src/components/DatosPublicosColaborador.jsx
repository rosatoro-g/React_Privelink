export default function DatosPublicosColaborador({ nombre, descripcion, edad, onChange, disabled }) {
  return (
    <div className="campo-formulario campo-completo">
      <label htmlFor="nombre-publico">Apodo público del colaborador</label>
      <input
        id="nombre-publico"
        name="nombrePublicoColaborador"
        value={nombre}
        maxLength={100}
        onChange={onChange}
        disabled={disabled}
      />
      <label htmlFor="edad-publica">Edad pública (opcional)</label>
      <input
        id="edad-publica"
        name="edadPublicaColaborador"
        type="number"
        min={18}
        max={120}
        value={edad}
        onChange={onChange}
        disabled={disabled}
      />
      <label htmlFor="descripcion-publica">Descripción pública del colaborador</label>
      <textarea
        id="descripcion-publica"
        name="descripcionPublicaColaborador"
        value={descripcion}
        maxLength={500}
        rows={3}
        onChange={onChange}
        disabled={disabled}
      />
      <label htmlFor="foto-publica">Subir foto de perfil del colaborador</label>
      <input
        id="foto-publica"
        name="fotoPublicaColaborador"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={onChange}
        disabled={disabled}
      />
    </div>
  );
}
