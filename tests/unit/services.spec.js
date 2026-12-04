import { authService, blogsService, categoriasService, crearSlug, ordenesService, productosService } from "../../src/services";
import { apiDb, sesionValidaPara } from "../helpers/apiFalsa";

describe("Servicios por entidad (contra la API del backend)", () => {
  it("productos: publicos, destacados y porCategoria piden sólo productos activos", async () => {
    expect((await productosService.publicos()).every((p) => p.activo)).toBeTrue();
    expect((await productosService.destacados()).length).toBe(4);
    const vehiculos = await productosService.porCategoria(2);
    expect(vehiculos.map((p) => p.id)).toEqual([2, 7]);
  });

  it("productos.enOferta usa el filtro enOferta y ordena por mayor descuento", async () => {
    const ofertas = await productosService.enOferta();
    expect(window.fetch.calls.mostRecent().args[0]).toBe("/api/productos?activo=true&enOferta=true");
    expect(ofertas.map((p) => p.descuento)).toEqual([25, 20, 15, 10, 10]);
  });

  it("productos.criticos llama a GET /api/productos/criticos (solo admin)", async () => {
    await expectAsync(productosService.criticos()).toBeRejectedWith(jasmine.objectContaining({ status: 401 }));
    sesionValidaPara("admin@toyworld.cl");
    const criticos = await productosService.criticos();
    expect(window.fetch.calls.mostRecent().args[0]).toBe("/api/productos/criticos");
    expect(criticos.map((p) => p.codigo)).toEqual(["JW-005", "JW-006", "JW-008", "JW-010"]);
  });

  it("categorias: el backend genera el slug y obtenerPorSlug usa /categorias/slug/:slug", async () => {
    sesionValidaPara("admin@toyworld.cl");
    const c = await categoriasService.crear({ nombre: "Bebés y Niños" });
    expect(c.slug).toBe("bebes-y-ninos");
    expect((await categoriasService.obtenerPorSlug("bebes-y-ninos")).id).toBe(c.id);
    expect(window.fetch.calls.mostRecent().args[0]).toBe("/api/categorias/slug/bebes-y-ninos");
    expect(await categoriasService.obtenerPorSlug("no-existe")).toBeNull();
    const editada = await categoriasService.actualizar(c.id, { nombre: "Bebés" });
    expect(editada.slug).toBe("bebes");
  });

  it("categorias.eliminar devuelve false si el backend responde 409 (tiene productos)", async () => {
    sesionValidaPara("admin@toyworld.cl");
    expect(await categoriasService.eliminar(1)).toBeFalse();
    const c = await categoriasService.crear({ nombre: "Temporal" });
    expect(await categoriasService.eliminar(c.id)).toBeTrue();
  });

  it("ordenes.crear envía solo productos y cantidades; el backend calcula el total y descuenta stock", async () => {
    sesionValidaPara("alagos@example.com");
    const o = await ordenesService.crear({
      cliente: { nombre: "Ale", apellidos: "Lagos", correo: "alagos@example.com" },
      direccion: { calle: "Calle 1", region: "R", comuna: "C" },
      tipoEnvio: "express", items: [{ productoId: 2, cantidad: 1 }], simularRechazo: false
    });
    expect(o.estado).toBe("pagada");
    expect(o.items[0].precioUnitario).toBe(21242); // 24.990 con 15% de descuento
    expect(o.total).toBe(21242 + 6990);
    expect(o.usuarioId).toBe(2);
    expect(apiDb().productos.find((p) => p.id === 2).stock).toBe(29);
  });

  it("ordenes: mias para el cliente; listar, porUsuario y cambiarEstado para el admin", async () => {
    sesionValidaPara("alagos@example.com");
    expect((await ordenesService.mias()).map((o) => o.id).sort()).toEqual([1, 4]);
    await expectAsync(ordenesService.listar()).toBeRejectedWith(jasmine.objectContaining({ status: 403 }));

    sesionValidaPara("admin@toyworld.cl");
    expect((await ordenesService.listar()).map((o) => o.id)).toEqual([4, 3, 2, 1]);
    expect((await ordenesService.porUsuario(2)).map((o) => o.id)).toEqual([4, 1]);
    expect(window.fetch.calls.mostRecent().args[0]).toBe("/api/ordenes?usuarioId=2");
    expect((await ordenesService.cambiarEstado(1, "rechazada")).estado).toBe("rechazada");
    expect(window.fetch.calls.mostRecent().args).toEqual(["/api/ordenes/1/estado", jasmine.objectContaining({ method: "PATCH" })]);
  });

  it("authService: login, me, actualizarPerfil y logout", async () => {
    const r = await authService.login("alagos@example.com", "Cliente123");
    expect(r.accessToken).toBeTruthy();
    expect(r.usuario.clave).toBeUndefined();
    sesionValidaPara("alagos@example.com");
    expect((await authService.me()).correo).toBe("alagos@example.com");
    expect((await authService.actualizarPerfil({ nombre: "Alejandra P." })).nombre).toBe("Alejandra P.");
    expect(await authService.logout(r.refreshToken)).toBeNull();
  });

  it("blogs se leen desde la API", async () => {
    expect((await blogsService.listar()).length).toBe(2);
  });

  it("crearSlug elimina tildes y caracteres especiales", () => {
    expect(crearSlug("  Juegos de Mesa!! ")).toBe("juegos-de-mesa");
    expect(crearSlug("Muñecas")).toBe("munecas");
  });
});
