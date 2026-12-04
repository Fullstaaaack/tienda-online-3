import { useState } from "react";
import { Link } from "react-router-dom";
import EstadoCarga from "../../components/common/EstadoCarga";
import { useNotificaciones } from "../../components/common/Notificaciones";
import { useApi } from "../../hooks/useApi";
import { categoriasService, productosService } from "../../services";
import { formatoCLP } from "../../utils/formato";

/** Listado de productos del admin con búsqueda y eliminación (GET + DELETE /productos). */
export default function AdminProductos({ confirmar = (m) => window.confirm(m) }) {
  const { datos: productos, cargando, error, recargar } = useApi(() => productosService.listar(), [], []);
  const { datos: categorias } = useApi(() => categoriasService.listar(), [], []);
  const [texto, setTexto] = useState("");
  const { notificar } = useNotificaciones();

  const visibles = productos.filter((p) => `${p.codigo} ${p.nombre}`.toLowerCase().includes(texto.toLowerCase()));
  const nombreCat = (id) => categorias.find((c) => c.id === id)?.nombre || "—";

  const eliminar = async (p) => {
    if (!confirmar(`¿Eliminar "${p.nombre}" del catálogo?`)) return;
    try {
      await productosService.eliminar(p.id); // DELETE /productos/:id
      notificar("Producto eliminado.");
    } catch (e) {
      notificar(e.message, "danger");
    }
  };

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="h4 fw-bold mb-0">Productos</h1>
        <div className="d-flex flex-wrap gap-2">
          <Link to="/admin/productos/criticos" className="btn btn-sm btn-outline-danger"><i className="bi bi-exclamation-triangle me-1" />Críticos</Link>
          <Link to="/admin/productos/reportes" className="btn btn-sm btn-outline-secondary"><i className="bi bi-bar-chart me-1" />Reportes</Link>
          <Link to="/admin/productos/nuevo" className="btn btn-sm btn-toyworld"><i className="bi bi-plus-lg me-1" />Nuevo producto</Link>
        </div>
      </div>
      <input type="search" className="form-control mb-3" placeholder="Buscar por código o nombre" aria-label="Buscar producto" value={texto} onChange={(e) => setTexto(e.target.value)} />
      <EstadoCarga cargando={cargando} error={error} onReintentar={recargar}>
        <div className="card card-toy table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr><th>Código</th><th>Nombre</th><th className="d-none d-md-table-cell">Categoría</th><th>Precio</th><th>Stock</th><th className="d-none d-sm-table-cell">Estado</th><th /></tr>
            </thead>
            <tbody>
              {visibles.map((p) => (
                <tr key={p.id} data-testid="fila-producto">
                  <td className="small">{p.codigo}</td>
                  <td><Link to={`/admin/productos/${p.id}`} className="text-decoration-none">{p.nombre}</Link></td>
                  <td className="d-none d-md-table-cell">{nombreCat(p.categoriaId)}</td>
                  <td>{formatoCLP(p.precio)}{p.descuento > 0 && <span className="badge bg-warning text-dark ms-1">-{p.descuento}%</span>}</td>
                  <td className={p.stock <= p.stockCritico ? "text-danger fw-bold" : ""}>{p.stock}</td>
                  <td className="d-none d-sm-table-cell"><span className={`badge ${p.activo ? "bg-success" : "bg-secondary"}`}>{p.activo ? "Activo" : "Inactivo"}</span></td>
                  <td className="text-end text-nowrap">
                    <Link to={`/admin/productos/${p.id}/editar`} className="btn btn-sm btn-outline-primary me-1" aria-label={`Editar ${p.nombre}`}><i className="bi bi-pencil" /></Link>
                    <button className="btn btn-sm btn-outline-danger" aria-label={`Eliminar ${p.nombre}`} onClick={() => eliminar(p)}><i className="bi bi-trash" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </EstadoCarga>
    </>
  );
}
