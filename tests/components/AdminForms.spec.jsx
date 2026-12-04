import { fireEvent, render, screen } from "@testing-library/react";
import ProductoForm from "../../src/components/admin/ProductoForm";
import CategoriaForm from "../../src/components/admin/CategoriaForm";
import UsuarioForm from "../../src/components/admin/UsuarioForm";
import StatCard from "../../src/components/admin/StatCard";
import { SEED_CATEGORIAS, SEED_USUARIOS } from "../../src/data/seed";

const llenar = (label, valor) => fireEvent.change(screen.getByLabelText(label), { target: { value: valor } });

describe("Formularios del panel administrador", () => {
  it("ProductoForm no guarda si hay errores de validación", () => {
    const onGuardar = jasmine.createSpy("onGuardar");
    render(<ProductoForm categorias={SEED_CATEGORIAS} onGuardar={onGuardar} />);
    fireEvent.click(screen.getByRole("button", { name: /Guardar producto/ }));
    expect(onGuardar).not.toHaveBeenCalled();
    expect(screen.getByText("El código es obligatorio.")).toBeTruthy();
  });

  it("ProductoForm usa la función validarCodigo recibida (mock) para detectar duplicados", () => {
    const validarCodigo = jasmine.createSpy("validarCodigo").and.returnValue(false);
    render(<ProductoForm categorias={SEED_CATEGORIAS} onGuardar={() => {}} validarCodigo={validarCodigo}
      inicial={{ codigo: "JW-001", nombre: "X", categoriaId: 1, precio: 100, stock: 1 }} />);
    fireEvent.click(screen.getByRole("button", { name: /Guardar producto/ }));
    expect(validarCodigo).toHaveBeenCalledWith("JW-001");
    expect(screen.getByText("Ya existe un producto con ese código.")).toBeTruthy();
  });

  it("ProductoForm entrega los datos convertidos a número y código en mayúsculas", () => {
    const onGuardar = jasmine.createSpy("onGuardar");
    render(<ProductoForm categorias={SEED_CATEGORIAS} onGuardar={onGuardar} />);
    llenar(/Código/, "jw-100");
    llenar(/^Nombre/, "Trompo");
    llenar(/Categoría/, "7");
    llenar(/Precio/, "2990");
    llenar(/^Stock \*/, "10");
    fireEvent.click(screen.getByRole("button", { name: /Guardar producto/ }));
    expect(onGuardar).toHaveBeenCalledWith(jasmine.objectContaining({ codigo: "JW-100", categoriaId: 7, precio: 2990, stock: 10, descuento: 0 }));
    expect(onGuardar.calls.mostRecent().args[0].img).toContain("placehold.co");
  });

  it("CategoriaForm valida y guarda el nombre sin espacios extra", () => {
    const onGuardar = jasmine.createSpy("onGuardar");
    render(<CategoriaForm onGuardar={onGuardar} onCancelar={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Guardar categoría" }));
    expect(onGuardar).not.toHaveBeenCalled();
    llenar(/Nombre/, "  Bebés  ");
    fireEvent.click(screen.getByRole("button", { name: "Guardar categoría" }));
    expect(onGuardar).toHaveBeenCalledWith(jasmine.objectContaining({ nombre: "Bebés" }));
  });

  it("UsuarioForm en edición conserva la clave si se deja vacía", () => {
    const onGuardar = jasmine.createSpy("onGuardar");
    render(<UsuarioForm inicial={SEED_USUARIOS[1]} esEdicion onGuardar={onGuardar} />);
    expect(screen.getByLabelText(/RUN/).value).toBe("12345678-5");
    fireEvent.click(screen.getByRole("button", { name: "Guardar usuario" }));
    const datos = onGuardar.calls.mostRecent().args[0];
    expect(datos.clave).toBeUndefined();
    expect(datos.direccion.comuna).toBe("Cerrillos");
  });

  it("UsuarioForm rechaza un correo ya registrado", () => {
    const onGuardar = jasmine.createSpy("onGuardar");
    render(<UsuarioForm inicial={SEED_USUARIOS[1]} esEdicion onGuardar={onGuardar} correoDisponible={() => false} />);
    fireEvent.click(screen.getByRole("button", { name: "Guardar usuario" }));
    expect(onGuardar).not.toHaveBeenCalled();
    expect(screen.getByText("Ya existe un usuario con ese correo.")).toBeTruthy();
  });

  it("StatCard muestra título, valor y detalle recibidos por props", () => {
    render(<StatCard titulo="Compras" valor={12} icono="cart" detalle="Ventas: $10" />);
    expect(screen.getByTestId("stat-valor").textContent).toBe("12");
    expect(screen.getByText("Ventas: $10")).toBeTruthy();
  });
});
