import { Link } from "react-router-dom";
import { useNotificaciones } from "../../components/common/Notificaciones";
import EstadoCarga from "../../components/common/EstadoCarga";
import { useApi } from "../../hooks/useApi";
import { categoriasService, productosService } from "../../services";

export default function AdminCategorias({ confirmar = (m) => window.confirm(m) }) {
  const { datos: categorias, cargando, error, recargar } = useApi(() => categoriasService.listar(), [], []);
  const { datos: productos } = useApi(() => productosService.listar(), [], []);
  const { notificar } = useNotificaciones();
  const contar = (id) => productos.filter((p) => p.categoriaId === id).length;

  const eliminar = async (c) => {
    if (!confirmar(`¿Eliminar la categoría "${c.nombre}"?`)) return;
    try {
      const ok = await categoriasService.eliminar(c.id);
      notificar(ok ? "Categoría eliminada." : "No se puede eliminar: tiene productos asociados.", ok ? "success" : "danger");
    } catch (e) {
      notificar(e.message, "danger");
    }
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h4 fw-bold mb-0">Categorías</h1>
        <Link to="/admin/categorias/nueva" className="btn btn-sm btn-toyworld"><i className="bi bi-plus-lg me-1" />Nueva categoría</Link>
      </div>
      <EstadoCarga cargando={cargando} error={error} onReintentar={recargar}>
      <div className="card card-toy table-responsive">
        <table className="table align-middle mb-0">
          <thead className="table-light"><tr><th>Nombre</th><th className="d-none d-md-table-cell">Descripción</th><th>Productos</th><th /></tr></thead>
          <tbody>
            {categorias.map((c) => (
              <tr key={c.id}>
                <td className="fw-medium">{c.nombre}</td>
                <td className="d-none d-md-table-cell small text-secondary">{c.descripcion}</td>
                <td>{contar(c.id)}</td>
                <td className="text-end text-nowrap">
                  <Link to={`/admin/categorias/${c.id}/editar`} className="btn btn-sm btn-outline-primary me-1" aria-label={`Editar ${c.nombre}`}><i className="bi bi-pencil" /></Link>
                  <button className="btn btn-sm btn-outline-danger" aria-label={`Eliminar ${c.nombre}`} onClick={() => eliminar(c)}><i className="bi bi-trash" /></button>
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
