export default function EstadoVacio({ icono = "inbox", titulo, mensaje, children }) {
  return (
    <div className="text-center text-secondary py-5 estado-vacio">
      <i className={`bi bi-${icono} display-5 d-block mb-3`} aria-hidden="true" />
      {titulo && <h2 className="h5 text-dark">{titulo}</h2>}
      {mensaje && <p>{mensaje}</p>}
      {children}
    </div>
  );
}
