import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="site-footer mt-5 pt-5 pb-4">
      <div className="container">
        <div className="row g-4">
          <div className="col-md-4">
            <div className="brand-title mb-2">🧸 ToyWorld</div>
            <p className="small text-secondary mb-0">Juguetes para todas las edades, con despacho a todo Chile.</p>
          </div>
          <div className="col-6 col-md-4">
            <h2 className="h6 fw-bold">Tienda</h2>
            <ul className="list-unstyled small">
              <li><Link to="/productos">Productos</Link></li>
              <li><Link to="/categorias">Categorías</Link></li>
              <li><Link to="/ofertas">Ofertas</Link></li>
            </ul>
          </div>
          <div className="col-6 col-md-4">
            <h2 className="h6 fw-bold">Contacto</h2>
            <ul className="list-unstyled small text-secondary">
              <li><i className="bi bi-telephone me-1" />+56 9 1234 4321</li>
              <li><i className="bi bi-envelope me-1" />contacto@toyworld.cl</li>
              <li><Link to="/contacto">Escríbenos</Link></li>
            </ul>
          </div>
        </div>
        <hr />
        <p className="small text-secondary text-center mb-0">&copy; 2026 ToyWorld — Proyecto académico DSY1104 Desarrollo Fullstack II</p>
      </div>
    </footer>
  );
}
