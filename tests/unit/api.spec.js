import { ApiError, construirQuery, crearRecurso, renovarSesion, request, suscribir } from "../../src/services/api";
import { KEY_SESION, leerSesion } from "../../src/services/sesion";
import { expirarTokens, revocarRefreshTokens, sesionValidaPara, simularServidorCaido } from "../helpers/apiFalsa";

describe("api.js — cliente HTTP (fetch mockeado con un spy de Jasmine)", () => {
  const productos = crearRecurso("productos");

  it("GET lista un recurso llamando a /api/<recurso>", async () => {
    const lista = await productos.listar();
    expect(window.fetch).toHaveBeenCalledWith("/api/productos", jasmine.objectContaining({ method: "GET" }));
    expect(lista.length).toBe(12);
  });

  it("GET con filtros construye la query string que entiende el backend", async () => {
    const lista = await productos.listar({ categoriaId: 2, activo: true, vacio: "" });
    expect(window.fetch.calls.mostRecent().args[0]).toBe("/api/productos?categoriaId=2&activo=true");
    expect(lista.every((p) => p.categoriaId === 2)).toBeTrue();
  });

  it("construirQuery ignora valores vacíos y devuelve '' sin parámetros", () => {
    expect(construirQuery({ a: 1, b: null, c: undefined, d: "" })).toBe("?a=1");
    expect(construirQuery()).toBe("");
  });

  it("GET por id devuelve el registro y null si la API responde 404", async () => {
    expect((await productos.obtener(3)).codigo).toBe("JW-003");
    expect(await productos.obtener(999)).toBeNull();
  });

  it("sin sesión no envía Authorization; con sesión envía 'Bearer <accessToken>'", async () => {
    await productos.listar();
    expect(window.fetch.calls.mostRecent().args[1].headers.Authorization).toBeUndefined();
    const { accessToken } = sesionValidaPara("admin@toyworld.cl");
    await productos.listar();
    expect(window.fetch.calls.mostRecent().args[1].headers.Authorization).toBe(`Bearer ${accessToken}`);
  });

  it("una escritura sin token responde 401 y el mensaje del backend llega al ApiError", async () => {
    await expectAsync(productos.crear({ nombre: "Trompo" }))
      .toBeRejectedWith(jasmine.objectContaining({ status: 401, message: "No autenticado" }));
  });

  it("POST (como admin) envía JSON con Content-Type y devuelve el registro con id", async () => {
    sesionValidaPara("admin@toyworld.cl");
    const nuevo = await productos.crear({ codigo: "JW-100", nombre: "Trompo" });
    const [url, opciones] = window.fetch.calls.mostRecent().args;
    expect(url).toBe("/api/productos");
    expect(opciones.method).toBe("POST");
    expect(opciones.headers["Content-Type"]).toBe("application/json");
    expect(JSON.parse(opciones.body)).toEqual({ codigo: "JW-100", nombre: "Trompo" });
    expect(nuevo.id).toBe(13);
  });

  it("actualizar usa PUT con el objeto completo y DELETE elimina", async () => {
    sesionValidaPara("admin@toyworld.cl");
    const original = await productos.obtener(1);
    const actualizado = await productos.actualizar(1, { ...original, stock: 99 });
    expect(window.fetch.calls.mostRecent().args[1].method).toBe("PUT");
    expect(actualizado.stock).toBe(99);
    expect(actualizado.nombre).toContain("Oso");
    expect(await productos.eliminar(1)).toBeTrue();
    expect(window.fetch.calls.mostRecent().args).toEqual(["/api/productos/1", jasmine.objectContaining({ method: "DELETE" })]);
    expect(await productos.obtener(1)).toBeNull();
  });

  it("token expirado: renueva con el refresh token, guarda los tokens nuevos y repite la petición", async () => {
    const viejo = sesionValidaPara("admin@toyworld.cl");
    expirarTokens();
    const criticos = await request("GET", "/productos/criticos");
    expect(criticos.length).toBe(4);
    const urls = window.fetch.calls.allArgs().map((a) => a[0]);
    expect(urls.slice(-3)).toEqual(["/api/productos/criticos", "/api/auth/refresh", "/api/productos/criticos"]);
    expect(leerSesion().accessToken).not.toBe(viejo.accessToken);
    expect(leerSesion().refreshToken).not.toBe(viejo.refreshToken);
  });

  it("varias peticiones con el token vencido comparten UNA sola renovación", async () => {
    sesionValidaPara("admin@toyworld.cl");
    expirarTokens();
    await Promise.all([request("GET", "/usuarios"), request("GET", "/ordenes"), request("GET", "/productos/criticos")]);
    const refresh = window.fetch.calls.allArgs().filter((a) => a[0] === "/api/auth/refresh");
    expect(refresh.length).toBe(1);
  });

  it("si el refresh token también venció, borra la sesión y lanza el 401", async () => {
    sesionValidaPara("admin@toyworld.cl");
    expirarTokens();
    revocarRefreshTokens();
    await expectAsync(request("GET", "/usuarios")).toBeRejectedWith(jasmine.objectContaining({ status: 401 }));
    expect(localStorage.getItem(KEY_SESION)).toBeNull();
  });

  it("renovarSesion devuelve false si no hay sesión o si el servidor no responde (sin borrar la sesión)", async () => {
    expect(await renovarSesion()).toBeFalse();
    sesionValidaPara("alagos@example.com");
    simularServidorCaido();
    expect(await renovarSesion()).toBeFalse();
    expect(leerSesion()).not.toBeNull();
  });

  it("los errores de validación traen el detalle por campo", async () => {
    window.fetch.and.returnValue(Promise.resolve(new Response(
      JSON.stringify({ status: 400, message: "Datos inválidos", errors: { precio: "debe ser mayor que o igual a 0" } }), { status: 400 })));
    await expectAsync(request("POST", "/productos", {})).toBeRejectedWith(jasmine.objectContaining({
      status: 400, message: "Datos inválidos: debe ser mayor que o igual a 0", errores: { precio: "debe ser mayor que o igual a 0" }
    }));
  });

  it("lanza ApiError con el código HTTP cuando la respuesta no es exitosa", async () => {
    window.fetch.and.returnValue(Promise.resolve(new Response("", { status: 500 })));
    await expectAsync(request("GET", "/productos")).toBeRejectedWith(jasmine.objectContaining({ name: "ApiError", status: 500 }));
  });

  it("obtener propaga errores distintos de 404", async () => {
    window.fetch.and.returnValue(Promise.resolve(new Response("", { status: 500 })));
    await expectAsync(productos.obtener(1)).toBeRejectedWithError(ApiError);
  });

  it("lanza un mensaje claro si el backend no está corriendo", async () => {
    simularServidorCaido();
    await expectAsync(productos.listar()).toBeRejectedWithError(ApiError, /No se pudo conectar con el servidor/);
  });

  it("devuelve null en respuestas sin contenido (204)", async () => {
    window.fetch.and.returnValue(Promise.resolve(new Response(null, { status: 204 })));
    expect(await request("DELETE", "/productos/1")).toBeNull();
  });

  it("notifica a los suscriptores después de cada escritura (no en lecturas)", async () => {
    sesionValidaPara("admin@toyworld.cl");
    const listener = jasmine.createSpy("listener");
    const desuscribir = suscribir(listener);
    await productos.listar();
    expect(listener).not.toHaveBeenCalled();
    await productos.crear({ codigo: "JW-200", nombre: "x" });
    await productos.actualizar(1, { stock: 1 });
    await productos.eliminar(2);
    expect(listener.calls.allArgs()).toEqual([["productos"], ["productos"], ["productos"]]);
    desuscribir();
    await productos.crear({ codigo: "JW-201", nombre: "y" });
    expect(listener).toHaveBeenCalledTimes(3);
  });
});
