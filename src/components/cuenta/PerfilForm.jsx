import { useState } from "react";
import Alerta from "../common/Alerta";
import { CampoSelect, CampoTexto } from "../common/Campos";
import { REGIONES } from "../../data/seed";
import { esVacio } from "../../utils/validaciones";

/**
 * Formulario "Mi perfil" (cliente y administrador). Envía a PUT /api/auth/me.
 * Para cambiar la contraseña el backend exige la contraseña actual.
 */
export default function PerfilForm({ perfil, onGuardar }) {
  const [valores, setValores] = useState({
    nombre: perfil.nombre, apellidos: perfil.apellidos, telefono: perfil.telefono || "",
    calle: perfil.direccion?.calle || "", depto: perfil.direccion?.depto || "",
    region: perfil.direccion?.region || "", comuna: perfil.direccion?.comuna || "",
    claveActual: "", claveNueva: ""
  });
  const [errores, setErrores] = useState({});
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const comunas = REGIONES.find((r) => r.nombre === valores.region)?.comunas || [];

  const cambiar = (c, v) => {
    setValores((x) => ({ ...x, [c]: v, ...(c === "region" ? { comuna: "" } : {}) }));
    setErrores((e) => ({ ...e, [c]: undefined }));
  };

  const enviar = async (e) => {
    e.preventDefault();
    setMensaje("");
    setError("");
    const encontrados = {};
    if (esVacio(valores.nombre)) encontrados.nombre = "Ingresa tu nombre.";
    if (esVacio(valores.apellidos)) encontrados.apellidos = "Ingresa tus apellidos.";
    if (valores.claveNueva) {
      if (valores.claveNueva.length < 4 || valores.claveNueva.length > 10) encontrados.claveNueva = "La contraseña debe tener entre 4 y 10 caracteres.";
      if (esVacio(valores.claveActual)) encontrados.claveActual = "Ingresa tu contraseña actual.";
    }
    setErrores(encontrados);
    if (Object.keys(encontrados).length) return;

    try {
      await onGuardar({
        nombre: valores.nombre.trim(), apellidos: valores.apellidos.trim(), telefono: valores.telefono.trim(),
        direccion: { calle: valores.calle.trim(), depto: valores.depto.trim(), region: valores.region, comuna: valores.comuna },
        ...(valores.claveNueva ? { claveActual: valores.claveActual, claveNueva: valores.claveNueva } : {})
      });
      setValores((x) => ({ ...x, claveActual: "", claveNueva: "" }));
      setMensaje("Perfil actualizado.");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <Alerta mensaje={mensaje} tipo="success" onCerrar={() => setMensaje("")} />
      <Alerta mensaje={error} />
      <form onSubmit={enviar} noValidate aria-label="Formulario de perfil">
        <div className="row">
          <div className="col-md-6"><CampoTexto id="nombre" label="Nombre" requerido valor={valores.nombre} onChange={cambiar} error={errores.nombre} /></div>
          <div className="col-md-6"><CampoTexto id="apellidos" label="Apellidos" requerido valor={valores.apellidos} onChange={cambiar} error={errores.apellidos} /></div>
          <div className="col-md-6"><CampoTexto id="correo" label="Correo" valor={perfil.correo} onChange={() => {}} readOnly /></div>
          <div className="col-md-6"><CampoTexto id="telefono" label="Teléfono" valor={valores.telefono} onChange={cambiar} /></div>
          <div className="col-md-8"><CampoTexto id="calle" label="Dirección" valor={valores.calle} onChange={cambiar} /></div>
          <div className="col-md-4"><CampoTexto id="depto" label="Depto / oficina" valor={valores.depto} onChange={cambiar} /></div>
          <div className="col-md-6"><CampoSelect id="region" label="Región" valor={valores.region} onChange={cambiar} opciones={REGIONES.map((r) => ({ valor: r.nombre, texto: r.nombre }))} /></div>
          <div className="col-md-6"><CampoSelect id="comuna" label="Comuna" valor={valores.comuna} onChange={cambiar} disabled={!valores.region} opciones={comunas.map((c) => ({ valor: c, texto: c }))} /></div>
        </div>
        <h2 className="h6 fw-bold mt-2">Cambiar contraseña (opcional)</h2>
        <div className="row">
          <div className="col-md-6"><CampoTexto id="claveActual" label="Contraseña actual" tipo="password" valor={valores.claveActual} onChange={cambiar} error={errores.claveActual} autoComplete="current-password" /></div>
          <div className="col-md-6"><CampoTexto id="claveNueva" label="Nueva contraseña" tipo="password" valor={valores.claveNueva} onChange={cambiar} error={errores.claveNueva} autoComplete="new-password" /></div>
        </div>
        <button className="btn btn-toyworld" type="submit">Guardar cambios</button>
      </form>
    </>
  );
}
