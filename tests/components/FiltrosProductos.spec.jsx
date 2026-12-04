import { fireEvent, render, screen } from "@testing-library/react";
import FiltrosProductos from "../../src/components/productos/FiltrosProductos";
import { FILTROS_INICIALES } from "../../src/utils/filtros";
import { SEED_CATEGORIAS } from "../../src/data/seed";

describe("FiltrosProductos (componente controlado)", () => {
  it("lista las categorías recibidas por props", () => {
    render(<FiltrosProductos filtros={FILTROS_INICIALES} categorias={SEED_CATEGORIAS} onChange={() => {}} />);
    expect(screen.getByLabelText("Categoría").querySelectorAll("option").length).toBe(SEED_CATEGORIAS.length + 1);
  });

  it("notifica el nuevo objeto de filtros al escribir, seleccionar y marcar", () => {
    const onChange = jasmine.createSpy("onChange");
    render(<FiltrosProductos filtros={FILTROS_INICIALES} categorias={SEED_CATEGORIAS} onChange={onChange} />);
    fireEvent.change(screen.getByLabelText("Buscar"), { target: { value: "lego" } });
    expect(onChange).toHaveBeenCalledWith(jasmine.objectContaining({ texto: "lego" }));
    fireEvent.change(screen.getByLabelText("Ordenar"), { target: { value: "nombre" } });
    expect(onChange.calls.mostRecent().args[0].orden).toBe("nombre");
    fireEvent.click(screen.getByLabelText("Sólo con stock"));
    expect(onChange.calls.mostRecent().args[0].soloStock).toBeTrue();
  });

  it("puede ocultar el filtro de categoría", () => {
    render(<FiltrosProductos filtros={FILTROS_INICIALES} categorias={[]} onChange={() => {}} mostrarCategoria={false} />);
    expect(screen.queryByLabelText("Categoría")).toBeNull();
  });
});
