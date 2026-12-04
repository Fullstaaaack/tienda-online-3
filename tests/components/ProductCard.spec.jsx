import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ProductCard from "../../src/components/productos/ProductCard";
import ProductList from "../../src/components/productos/ProductList";
import Precio from "../../src/components/productos/Precio";
import { SEED_CATEGORIAS, SEED_PRODUCTOS } from "../../src/data/seed";

const conRouter = (ui) => render(<MemoryRouter>{ui}</MemoryRouter>);

describe("Componentes de productos", () => {
  const auto = SEED_PRODUCTOS.find((p) => p.id === 2); // con 15% de descuento
  const oso = SEED_PRODUCTOS.find((p) => p.id === 1);

  it("ProductCard renderiza nombre, categoría, precio y stock recibidos por props", () => {
    conRouter(<ProductCard producto={oso} nombreCategoria="Peluches" onAgregar={() => {}} />);
    expect(screen.getByText(oso.nombre)).toBeTruthy();
    expect(screen.getByText("Peluches")).toBeTruthy();
    expect(screen.getByTestId("precio-final").textContent).toBe("$19.990");
    expect(screen.getByText("12 disponibles")).toBeTruthy();
  });

  it("ProductCard llama a onAgregar con el producto al hacer clic", () => {
    const onAgregar = jasmine.createSpy("onAgregar");
    conRouter(<ProductCard producto={oso} onAgregar={onAgregar} />);
    fireEvent.click(screen.getByRole("button", { name: /Añadir al carrito/ }));
    expect(onAgregar).toHaveBeenCalledWith(oso);
  });

  it("ProductCard deshabilita el botón cuando no hay stock", () => {
    const onAgregar = jasmine.createSpy("onAgregar");
    conRouter(<ProductCard producto={{ ...oso, stock: 0 }} onAgregar={onAgregar} />);
    const btn = screen.getByRole("button", { name: /Agotado/ });
    expect(btn.disabled).toBeTrue();
    fireEvent.click(btn);
    expect(onAgregar).not.toHaveBeenCalled();
  });

  it("Precio muestra el precio original tachado y el % sólo si hay oferta", () => {
    const { rerender } = render(<Precio producto={auto} />);
    expect(screen.getByTestId("precio-final").textContent).toBe("$21.242");
    expect(screen.getByTestId("precio-original").textContent).toBe("$24.990");
    expect(screen.getByText("-15%")).toBeTruthy();
    rerender(<Precio producto={oso} />);
    expect(screen.queryByTestId("precio-original")).toBeNull();
  });

  it("ProductList renderiza todos los elementos del conjunto de datos", () => {
    conRouter(<ProductList productos={SEED_PRODUCTOS} categorias={SEED_CATEGORIAS} onAgregar={() => {}} />);
    expect(screen.getAllByTestId("product-card").length).toBe(SEED_PRODUCTOS.length);
  });

  it("ProductList muestra un estado vacío cuando no hay productos", () => {
    conRouter(<ProductList productos={[]} onAgregar={() => {}} mensajeVacio="Sin resultados" />);
    expect(screen.queryByTestId("product-list")).toBeNull();
    expect(screen.getByText("Sin resultados")).toBeTruthy();
  });
});
