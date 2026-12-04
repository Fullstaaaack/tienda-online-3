/** Mensaje de alerta. Sólo se renderiza cuando hay un mensaje (renderizado condicional). */
export default function Alerta({ mensaje, tipo = "danger", onCerrar }) {
  if (!mensaje) return null;
  return (
    <div className={`alert alert-${tipo} d-flex align-items-start ${onCerrar ? "alert-dismissible" : ""}`} role="alert">
      <i className={`bi ${tipo === "success" ? "bi-check-circle" : tipo === "info" ? "bi-info-circle" : "bi-exclamation-triangle"} me-2`} aria-hidden="true" />
      <div>{mensaje}</div>
      {onCerrar && <button type="button" className="btn-close" aria-label="Cerrar" onClick={onCerrar} />}
    </div>
  );
}
