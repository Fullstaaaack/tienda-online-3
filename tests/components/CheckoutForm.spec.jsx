import { fireEvent, render, screen } from "@testing-library/react";
import CheckoutForm from "../../src/components/checkout/CheckoutForm";

describe("CheckoutForm (estado del formulario y validación)", () => {
  const llenar = (label, valor) => fireEvent.change(screen.getByLabelText(label), { target: { value: valor } });

  it("el estado del formulario cambia cuando el usuario escribe", () => {
    render(<CheckoutForm subtotal={10000} onSubmit={() => {}} />);
    llenar(/^Nombre/, "Pedro");
    expect(screen.getByLabelText(/^Nombre/).value).toBe("Pedro");
  });

  it("muestra errores y NO llama a onSubmit si faltan datos", () => {
    const onSubmit = jasmine.createSpy("onSubmit");
    render(<CheckoutForm subtotal={10000} onSubmit={onSubmit} />);
    fireEvent.click(screen.getByRole("button", { name: /Pagar ahora/ }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText("Ingresa tu nombre.")).toBeTruthy();
    expect(screen.getByText("Selecciona una región.")).toBeTruthy();
  });

  it("al escribir en un campo con error, el error desaparece", () => {
    render(<CheckoutForm subtotal={10000} onSubmit={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /Pagar ahora/ }));
    llenar(/^Nombre/, "P");
    expect(screen.queryByText("Ingresa tu nombre.")).toBeNull();
  });

  it("la comuna depende de la región elegida y se reinicia al cambiarla", () => {
    render(<CheckoutForm subtotal={10000} onSubmit={() => {}} />);
    expect(screen.getByLabelText(/Comuna/).disabled).toBeTrue();
    llenar(/Región/, "Región de Valparaíso");
    llenar(/Comuna/, "Viña del Mar");
    expect(screen.getByLabelText(/Comuna/).value).toBe("Viña del Mar");
    llenar(/Región/, "Región del Biobío");
    expect(screen.getByLabelText(/Comuna/).value).toBe("");
  });

  it("autocompleta con valoresIniciales y envía datos válidos con el total incluyendo despacho", () => {
    const onSubmit = jasmine.createSpy("onSubmit");
    const iniciales = { nombre: "Ana", apellidos: "Lagos", correo: "ana@x.cl", calle: "Calle 1", region: "Región de Valparaíso", comuna: "Quilpué" };
    render(<CheckoutForm valoresIniciales={iniciales} subtotal={10000} onSubmit={onSubmit} />);
    expect(screen.getByLabelText(/^Nombre/).value).toBe("Ana");
    fireEvent.click(screen.getByLabelText(/Despacho express/));
    fireEvent.click(screen.getByRole("button", { name: /Pagar ahora/ }));
    expect(onSubmit).toHaveBeenCalledWith(jasmine.objectContaining({ nombre: "Ana", envio: "express", costoEnvio: 6990, total: 16990 }));
  });

  it("deshabilita el botón y muestra 'Procesando' mientras se paga", () => {
    render(<CheckoutForm subtotal={10000} onSubmit={() => {}} procesando />);
    const btn = screen.getByRole("button", { name: /Procesando pago/ });
    expect(btn.disabled).toBeTrue();
  });
});
