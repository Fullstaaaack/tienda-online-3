import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import Precio from "../../components/productos/Precio";
import ProductList from "../../components/productos/ProductList";
import EstadoVacio from "../../components/common/EstadoVacio";
import { useNotificaciones } from "../../components/common/Notificaciones";
import { useCart } from "../../context/CartContext";
import EstadoCarga from "../../components/common/EstadoCarga";
import { categoriasService, productosService } from "../../services";
import { useApi } from "../../hooks/useApi";

export default function DetalleProducto() {
  const { id } = useParams();
  const { datos: producto, cargando, error } = useApi(() => productosService.obtener(id), [id]);
  const { datos: categorias } = useApi(() => categoriasService.listar(), [], []);
  const { datos: relacionados } = useApi(async () => (producto
    ? (await productosService.porCategoria(producto.categoriaId)).filter((p) => p.id !== producto.id).slice(0, 4)
    : []), [id, producto?.categoriaId], []);
  const [cantidad, setCantidad] = useState(1);
  const { agregar } = useCart();
  const { notificar } = useNotificaciones();

  if (cargando || error) return <div className="container"><EstadoCarga cargando={cargando} error={error} /></div>;
  if (!producto || !producto.activo) {
    return <div className="container"><EstadoVacio icono="emoji-frown" titulo="Producto no encontrado" mensaje="El juguete que buscas no existe o ya no está disponible."><Link to="/productos" className="btn btn-toyworld">Volver al catálogo</Link></EstadoVacio></div>;
  }

  const categoria = categorias.find((c) => c.id === producto.categoriaId);
  const sinStock = producto.stock <= 0;
  const onAgregar = (p, n = 1) => { const r = agregar(p, n); notificar(r.mensaje, r.ok ? "success" : "danger"); };

  return (
    <div className="container">
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb small">
          <li className="breadcrumb-item"><Link to="/">Home</Link></li>
          <li className="breadcrumb-item"><Link to="/productos">Productos</Link></li>
          {categoria && <li className="breadcrumb-item"><Link to={`/categorias/${categoria.slug}`}>{categoria.nombre}</Link></li>}
          <li className="breadcrumb-item active" aria-current="page">{producto.nombre}</li>
        </ol>
      </nav>
      <div className="row g-4 mb-5">
        <div className="col-md-6">
          <div className="card card-toy overflow-hidden"><div className="ratio ratio-4x3"><img src={producto.img} alt={producto.nombre} className="object-fit-cover" /></div></div>
        </div>
        <div className="col-md-6">
          <span className="badge bg-light text-dark border mb-2">{categoria?.nombre}</span>
          <h1 className="h2 fw-bold">{producto.nombre}</h1>
          <p className="small text-secondary">Código: {producto.codigo}</p>
          <Precio producto={producto} grande />
          <p className="mt-3">{producto.descripcion}</p>
          <p className={`small ${sinStock ? "text-danger" : "text-success"}`}>{sinStock ? "Sin stock" : `${producto.stock} unidades disponibles`}</p>
          <div className="d-flex gap-2 align-items-center" style={{ maxWidth: 360 }}>
            <label htmlFor="cantidad" className="visually-hidden">Cantidad</label>
            <input id="cantidad" type="number" className="form-control" style={{ width: 90 }} min="1" max={producto.stock}
              value={cantidad} disabled={sinStock}
              onChange={(e) => setCantidad(Math.max(1, Math.min(producto.stock, parseInt(e.target.value, 10) || 1)))} />
            <button className="btn btn-toyworld flex-grow-1" disabled={sinStock} onClick={() => onAgregar(producto, cantidad)}>
              <i className="bi bi-cart-plus me-1" />Añadir al carrito
            </button>
          </div>
        </div>
      </div>
      {relacionados.length > 0 && (
        <section aria-labelledby="titulo-relacionados">
          <h2 id="titulo-relacionados" className="h5 fw-bold mb-3">También te puede gustar</h2>
          <ProductList productos={relacionados} categorias={categorias} onAgregar={onAgregar} />
        </section>
      )}
    </div>
  );
}
