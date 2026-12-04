/* ============================================================
   Lógica pura del carrito (sin React ni localStorage).
   Cada función recibe el carrito actual y devuelve uno NUEVO,
   lo que facilita las pruebas y el manejo inmutable del estado.
   ============================================================ */

/** Agrega `cantidad` unidades respetando el stock. Devuelve { carrito, ok, mensaje }. */
export function agregarItem(carrito, producto, cantidad = 1) {
  if (!producto || !producto.activo || producto.stock <= 0) {
    return { carrito, ok: false, mensaje: "Producto sin stock disponible." };
  }
  const existente = carrito.find((i) => i.id === producto.id);
  const actual = existente ? existente.cantidad : 0;
  if (actual + cantidad > producto.stock) {
    return { carrito, ok: false, mensaje: `Sólo quedan ${producto.stock} unidades disponibles.` };
  }
  const nuevo = existente
    ? carrito.map((i) => (i.id === producto.id ? { ...i, cantidad: i.cantidad + cantidad } : i))
    : [...carrito, { id: producto.id, cantidad }];
  return { carrito: nuevo, ok: true, mensaje: `${producto.nombre} agregado al carrito.` };
}

/** Cambia la cantidad de un ítem, acotándola entre 1 y el stock del producto. */
export function cambiarCantidadItem(carrito, producto, cantidad) {
  let valor = parseInt(cantidad, 10);
  if (!valor || valor < 1) valor = 1;
  if (producto && valor > producto.stock) valor = producto.stock;
  return carrito.map((i) => (i.id === producto.id ? { ...i, cantidad: valor } : i));
}

export function eliminarItem(carrito, idProducto) {
  return carrito.filter((i) => i.id !== idProducto);
}
