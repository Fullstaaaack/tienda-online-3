import { Link } from "react-router-dom";
import Precio from "./Precio";

/** Tarjeta de producto. Recibe el producto y el callback para añadir al carrito. */
export default function ProductCard({ producto, nombreCategoria, onAgregar }) {
  const sinStock = producto.stock <= 0 || !producto.activo;
  return (
    <article className="card card-toy h-100 product-card" data-testid="product-card">
      <Link to={`/productos/${producto.id}`} className="ratio ratio-4x3 product-card__img">
        <img src={producto.img} alt={producto.nombre} loading="lazy" />
      </Link>
      {producto.descuento > 0 && <span className="badge bg-danger product-card__oferta">Oferta</span>}
      <div className="card-body d-flex flex-column p-3">
        {nombreCategoria && <span className="badge bg-light text-dark border mb-2 align-self-start">{nombreCategoria}</span>}
        <h3 className="h6 fw-bold mb-1">
          <Link to={`/productos/${producto.id}`} className="text-dark text-decoration-none">{producto.nombre}</Link>
        </h3>
        <Precio producto={producto} />
        <p className={`small mb-3 mt-1 ${sinStock ? "text-danger" : "text-success"}`}>
          {sinStock ? "Sin stock" : `${producto.stock} disponibles`}
        </p>
        <button className="btn btn-toyworld btn-sm w-100 mt-auto" disabled={sinStock} onClick={() => onAgregar(producto)}>
          <i className="bi bi-cart-plus me-1" aria-hidden="true" />
          {sinStock ? "Agotado" : "Añadir al carrito"}
        </button>
      </div>
    </article>
  );
}
