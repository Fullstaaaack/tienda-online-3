/** Muestra un spinner mientras se carga, o el error de la API si la petición falló. */
export default function EstadoCarga({ cargando, error, onReintentar, children }) {
  if (error) {
    return (
      <div className="alert alert-warning d-flex flex-column flex-sm-row align-items-sm-center gap-2" role="alert">
        <i className="bi bi-wifi-off fs-4" aria-hidden="true" />
        <div className="flex-grow-1">{error}</div>
        {onReintentar && <button className="btn btn-sm btn-outline-dark" onClick={onReintentar}>Reintentar</button>}
      </div>
    );
  }
  if (cargando) {
    return (
      <div className="text-center text-secondary py-5" role="status">
        <span className="spinner-border text-brand" aria-hidden="true" />
        <p className="small mt-2 mb-0">Cargando...</p>
      </div>
    );
  }
  return children;
}
