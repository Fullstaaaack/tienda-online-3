import { LIMITE_TRANSACCION, procesarPago } from "../../src/utils/pago";

describe("Pasarela de pago simulada (con reloj falso de Jasmine)", () => {
  beforeEach(() => jasmine.clock().install());
  afterEach(() => jasmine.clock().uninstall());

  async function pagar(datos) {
    const promesa = procesarPago(datos, { demora: 1000 });
    jasmine.clock().tick(1000); // avanza el tiempo sin esperar realmente
    return promesa;
  }

  it("aprueba un pago válido", async () => {
    expect(await pagar({ total: 15000 })).toEqual({ aprobado: true, codigo: "APROBADO" });
  });
  it("rechaza cuando se simula el rechazo del banco", async () => {
    const r = await pagar({ total: 15000, simularRechazo: true });
    expect(r.aprobado).toBeFalse();
    expect(r.codigo).toBe("RECHAZADO");
  });
  it("rechaza montos inválidos y montos sobre el límite", async () => {
    expect((await pagar({ total: 0 })).codigo).toBe("MONTO_INVALIDO");
    expect((await pagar({ total: LIMITE_TRANSACCION + 1 })).codigo).toBe("LIMITE_EXCEDIDO");
  });
  it("no responde antes de la demora configurada", () => {
    const spy = jasmine.createSpy("resuelto");
    procesarPago({ total: 1000 }, { demora: 1000 }).then(spy);
    jasmine.clock().tick(999);
    expect(spy).not.toHaveBeenCalled();
  });
});
