import { useState } from "react";
import Alerta from "../../components/common/Alerta";
import { CampoTexto } from "../../components/common/Campos";
import { hayErrores, validarContacto } from "../../utils/validaciones";

const VACIO = { nombre: "", correo: "", comentario: "" };

export default function Contacto() {
  const [valores, setValores] = useState(VACIO);
  const [errores, setErrores] = useState({});
  const [enviado, setEnviado] = useState("");

  const cambiar = (c, v) => { setValores((x) => ({ ...x, [c]: v })); setErrores((e) => ({ ...e, [c]: undefined })); };

  const enviar = (e) => {
    e.preventDefault();
    const encontrados = validarContacto(valores);
    setErrores(encontrados);
    if (hayErrores(encontrados)) return;
    setEnviado(`¡Gracias ${valores.nombre.trim()}! Te responderemos a ${valores.correo.trim()}.`);
    setValores(VACIO);
  };

  return (
    <div className="container" style={{ maxWidth: 640 }}>
      <div className="card card-toy p-4 p-md-5">
        <h1 className="h4 fw-bold text-brand">Formulario de contacto</h1>
        <p className="small text-secondary">¿Dudas con un pedido o buscas un regalo? Escríbenos.</p>
        <Alerta mensaje={enviado} tipo="success" onCerrar={() => setEnviado("")} />
        <form onSubmit={enviar} noValidate aria-label="Formulario de contacto">
          <CampoTexto id="nombre" label="Nombre completo" requerido maxLength={100} valor={valores.nombre} onChange={cambiar} error={errores.nombre} />
          <CampoTexto id="correo" label="Correo" tipo="email" requerido valor={valores.correo} onChange={cambiar} error={errores.correo} />
          <CampoTexto id="comentario" label="Comentario" requerido multilinea filas={5} maxLength={500} valor={valores.comentario} onChange={cambiar} error={errores.comentario} />
          <button type="submit" className="btn btn-toyworld w-100">Enviar mensaje</button>
        </form>
      </div>
    </div>
  );
}
