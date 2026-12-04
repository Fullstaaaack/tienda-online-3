import { Link, useParams } from "react-router-dom";
import ResumenOrden from "../../components/checkout/ResumenOrden";
import EstadoCarga from "../../components/common/EstadoCarga";
import { useApi } from "../../hooks/useApi";
import { ordenesService } from "../../services";
import { COLOR_ESTADO } from "./Ordenes";

export default function DetalleOrden() {
  const { id } = useParams();
  const { datos: orden, cargando, error } = useApi(() => ordenesService.obtener(id), [id]);
  if (cargando || error) return <EstadoCarga cargando={cargando} error={error} />;
  if (!orden) return <p>Orden no encontrada. <Link to="/admin/ordenes">Volver</Link></p>;
  return (
    <>
      <Link to="/admin/ordenes" className="small no-print"><i className="bi bi-arrow-left me-1" />Volver a órdenes</Link>
      <div className="card card-toy p-3 p-md-4 mt-2" style={{ maxWidth: 860 }}>
        <div className="d-flex flex-wrap justify-content-between gap-2 mb-3">
          <h1 className="h4 fw-bold mb-0">Boleta {orden.numero}</h1>
          <span className={`badge bg-${COLOR_ESTADO[orden.estado]} align-self-start`}>{orden.estado}</span>
        </div>
        <ResumenOrden orden={orden} />
        <div className="d-flex gap-2 mt-3 no-print">
          <button className="btn btn-danger btn-sm" onClick={() => window.print()}><i className="bi bi-printer me-1" />Imprimir boleta</button>
        </div>
      </div>
    </>
  );
}
