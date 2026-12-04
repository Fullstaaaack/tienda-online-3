import { render } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { AppRoutes, Proveedores } from "../../src/App";
import { sesionValidaPara } from "./apiFalsa";

/** Muestra la ruta actual para poder verificar la navegación en las pruebas. */
export function UbicacionActual() {
  const l = useLocation();
  return <div data-testid="ubicacion">{l.pathname}</div>;
}

/** Renderiza un componente dentro de Router + proveedores de contexto. */
export function renderConProveedores(ui, { ruta = "/", path = "*" } = {}) {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <Proveedores>
        <Routes><Route path={path} element={ui} /></Routes>
        <UbicacionActual />
      </Proveedores>
    </MemoryRouter>
  );
}

/** Renderiza la aplicación completa en una ruta (pruebas de integración de vistas). */
export function renderApp(ruta = "/") {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <Proveedores>
        <AppRoutes />
        <UbicacionActual />
      </Proveedores>
    </MemoryRouter>
  );
}

/** Simula una sesión iniciada: tokens válidos en la API falsa y sesión guardada en localStorage. */
export function iniciarSesionComo(correo) {
  return sesionValidaPara(correo).usuario;
}

/** Deja productos en el carrito (localStorage) antes de renderizar. */
export function prepararCarrito(items) {
  localStorage.setItem("toyworld_carrito", JSON.stringify(items));
}

/**
 * Espera (de forma asíncrona) a que la ruta actual cumpla el patrón.
 * Nota: en Jasmine `expect` no lanza excepciones, por eso waitFor
 * necesita un callback que lance un Error para poder reintentar.
 */
export async function esperarRuta(patron) {
  const { waitFor, screen } = await import("@testing-library/react");
  await waitFor(() => {
    const actual = screen.getByTestId("ubicacion").textContent;
    if (!patron.test(actual)) throw new Error(`Ruta actual ${actual} no coincide con ${patron}`);
  });
}
