import { useState } from "react";
import { CampoSelect, CampoTexto } from "../common/Campos";
import { hayErrores, validarProducto } from "../../utils/validaciones";

export const PRODUCTO_VACIO = {
  codigo: "", nombre: "", descripcion: "", categoriaId: "", precio: "", descuento: 0, stock: "", stockCritico: 5, img: "", activo: true, destacado: false
};

/** Formulario de alta/edición de producto (admin). Valida y entrega los datos tipados a onGuardar. */
export default function ProductoForm({ inicial, categorias, onGuardar, onCancelar, validarCodigo = () => true }) {
  const [valores, setValores] = useState({ ...PRODUCTO_VACIO, ...inicial });
  const [errores, setErrores] = useState({});
  const cambiar = (campo, valor) => setValores((v) => ({ ...v, [campo]: valor }));

  const enviar = (e) => {
    e.preventDefault();
    const encontrados = validarProducto(valores);
    if (!encontrados.codigo && !validarCodigo(valores.codigo)) encontrados.codigo = "Ya existe un producto con ese código.";
    setErrores(encontrados);
    if (hayErrores(encontrados)) return;
    onGuardar({
      ...valores,
      codigo: valores.codigo.trim().toUpperCase(),
      nombre: valores.nombre.trim(),
      categoriaId: Number(valores.categoriaId),
      precio: Number(valores.precio),
      descuento: Number(valores.descuento || 0),
      stock: Number(valores.stock),
      stockCritico: valores.stockCritico === "" ? 0 : Number(valores.stockCritico),
      img: (valores.img || "").trim() || `https://placehold.co/400x300/ffd6e3/ed1a7c?text=${encodeURIComponent(valores.nombre.trim())}`
    });
  };

  return (
    <form onSubmit={enviar} noValidate aria-label="Formulario de producto">
      <div className="row">
        <div className="col-md-3"><CampoTexto id="codigo" label="Código" requerido placeholder="JW-013" valor={valores.codigo} onChange={cambiar} error={errores.codigo} /></div>
        <div className="col-md-5"><CampoTexto id="nombre" label="Nombre" requerido maxLength={100} valor={valores.nombre} onChange={cambiar} error={errores.nombre} /></div>
        <div className="col-md-4">
          <CampoSelect id="categoriaId" label="Categoría" requerido valor={valores.categoriaId} onChange={cambiar} error={errores.categoriaId}
            opciones={categorias.map((c) => ({ valor: c.id, texto: c.nombre }))} />
        </div>
        <div className="col-12"><CampoTexto id="descripcion" label="Descripción" multilinea maxLength={500} valor={valores.descripcion} onChange={cambiar} error={errores.descripcion} /></div>
        <div className="col-6 col-md-3"><CampoTexto id="precio" label="Precio (CLP)" tipo="number" requerido valor={valores.precio} onChange={cambiar} error={errores.precio} /></div>
        <div className="col-6 col-md-3"><CampoTexto id="descuento" label="Descuento (%)" tipo="number" valor={valores.descuento} onChange={cambiar} error={errores.descuento} /></div>
        <div className="col-6 col-md-3"><CampoTexto id="stock" label="Stock" tipo="number" requerido valor={valores.stock} onChange={cambiar} error={errores.stock} /></div>
        <div className="col-6 col-md-3"><CampoTexto id="stockCritico" label="Stock crítico" tipo="number" valor={valores.stockCritico} onChange={cambiar} error={errores.stockCritico} /></div>
        <div className="col-md-8"><CampoTexto id="img" label="URL de imagen (opcional)" placeholder="/img/mi-producto.jpg" valor={valores.img} onChange={cambiar} /></div>
        <div className="col-md-4 d-flex flex-column justify-content-center gap-1">
          <div className="form-check form-switch">
            <input className="form-check-input" type="checkbox" id="activo" checked={valores.activo} onChange={(e) => cambiar("activo", e.target.checked)} />
            <label className="form-check-label" htmlFor="activo">Producto activo</label>
          </div>
          <div className="form-check form-switch">
            <input className="form-check-input" type="checkbox" id="destacado" checked={valores.destacado} onChange={(e) => cambiar("destacado", e.target.checked)} />
            <label className="form-check-label" htmlFor="destacado">Destacado en Home</label>
          </div>
        </div>
      </div>
      <div className="d-flex gap-2 mt-2">
        <button type="submit" className="btn btn-toyworld"><i className="bi bi-floppy me-1" />Guardar producto</button>
        {onCancelar && <button type="button" className="btn btn-outline-secondary" onClick={onCancelar}>Cancelar</button>}
      </div>
    </form>
  );
}
