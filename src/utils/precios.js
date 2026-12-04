/* Reglas de precios: descuentos de ofertas y totales del carrito */

/** Precio final de un producto aplicando su porcentaje de descuento (redondeado a peso). */
export function precioFinal(producto) {
  if (!producto) return 0;
  const descuento = Math.min(Math.max(Number(producto.descuento) || 0, 0), 90);
  return Math.round(producto.precio * (1 - descuento / 100));
}

/** Une los ítems del carrito ({id, cantidad}) con los datos actuales de los productos. */
export function detalleCarrito(items, productos) {
  return items
    .map((item) => {
      const producto = productos.find((p) => p.id === item.id);
      if (!producto) return null;
      const precioUnitario = precioFinal(producto);
      return { producto, cantidad: item.cantidad, precioUnitario, subtotal: precioUnitario * item.cantidad };
    })
    .filter(Boolean);
}

export function calcularTotal(detalle) {
  return detalle.reduce((acc, linea) => acc + linea.subtotal, 0);
}

export function contarUnidades(items) {
  return items.reduce((acc, i) => acc + i.cantidad, 0);
}
