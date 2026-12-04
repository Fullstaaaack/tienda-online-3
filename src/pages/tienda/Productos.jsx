import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import FiltrosProductos from "../../components/productos/FiltrosProductos";
import ProductList from "../../components/productos/ProductList";
import { useNotificaciones } from "../../components/common/Notificaciones";
import { useCart } from "../../context/CartContext";
import EstadoCarga from "../../components/common/EstadoCarga";
import { categoriasService, productosService } from "../../services";
import { useApi } from "../../hooks/useApi";
import { FILTROS_INICIALES, filtrarProductos } from "../../utils/filtros";

/** Catálogo completo con filtros de búsqueda (lee ?q= desde el buscador del header). */
export default function Productos() {
  const [params] = useSearchParams();
  const { datos: productos, cargando, error, recargar } = useApi(() => productosService.publicos(), [], []);
  const { datos: categorias } = useApi(() => categoriasService.listar(), [], []);
  const [filtros, setFiltros] = useState({ ...FILTROS_INICIALES, texto: params.get("q") || "" });
  const { agregar } = useCart();
  const { notificar } = useNotificaciones();

  useEffect(() => { setFiltros((f) => ({ ...f, texto: params.get("q") || "" })); }, [params]);

  const visibles = filtrarProductos(productos, filtros);
  const onAgregar = (p) => { const r = agregar(p); notificar(r.mensaje, r.ok ? "success" : "danger"); };

  return (
    <div className="container">
      <h1 className="h3 fw-bold mb-1">Catálogo de juguetes</h1>
      <p className="text-secondary">Encuentra el juguete perfecto y agrégalo a tu carrito.</p>
      <FiltrosProductos filtros={filtros} categorias={categorias} onChange={setFiltros} />
      <EstadoCarga cargando={cargando} error={error} onReintentar={recargar}>
        <p className="small text-secondary" aria-live="polite">{visibles.length} producto(s) encontrados</p>
        <ProductList productos={visibles} categorias={categorias} onAgregar={onAgregar} />
      </EstadoCarga>
    </div>
  );
}
