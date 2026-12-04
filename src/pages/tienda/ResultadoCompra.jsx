import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import ResumenOrden from "../../components/checkout/ResumenOrden";
import EstadoVacio from "../../components/common/EstadoVacio";
import { useNotificaciones } from "../../components/common/Notificaciones";
import EstadoCarga from "../../components/common/EstadoCarga";
import { ordenesService } from "../../services";
import { useApi } from "../../hooks/useApi";

/**
 * Vista de compra exitosa o pago rechazado (según la prop `exito`).
 * La orden llega desde el checkout en el state de la navegación (así funciona también
 * para visitantes, que no pueden consultar GET /api/ordenes/:id). Si se recarga la
 * página, se consulta a la API (requiere sesión del dueño o de un admin).
 */
export default function ResultadoCompra({ exito }) {
  const { id } = useParams();
  const { state } = useLocation();
  const desdeCheckout = state?.orden && String(state.orden.id) === String(id) ? state.orden : null;
  const { datos: consultada, cargando, error } = useApi(
    () => (desdeCheckout ? Promise.resolve(desdeCheckout) : ordenesService.obtener(id)), [id]
  );
  const orden = desdeCheckout || consultada;
  const navigate = useNavigate();
  const { notificar } = useNotificaciones();

  if (!desdeCheckout && (cargando || error)) return <div className="container"><EstadoCarga cargando={cargando} error={error} /></div>;
  if (!orden) return <div className="container"><EstadoVacio icono="receipt" titulo="Orden no encontrada"><Link to="/" className="btn btn-toyworld">Volver al inicio</Link></EstadoVacio></div>;

  return (
    <div className="container" style={{ maxWidth: 860 }}>
      <div className="card card-toy p-3 p-md-4">
        <div className="d-flex flex-column flex-md-row justify-content-between gap-2 mb-3">
          {exito ? (
            <h1 className="h4 fw-bold text-success mb-0"><i className="bi bi-check-circle me-2" />Se ha realizado la compra. nro #{orden.numero}</h1>
          ) : (
            <h1 className="h4 fw-bold text-danger mb-0"><i className="bi bi-x-circle me-2" />No se pudo realizar el pago. nro #{orden.numero}</h1>
          )}
          <span className="small text-secondary">Código orden: ORDER{String(orden.id).padStart(5, "0")}</span>
        </div>

        {!exito && (
          <div className="text-center mb-4">
            <p className="text-secondary small mb-2">{state?.motivo || "La transacción fue rechazada."} Tus productos siguen en el carrito.</p>
            <button className="btn btn-success" onClick={() => navigate("/checkout")}>VOLVER A REALIZAR EL PAGO</button>
          </div>
        )}

        <ResumenOrden orden={orden} />

        {exito && (
          <div className="d-flex flex-wrap justify-content-center gap-2 mt-3 no-print">
            <button className="btn btn-danger btn-sm" onClick={() => window.print()}><i className="bi bi-filetype-pdf me-1" />Imprimir boleta en PDF</button>
            <button className="btn btn-success btn-sm" onClick={() => notificar(`Boleta enviada a ${orden.cliente.correo}`)}><i className="bi bi-envelope me-1" />Enviar boleta por email</button>
            <Link to="/productos" className="btn btn-outline-secondary btn-sm">Seguir comprando</Link>
          </div>
        )}
      </div>
    </div>
  );
}
