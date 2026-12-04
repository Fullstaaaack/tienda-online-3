import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { categoriasService } from "../../services";
import { useApi } from "../../hooks/useApi";
import { formatoCLP } from "../../utils/formato";

/**
 * Barra de navegación de la tienda (responsiva con Bootstrap).
 * Estado propio: menú colapsado (móvil), dropdowns y texto de búsqueda.
 */
export default function Header() {
  const { usuario, esAdmin, logout } = useAuth();
  const { total, unidades } = useCart();
  const { datos: categorias } = useApi(() => categoriasService.listar(), [], []);
  const navigate = useNavigate();
  const location = useLocation();

  const [menuAbierto, setMenuAbierto] = useState(false);
  const [dropdown, setDropdown] = useState(null); // "categorias" | "usuario" | null
  const [busqueda, setBusqueda] = useState("");
  const ref = useRef(null);

  // Cierra menús al cambiar de página
  useEffect(() => { setMenuAbierto(false); setDropdown(null); }, [location.pathname]);

  // Cierra dropdowns al hacer clic fuera
  useEffect(() => {
    const fuera = (e) => { if (ref.current && !ref.current.contains(e.target)) setDropdown(null); };
    document.addEventListener("click", fuera);
    return () => document.removeEventListener("click", fuera);
  }, []);

  const toggle = (nombre) => setDropdown((d) => (d === nombre ? null : nombre));

  const buscar = (e) => {
    e.preventDefault();
    navigate(`/productos?q=${encodeURIComponent(busqueda.trim())}`);
  };

  const salir = () => { logout(); navigate("/"); };

  const linkClass = ({ isActive }) => `nav-link px-lg-3 ${isActive ? "active" : ""}`;

  const formBusqueda = (clase) => (
    <form className={clase} role="search" onSubmit={buscar}>
      <input className="form-control form-control-sm me-2" type="search" placeholder="Buscar juguetes" aria-label="Buscar"
        value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
      <button className="btn btn-outline-brand btn-sm" type="submit">Buscar</button>
    </form>
  );

  const zonaUsuario = (clase) => usuario ? (
    <div className={`dropdown ${clase}`}>
      <button className="btn btn-light btn-sm dropdown-toggle" aria-expanded={dropdown === "usuario"}
        onClick={(e) => { e.stopPropagation(); toggle("usuario"); }}>
        <i className="bi bi-person-circle me-1" />{usuario.nombre}
      </button>
      <ul className={`dropdown-menu dropdown-menu-end ${dropdown === "usuario" ? "show" : ""}`}>
        <li><span className="dropdown-item-text small text-secondary">{usuario.correo}</span></li>
        <li><Link className="dropdown-item" to="/mi-cuenta"><i className="bi bi-bag-check me-2" />Mi cuenta y compras</Link></li>
        {esAdmin && <li><Link className="dropdown-item" to="/admin"><i className="bi bi-speedometer2 me-2" />Panel administrador</Link></li>}
        <li><hr className="dropdown-divider" /></li>
        <li><button className="dropdown-item text-danger" onClick={salir}><i className="bi bi-box-arrow-right me-2" />Cerrar sesión</button></li>
      </ul>
    </div>
  ) : (
    <div className={`d-flex gap-2 ${clase}`}>
      <Link to="/login" className="btn btn-outline-brand btn-sm text-nowrap">Iniciar sesión</Link>
      <Link to="/registro" className="btn btn-toyworld btn-sm text-nowrap">Crear cuenta</Link>
    </div>
  );

  return (
    <header className="navbar-toyworld sticky-top" ref={ref}>
      <nav className="navbar navbar-expand-lg py-2 flex-column" aria-label="Navegación principal">
        {/* Fila 1: marca, buscador, sesión y carrito */}
        <div className="container align-items-center">
          <Link className="navbar-brand brand-title" to="/">🧸 ToyWorld</Link>
          {formBusqueda("d-none d-lg-flex mx-auto buscador-header")}
          <div className="d-flex align-items-center gap-2">
            {zonaUsuario("d-none d-lg-flex")}
            <Link to="/carrito" className="btn btn-carrito btn-sm" aria-label={`Carrito, ${unidades} productos`}>
              <i className="bi bi-cart3 me-1" aria-hidden="true" />
              <span className="d-none d-sm-inline">Carrito </span>
              <span data-testid="total-carrito">{formatoCLP(total)}</span>
              {unidades > 0 && <span className="badge rounded-pill bg-white text-dark ms-1" data-testid="badge-carrito">{unidades}</span>}
            </Link>
            <button className="navbar-toggler" type="button" aria-controls="menu-principal" aria-expanded={menuAbierto}
              aria-label="Abrir menú" onClick={() => setMenuAbierto((m) => !m)}>
              <span className="navbar-toggler-icon" />
            </button>
          </div>
        </div>

        {/* Fila 2: navegación (colapsable en móvil) */}
        <div className="container">
          <div id="menu-principal" className={`collapse navbar-collapse ${menuAbierto ? "show" : ""}`}>
            <ul className="navbar-nav mx-lg-auto">
              <li className="nav-item"><NavLink end to="/" className={linkClass}>Home</NavLink></li>
              <li className="nav-item"><NavLink to="/productos" className={linkClass}>Productos</NavLink></li>
              <li className="nav-item dropdown">
                <button className="nav-link dropdown-toggle px-lg-3 btn btn-link" aria-expanded={dropdown === "categorias"}
                  onClick={(e) => { e.stopPropagation(); toggle("categorias"); }}>Categorías</button>
                <ul className={`dropdown-menu ${dropdown === "categorias" ? "show" : ""}`}>
                  <li><Link className="dropdown-item fw-medium" to="/categorias">Ver todas</Link></li>
                  <li><hr className="dropdown-divider" /></li>
                  {categorias.map((c) => (
                    <li key={c.id}><Link className="dropdown-item" to={`/categorias/${c.slug}`}>{c.nombre}</Link></li>
                  ))}
                </ul>
              </li>
              <li className="nav-item"><NavLink to="/ofertas" className={linkClass}>Ofertas</NavLink></li>
              <li className="nav-item"><NavLink to="/nosotros" className={linkClass}>Nosotros</NavLink></li>
              <li className="nav-item"><NavLink to="/blogs" className={linkClass}>Blog</NavLink></li>
              <li className="nav-item"><NavLink to="/contacto" className={linkClass}>Contacto</NavLink></li>
            </ul>
            {/* En móvil, el buscador y la sesión van dentro del menú colapsable */}
            {formBusqueda("d-flex d-lg-none my-2")}
            {zonaUsuario("d-lg-none mb-2")}
          </div>
        </div>
      </nav>
    </header>
  );
}
