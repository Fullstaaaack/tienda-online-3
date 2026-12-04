import { formatoCLP } from "../../utils/formato";
import { precioFinal } from "../../utils/precios";

/** Muestra el precio final y, si hay oferta, el precio original tachado y el % de descuento. */
export default function Precio({ producto, grande = false }) {
  const final = precioFinal(producto);
  const enOferta = producto.descuento > 0;
  return (
    <div className="precio d-flex align-items-baseline flex-wrap gap-2">
      <span className={`fw-bold text-brand ${grande ? "fs-3" : ""}`} data-testid="precio-final">{formatoCLP(final)}</span>
      {enOferta && (
        <>
          <span className="text-secondary text-decoration-line-through small" data-testid="precio-original">{formatoCLP(producto.precio)}</span>
          <span className="badge bg-warning text-dark">-{producto.descuento}%</span>
        </>
      )}
    </div>
  );
}
