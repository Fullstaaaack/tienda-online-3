import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import HeroCarousel from "../../src/components/home/HeroCarousel";

const SLIDES = [
  { titulo: "Uno", texto: "", etiqueta: "", cta: "Ir", enlace: "/", img: "" },
  { titulo: "Dos", texto: "", etiqueta: "", cta: "Ir", enlace: "/", img: "" },
  { titulo: "Tres", texto: "", etiqueta: "", cta: "Ir", enlace: "/", img: "" }
];
const renderizar = (props) => render(<MemoryRouter><HeroCarousel slides={SLIDES} {...props} /></MemoryRouter>);
const tituloActivo = () => screen.getByTestId("slide-activo").querySelector("h2").textContent;

describe("HeroCarousel (estado interno y eventos)", () => {
  it("avanza y retrocede de forma circular con los botones", () => {
    renderizar({ intervalo: 0 });
    expect(tituloActivo()).toBe("Uno");
    fireEvent.click(screen.getByLabelText("Siguiente"));
    expect(tituloActivo()).toBe("Dos");
    fireEvent.click(screen.getByLabelText("Anterior"));
    fireEvent.click(screen.getByLabelText("Anterior"));
    expect(tituloActivo()).toBe("Tres");
  });

  it("los indicadores llevan a la diapositiva seleccionada", () => {
    renderizar({ intervalo: 0 });
    fireEvent.click(screen.getByLabelText("Ir a la diapositiva 3"));
    expect(tituloActivo()).toBe("Tres");
    expect(screen.getByLabelText("Ir a la diapositiva 3").getAttribute("aria-current")).toBe("true");
  });

  describe("con reloj simulado", () => {
    beforeEach(() => jasmine.clock().install());
    afterEach(() => jasmine.clock().uninstall());

    it("cambia de diapositiva automáticamente según el intervalo", () => {
      renderizar({ intervalo: 3000 });
      act(() => jasmine.clock().tick(3000));
      expect(tituloActivo()).toBe("Dos");
    });
  });

  it("no renderiza nada sin diapositivas", () => {
    const { container } = render(<MemoryRouter><HeroCarousel slides={[]} /></MemoryRouter>);
    expect(container.querySelector("section")).toBeNull();
  });
});
