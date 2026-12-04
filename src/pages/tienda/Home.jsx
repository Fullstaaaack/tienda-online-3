import { Link } from "react-router-dom";
import HeroCarousel from "../../components/home/HeroCarousel";
import ProductList from "../../components/productos/ProductList";
import { useNotificaciones } from "../../components/common/Notificaciones";
import { useCart } from "../../context/CartContext";
import EstadoCarga from "../../components/common/EstadoCarga";
import { categoriasService, productosService } from "../../services";
import { useApi } from "../../hooks/useApi";

export const SLIDES = [
  { titulo: "Nuevos lanzamientos", texto: "Descubre los juguetes que acaban de llegar a ToyWorld.", etiqueta: "Novedades", cta: "Ver productos", enlace: "/productos", img: "/img/set-lego.jpg", tema: "rosa" },
  { titulo: "Ofertas de temporada", texto: "Hasta 25% de descuento en juguetes seleccionados.", etiqueta: "Ofertas", cta: "Ver ofertas", enlace: "/ofertas", img: "/img/auto-control-remoto.avif", tema: "morado" },
  { titulo: "Aprender jugando", texto: "Kits de ciencia y juegos didácticos para mentes curiosas.", etiqueta: "Didácticos", cta: "Explorar", enlace: "/categorias/didacticos", img: "/img/kit-ciencia.svg", tema: "turquesa" }
];

export default function Home() {
  const { datos: categorias } = useApi(() => categoriasService.listar(), [], []);
  const { datos: destacados, cargando, error, recargar } = useApi(() => productosService.destacados(), [], []);
  const { agregar } = useCart();
  const { notificar } = useNotificaciones();

  const onAgregar = (p) => {
    const r = agregar(p);
    notificar(r.mensaje, r.ok ? "success" : "danger");
  };

  return (
    <div className="container">
      <HeroCarousel slides={SLIDES} />

      <section className="mb-5" aria-labelledby="titulo-categorias">
        <div className="d-flex justify-content-between align-items-end mb-3">
          <h2 id="titulo-categorias" className="h4 fw-bold mb-0">Categorías</h2>
          <Link to="/categorias" className="small">Ver todas</Link>
        </div>
        <div className="row g-3">
          {categorias.slice(0, 6).map((c) => (
            <div key={c.id} className="col-6 col-md-4 col-lg-2">
              <Link to={`/categorias/${c.slug}`} className="card card-toy categoria-tile text-decoration-none h-100">
                <div className="ratio ratio-1x1"><img src={c.img || "/img/kit-ciencia.svg"} alt="" /></div>
                <div className="card-body p-2 text-center fw-semibold text-dark small">{c.nombre}</div>
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="titulo-destacados">
        <div className="d-flex justify-content-between align-items-end mb-3">
          <h2 id="titulo-destacados" className="h4 fw-bold mb-0">Productos destacados</h2>
          <Link to="/productos" className="small">Ver catálogo</Link>
        </div>
        <EstadoCarga cargando={cargando} error={error} onReintentar={recargar}>
          <ProductList productos={destacados} categorias={categorias} onAgregar={onAgregar} />
        </EstadoCarga>
      </section>
    </div>
  );
}
