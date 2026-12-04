import { fireEvent, render, screen } from "@testing-library/react";
import Boton from "../../src/components/common/Boton";

describe("Boton (pruebas de props y eventos)", () => {
  it("recibe y muestra la etiqueta por props", () => {
    render(<Boton label="Comprar" onClick={() => {}} />);
    expect(screen.getByRole("button", { name: "Comprar" })).toBeTruthy();
  });

  it("ejecuta la función onClick recibida por props al hacer clic", () => {
    const onClick = jasmine.createSpy("onClick");
    render(<Boton label="Comprar" onClick={onClick} />);
    fireEvent.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("no ejecuta onClick cuando está deshabilitado", () => {
    const onClick = jasmine.createSpy("onClick");
    render(<Boton label="Comprar" onClick={onClick} disabled />);
    fireEvent.click(screen.getByRole("button"));
    expect(onClick).not.toHaveBeenCalled();
  });

  it("aplica la variante y muestra spinner en estado cargando", () => {
    render(<Boton label="Guardar" variante="success" tamano="sm" cargando />);
    const btn = screen.getByRole("button");
    expect(btn.className).toContain("btn-success");
    expect(btn.className).toContain("btn-sm");
    expect(btn.disabled).toBeTrue();
    expect(btn.querySelector(".spinner-border")).not.toBeNull();
  });

  it("muestra el ícono indicado", () => {
    render(<Boton label="Carrito" icono="cart" />);
    expect(screen.getByRole("button").querySelector(".bi-cart")).not.toBeNull();
  });
});
