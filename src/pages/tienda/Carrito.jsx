import { Link, useNavigate } from "react-router-dom";
import CartTable from "../../components/carrito/CartTable";
import EstadoVacio from "../../components/common/EstadoVacio";
import EstadoCarga from "../../components/common/EstadoCarga";
import { useCart } from "../../context/CartContext";
import { formatoCLP } from "../../utils/formato";

export default function Carrito() {
  const { detalle, total, unidades, cambiarCantidad, quitar, vaciar, cargando, items } = useCart();
  const navigate = useNavigate();

  if (cargando && items.length) return <div className="container"><EstadoCarga cargando /></div>;

  if (!detalle.length) {
    return (
      <div className="container">
        <h1 className="h3 fw-bold">Carrito de compras</h1>
        <EstadoVacio icono="cart-x" titulo="Tu carrito está vacío" mensaje="Agrega juguetes desde el catálogo para comenzar.">
          <Link to="/productos" className="btn btn-toyworld">Ir al catálogo</Link>
        </EstadoVacio>
      </div>
    );
  }

  return (
    <div className="container">
      <h1 className="h3 fw-bold mb-4">Carrito de compras</h1>
      <div className="row g-4">
        <div className="col-lg-8">
          <div className="card card-toy p-2 p-md-3">
            <CartTable detalle={detalle} onCambiarCantidad={cambiarCantidad} onQuitar={quitar} />
          </div>
        </div>
        <div className="col-lg-4">
          <aside className="card card-toy p-4 sticky-lg-top resumen-carrito" aria-label="Resumen del carrito">
            <h2 className="h5 fw-bold">Resumen</h2>
            <div className="d-flex justify-content-between small"><span>Productos</span><span>{unidades}</span></div>
            <div className="d-flex justify-content-between small mb-2"><span>Envío</span><span>Se calcula en el checkout</span></div>
            <hr />
            <div className="d-flex justify-content-between align-items-center mb-3">
              <span className="fw-semibold">Total</span>
              <span className="fs-4 fw-bold text-brand" data-testid="total-carrito-pagina">{formatoCLP(total)}</span>
            </div>
            <button className="btn btn-success w-100 mb-2" onClick={() => navigate("/checkout")}>Comprar ahora</button>
            <button className="btn btn-outline-secondary w-100" onClick={vaciar}>Limpiar carrito</button>
          </aside>
        </div>
      </div>
    </div>
  );
}
