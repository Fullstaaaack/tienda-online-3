import { calcularTotal, contarUnidades, detalleCarrito, precioFinal } from "../../src/utils/precios";

describe("Utilidades de precios", () => {
  const productos = [
    { id: 1, nombre: "Oso", precio: 10000, descuento: 0, stock: 5 },
    { id: 2, nombre: "Auto", precio: 20000, descuento: 15, stock: 5 }
  ];

  it("precioFinal devuelve el precio sin cambios cuando no hay descuento", () => {
    expect(precioFinal(productos[0])).toBe(10000);
  });

  it("precioFinal aplica el porcentaje de descuento y redondea", () => {
    expect(precioFinal(productos[1])).toBe(17000);
    expect(precioFinal({ precio: 24990, descuento: 15 })).toBe(21242);
  });

  it("precioFinal limita descuentos inválidos (negativos o > 90%) y tolera null", () => {
    expect(precioFinal({ precio: 1000, descuento: -20 })).toBe(1000);
    expect(precioFinal({ precio: 1000, descuento: 200 })).toBe(100);
    expect(precioFinal(null)).toBe(0);
  });

  it("detalleCarrito une ítems con productos y descarta los que ya no existen", () => {
    const detalle = detalleCarrito([{ id: 2, cantidad: 2 }, { id: 99, cantidad: 1 }], productos);
    expect(detalle.length).toBe(1);
    expect(detalle[0].precioUnitario).toBe(17000);
    expect(detalle[0].subtotal).toBe(34000);
  });

  it("calcularTotal y contarUnidades suman correctamente", () => {
    const items = [{ id: 1, cantidad: 3 }, { id: 2, cantidad: 1 }];
    expect(calcularTotal(detalleCarrito(items, productos))).toBe(47000);
    expect(contarUnidades(items)).toBe(4);
    expect(calcularTotal([])).toBe(0);
  });
});
