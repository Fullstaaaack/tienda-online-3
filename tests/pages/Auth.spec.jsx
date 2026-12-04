import { act, render, screen } from "@testing-library/react";
import { AuthProvider, BLOQUEO_MS, KEY_SESION, leerSesion, useAuth } from "../../src/context/AuthContext";
import { apiDb, expirarTokens, revocarRefreshTokens, simularServidorCaido } from "../helpers/apiFalsa";
import { iniciarSesionComo, renderApp } from "../helpers/render";

/** Componente de prueba que expone el contexto de autenticación. */
function Sonda({ onListo }) {
  const auth = useAuth();
  onListo(auth);
  return <div data-testid="usuario">{auth.usuario ? auth.usuario.correo : "anónimo"}</div>;
}

function montar() {
  let ctx;
  render(<AuthProvider><Sonda onListo={(c) => { ctx = c; }} /></AuthProvider>);
  return () => ctx;
}

/** Ejecuta una acción asíncrona del contexto dentro de act y devuelve su resultado. */
async function ejecutar(fn) {
  let r;
  await act(async () => { r = await fn(); });
  return r;
}

describe("AuthContext (sesión JWT contra /api/auth)", () => {
  it("login correcto: POST /api/auth/login y guarda accessToken, refreshToken y usuario en localStorage", async () => {
    const ctx = montar();
    const r = await ejecutar(() => ctx().login("alagos@example.com", "Cliente123"));
    expect(r.ok).toBeTrue();
    expect(window.fetch).toHaveBeenCalledWith("/api/auth/login", jasmine.objectContaining({ method: "POST" }));
    expect(screen.getByTestId("usuario").textContent).toBe("alagos@example.com");
    const guardada = JSON.parse(localStorage.getItem(KEY_SESION));
    expect(guardada.accessToken).toBeTruthy();
    expect(guardada.refreshToken).toBeTruthy();
    expect(guardada.usuario.rol).toBe("cliente");
    expect(guardada.usuario.clave).toBeUndefined();
  });

  it("normaliza el correo y rechaza cuentas desactivadas con el mensaje del backend", async () => {
    const ctx = montar();
    expect((await ejecutar(() => ctx().login(" ADMIN@toyworld.cl ", "Admin1234"))).ok).toBeTrue();
    expect((await ejecutar(() => ctx().login("alfus@example.com", "Cliente123"))).error).toContain("desactivada");
  });

  it("informa el error si la API no responde", async () => {
    simularServidorCaido();
    const ctx = montar();
    const r = await ejecutar(() => ctx().login("alagos@example.com", "Cliente123"));
    expect(r.ok).toBeFalse();
    expect(r.error).toContain("No se pudo conectar");
  });

  it("bloquea el acceso tras 3 intentos fallidos y lo libera después de 60 s (reloj simulado)", async () => {
    jasmine.clock().install();
    jasmine.clock().mockDate(new Date(2026, 10, 3, 10, 0, 0));
    const ctx = montar();
    for (let i = 0; i < 3; i++) await ejecutar(() => ctx().login("alagos@example.com", "mala"));
    expect((await ejecutar(() => ctx().login("alagos@example.com", "Cliente123"))).error).toContain("Demasiados intentos");
    jasmine.clock().tick(BLOQUEO_MS + 1000);
    expect((await ejecutar(() => ctx().login("alagos@example.com", "Cliente123"))).ok).toBeTrue();
    jasmine.clock().uninstall();
  });

  it("la sesión se mantiene al recargar: se restaura desde localStorage y se valida con GET /api/auth/me", async () => {
    iniciarSesionComo("alagos@example.com");
    expect(leerSesion()).not.toBeNull();
    montar(); // simula recargar la página
    expect(screen.getByTestId("usuario").textContent).toBe("alagos@example.com");
    await act(async () => {});
    expect(window.fetch).toHaveBeenCalledWith("/api/auth/me", jasmine.any(Object));
    expect(screen.getByTestId("usuario").textContent).toBe("alagos@example.com");
  });

  it("al recargar con el token vencido lo renueva solo con el refresh token", async () => {
    iniciarSesionComo("alagos@example.com");
    const viejo = leerSesion().accessToken;
    expirarTokens();
    montar();
    await act(async () => {});
    expect(window.fetch).toHaveBeenCalledWith("/api/auth/refresh", jasmine.any(Object));
    expect(leerSesion().accessToken).not.toBe(viejo);
    expect(screen.getByTestId("usuario").textContent).toBe("alagos@example.com");
  });

  it("si el token y el refresh token vencieron, cierra la sesión", async () => {
    iniciarSesionComo("alagos@example.com");
    expirarTokens();
    revocarRefreshTokens();
    montar();
    await act(async () => {});
    expect(leerSesion()).toBeNull();
    expect(screen.getByTestId("usuario").textContent).toBe("anónimo");
  });

  it("registrar crea el cliente con POST /api/auth/registro (dirección anidada) y evita correos duplicados", async () => {
    const ctx = montar();
    const dup = await ejecutar(() => ctx().registrar({ run: "10000013-K", nombre: "A", apellidos: "B", correo: "alagos@example.com", clave: "1234", region: "R", comuna: "C" }));
    expect(dup.ok).toBeFalse();
    expect(dup.error).toContain("Ya existe una cuenta");
    const r = await ejecutar(() => ctx().registrar({ run: "10000013-K", nombre: "Nuevo", apellidos: "Cliente", correo: "Nuevo@Mail.cl", clave: "1234", confirmarClave: "1234", calle: "Calle 9", region: "R", comuna: "C" }));
    expect(r.ok).toBeTrue();
    expect(r.usuario.rol).toBe("cliente");
    const guardado = apiDb().usuarios.at(-1);
    expect(guardado.correo).toBe("nuevo@mail.cl");
    expect(guardado.confirmarClave).toBeUndefined();
    expect(guardado.direccion).toEqual({ calle: "Calle 9", depto: "", region: "R", comuna: "C" });
    expect(screen.getByTestId("usuario").textContent).toBe("nuevo@mail.cl");
    expect(leerSesion().accessToken).toBeTruthy();
  });

  it("registrar informa el error si la API falla", async () => {
    simularServidorCaido();
    const ctx = montar();
    expect((await ejecutar(() => ctx().registrar({ correo: "x@x.cl" }))).ok).toBeFalse();
  });

  it("logout borra la sesión local y revoca el refresh token en el backend", async () => {
    iniciarSesionComo("alagos@example.com");
    const { refreshToken } = leerSesion();
    const ctx = montar();
    await act(async () => { ctx().logout(); });
    expect(localStorage.getItem(KEY_SESION)).toBeNull();
    expect(screen.getByTestId("usuario").textContent).toBe("anónimo");
    const llamada = window.fetch.calls.allArgs().find((a) => a[0] === "/api/auth/logout");
    expect(JSON.parse(llamada[1].body)).toEqual({ refreshToken });
  });
});

describe("RutaProtegida (react-router)", () => {
  it("redirige al login si no hay sesión", () => {
    renderApp("/admin");
    expect(screen.getByTestId("ubicacion").textContent).toBe("/login");
  });

  it("redirige al Home si el usuario no es administrador", () => {
    iniciarSesionComo("alagos@example.com");
    renderApp("/admin/productos");
    expect(screen.getByTestId("ubicacion").textContent).toBe("/");
  });

  it("permite el acceso al administrador", async () => {
    iniciarSesionComo("admin@toyworld.cl");
    renderApp("/admin");
    expect(await screen.findByRole("heading", { name: "Dashboard" })).toBeTruthy();
  });
});
