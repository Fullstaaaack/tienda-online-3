import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export const MENU_ADMIN = [
  { to: "/admin", texto: "Dashboard", icono: "speedometer2", end: true },
  { to: "/admin/ordenes", texto: "Órdenes", icono: "receipt" },
  { to: "/admin/productos", texto: "Productos", icono: "box-seam" },
  { to: "/admin/categorias", texto: "Categorías", icono: "tags" },
  { to: "/admin/usuarios", texto: "Usuarios", icono: "people" },
  { to: "/admin/reportes", texto: "Reportes", icono: "graph-up" },
  { to: "/admin/perfil", texto: "Perfil", icono: "person-circle" }
];

/** Layout del panel administrativo: sidebar fijo en escritorio y desplegable (offcanvas) en móvil. */
export default function AdminLayout() {
  const { usuario, logout } = useAuth();
  const [abierto, setAbierto] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => setAbierto(false), [location.pathname]);

  const salir = () => { logout(); navigate("/login"); };

  return (
    <div className="admin-shell">
      <header className="admin-topbar d-flex align-items-center justify-content-between px-3">
        <div className="d-flex align-items-center gap-2">
          <button className="btn btn-sm btn-outline-light d-lg-none" aria-label="Abrir menú administrador" aria-expanded={abierto} onClick={() => setAbierto((a) => !a)}>
            <i className="bi bi-list" />
          </button>
          <Link to="/admin" className="text-white text-decoration-none fw-semibold">🧸 ToyWorld · Admin</Link>
        </div>
        <span className="small text-white-50 d-none d-sm-inline">{usuario?.nombre} {usuario?.apellidos}</span>
      </header>

      <aside className={`admin-sidebar ${abierto ? "abierto" : ""}`} aria-label="Menú administrador">
        <nav className="nav nav-pills flex-column gap-1 p-3">
          {MENU_ADMIN.map((m) => (
            <NavLink key={m.to} to={m.to} end={m.end} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
              <i className={`bi bi-${m.icono} me-2`} aria-hidden="true" />{m.texto}
            </NavLink>
          ))}
          <hr />
          <Link to="/" className="btn btn-dark btn-sm text-start"><i className="bi bi-shop me-2" />Ver tienda</Link>
          <button className="btn btn-danger btn-sm text-start" onClick={salir}><i className="bi bi-box-arrow-right me-2" />Cerrar sesión</button>
        </nav>
      </aside>
      {abierto && <div className="admin-backdrop d-lg-none" onClick={() => setAbierto(false)} />}

      <main className="admin-main p-3 p-md-4">
        <Outlet />
      </main>
    </div>
  );
}
