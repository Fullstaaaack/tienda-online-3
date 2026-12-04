import ProductList from "../../components/productos/ProductList";
import { useNotificaciones } from "../../components/common/Notificaciones";
import { useCart } from "../../context/CartContext";
import EstadoCarga from "../../components/common/EstadoCarga";
import { categoriasService, productosService } from "../../services";
import { useApi } from "../../hooks/useApi";

export default function Ofertas() {
  const { datos: ofertas, cargando, error, recargar } = useApi(() => productosService.enOferta(), [], []);
  const { datos: categorias } = useApi(() => categoriasService.listar(), [], []);
  const { agregar } = useCart();
  const { notificar } = useNotificaciones();
  const onAgregar = (p) => { const r = agregar(p); notificar(r.mensaje, r.ok ? "success" : "danger"); };

  return (
    <div className="container">
      <div className="banner-ofertas rounded-4 p-4 mb-4 text-white">
        <h1 className="h3 fw-bold mb-1"><i className="bi bi-lightning-charge-fill me-2" />Ofertas</h1>
        <p className="mb-0">Todos los juguetes con descuento, por tiempo limitado.</p>
      </div>
      <EstadoCarga cargando={cargando} error={error} onReintentar={recargar}>
        <ProductList productos={ofertas} categorias={categorias} onAgregar={onAgregar} mensajeVacio="Por ahora no hay ofertas vigentes." />
      </EstadoCarga>
    </div>
  );
}
