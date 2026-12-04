import { Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { NotificacionesProvider } from "./components/common/Notificaciones";
import RutaProtegida from "./components/common/RutaProtegida";
import TiendaLayout from "./components/layout/TiendaLayout";
import AdminLayout from "./components/layout/AdminLayout";

import Home from "./pages/tienda/Home";
import Productos from "./pages/tienda/Productos";
import DetalleProducto from "./pages/tienda/DetalleProducto";
import Categorias from "./pages/tienda/Categorias";
import Ofertas from "./pages/tienda/Ofertas";
import Carrito from "./pages/tienda/Carrito";
import Checkout from "./pages/tienda/Checkout";
import ResultadoCompra from "./pages/tienda/ResultadoCompra";
import Login from "./pages/tienda/Login";
import Registro from "./pages/tienda/Registro";
import Nosotros from "./pages/tienda/Nosotros";
import Blogs from "./pages/tienda/Blogs";
import DetalleBlog from "./pages/tienda/DetalleBlog";
import Contacto from "./pages/tienda/Contacto";
import NoEncontrado from "./pages/tienda/NoEncontrado";

import Dashboard from "./pages/admin/Dashboard";
import Ordenes from "./pages/admin/Ordenes";
import DetalleOrden from "./pages/admin/DetalleOrden";
import AdminProductos from "./pages/admin/AdminProductos";
import ProductoEditor from "./pages/admin/ProductoEditor";
import MostrarProducto from "./pages/admin/MostrarProducto";
import ProductosCriticos from "./pages/admin/ProductosCriticos";
import Reportes from "./pages/admin/Reportes";
import AdminCategorias from "./pages/admin/AdminCategorias";
import CategoriaEditor from "./pages/admin/CategoriaEditor";
import AdminUsuarios from "./pages/admin/AdminUsuarios";
import UsuarioEditor from "./pages/admin/UsuarioEditor";
import HistorialCompras from "./pages/admin/HistorialCompras";
import Perfil from "./pages/admin/Perfil";
import MiCuenta from "./pages/cuenta/MiCuenta";
import DetalleCompra from "./pages/cuenta/DetalleCompra";

/** Rutas de la aplicación (ver diagrama de navegación del ERS). */
export function AppRoutes() {
  return (
    <Routes>
      <Route element={<TiendaLayout />}>
        <Route index element={<Home />} />
        <Route path="productos" element={<Productos />} />
        <Route path="productos/:id" element={<DetalleProducto />} />
        <Route path="categorias" element={<Categorias />} />
        <Route path="categorias/:slug" element={<Categorias />} />
        <Route path="ofertas" element={<Ofertas />} />
        <Route path="carrito" element={<Carrito />} />
        <Route path="checkout" element={<Checkout />} />
        <Route path="compra/exitosa/:id" element={<ResultadoCompra exito />} />
        <Route path="compra/error/:id" element={<ResultadoCompra exito={false} />} />
        <Route path="login" element={<Login />} />
        <Route path="registro" element={<Registro />} />
        <Route path="nosotros" element={<Nosotros />} />
        <Route path="blogs" element={<Blogs />} />
        <Route path="blogs/:id" element={<DetalleBlog />} />
        <Route path="contacto" element={<Contacto />} />
        <Route path="mi-cuenta" element={<RutaProtegida><MiCuenta /></RutaProtegida>} />
        <Route path="mi-cuenta/compras/:id" element={<RutaProtegida><DetalleCompra /></RutaProtegida>} />
        <Route path="*" element={<NoEncontrado />} />
      </Route>

      <Route path="admin" element={<RutaProtegida rol="admin"><AdminLayout /></RutaProtegida>}>
        <Route index element={<Dashboard />} />
        <Route path="ordenes" element={<Ordenes />} />
        <Route path="ordenes/:id" element={<DetalleOrden />} />
        <Route path="productos" element={<AdminProductos />} />
        <Route path="productos/nuevo" element={<ProductoEditor />} />
        <Route path="productos/criticos" element={<ProductosCriticos />} />
        <Route path="productos/reportes" element={<Reportes soloProductos />} />
        <Route path="productos/:id" element={<MostrarProducto />} />
        <Route path="productos/:id/editar" element={<ProductoEditor />} />
        <Route path="categorias" element={<AdminCategorias />} />
        <Route path="categorias/nueva" element={<CategoriaEditor />} />
        <Route path="categorias/:id/editar" element={<CategoriaEditor />} />
        <Route path="usuarios" element={<AdminUsuarios />} />
        <Route path="usuarios/nuevo" element={<UsuarioEditor />} />
        <Route path="usuarios/:id/editar" element={<UsuarioEditor />} />
        <Route path="usuarios/:id/historial" element={<HistorialCompras />} />
        <Route path="reportes" element={<Reportes />} />
        <Route path="perfil" element={<Perfil />} />
      </Route>
    </Routes>
  );
}

/** Proveedores de estado global (sesión, carrito y notificaciones). */
export function Proveedores({ children }) {
  return (
    <AuthProvider>
      <CartProvider>
        <NotificacionesProvider>{children}</NotificacionesProvider>
      </CartProvider>
    </AuthProvider>
  );
}

export default function App() {
  return (
    <Proveedores>
      <AppRoutes />
    </Proveedores>
  );
}
