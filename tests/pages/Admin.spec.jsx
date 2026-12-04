import { act, fireEvent, screen, within } from "@testing-library/react";
import { SEED_CATEGORIAS, SEED_ORDENES, SEED_PRODUCTOS } from "../../src/data/seed";
import AdminProductos from "../../src/pages/admin/AdminProductos";
import AdminCategorias from "../../src/pages/admin/AdminCategorias";
import AdminUsuarios from "../../src/pages/admin/AdminUsuarios";
import Perfil from "../../src/pages/admin/Perfil";
import { calcularReporte } from "../../src/pages/admin/Reportes";
import { apiDb } from "../helpers/apiFalsa";
import { esperarRuta, iniciarSesionComo, renderApp, renderConProveedores } from "../helpers/render";

const llenar = (l, v) => fireEvent.change(screen.getByLabelText(l), { target: { value: v } });
const clicAsync = async (el) => { await act(async () => { fireEvent.click(el); }); };

describe("Panel administrador (CRUD contra la API mock)", () => {
  beforeEach(() => iniciarSesionComo("admin@toyworld.cl"));

  it("Dashboard calcula compras, productos y usuarios desde la API", async () => {
    renderApp("/admin");
    await screen.findAllByTestId("stat-valor");
    const valores = screen.getAllByTestId("stat-valor").map((e) => e.textContent);
    expect(valores).toEqual(["3", "12", "4"]);
  });

  it("el menú lateral se abre en móvil (estado) y navega entre secciones (react-router)", async () => {
    renderApp("/admin");
    fireEvent.click(screen.getByLabelText("Abrir menú administrador"));
    expect(document.querySelector(".admin-sidebar").classList.contains("abierto")).toBeTrue();
    fireEvent.click(within(document.querySelector(".admin-sidebar")).getByRole("link", { name: /Órdenes/ }));
    expect(await screen.findByRole("heading", { name: "Órdenes / Boletas" })).toBeTruthy();
  });

  it("Órdenes filtra por estado y muestra la boleta", async () => {
    renderApp("/admin/ordenes");
    expect((await screen.findAllByRole("link", { name: "Mostrar boleta" })).length).toBe(4);
    fireEvent.change(screen.getByLabelText("Filtrar por estado"), { target: { value: "rechazada" } });
    expect(screen.getAllByRole("link", { name: "Mostrar boleta" }).length).toBe(1);
    fireEvent.click(screen.getByRole("link", { name: "Mostrar boleta" }));
    expect(await screen.findByRole("heading", { name: "Boleta TW-20261020" })).toBeTruthy();
  });

  it("Productos: crear envía POST /api/productos y el producto aparece en el listado (Create)", async () => {
    renderApp("/admin/productos/nuevo");
    await screen.findByLabelText(/Código/);
    llenar(/Código/, "JW-050"); llenar(/^Nombre/, "Yoyo Luminoso"); llenar(/Categoría/, "7"); llenar(/Precio/, "3990"); llenar(/^Stock \*/, "40");
    await clicAsync(screen.getByRole("button", { name: /Guardar producto/ }));
    await esperarRuta(/^\/admin\/productos$/);
    expect(await screen.findByText("Yoyo Luminoso")).toBeTruthy();
    expect(apiDb().productos.length).toBe(SEED_PRODUCTOS.length + 1);
    expect(window.fetch).toHaveBeenCalledWith("/api/productos", jasmine.objectContaining({ method: "POST" }));
  });

  it("Productos: no permite un código repetido", async () => {
    renderApp("/admin/productos/nuevo");
    await screen.findByLabelText(/Código/);
    llenar(/Código/, "jw-001"); llenar(/^Nombre/, "Otro"); llenar(/Categoría/, "1"); llenar(/Precio/, "100"); llenar(/^Stock \*/, "1");
    fireEvent.click(screen.getByRole("button", { name: /Guardar producto/ }));
    expect(screen.getByText("Ya existe un producto con ese código.")).toBeTruthy();
  });

  it("Productos: editar envía PUT con el producto completo y actualiza la API (Update)", async () => {
    renderApp("/admin/productos/1/editar");
    expect((await screen.findByLabelText(/^Nombre/)).value).toBe("Oso de Peluche Gigante 1m");
    llenar(/^Stock \*/, "99");
    await clicAsync(screen.getByRole("button", { name: /Guardar producto/ }));
    await esperarRuta(/^\/admin\/productos$/);
    expect(apiDb().productos.find((p) => p.id === 1).stock).toBe(99);
    expect(window.fetch).toHaveBeenCalledWith("/api/productos/1", jasmine.objectContaining({ method: "PUT" }));
  });

  it("Productos: eliminar usa la confirmación (mock) y envía DELETE sólo si se acepta (Delete)", async () => {
    const confirmar = jasmine.createSpy("confirmar").and.returnValues(false, true);
    renderConProveedores(<AdminProductos confirmar={confirmar} />);
    const total = (await screen.findAllByTestId("fila-producto")).length;
    await clicAsync(screen.getByRole("button", { name: "Eliminar Cubo Mágico 3x3" }));
    expect(screen.getAllByTestId("fila-producto").length).toBe(total);
    await clicAsync(screen.getByRole("button", { name: "Eliminar Cubo Mágico 3x3" }));
    await screen.findByText("Producto eliminado.");
    expect(screen.getAllByTestId("fila-producto").length).toBe(total - 1);
    expect(confirmar).toHaveBeenCalledTimes(2);
    expect(window.fetch).toHaveBeenCalledWith("/api/productos/10", jasmine.objectContaining({ method: "DELETE" }));
  });

  it("Productos: el buscador filtra la tabla y el detalle muestra unidades vendidas", async () => {
    renderApp("/admin/productos");
    await screen.findAllByTestId("fila-producto");
    fireEvent.change(screen.getByLabelText("Buscar producto"), { target: { value: "jw-003" } });
    expect(screen.getAllByTestId("fila-producto").length).toBe(1);
    fireEvent.click(screen.getByRole("link", { name: "Set Lego Star Wars X-Wing" }));
    expect(await screen.findByText("Unidades vendidas: 1")).toBeTruthy();
  });

  it("Productos críticos lista los productos bajo su stock crítico", async () => {
    renderApp("/admin/productos/criticos");
    expect((await screen.findAllByRole("link", { name: "Reponer" })).length).toBe(4);
  });

  it("Categorías: no elimina categorías con productos y sí una vacía", async () => {
    apiDb().categorias.push({ id: 8, nombre: "Temporal", slug: "temporal", descripcion: "" });
    renderConProveedores(<AdminCategorias confirmar={() => true} />);
    await clicAsync(await screen.findByRole("button", { name: "Eliminar Peluches" }));
    expect(await screen.findByText("No se puede eliminar: tiene productos asociados.")).toBeTruthy();
    await clicAsync(screen.getByRole("button", { name: "Eliminar Temporal" }));
    await screen.findByText("Categoría eliminada.");
    expect(apiDb().categorias.some((c) => c.id === 8)).toBeFalse();
  });

  it("Categorías: crear una categoría genera su slug en la API", async () => {
    renderApp("/admin/categorias/nueva");
    await screen.findByLabelText(/Nombre/);
    llenar(/Nombre/, "Bebés");
    await clicAsync(await screen.findByRole("button", { name: "Guardar categoría" }));
    await esperarRuta(/^\/admin\/categorias$/);
    expect(apiDb().categorias.length).toBe(SEED_CATEGORIAS.length + 1);
    expect(apiDb().categorias.at(-1).slug).toBe("bebes");
  });

  it("Usuarios: filtra por rol e impide que el administrador se elimine a sí mismo", async () => {
    renderConProveedores(<AdminUsuarios confirmar={() => true} />);
    await screen.findByText("Fernando Campos");
    fireEvent.change(screen.getByLabelText("Filtrar por rol"), { target: { value: "admin" } });
    await clicAsync(screen.getByRole("button", { name: "Eliminar Fernando" }));
    expect(screen.getByText("No puedes eliminar tu propia cuenta.")).toBeTruthy();
    expect(apiDb().usuarios.length).toBe(4);
  });

  it("Usuarios: si el usuario tiene compras, muestra el mensaje del backend (409) y no lo elimina", async () => {
    renderConProveedores(<AdminUsuarios confirmar={() => true} />);
    await clicAsync(await screen.findByRole("button", { name: "Eliminar Alejandra" }));
    expect(await screen.findByText(/tiene compras registradas/)).toBeTruthy();
    expect(apiDb().usuarios.some((u) => u.id === 2)).toBeTrue();
  });

  it("Usuarios: eliminar a otro usuario envía DELETE", async () => {
    renderConProveedores(<AdminUsuarios confirmar={() => true} />);
    await clicAsync(await screen.findByRole("button", { name: "Eliminar Alfonso" }));
    await screen.findByText("Usuario eliminado.");
    expect(apiDb().usuarios.some((u) => u.id === 4)).toBeFalse();
  });

  it("Usuarios: el historial de compras lista las órdenes del cliente (GET /api/ordenes?usuarioId=2)", async () => {
    renderApp("/admin/usuarios/2/historial");
    await screen.findByRole("heading", { name: "Historial de compras" });
    expect((await screen.findAllByRole("link", { name: "Ver boleta" })).length).toBe(2);
    expect(window.fetch).toHaveBeenCalledWith("/api/ordenes?usuarioId=2", jasmine.any(Object));
  });

  it("Usuarios: editar un usuario guarda los cambios", async () => {
    renderApp("/admin/usuarios/3/editar");
    expect((await screen.findByLabelText(/^Nombre/)).value).toBe("Elizabeth");
    llenar(/^Nombre/, "Eli");
    await clicAsync(await screen.findByRole("button", { name: "Guardar usuario" }));
    await esperarRuta(/^\/admin\/usuarios$/);
    expect(apiDb().usuarios.find((u) => u.id === 3).nombre).toBe("Eli");
    expect(apiDb().usuarios.find((u) => u.id === 3).clave).toBe("Cliente123"); // clave vacía = no se cambia
  });

  it("Reportes: calcularReporte obtiene ingresos, ticket promedio y ranking", () => {
    const r = calcularReporte(SEED_ORDENES, SEED_PRODUCTOS, SEED_CATEGORIAS);
    expect(r.ordenesPagadas).toBe(3);
    expect(r.ordenesRechazadas).toBe(1);
    expect(r.ingresos).toBe(SEED_ORDENES.filter((o) => o.estado === "pagada").reduce((a, o) => a + o.total, 0));
    expect(r.ranking[0].unidades).toBe(2);
    expect(calcularReporte([], [], []).ticketPromedio).toBe(0);
  });

  it("Reportes: la vista muestra las métricas", async () => {
    renderApp("/admin/reportes");
    expect(await screen.findByText("Productos más vendidos")).toBeTruthy();
    expect(screen.getByText("Órdenes pagadas")).toBeTruthy();
  });

  it("Perfil: carga los datos con GET /api/auth/me, valida y guarda con PUT /api/auth/me", async () => {
    renderConProveedores(<Perfil />);
    const nombre = await screen.findByLabelText(/^Nombre/);
    await screen.findByDisplayValue("Fernando");
    fireEvent.change(nombre, { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));
    expect(screen.getByText("Ingresa tu nombre.")).toBeTruthy();
    fireEvent.change(nombre, { target: { value: "Fer" } });
    await clicAsync(screen.getByRole("button", { name: "Guardar cambios" }));
    expect(await screen.findByText("Perfil actualizado.")).toBeTruthy();
    expect(apiDb().usuarios.find((u) => u.id === 1).nombre).toBe("Fer");
    expect(window.fetch).toHaveBeenCalledWith("/api/auth/me", jasmine.objectContaining({ method: "PUT" }));
    expect(JSON.parse(localStorage.getItem("toyworld_sesion")).usuario.nombre).toBe("Fer");
  });

  it("Perfil: cambiar la contraseña exige la actual y muestra el error del backend", async () => {
    renderConProveedores(<Perfil />);
    await screen.findByDisplayValue("Fernando");
    llenar(/Nueva contraseña/, "Nueva123");
    fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));
    expect(screen.getByText("Ingresa tu contraseña actual.")).toBeTruthy();
    llenar(/Contraseña actual/, "equivocada");
    await clicAsync(screen.getByRole("button", { name: "Guardar cambios" }));
    expect(await screen.findByText("La contraseña actual no es correcta")).toBeTruthy();
    llenar(/Contraseña actual/, "Admin1234");
    await clicAsync(screen.getByRole("button", { name: "Guardar cambios" }));
    expect(await screen.findByText("Perfil actualizado.")).toBeTruthy();
    expect(apiDb().usuarios.find((u) => u.id === 1).clave).toBe("Nueva123");
  });

  it("si el token venció mientras navega, se renueva solo y la página carga igual", async () => {
    const { expirarTokens } = await import("../helpers/apiFalsa");
    expirarTokens();
    renderApp("/admin/usuarios");
    expect(await screen.findByText("Fernando Campos")).toBeTruthy();
    expect(window.fetch).toHaveBeenCalledWith("/api/auth/refresh", jasmine.objectContaining({ method: "POST" }));
  });
});
