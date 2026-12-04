import { Link } from "react-router-dom";
import EstadoCarga from "../../components/common/EstadoCarga";
import { useApi } from "../../hooks/useApi";
import { productosService } from "../../services";

export default function ProductosCriticos() {
  const { datos: criticos, cargando, error, recargar } = useApi(() => productosService.criticos(), [], []);
  return (
    <>
      <Link to="/admin/productos" className="small"><i className="bi bi-arrow-left me-1" />Volver a productos</Link>
      <h1 className="h4 fw-bold mt-2">Listado de productos críticos</h1>
      <p className="small text-secondary">Productos con stock igual o menor a su stock crítico. Requieren reposición.</p>
      <EstadoCarga cargando={cargando} error={error} onReintentar={recargar}>
      <div className="card card-toy table-responsive">
        <table className="table align-middle mb-0">
          <thead className="table-light"><tr><th>Código</th><th>Nombre</th><th>Stock</th><th>Crítico</th><th /></tr></thead>
          <tbody>
            {criticos.map((p) => (
              <tr key={p.id} className={p.stock === 0 ? "table-danger" : "table-warning"}>
                <td>{p.codigo}</td><td>{p.nombre}</td><td className="fw-bold">{p.stock}</td><td>{p.stockCritico}</td>
                <td className="text-end"><Link className="btn btn-sm btn-outline-dark" to={`/admin/productos/${p.id}/editar`}>Reponer</Link></td>
              </tr>
            ))}
            {!criticos.length && <tr><td colSpan="5" className="text-center text-success py-4">No hay productos críticos 🎉</td></tr>}
          </tbody>
        </table>
      </div>
      </EstadoCarga>
    </>
  );
}
