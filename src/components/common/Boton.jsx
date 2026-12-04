/** Botón reutilizable de ToyWorld. Recibe la etiqueta y el manejador por props. */
export default function Boton({ label, onClick, variante = "toyworld", icono, tipo = "button", disabled = false, cargando = false, className = "", tamano }) {
  const clases = ["btn", `btn-${variante}`, tamano ? `btn-${tamano}` : "", className].filter(Boolean).join(" ");
  return (
    <button type={tipo} className={clases} onClick={onClick} disabled={disabled || cargando}>
      {cargando ? (
        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
      ) : (
        icono && <i className={`bi bi-${icono} me-1`} aria-hidden="true" />
      )}
      {label}
    </button>
  );
}
