import { precioFinal } from "./precios";

export const FILTROS_INICIALES = { texto: "", categoriaId: "", orden: "", precioMax: "", soloStock: false };

/** Aplica los filtros de búsqueda del catálogo (función pura). */
export function filtrarProductos(productos, filtros) {
  const texto = (filtros.texto || "").trim().toLowerCase();
  const max = filtros.precioMax === "" || filtros.precioMax === undefined ? Infinity : Number(filtros.precioMax);
  const resultado = productos.filter((p) => {
    const coincideTexto = !texto || p.nombre.toLowerCase().includes(texto) || (p.descripcion || "").toLowerCase().includes(texto);
    const coincideCat = !filtros.categoriaId || p.categoriaId === Number(filtros.categoriaId);
    const coincidePrecio = precioFinal(p) <= max;
    const coincideStock = !filtros.soloStock || p.stock > 0;
    return coincideTexto && coincideCat && coincidePrecio && coincideStock;
  });
  const orden = {
    "precio-asc": (a, b) => precioFinal(a) - precioFinal(b),
    "precio-desc": (a, b) => precioFinal(b) - precioFinal(a),
    nombre: (a, b) => a.nombre.localeCompare(b.nombre, "es")
  }[filtros.orden];
  return orden ? resultado.slice().sort(orden) : resultado;
}
