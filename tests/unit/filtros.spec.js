import { FILTROS_INICIALES, filtrarProductos } from "../../src/utils/filtros";

describe("filtrarProductos", () => {
  const productos = [
    { id: 1, nombre: "Oso Gigante", descripcion: "peluche", categoriaId: 1, precio: 20000, descuento: 0, stock: 5 },
    { id: 2, nombre: "Auto RC", descripcion: "control remoto", categoriaId: 2, precio: 30000, descuento: 50, stock: 0 },
    { id: 3, nombre: "Cubo", descripcion: "didáctico", categoriaId: 2, precio: 5000, descuento: 0, stock: 3 }
  ];
  const f = (cambios) => filtrarProductos(productos, { ...FILTROS_INICIALES, ...cambios }).map((p) => p.id);

  it("sin filtros devuelve todos los productos", () => expect(f({})).toEqual([1, 2, 3]));
  it("busca por nombre o descripción sin distinguir mayúsculas", () => {
    expect(f({ texto: "OSO" })).toEqual([1]);
    expect(f({ texto: "remoto" })).toEqual([2]);
  });
  it("filtra por categoría y por precio máximo (considerando el descuento)", () => {
    expect(f({ categoriaId: "2" })).toEqual([2, 3]);
    expect(f({ precioMax: "15000" })).toEqual([2, 3]);
  });
  it("puede mostrar sólo productos con stock", () => expect(f({ soloStock: true })).toEqual([1, 3]));
  it("ordena por precio y por nombre", () => {
    expect(f({ orden: "precio-asc" })).toEqual([3, 2, 1]);
    expect(f({ orden: "precio-desc" })).toEqual([1, 2, 3]);
    expect(f({ orden: "nombre" })).toEqual([2, 3, 1]);
  });
});
