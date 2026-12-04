import { fireEvent, render, screen } from "@testing-library/react";
import CartTable from "../../src/components/carrito/CartTable";

describe("CartTable", () => {
  const detalle = [
    { producto: { id: 1, nombre: "Oso", img: "", stock: 3 }, cantidad: 1, precioUnitario: 1000, subtotal: 1000 },
    { producto: { id: 2, nombre: "Auto", img: "", stock: 2 }, cantidad: 2, precioUnitario: 500, subtotal: 1000 }
  ];

  it("renderiza una fila por producto con su subtotal", () => {
    render(<CartTable detalle={detalle} onCambiarCantidad={() => {}} onQuitar={() => {}} />);
    expect(screen.getAllByTestId("fila-carrito").length).toBe(2);
    expect(screen.getAllByText("$1.000").length).toBeGreaterThan(1);
  });

  it("los botones + y − llaman a onCambiarCantidad con la nueva cantidad", () => {
    const onCambiar = jasmine.createSpy("onCambiarCantidad");
    render(<CartTable detalle={detalle} onCambiarCantidad={onCambiar} onQuitar={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Sumar Oso" }));
    expect(onCambiar).toHaveBeenCalledWith(1, 2);
    fireEvent.click(screen.getByRole("button", { name: "Restar Auto" }));
    expect(onCambiar).toHaveBeenCalledWith(2, 1);
  });

  it("deshabilita − en cantidad 1 y + al llegar al stock", () => {
    render(<CartTable detalle={detalle} onCambiarCantidad={() => {}} onQuitar={() => {}} />);
    expect(screen.getByRole("button", { name: "Restar Oso" }).disabled).toBeTrue();
    expect(screen.getByRole("button", { name: "Sumar Auto" }).disabled).toBeTrue();
  });

  it("el botón eliminar llama a onQuitar con el id", () => {
    const onQuitar = jasmine.createSpy("onQuitar");
    render(<CartTable detalle={detalle} onCambiarCantidad={() => {}} onQuitar={onQuitar} />);
    fireEvent.click(screen.getByRole("button", { name: "Eliminar Auto" }));
    expect(onQuitar).toHaveBeenCalledWith(2);
  });

  it("en modo sólo lectura no muestra controles", () => {
    render(<CartTable detalle={detalle} editable={false} />);
    expect(screen.queryAllByRole("button").length).toBe(0);
  });
});
