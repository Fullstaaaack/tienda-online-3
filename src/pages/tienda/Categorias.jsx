import { Link, useParams } from "react-router-dom";
import ProductList from "../../components/productos/ProductList";
import EstadoVacio from "../../components/common/EstadoVacio";
import { useNotificaciones } from "../../components/common/Notificaciones";
import { useCart } from "../../context/CartContext";
import EstadoCarga from "../../components/common/EstadoCarga";
import { categoriasService, productosService } from "../../services";
import { useApi } from "../../hooks/useApi";

/** Vista de categorías: tarjetas de categorías arriba y productos de la categoría seleccionada abajo. */
export default function Categorias() {
  const { slug } = useParams();
  const { datos: categorias, cargando, error, recargar } = useApi(() => categoriasService.listar(), [], []);
  const { datos: productos } = useApi(() => productosService.publicos(), [], []);
  const { agregar } = useCart();
  const { notificar } = useNotificaciones();
  const onAgregar = (p) => { const r = agregar(p); notificar(r.mensaje, r.ok ? "success" : "danger"); };

  const seleccionada = slug ? categorias.find((c) => c.slug === slug) : null;
  const contar = (id) => productos.filter((p) => p.categoriaId === id).length;

  return (
    <div className="container">
      <h1 className="h3 fw-bold mb-3">Categorías</h1>
      <EstadoCarga cargando={cargando} error={error} onReintentar={recargar}>
      <div className="row g-3 mb-4" role="list">
        {categorias.map((c) => (
          <div key={c.id} className="col-6 col-sm-4 col-md-3 col-xl" role="listitem">
            <Link to={`/categorias/${c.slug}`} aria-current={seleccionada?.id === c.id ? "page" : undefined}
              className={`card card-toy categoria-tile text-decoration-none h-100 ${seleccionada?.id === c.id ? "seleccionada" : ""}`}>
              <div className="ratio ratio-4x3"><img src={c.img || "/img/kit-ciencia.svg"} alt="" /></div>
              <div className="card-body p-2 text-center">
                <div className="fw-semibold text-dark small">{c.nombre}</div>
                <div className="text-secondary small">{contar(c.id)} productos</div>
              </div>
            </Link>
          </div>
        ))}
      </div>

      {slug && !seleccionada && <EstadoVacio icono="tags" titulo="Categoría no encontrada" />}
      {seleccionada && (
        <section aria-labelledby="titulo-categoria">
          <h2 id="titulo-categoria" className="h4 fw-bold">{seleccionada.nombre}</h2>
          <p className="text-secondary">{seleccionada.descripcion}</p>
          <ProductList productos={productos.filter((p) => p.categoriaId === seleccionada.id)} categorias={categorias}
            onAgregar={onAgregar} mensajeVacio="Aún no hay productos en esta categoría." />
        </section>
      )}
      {!slug && <p className="text-secondary">Selecciona una categoría para ver sus productos.</p>}
      </EstadoCarga>
    </div>
  );
}
