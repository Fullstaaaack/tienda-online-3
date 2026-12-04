import { agregarItem, cambiarCantidadItem, eliminarItem } from "../../src/utils/carrito";

describe("Lógica del carrito (funciones puras)", () => {
  const lego = { id: 3, nombre: "Lego", activo: true, stock: 2 };

  it("agrega un producto nuevo con cantidad 1", () => {
    const r = agregarItem([], lego);
    expect(r.ok).toBeTrue();
    expect(r.carrito).toEqual([{ id: 3, cantidad: 1 }]);
  });

  it("incrementa la cantidad si el producto ya estaba en el carrito, sin mutar el original", () => {
    const original = [{ id: 3, cantidad: 1 }];
    const r = agregarItem(original, lego);
    expect(r.carrito[0].cantidad).toBe(2);
    expect(original[0].cantidad).toBe(1);
  });

  it("no permite superar el stock disponible", () => {
    const r = agregarItem([{ id: 3, cantidad: 2 }], lego);
    expect(r.ok).toBeFalse();
    expect(r.mensaje).toContain("2 unidades");
  });

  it("rechaza productos inactivos o sin stock", () => {
    expect(agregarItem([], { ...lego, activo: false }).ok).toBeFalse();
    expect(agregarItem([], { ...lego, stock: 0 }).ok).toBeFalse();
  });

  it("cambiarCantidadItem acota la cantidad entre 1 y el stock", () => {
    const c = [{ id: 3, cantidad: 1 }];
    expect(cambiarCantidadItem(c, lego, 10)[0].cantidad).toBe(2);
    expect(cambiarCantidadItem(c, lego, 0)[0].cantidad).toBe(1);
    expect(cambiarCantidadItem(c, lego, "abc")[0].cantidad).toBe(1);
  });

  it("eliminarItem quita sólo el producto indicado", () => {
    expect(eliminarItem([{ id: 1, cantidad: 1 }, { id: 3, cantidad: 2 }], 3)).toEqual([{ id: 1, cantidad: 1 }]);
  });
});
