import { Link, useParams } from "react-router-dom";
import Precio from "../../components/productos/Precio";
import EstadoCarga from "../../components/common/EstadoCarga";
import { useApi } from "../../hooks/useApi";
import { categoriasService, ordenesService, productosService } from "../../services";

export default function MostrarProducto() {
  const { id } = useParams();
  const { datos: producto, cargando, error } = useApi(() => productosService.obtener(id), [id]);
  const { datos: categoria } = useApi(() => (producto ? categoriasService.obtener(producto.categoriaId) : Promise.resolve(null)), [producto?.categoriaId]);
  const { datos: vendidos } = useApi(async () => (await ordenesService.listar({ estado: "pagada" }))
    .flatMap((o) => o.items).filter((i) => i.productoId === Number(id)).reduce((a, i) => a + i.cantidad, 0), [id], 0);

  if (cargando || error) return <EstadoCarga cargando={cargando} error={error} />;
  if (!producto) return <p>Producto no encontrado. <Link to="/admin/productos">Volver</Link></p>;
  return (
    <>
      <Link to="/admin/productos" className="small"><i className="bi bi-arrow-left me-1" />Volver a productos</Link>
      <div className="card card-toy p-3 p-md-4 mt-2">
        <div className="row g-4">
          <div className="col-md-4"><img src={producto.img} alt={producto.nombre} className="img-fluid rounded-3" /></div>
          <div className="col-md-8">
            <h1 className="h4 fw-bold">{producto.nombre}</h1>
            <p className="small text-secondary">{producto.codigo} · {categoria?.nombre}</p>
            <Precio producto={producto} grande />
            <p className="mt-3">{producto.descripcion}</p>
            <ul className="list-inline small">
              <li className="list-inline-item badge bg-light text-dark border">Stock: {producto.stock}</li>
              <li className="list-inline-item badge bg-light text-dark border">Stock crítico: {producto.stockCritico}</li>
              <li className="list-inline-item badge bg-light text-dark border">Unidades vendidas: {vendidos}</li>
              <li className={`list-inline-item badge ${producto.activo ? "bg-success" : "bg-secondary"}`}>{producto.activo ? "Activo" : "Inactivo"}</li>
            </ul>
            <Link to={`/admin/productos/${producto.id}/editar`} className="btn btn-toyworld btn-sm"><i className="bi bi-pencil me-1" />Editar producto</Link>
          </div>
        </div>
      </div>
    </>
  );
}
