import { render, screen, within } from "@testing-library/react";
import { useApi } from "../../src/hooks/useApi";
import { productosService } from "../../src/services";
import { simularServidorCaido, sesionValidaPara } from "../helpers/apiFalsa";

function Lista() {
  const { datos, cargando, error } = useApi(() => productosService.listar(), [], []);
  if (error) return <p role="alert">{error}</p>;
  if (cargando) return <p>cargando</p>;
  return <ul>{datos.map((p) => <li key={p.id}>{p.nombre}</li>)}</ul>;
}

describe("useApi (hook que conecta componentes con la API)", () => {
  it("muestra 'cargando' y luego los datos de la API", async () => {
    const { container } = render(<Lista />);
    expect(screen.getByText("cargando")).toBeTruthy();
    expect((await within(container).findAllByRole("listitem")).length).toBe(12);
  });

  it("vuelve a consultar en tiempo real cuando otro componente escribe en la API", async () => {
    sesionValidaPara("admin@toyworld.cl"); // crear productos requiere rol ADMIN
    const { container } = render(<Lista />);
    await within(container).findAllByRole("listitem");
    await productosService.crear({ codigo: "JW-300", nombre: "Trompo de madera" });
    expect(await screen.findByText("Trompo de madera")).toBeTruthy();
  });

  it("expone el error cuando el servidor no responde", async () => {
    simularServidorCaido();
    render(<Lista />);
    expect((await screen.findByRole("alert")).textContent).toContain("No se pudo conectar");
  });
});
