import ProductCard from "./ProductCard";
import EstadoVacio from "../common/EstadoVacio";

/** Grilla responsiva de productos: 1 col en móvil, 2 en tablet, 3-4 en escritorio. */
export default function ProductList({ productos, categorias = [], onAgregar, mensajeVacio = "No encontramos juguetes que coincidan con tu búsqueda." }) {
  if (!productos.length) return <EstadoVacio icono="search" mensaje={mensajeVacio} />;
  const nombreCat = (id) => categorias.find((c) => c.id === id)?.nombre;
  return (
    <div className="row g-4" data-testid="product-list">
      {productos.map((p) => (
        <div key={p.id} className="col-12 col-sm-6 col-lg-4 col-xl-3">
          <ProductCard producto={p} nombreCategoria={nombreCat(p.categoriaId)} onAgregar={onAgregar} />
        </div>
      ))}
    </div>
  );
}
