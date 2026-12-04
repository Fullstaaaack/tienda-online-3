import { useState } from "react";
import { CampoSelect, CampoTexto } from "../common/Campos";
import { REGIONES } from "../../data/seed";
import { hayErrores, validarUsuario } from "../../utils/validaciones";

const VACIO = { run: "", nombre: "", apellidos: "", correo: "", clave: "", rol: "cliente", telefono: "", activo: true, calle: "", region: "", comuna: "" };

/** Formulario de usuario (admin). En edición la contraseña es opcional. */
export default function UsuarioForm({ inicial, onGuardar, onCancelar, esEdicion = false, correoDisponible = () => true }) {
  const plano = inicial ? { ...VACIO, ...inicial, clave: "", calle: inicial.direccion?.calle || "", region: inicial.direccion?.region || "", comuna: inicial.direccion?.comuna || "" } : VACIO;
  const [valores, setValores] = useState(plano);
  const [errores, setErrores] = useState({});
  const cambiar = (c, v) => setValores((x) => ({ ...x, [c]: v, ...(c === "region" ? { comuna: "" } : {}) }));
  const comunas = REGIONES.find((r) => r.nombre === valores.region)?.comunas || [];

  const enviar = (e) => {
    e.preventDefault();
    const encontrados = validarUsuario(valores, { requiereClave: !esEdicion });
    if (!encontrados.correo && !correoDisponible(valores.correo)) encontrados.correo = "Ya existe un usuario con ese correo.";
    setErrores(encontrados);
    if (hayErrores(encontrados)) return;
    const { calle, region, comuna, clave, ...resto } = valores;
    onGuardar({
      ...resto,
      correo: valores.correo.trim().toLowerCase(),
      ...(clave ? { clave } : {}),
      direccion: { calle, depto: inicial?.direccion?.depto || "", region, comuna }
    });
  };

  return (
    <form onSubmit={enviar} noValidate aria-label="Formulario de usuario">
      <div className="row">
        <div className="col-md-4"><CampoTexto id="run" label="RUN" requerido placeholder="12345678-5" valor={valores.run} onChange={cambiar} error={errores.run} /></div>
        <div className="col-md-4"><CampoTexto id="nombre" label="Nombre" requerido valor={valores.nombre} onChange={cambiar} error={errores.nombre} /></div>
        <div className="col-md-4"><CampoTexto id="apellidos" label="Apellidos" requerido valor={valores.apellidos} onChange={cambiar} error={errores.apellidos} /></div>
        <div className="col-md-6"><CampoTexto id="correo" label="Correo" tipo="email" requerido valor={valores.correo} onChange={cambiar} error={errores.correo} /></div>
        <div className="col-md-6"><CampoTexto id="clave" label={esEdicion ? "Nueva contraseña (opcional)" : "Contraseña"} tipo="password" requerido={!esEdicion} valor={valores.clave} onChange={cambiar} error={errores.clave} /></div>
        <div className="col-md-4">
          <CampoSelect id="rol" label="Rol" requerido valor={valores.rol} onChange={cambiar} error={errores.rol}
            opciones={[{ valor: "cliente", texto: "Cliente" }, { valor: "admin", texto: "Administrador" }]} />
        </div>
        <div className="col-md-4"><CampoTexto id="telefono" label="Teléfono (opcional)" valor={valores.telefono} onChange={cambiar} /></div>
        <div className="col-md-4 d-flex align-items-center">
          <div className="form-check form-switch">
            <input className="form-check-input" type="checkbox" id="activo" checked={valores.activo} onChange={(e) => cambiar("activo", e.target.checked)} />
            <label className="form-check-label" htmlFor="activo">Cuenta activa</label>
          </div>
        </div>
        <div className="col-md-12"><CampoTexto id="calle" label="Dirección" valor={valores.calle} onChange={cambiar} /></div>
        <div className="col-md-6"><CampoSelect id="region" label="Región" valor={valores.region} onChange={cambiar} opciones={REGIONES.map((r) => ({ valor: r.nombre, texto: r.nombre }))} /></div>
        <div className="col-md-6"><CampoSelect id="comuna" label="Comuna" valor={valores.comuna} onChange={cambiar} disabled={!valores.region} opciones={comunas.map((c) => ({ valor: c, texto: c }))} /></div>
      </div>
      <div className="d-flex gap-2">
        <button type="submit" className="btn btn-toyworld">Guardar usuario</button>
        {onCancelar && <button type="button" className="btn btn-outline-secondary" onClick={onCancelar}>Cancelar</button>}
      </div>
    </form>
  );
}
