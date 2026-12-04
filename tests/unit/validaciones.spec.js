import {
  hayErrores, validarCategoria, validarCheckout, validarContacto, validarCorreo, validarLogin,
  validarProducto, validarRegistro, validarRun, validarUsuario
} from "../../src/utils/validaciones";

describe("Validaciones de formularios", () => {
  describe("validarRun", () => {
    it("acepta RUN válidos (incluye dígito K y puntos)", () => {
      expect(validarRun("12345678-5")).toBe("");
      expect(validarRun("12.345.678-5")).toBe("");
      expect(validarRun("10000013-K")).toBe("");
    });
    it("rechaza formato inválido, vacío o dígito verificador incorrecto", () => {
      expect(validarRun("")).toContain("Ingresa");
      expect(validarRun("1234")).toContain("Formato");
      expect(validarRun("12345678-9")).toContain("dígito verificador");
    });
  });

  it("validarCorreo detecta correos vacíos o mal formados", () => {
    expect(validarCorreo("ana@duoc.cl")).toBe("");
    expect(validarCorreo("")).not.toBe("");
    expect(validarCorreo("ana@")).toContain("formato");
  });

  it("validarLogin exige un correo válido y contraseña de al menos 4 caracteres", () => {
    expect(validarLogin({ correo: "", clave: "" })).toEqual(jasmine.objectContaining({ correo: jasmine.any(String), clave: jasmine.any(String) }));
    expect(validarLogin({ correo: "a", clave: "1234" }).correo).toContain("formato válido");
    expect(validarLogin({ correo: "a@b.cl", clave: "123" }).clave).toContain("4 caracteres");
    expect(hayErrores(validarLogin({ correo: "a@b.cl", clave: "1234" }))).toBeFalse();
  });

  it("validarCheckout marca todos los campos obligatorios", () => {
    const e = validarCheckout({ nombre: "", apellidos: "", correo: "", calle: "", region: "", comuna: "" });
    expect(Object.keys(e).sort()).toEqual(["apellidos", "calle", "comuna", "correo", "nombre", "region"]);
  });

  it("validarCheckout limita las indicaciones a 200 caracteres", () => {
    const base = { nombre: "a", apellidos: "b", correo: "a@b.cl", calle: "c", region: "r", comuna: "c" };
    expect(hayErrores(validarCheckout(base))).toBeFalse();
    expect(validarCheckout({ ...base, indicaciones: "x".repeat(201) }).indicaciones).toBeDefined();
  });

  it("validarRegistro detecta contraseñas que no coinciden", () => {
    const e = validarRegistro({ run: "12345678-5", nombre: "Ana", apellidos: "Paz", correo: "a@b.cl", clave: "1234", confirmarClave: "4321", region: "R", comuna: "C" });
    expect(Object.keys(e)).toEqual(["confirmarClave"]);
  });

  it("validarContacto limita el comentario a 500 caracteres", () => {
    expect(validarContacto({ nombre: "Ana", correo: "a@b.cl", comentario: "x".repeat(501) }).comentario).toContain("500");
  });

  it("validarProducto valida precio, stock entero y rango de descuento", () => {
    const e = validarProducto({ codigo: "JW", nombre: "", categoriaId: "", precio: "-1", stock: "1.5", stockCritico: "-2", descuento: 95 });
    expect(Object.keys(e).sort()).toEqual(["categoriaId", "codigo", "descuento", "nombre", "precio", "stock", "stockCritico"]);
  });

  it("validarUsuario no exige contraseña al editar", () => {
    const u = { run: "12345678-5", nombre: "A", apellidos: "B", correo: "a@b.cl", clave: "", rol: "cliente" };
    expect(validarUsuario(u, { requiereClave: false })).toEqual({});
    expect(validarUsuario(u).clave).toBeDefined();
    expect(validarUsuario({ ...u, rol: "jefe" }, { requiereClave: false }).rol).toBeDefined();
  });

  it("validarCategoria exige nombre de máximo 40 caracteres", () => {
    expect(validarCategoria({ nombre: "" }).nombre).toBeDefined();
    expect(validarCategoria({ nombre: "x".repeat(41) }).nombre).toContain("40");
  });
});
