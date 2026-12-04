import { useState } from "react";
import { CampoSelect, CampoTexto } from "../common/Campos";
import { OPCIONES_ENVIO, REGIONES } from "../../data/seed";
import { hayErrores, validarCheckout } from "../../utils/validaciones";
import { formatoCLP } from "../../utils/formato";

export const CHECKOUT_VACIO = {
  nombre: "", apellidos: "", correo: "", calle: "", depto: "", region: "", comuna: "", indicaciones: "", envio: "estandar", simularRechazo: false
};

/**
 * Formulario de checkout. Maneja su propio estado (valores + errores) y,
 * si es válido, entrega los datos al padre mediante la prop onSubmit.
 * Si el usuario inició sesión, `valoresIniciales` viene autocompletado.
 */
export default function CheckoutForm({ valoresIniciales = {}, subtotal, onSubmit, procesando = false }) {
  const [valores, setValores] = useState({ ...CHECKOUT_VACIO, ...valoresIniciales });
  const [errores, setErrores] = useState({});

  const cambiar = (campo, valor) => {
    setValores((v) => ({ ...v, [campo]: valor, ...(campo === "region" ? { comuna: "" } : {}) }));
    if (errores[campo]) setErrores((e) => { const { [campo]: _, ...resto } = e; return resto; });
  };

  const envio = OPCIONES_ENVIO.find((o) => o.id === valores.envio) || OPCIONES_ENVIO[0];
  const total = subtotal + envio.costo;
  const comunas = REGIONES.find((r) => r.nombre === valores.region)?.comunas || [];

  const enviar = (e) => {
    e.preventDefault();
    const encontrados = validarCheckout(valores);
    setErrores(encontrados);
    if (hayErrores(encontrados)) return;
    onSubmit({ ...valores, costoEnvio: envio.costo, total });
  };

  return (
    <form onSubmit={enviar} noValidate aria-label="Formulario de checkout">
      <h2 className="h5 fw-bold">Información del cliente</h2>
      <p className="small text-secondary">Completa la siguiente información.</p>
      <div className="row">
        <div className="col-md-6"><CampoTexto id="nombre" label="Nombre" requerido valor={valores.nombre} onChange={cambiar} error={errores.nombre} autoComplete="given-name" /></div>
        <div className="col-md-6"><CampoTexto id="apellidos" label="Apellidos" requerido valor={valores.apellidos} onChange={cambiar} error={errores.apellidos} autoComplete="family-name" /></div>
        <div className="col-md-6"><CampoTexto id="correo" label="Correo" tipo="email" requerido valor={valores.correo} onChange={cambiar} error={errores.correo} autoComplete="email" /></div>
      </div>

      <h2 className="h5 fw-bold mt-2">Dirección de entrega de los productos</h2>
      <p className="small text-secondary">Ingresa la dirección de forma detallada.</p>
      <div className="row">
        <div className="col-md-8"><CampoTexto id="calle" label="Calle y número" requerido valor={valores.calle} onChange={cambiar} error={errores.calle} autoComplete="street-address" /></div>
        <div className="col-md-4"><CampoTexto id="depto" label="Departamento (opcional)" placeholder="Ej: 603" valor={valores.depto} onChange={cambiar} /></div>
        <div className="col-md-6">
          <CampoSelect id="region" label="Región" requerido valor={valores.region} onChange={cambiar} error={errores.region}
            opciones={REGIONES.map((r) => ({ valor: r.nombre, texto: r.nombre }))} />
        </div>
        <div className="col-md-6">
          <CampoSelect id="comuna" label="Comuna" requerido valor={valores.comuna} onChange={cambiar} error={errores.comuna}
            disabled={!valores.region} placeholder={valores.region ? "Selecciona..." : "Primero elige una región"}
            opciones={comunas.map((c) => ({ valor: c, texto: c }))} />
        </div>
        <div className="col-12">
          <CampoTexto id="indicaciones" label="Indicaciones para la entrega (opcional)" multilinea maxLength={200}
            placeholder="Ej: Entre calles, color del edificio, no tiene timbre." valor={valores.indicaciones} onChange={cambiar} error={errores.indicaciones} />
        </div>
      </div>

      <fieldset className="mb-3">
        <legend className="h6 fw-bold">Opciones de entrega</legend>
        {OPCIONES_ENVIO.map((o) => (
          <div className="form-check" key={o.id}>
            <input className="form-check-input" type="radio" name="envio" id={`envio-${o.id}`} value={o.id}
              checked={valores.envio === o.id} onChange={() => cambiar("envio", o.id)} />
            <label className="form-check-label d-flex justify-content-between gap-3" htmlFor={`envio-${o.id}`}>
              <span>{o.nombre}</span><span className="fw-medium">{o.costo ? formatoCLP(o.costo) : "Gratis"}</span>
            </label>
          </div>
        ))}
      </fieldset>

      <div className="form-check form-switch small mb-3 demo-switch">
        <input className="form-check-input" type="checkbox" role="switch" id="simularRechazo"
          checked={valores.simularRechazo} onChange={(e) => cambiar("simularRechazo", e.target.checked)} />
        <label className="form-check-label text-secondary" htmlFor="simularRechazo">
          Modo demostración: simular pago rechazado
        </label>
      </div>

      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2 border-top pt-3">
        <div className="small text-secondary">
          Subtotal {formatoCLP(subtotal)} · Envío {envio.costo ? formatoCLP(envio.costo) : "gratis"}
        </div>
        <button type="submit" className="btn btn-success btn-lg" disabled={procesando}>
          {procesando ? (
            <><span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />Procesando pago...</>
          ) : (
            <>Pagar ahora {formatoCLP(total)}</>
          )}
        </button>
      </div>
    </form>
  );
}
