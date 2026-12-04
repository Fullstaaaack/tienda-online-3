import { useState } from "react";
import { Link } from "react-router-dom";
import EstadoCarga from "../../components/common/EstadoCarga";
import { useApi } from "../../hooks/useApi";
import { ordenesService } from "../../services";
import { formatoCLP, formatoFecha, nombreCompleto } from "../../utils/formato";

export const COLOR_ESTADO = { pagada: "success", rechazada: "danger", pendiente: "secondary" };

export default function Ordenes() {
  const { datos: ordenes, cargando, error, recargar } = useApi(() => ordenesService.listar(), [], []);
  const [estado, setEstado] = useState("");
  const visibles = estado ? ordenes.filter((o) => o.estado === estado) : ordenes;

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="h4 fw-bold mb-0">Órdenes / Boletas</h1>
        <select className="form-select form-select-sm w-auto" aria-label="Filtrar por estado" value={estado} onChange={(e) => setEstado(e.target.value)}>
          <option value="">Todos los estados</option>
          <option value="pagada">Pagadas</option>
          <option value="rechazada">Rechazadas</option>
          <option value="pendiente">Pendientes</option>
        </select>
      </div>
      <EstadoCarga cargando={cargando} error={error} onReintentar={recargar}>
      <div className="card card-toy table-responsive">
        <table className="table table-hover align-middle mb-0">
          <thead className="table-light"><tr><th>N° orden</th><th>Fecha</th><th>Cliente</th><th className="d-none d-md-table-cell">Comuna</th><th>Total</th><th>Estado</th><th /></tr></thead>
          <tbody>
            {visibles.map((o) => (
              <tr key={o.id}>
                <td className="fw-medium">{o.numero}</td>
                <td>{formatoFecha(o.fecha)}</td>
                <td>{nombreCompleto(o.cliente)}</td>
                <td className="d-none d-md-table-cell">{o.direccion.comuna}</td>
                <td>{formatoCLP(o.total)}</td>
                <td><span className={`badge bg-${COLOR_ESTADO[o.estado]}`}>{o.estado}</span></td>
                <td className="text-end"><Link to={`/admin/ordenes/${o.id}`} className="btn btn-sm btn-outline-primary">Mostrar boleta</Link></td>
              </tr>
            ))}
            {!visibles.length && <tr><td colSpan="7" className="text-center text-secondary py-4">No hay órdenes.</td></tr>}
          </tbody>
        </table>
      </div>
      </EstadoCarga>
    </>
  );
}
