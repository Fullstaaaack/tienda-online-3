import { fireEvent, render, screen } from "@testing-library/react";
import Alerta from "../../src/components/common/Alerta";

describe("Alerta (renderizado condicional)", () => {
  it("no renderiza nada cuando no hay error", () => {
    const { container } = render(<Alerta mensaje="" />);
    expect(container.innerHTML).toBe("");
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("muestra el mensaje de error sólo cuando hay un error presente", () => {
    const { rerender } = render(<Alerta mensaje={null} />);
    expect(screen.queryByRole("alert")).toBeNull();
    rerender(<Alerta mensaje="Correo o contraseña incorrectos." />);
    expect(screen.getByRole("alert").textContent).toContain("Correo o contraseña incorrectos.");
    expect(screen.getByRole("alert").className).toContain("alert-danger");
  });

  it("permite cerrarse cuando recibe onCerrar", () => {
    const onCerrar = jasmine.createSpy("onCerrar");
    render(<Alerta mensaje="Guardado" tipo="success" onCerrar={onCerrar} />);
    fireEvent.click(screen.getByRole("button", { name: "Cerrar" }));
    expect(onCerrar).toHaveBeenCalled();
  });
});
