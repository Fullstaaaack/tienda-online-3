import { formatoCLP, formatoFecha, nombreCompleto } from "../../src/utils/formato";

describe("Utilidades de formato", () => {
  it("formatoCLP usa separador de miles chileno", () => {
    expect(formatoCLP(1234567)).toBe("$1.234.567");
    expect(formatoCLP("abc")).toBe("$0");
  });
  it("formatoFecha devuelve dd-mm-aaaa y vacío para fechas inválidas", () => {
    expect(formatoFecha("2026-10-01T15:00:00")).toMatch(/01.10.2026/);
    expect(formatoFecha("no-es-fecha")).toBe("");
  });
  it("nombreCompleto une nombre y apellidos", () => {
    expect(nombreCompleto({ nombre: "Ana", apellidos: "Paz" })).toBe("Ana Paz");
    expect(nombreCompleto(null)).toBe("");
  });
});
