/* ============================================================
   CartContext: estado global del carrito de compras.
   Guarda sólo { id, cantidad } en localStorage (el carrito es del
   navegador) y calcula el detalle con los precios vigentes que
   entrega la API (incluye ofertas).
   ============================================================ */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { productosService } from "../services";
import { useApi } from "../hooks/useApi";
import { agregarItem, cambiarCantidadItem, eliminarItem } from "../utils/carrito";
import { calcularTotal, contarUnidades, detalleCarrito } from "../utils/precios";

export const KEY_CARRITO = "toyworld_carrito";

const CartContext = createContext(null);

function leerCarrito() {
  try {
    const c = JSON.parse(localStorage.getItem(KEY_CARRITO));
    return Array.isArray(c) ? c : [];
  } catch (e) {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(leerCarrito);
  const { datos: productos, cargando } = useApi(() => productosService.listar(), [], []);

  useEffect(() => {
    localStorage.setItem(KEY_CARRITO, JSON.stringify(items));
  }, [items]);

  // Usa el stock más reciente que entregó la API; si aún no carga, usa el producto recibido.
  const vigente = useCallback((producto) => productos.find((p) => p.id === producto.id) || producto, [productos]);

  const agregar = useCallback((producto, cantidad = 1) => {
    const r = agregarItem(items, vigente(producto), cantidad);
    if (r.ok) setItems(r.carrito);
    return { ok: r.ok, mensaje: r.mensaje };
  }, [items, vigente]);

  const cambiarCantidad = useCallback((idProducto, cantidad) => {
    const producto = productos.find((p) => p.id === idProducto);
    if (!producto) return;
    setItems((prev) => cambiarCantidadItem(prev, producto, cantidad));
  }, [productos]);

  const quitar = useCallback((idProducto) => setItems((prev) => eliminarItem(prev, idProducto)), []);
  const vaciar = useCallback(() => setItems([]), []);

  const valor = useMemo(() => {
    const detalle = detalleCarrito(items, productos);
    return {
      items, detalle, total: calcularTotal(detalle), unidades: contarUnidades(items), cargando,
      agregar, cambiarCantidad, quitar, vaciar
    };
  }, [items, productos, cargando, agregar, cambiarCantidad, quitar, vaciar]);

  return <CartContext.Provider value={valor}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart debe usarse dentro de <CartProvider>");
  return ctx;
}
