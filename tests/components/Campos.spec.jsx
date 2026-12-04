import { fireEvent, render, screen } from "@testing-library/react";
import { CampoSelect, CampoTexto } from "../../src/components/common/Campos";

describe("Campos de formulario", () => {
  it("CampoTexto asocia label e input y notifica cambios con (id, valor)", () => {
    const onChange = jasmine.createSpy("onChange");
    render(<CampoTexto id="nombre" label="Nombre" valor="" onChange={onChange} requerido />);
    fireEvent.change(screen.getByLabelText(/Nombre/), { target: { value: "Ana" } });
    expect(onChange).toHaveBeenCalledWith("nombre", "Ana");
  });

  it("CampoTexto marca el input como inválido y muestra el error", () => {
    render(<CampoTexto id="correo" label="Correo" valor="x" onChange={() => {}} error="Formato inválido" />);
    expect(screen.getByLabelText("Correo").className).toContain("is-invalid");
    expect(screen.getByText("Formato inválido")).toBeTruthy();
  });

  it("CampoTexto multilínea muestra contador de caracteres", () => {
    render(<CampoTexto id="c" label="Comentario" valor="hola" onChange={() => {}} multilinea maxLength={500} />);
    expect(screen.getByText("4/500")).toBeTruthy();
  });

  it("CampoSelect renderiza todas las opciones recibidas", () => {
    const onChange = jasmine.createSpy("onChange");
    render(<CampoSelect id="rol" label="Rol" valor="" onChange={onChange} opciones={[{ valor: "a", texto: "Admin" }, { valor: "c", texto: "Cliente" }]} />);
    expect(screen.getAllByRole("option").length).toBe(3);
    fireEvent.change(screen.getByLabelText("Rol"), { target: { value: "c" } });
    expect(onChange).toHaveBeenCalledWith("rol", "c");
  });
});
