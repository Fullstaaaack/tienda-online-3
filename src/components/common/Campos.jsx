/* Campos de formulario controlados con mensaje de error de validación (estilo Bootstrap). */

export function CampoTexto({ id, label, valor, onChange, error, tipo = "text", requerido = false, placeholder, multilinea = false, filas = 3, maxLength, readOnly = false, autoComplete }) {
  const props = {
    id, name: id, value: valor ?? "", placeholder, maxLength, readOnly, autoComplete,
    className: `form-control ${error ? "is-invalid" : ""}`,
    onChange: (e) => onChange(id, e.target.value),
    "aria-invalid": error ? "true" : "false"
  };
  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label">
        {label} {requerido && <span className="text-danger">*</span>}
      </label>
      {multilinea ? <textarea rows={filas} {...props} /> : <input type={tipo} {...props} />}
      {maxLength && multilinea && <div className="form-text text-end">{(valor || "").length}/{maxLength}</div>}
      {error && <div className="invalid-feedback d-block">{error}</div>}
    </div>
  );
}

export function CampoSelect({ id, label, valor, onChange, error, opciones, requerido = false, placeholder = "Selecciona...", disabled = false }) {
  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label">
        {label} {requerido && <span className="text-danger">*</span>}
      </label>
      <select
        id={id} name={id} value={valor ?? ""} disabled={disabled}
        className={`form-select ${error ? "is-invalid" : ""}`}
        onChange={(e) => onChange(id, e.target.value)}
      >
        <option value="">{placeholder}</option>
        {opciones.map((o) => (
          <option key={o.valor} value={o.valor}>{o.texto}</option>
        ))}
      </select>
      {error && <div className="invalid-feedback d-block">{error}</div>}
    </div>
  );
}
