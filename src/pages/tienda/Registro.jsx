import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Alerta from "../../components/common/Alerta";
import { CampoSelect, CampoTexto } from "../../components/common/Campos";
import { useAuth } from "../../context/AuthContext";
import { REGIONES } from "../../data/seed";
import { hayErrores, validarRegistro } from "../../utils/validaciones";

const VACIO = { run: "", nombre: "", apellidos: "", correo: "", clave: "", confirmarClave: "", telefono: "", calle: "", region: "", comuna: "" };

export default function Registro() {
  const { registrar } = useAuth();
  const navigate = useNavigate();
  const [valores, setValores] = useState(VACIO);
  const [errores, setErrores] = useState({});
  const [error, setError] = useState("");

  const cambiar = (campo, valor) => {
    setValores((v) => ({ ...v, [campo]: valor, ...(campo === "region" ? { comuna: "" } : {}) }));
    setErrores((e) => ({ ...e, [campo]: undefined }));
  };
  const comunas = REGIONES.find((r) => r.nombre === valores.region)?.comunas || [];

  const enviar = async (e) => {
    e.preventDefault();
    const encontrados = validarRegistro(valores);
    setErrores(encontrados);
    if (hayErrores(encontrados)) return;
    const r = await registrar(valores);
    if (!r.ok) return setError(r.error);
    navigate("/", { replace: true });
  };

  return (
    <div className="container auth-container">
      <div className="card card-toy p-4 p-md-5 mx-auto" style={{ maxWidth: 720 }}>
        <h1 className="h4 fw-bold text-brand mb-1">Crear cuenta</h1>
        <p className="small text-secondary">Regístrate para comprar más rápido y revisar tus pedidos.</p>
        <Alerta mensaje={error} />
        <form onSubmit={enviar} noValidate aria-label="Formulario de registro">
          <div className="row">
            <div className="col-md-4"><CampoTexto id="run" label="RUN" requerido placeholder="12345678-5" valor={valores.run} onChange={cambiar} error={errores.run} /></div>
            <div className="col-md-4"><CampoTexto id="nombre" label="Nombre" requerido maxLength={50} valor={valores.nombre} onChange={cambiar} error={errores.nombre} /></div>
            <div className="col-md-4"><CampoTexto id="apellidos" label="Apellidos" requerido maxLength={100} valor={valores.apellidos} onChange={cambiar} error={errores.apellidos} /></div>
            <div className="col-md-6"><CampoTexto id="correo" label="Correo" tipo="email" requerido valor={valores.correo} onChange={cambiar} error={errores.correo} /></div>
            <div className="col-md-6"><CampoTexto id="telefono" label="Teléfono (opcional)" valor={valores.telefono} onChange={cambiar} /></div>
            <div className="col-md-6"><CampoTexto id="clave" label="Contraseña" tipo="password" requerido valor={valores.clave} onChange={cambiar} error={errores.clave} /></div>
            <div className="col-md-6"><CampoTexto id="confirmarClave" label="Confirmar contraseña" tipo="password" requerido valor={valores.confirmarClave} onChange={cambiar} error={errores.confirmarClave} /></div>
            <div className="col-12"><CampoTexto id="calle" label="Dirección (opcional)" valor={valores.calle} onChange={cambiar} /></div>
            <div className="col-md-6"><CampoSelect id="region" label="Región" requerido valor={valores.region} onChange={cambiar} error={errores.region} opciones={REGIONES.map((r) => ({ valor: r.nombre, texto: r.nombre }))} /></div>
            <div className="col-md-6"><CampoSelect id="comuna" label="Comuna" requerido valor={valores.comuna} onChange={cambiar} error={errores.comuna} disabled={!valores.region} opciones={comunas.map((c) => ({ valor: c, texto: c }))} /></div>
          </div>
          <button type="submit" className="btn btn-toyworld w-100">Registrarme</button>
        </form>
        <p className="small text-center mt-3 mb-0">¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></p>
      </div>
    </div>
  );
}
