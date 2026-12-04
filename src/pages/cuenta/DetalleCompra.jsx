import { Link, useParams } from "react-router-dom";
import ResumenOrden from "../../components/checkout/ResumenOrden";
import EstadoCarga from "../../components/common/EstadoCarga";
import EstadoVacio from "../../components/common/EstadoVacio";
import { useApi } from "../../hooks/useApi";
import { ordenesService } from "../../services";
import { COLOR_ESTADO } from "./MiCuenta";

/** Boleta de una compra propia. El backend responde 404 si la orden es de otro usuario. */
export default function DetalleCompra() {
  const { id } = useParams();
  const { datos: orden, cargando, error } = useApi(() => ordenesService.obtener(id), [id]);

  if (cargando || error) return <div className="container"><EstadoCarga cargando={cargando} error={error} /></div>;
  if (!orden) {
    return (
      <div className="container">
        <EstadoVacio icono="receipt" titulo="Compra no encontrada"><Link to="/mi-cuenta" className="btn btn-toyworld">Volver a mi cuenta</Link></EstadoVacio>
      </div>
    );
  }
  return (
    <div className="container" style={{ maxWidth: 860 }}>
      <Link to="/mi-cuenta" className="small no-print"><i className="bi bi-arrow-left me-1" />Volver a mi cuenta</Link>
      <div className="card card-toy p-3 p-md-4 mt-2">
        <div className="d-flex flex-wrap justify-content-between gap-2 mb-3">
          <h1 className="h4 fw-bold mb-0">Boleta {orden.numero}</h1>
          <span className={`badge bg-${COLOR_ESTADO[orden.estado]} align-self-start`}>{orden.estado}</span>
        </div>
        <ResumenOrden orden={orden} />
        <div className="mt-3 no-print">
          <button className="btn btn-danger btn-sm" onClick={() => window.print()}><i className="bi bi-printer me-1" />Imprimir boleta</button>
        </div>
      </div>
    </div>
  );
}
