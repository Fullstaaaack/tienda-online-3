import { act, fireEvent, screen } from "@testing-library/react";
import Checkout from "../../src/pages/tienda/Checkout";
import { apiDb } from "../helpers/apiFalsa";
import { esperarRuta, iniciarSesionComo, prepararCarrito, renderApp, renderConProveedores } from "../helpers/render";

describe("Checkout con API mock y pasarela de pago MOCK", () => {
  let pasarela;

  beforeEach(() => {
    // Mock de la pasarela: responde de inmediato sin esperar
    pasarela = jasmine.createSpy("pasarela").and.returnValue(Promise.resolve({ aprobado: true, codigo: "APROBADO" }));
  });

  const pagar = async () => {
    // act asíncrono: espera las promesas de la API y de la pasarela
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: /Pagar ahora/ })); });
  };

  it("muestra estado vacío si no hay productos en el carrito", async () => {
    renderConProveedores(<Checkout pasarela={pasarela} />, { ruta: "/checkout" });
    expect(await screen.findByText("No hay productos para pagar")).toBeTruthy();
  });

  it("autocompleta los datos del cliente desde GET /api/auth/me", async () => {
    iniciarSesionComo("alagos@example.com");
    prepararCarrito([{ id: 1, cantidad: 1 }]);
    renderConProveedores(<Checkout pasarela={pasarela} />, { ruta: "/checkout" });
    expect((await screen.findByLabelText(/^Nombre/)).value).toBe("Alejandra");
    expect(screen.getByLabelText(/Comuna/).value).toBe("Cerrillos");
    expect(window.fetch).toHaveBeenCalledWith("/api/auth/me", jasmine.any(Object));
  });

  it("pago aprobado: POST /api/ordenes solo con productos y cantidades; el backend descuenta stock y el carrito se vacía", async () => {
    iniciarSesionComo("alagos@example.com");
    prepararCarrito([{ id: 1, cantidad: 2 }]);
    renderConProveedores(<Checkout pasarela={pasarela} />, { ruta: "/checkout" });
    await screen.findByText(/Datos autocompletados/);
    await pagar();
    await esperarRuta(/^\/compra\/exitosa\/5$/);

    expect(pasarela).toHaveBeenCalledWith({ total: 19990 * 2 + 3990, simularRechazo: false });
    const orden = apiDb().ordenes.find((o) => o.id === 5);
    expect(orden.estado).toBe("pagada");
    expect(orden.usuarioId).toBe(2);
    expect(orden.numero).toMatch(/^TW-\d{4}0005$/);
    const enviado = JSON.parse(window.fetch.calls.allArgs().find((a) => a[0] === "/api/ordenes")[1].body);
    expect(enviado.items).toEqual([{ productoId: 1, cantidad: 2 }]); // sin precios: los pone el servidor
    expect(enviado.tipoEnvio).toBe("estandar");
    expect(apiDb().productos.find((p) => p.id === 1).stock).toBe(10);
    expect(JSON.parse(localStorage.getItem("toyworld_carrito"))).toEqual([]);
  });

  it("pago rechazado: la orden queda rechazada, no se toca el stock, se conserva el carrito y redirige a error", async () => {
    pasarela.and.returnValue(Promise.resolve({ aprobado: false, codigo: "RECHAZADO", motivo: "Fondos insuficientes" }));
    iniciarSesionComo("alagos@example.com");
    prepararCarrito([{ id: 1, cantidad: 1 }]);
    renderConProveedores(<Checkout pasarela={pasarela} />, { ruta: "/checkout" });
    fireEvent.click(await screen.findByLabelText(/simular pago rechazado/));
    await pagar();
    await esperarRuta(/^\/compra\/error\/5$/);

    expect(pasarela.calls.mostRecent().args[0].simularRechazo).toBeTrue();
    expect(apiDb().ordenes.find((o) => o.id === 5).estado).toBe("rechazada");
    expect(apiDb().productos.find((p) => p.id === 1).stock).toBe(12);
    expect(JSON.parse(localStorage.getItem("toyworld_carrito")).length).toBe(1);
  });

  it("visitante: compra sin sesión y la orden queda sin usuario", async () => {
    prepararCarrito([{ id: 4, cantidad: 1 }]);
    renderConProveedores(<Checkout pasarela={pasarela} />, { ruta: "/checkout" });
    for (const [label, valor] of [[/^Nombre/, "Ana"], [/^Apellidos/, "Paz"], [/^Correo/, "ana@x.cl"], [/Calle/, "Calle 1"]]) {
      fireEvent.change(await screen.findByLabelText(label), { target: { value: valor } });
    }
    fireEvent.change(screen.getByLabelText(/Región/), { target: { value: "Región de Valparaíso" } });
    fireEvent.change(screen.getByLabelText(/Comuna/), { target: { value: "Quilpué" } });
    await pagar();
    await esperarRuta(/^\/compra\/exitosa\/5$/);
    expect(apiDb().ordenes.find((o) => o.id === 5).usuarioId).toBeNull();
  });

  it("si el backend rechaza la compra (sin stock), muestra su mensaje y conserva el carrito", async () => {
    iniciarSesionComo("alagos@example.com");
    prepararCarrito([{ id: 10, cantidad: 3 }]);
    apiDb().productos.find((p) => p.id === 10).stock = 1; // otro cliente compró antes
    renderConProveedores(<Checkout pasarela={pasarela} />, { ruta: "/checkout" });
    await screen.findByText(/Datos autocompletados/);
    await pagar();
    expect((await screen.findByRole("alert")).textContent).toContain("Stock insuficiente para Cubo Mágico 3x3");
    expect(JSON.parse(localStorage.getItem("toyworld_carrito")).length).toBe(1);
  });

  it("si la API falla al crear la orden, muestra el error y no vacía el carrito", async () => {
    prepararCarrito([{ id: 1, cantidad: 1 }]);
    renderConProveedores(<Checkout pasarela={pasarela} />, {
      ruta: "/checkout"
    });
    const iniciales = { nombre: "Ana", apellidos: "Paz", correo: "ana@x.cl", calle: "Calle 1" };
    for (const [label, valor] of [[/^Nombre/, iniciales.nombre], [/^Apellidos/, iniciales.apellidos], [/^Correo/, iniciales.correo], [/Calle/, iniciales.calle]]) {
      fireEvent.change(await screen.findByLabelText(label), { target: { value: valor } });
    }
    fireEvent.change(screen.getByLabelText(/Región/), { target: { value: "Región de Valparaíso" } });
    fireEvent.change(screen.getByLabelText(/Comuna/), { target: { value: "Quilpué" } });
    window.fetch.and.returnValue(Promise.resolve(new Response("", { status: 500 })));
    await pagar();
    expect((await screen.findByRole("alert")).textContent).toContain("Error 500");
    expect(JSON.parse(localStorage.getItem("toyworld_carrito")).length).toBe(1);
  });

  it("no llama a la pasarela si el formulario es inválido", async () => {
    prepararCarrito([{ id: 1, cantidad: 1 }]);
    renderConProveedores(<Checkout pasarela={pasarela} />, { ruta: "/checkout" });
    fireEvent.click(await screen.findByRole("button", { name: /Pagar ahora/ }));
    expect(pasarela).not.toHaveBeenCalled();
  });
});

