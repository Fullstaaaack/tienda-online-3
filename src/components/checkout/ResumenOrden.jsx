import { formatoCLP, formatoFecha } from "../../utils/formato";
import { OPCIONES_ENVIO } from "../../data/seed";

/** Resumen de una orden (datos del cliente, dirección e ítems). Se usa en pago exitoso/fallido y en la boleta del admin. */
export default function ResumenOrden({ orden }) {
  const { cliente, direccion, items } = orden;
  const envio = OPCIONES_ENVIO.find((o) => o.id === orden.envio?.tipo);
  return (
    <div className="resumen-orden">
      <div className="row g-2 mb-3">
        <Dato col="col-md-4" label="Nombre" valor={cliente.nombre} />
        <Dato col="col-md-4" label="Apellidos" valor={cliente.apellidos} />
        <Dato col="col-md-4" label="Correo" valor={cliente.correo} />
      </div>
      <h3 className="h6 fw-bold">Dirección de entrega</h3>
      <div className="row g-2 mb-3">
        <Dato col="col-md-8" label="Calle" valor={direccion.calle} />
        <Dato col="col-md-4" label="Departamento" valor={direccion.depto || "—"} />
        <Dato col="col-md-6" label="Región" valor={direccion.region} />
        <Dato col="col-md-6" label="Comuna" valor={direccion.comuna} />
        {direccion.indicaciones && <Dato col="col-12" label="Indicaciones" valor={direccion.indicaciones} />}
      </div>
      <div className="table-responsive">
        <table className="table table-sm align-middle">
          <thead className="table-light">
            <tr><th>Producto</th><th className="text-end">Precio</th><th className="text-center">Cant.</th><th className="text-end">Subtotal</th></tr>
          </thead>
          <tbody>
            {items.map((i) => (
              <tr key={i.productoId}>
                <td><div className="d-flex align-items-center gap-2"><img src={i.img} alt="" className="thumb" /><span className="small">{i.nombre}</span></div></td>
                <td className="text-end">{formatoCLP(i.precioUnitario)}</td>
                <td className="text-center">{i.cantidad}</td>
                <td className="text-end">{formatoCLP(i.subtotal)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr><td colSpan="3" className="text-end small">Subtotal</td><td className="text-end">{formatoCLP(orden.subtotal)}</td></tr>
            <tr><td colSpan="3" className="text-end small">{envio ? envio.nombre : "Envío"}</td><td className="text-end">{orden.costoEnvio ? formatoCLP(orden.costoEnvio) : "Gratis"}</td></tr>
          </tfoot>
        </table>
      </div>
      <div className="total-pagado card card-toy text-center py-3">
        <span className="fs-5">Total: <strong data-testid="total-orden">{formatoCLP(orden.total)}</strong></span>
        <span className="small text-secondary">Orden {orden.numero} · {formatoFecha(orden.fecha)}</span>
      </div>
    </div>
  );
}

function Dato({ col, label, valor }) {
  return (
    <div className={col}>
      <div className="small text-secondary">{label}</div>
      <div className="form-control-plaintext bg-light rounded px-2 py-1 small">{valor}</div>
    </div>
  );
}
