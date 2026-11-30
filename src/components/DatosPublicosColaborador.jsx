export default function DatosPublicosColaborador({ nombre, onChange, disabled }) {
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
