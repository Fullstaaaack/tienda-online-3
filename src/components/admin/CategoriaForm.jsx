import { useState } from "react";
import { CampoTexto } from "../common/Campos";
import { hayErrores, validarCategoria } from "../../utils/validaciones";

export default function CategoriaForm({ inicial = {}, onGuardar, onCancelar }) {
  const [valores, setValores] = useState({ nombre: "", descripcion: "", img: "", ...inicial });
  const [errores, setErrores] = useState({});
  const cambiar = (c, v) => setValores((x) => ({ ...x, [c]: v }));

  const enviar = (e) => {
    e.preventDefault();
    const encontrados = validarCategoria(valores);
    setErrores(encontrados);
    if (!hayErrores(encontrados)) onGuardar({ ...valores, nombre: valores.nombre.trim() });
  };

  return (
    <form onSubmit={enviar} noValidate aria-label="Formulario de categoría">
      <CampoTexto id="nombre" label="Nombre" requerido maxLength={40} valor={valores.nombre} onChange={cambiar} error={errores.nombre} />
      <CampoTexto id="descripcion" label="Descripción" multilinea maxLength={200} valor={valores.descripcion} onChange={cambiar} />
      <CampoTexto id="img" label="URL de imagen (opcional)" valor={valores.img} onChange={cambiar} />
      <div className="d-flex gap-2">
        <button type="submit" className="btn btn-toyworld">Guardar categoría</button>
        {onCancelar && <button type="button" className="btn btn-outline-secondary" onClick={onCancelar}>Cancelar</button>}
      </div>
    </form>
  );
}
