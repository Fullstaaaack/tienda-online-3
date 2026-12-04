import { Link } from "react-router-dom";
import StatCard from "../../components/admin/StatCard";
import { MENU_ADMIN } from "../../components/layout/AdminLayout";
import EstadoCarga from "../../components/common/EstadoCarga";
import { useApi } from "../../hooks/useApi";
import { ordenesService, productosService, usuariosService } from "../../services";
import { formatoCLP } from "../../utils/formato";

const DESCRIPCIONES = {
  Dashboard: "Visión general de las métricas clave del sistema.",
  "Órdenes": "Gestión y seguimiento de las órdenes de compra.",
  Productos: "Administrar inventario y detalles de los productos.",
  "Categorías": "Organizar los productos en categorías.",
  Usuarios: "Gestión de cuentas de usuario y sus roles.",
  Reportes: "Informes de ventas e inventario.",
  Perfil: "Información personal y configuración de la cuenta."
};

export default function Dashboard() {
  const { datos: ordenes, cargando, error, recargar } = useApi(() => ordenesService.listar(), [], []);
  const { datos: productos } = useApi(() => productosService.listar(), [], []);
  const { datos: usuarios } = useApi(() => usuariosService.listar(), [], []);
  const pagadas = ordenes.filter((o) => o.estado === "pagada");
  const ventas = pagadas.reduce((a, o) => a + o.total, 0);
  const inventario = productos.reduce((a, p) => a + p.stock, 0);
  const criticos = productos.filter((p) => p.stock <= p.stockCritico).length;

  return (
    <>
      <h1 className="h4 fw-bold mb-0">Dashboard</h1>
      <p className="small text-secondary">Resumen de las actividades de la tienda.</p>
      <EstadoCarga cargando={cargando} error={error} onReintentar={recargar}>
      <div className="row g-3 mb-4">
        <div className="col-md-4"><StatCard titulo="Compras" valor={pagadas.length} icono="cart-check" color="primary" detalle={`Ventas: ${formatoCLP(ventas)}`} /></div>
        <div className="col-md-4"><StatCard titulo="Productos" valor={productos.length} icono="box-seam" color="success" detalle={`Inventario: ${inventario} u. · ${criticos} críticos`} /></div>
        <div className="col-md-4"><StatCard titulo="Usuarios" valor={usuarios.length} icono="people" color="warning" detalle={`${usuarios.filter((u) => u.activo).length} activos`} /></div>
      </div>
      </EstadoCarga>
      <div className="row g-3">
        {[...MENU_ADMIN.slice(1), { to: "/", texto: "Tienda", icono: "shop" }].map((m) => (
          <div key={m.to} className="col-6 col-md-4 col-xl-3">
            <Link to={m.to} className="card card-toy h-100 text-center text-decoration-none p-3 acceso-admin">
              <i className={`bi bi-${m.icono} fs-2 text-primary`} aria-hidden="true" />
              <div className="fw-semibold text-dark mt-1">{m.texto}</div>
              <div className="small text-secondary">{DESCRIPCIONES[m.texto] || "Ver la tienda en tiempo real."}</div>
            </Link>
          </div>
        ))}
      </div>
    </>
  );
}
