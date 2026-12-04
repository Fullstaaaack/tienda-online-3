import { Link, useParams } from "react-router-dom";
import EstadoCarga from "../../components/common/EstadoCarga";
import { useApi } from "../../hooks/useApi";
import { ordenesService, usuariosService } from "../../services";
import { formatoCLP, formatoFecha, nombreCompleto } from "../../utils/formato";
import { COLOR_ESTADO } from "./Ordenes";

export default function HistorialCompras() {
  const { id } = useParams();
  const { datos: usuario, cargando, error } = useApi(() => usuariosService.obtener(id), [id]);
  const { datos: ordenes } = useApi(() => ordenesService.porUsuario(id), [id], []);
  if (cargando || error) return <EstadoCarga cargando={cargando} error={error} />;
  if (!usuario) return <p>Usuario no encontrado. <Link to="/admin/usuarios">Volver</Link></p>;
  const totalPagado = ordenes.filter((o) => o.estado === "pagada").reduce((a, o) => a + o.total, 0);

  return (
    <>
      <Link to="/admin/usuarios" className="small"><i className="bi bi-arrow-left me-1" />Volver a usuarios</Link>
      <h1 className="h4 fw-bold mt-2">Historial de compras</h1>
      <p className="text-secondary">{nombreCompleto(usuario)} · {usuario.correo} · Total pagado: <strong>{formatoCLP(totalPagado)}</strong></p>
      <div className="card card-toy table-responsive">
        <table className="table align-middle mb-0">
          <thead className="table-light"><tr><th>N° orden</th><th>Fecha</th><th>Productos</th><th>Total</th><th>Estado</th><th /></tr></thead>
          <tbody>
            {ordenes.map((o) => (
              <tr key={o.id}>
                <td>{o.numero}</td><td>{formatoFecha(o.fecha)}</td><td>{o.items.reduce((a, i) => a + i.cantidad, 0)}</td>
                <td>{formatoCLP(o.total)}</td><td><span className={`badge bg-${COLOR_ESTADO[o.estado]}`}>{o.estado}</span></td>
                <td className="text-end"><Link className="btn btn-sm btn-outline-primary" to={`/admin/ordenes/${o.id}`}>Ver boleta</Link></td>
              </tr>
            ))}
            {!ordenes.length && <tr><td colSpan="6" className="text-center text-secondary py-4">Este usuario aún no tiene compras.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