describe("Vistas de resultado de compra (GET /api/ordenes/:id)", () => {
  beforeEach(() => iniciarSesionComo("alagos@example.com")); // la orden 1 es de este cliente

  it("compra exitosa muestra el número de orden, el detalle y el total pagado", async () => {
    renderApp("/compra/exitosa/1");
    expect((await screen.findByText(/Se ha realizado la compra/)).textContent).toContain("TW-20261001");
    expect(screen.getByTestId("total-orden").textContent).toBe("$49.960");
    expect(screen.getByRole("button", { name: /Imprimir boleta/ })).toBeTruthy();
  });

  it("enviar boleta por email muestra una notificación", async () => {
    renderApp("/compra/exitosa/1");
    fireEvent.click(await screen.findByRole("button", { name: /Enviar boleta por email/ }));
    expect(screen.getByText("Boleta enviada a alagos@example.com")).toBeTruthy();
  });

  it("pago fallido permite volver a intentar el pago (admin puede ver cualquier orden)", async () => {
    iniciarSesionComo("admin@toyworld.cl");
    renderApp("/compra/error/3");
    expect(await screen.findByText(/No se pudo realizar el pago/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "VOLVER A REALIZAR EL PAGO" }));
    expect(screen.getByTestId("ubicacion").textContent).toBe("/checkout");
    expect(await screen.findByText("No hay productos para pagar")).toBeTruthy(); // checkout terminó de cargar
  });

  it("muestra 'orden no encontrada' cuando la API responde 404 (no existe o es de otro cliente)", async () => {
    renderApp("/compra/exitosa/999");
    expect(await screen.findByText("Orden no encontrada")).toBeTruthy();
  });

  it("un cliente no puede ver la boleta de otro cliente", async () => {
    renderApp("/compra/exitosa/2"); // la orden 2 es de Elizabeth
    expect(await screen.findByText("Orden no encontrada")).toBeTruthy();
  });
});
