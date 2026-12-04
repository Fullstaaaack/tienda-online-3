import { formatoCLP } from "../../utils/formato";

/** Tabla del carrito. En modo editable permite cambiar cantidades y eliminar productos. */
export default function CartTable({ detalle, editable = true, onCambiarCantidad, onQuitar }) {
  return (
    <div className="table-responsive">
      <table className="table align-middle mb-0 tabla-carrito">
        <thead className="table-light">
          <tr>
            <th scope="col">Producto</th>
            <th scope="col" className="d-none d-md-table-cell">Precio</th>
            <th scope="col" style={{ width: editable ? 150 : 90 }}>Cantidad</th>
            <th scope="col">Subtotal</th>
            {editable && <th scope="col"><span className="visually-hidden">Acciones</span></th>}
          </tr>
        </thead>
        <tbody>
          {detalle.map(({ producto, cantidad, precioUnitario, subtotal }) => (
            <tr key={producto.id} data-testid="fila-carrito">
              <td>
                <div className="d-flex align-items-center gap-2">
                  <img src={producto.img} alt="" className="thumb" />
                  <span className="small fw-medium">{producto.nombre}</span>
                </div>
              </td>
              <td className="d-none d-md-table-cell">{formatoCLP(precioUnitario)}</td>
              <td>
                {editable ? (
                  <div className="input-group input-group-sm">
                    <button className="btn btn-outline-secondary" aria-label={`Restar ${producto.nombre}`}
                      disabled={cantidad <= 1} onClick={() => onCambiarCantidad(producto.id, cantidad - 1)}>−</button>
                    <input type="number" className="form-control text-center" aria-label={`Cantidad de ${producto.nombre}`}
                      value={cantidad} min="1" max={producto.stock}
                      onChange={(e) => onCambiarCantidad(producto.id, e.target.value)} />
                    <button className="btn btn-outline-secondary" aria-label={`Sumar ${producto.nombre}`}
                      disabled={cantidad >= producto.stock} onClick={() => onCambiarCantidad(producto.id, cantidad + 1)}>+</button>
                  </div>
                ) : cantidad}
              </td>
              <td className="fw-bold">{formatoCLP(subtotal)}</td>
              {editable && (
                <td className="text-end">
                  <button className="btn btn-sm btn-outline-danger" aria-label={`Eliminar ${producto.nombre}`} onClick={() => onQuitar(producto.id)}>
                    <i className="bi bi-trash" aria-hidden="true" />
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
