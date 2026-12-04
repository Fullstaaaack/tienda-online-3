/* ============================================================
   Pasarela de pago SIMULADA.
   No existe backend en esta etapa: la promesa se resuelve tras
   una pequeña demora para imitar la llamada a un servicio externo.
   ============================================================ */

export const LIMITE_TRANSACCION = 1000000;

/**
 * Procesa un pago.
 * @param {{ total:number, simularRechazo?:boolean }} datos
 * @param {{ demora?:number }} opciones
 * @returns {Promise<{ aprobado:boolean, codigo:string, motivo?:string }>}
 */
export function procesarPago({ total, simularRechazo = false }, { demora = 1200 } = {}) {
  return new Promise((resolve) => {
    setTimeout(() => {
      if (simularRechazo) {
        resolve({ aprobado: false, codigo: "RECHAZADO", motivo: "El banco emisor rechazó la transacción." });
      } else if (!total || total <= 0) {
        resolve({ aprobado: false, codigo: "MONTO_INVALIDO", motivo: "El monto a pagar no es válido." });
      } else if (total > LIMITE_TRANSACCION) {
        resolve({ aprobado: false, codigo: "LIMITE_EXCEDIDO", motivo: "El monto supera el límite permitido por transacción." });
      } else {
        resolve({ aprobado: true, codigo: "APROBADO" });
      }
    }, demora);
  });
}
