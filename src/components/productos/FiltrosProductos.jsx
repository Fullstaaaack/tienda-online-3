/** Barra de filtros (búsqueda, categoría, orden, precio máximo y stock). Componente controlado. */
export default function FiltrosProductos({ filtros, categorias, onChange, mostrarCategoria = true }) {
  const set = (campo) => (e) => onChange({ ...filtros, [campo]: e.target.type === "checkbox" ? e.target.checked : e.target.value });
  return (
    <form className="card card-toy p-3 mb-4" role="search" onSubmit={(e) => e.preventDefault()}>
      <div className="row g-3 align-items-end">
        <div className="col-12 col-md-4">
          <label htmlFor="f-texto" className="form-label small fw-medium">Buscar</label>
          <input id="f-texto" type="search" className="form-control" placeholder="Ej: Lego, peluche..." value={filtros.texto} onChange={set("texto")} />
        </div>
        {mostrarCategoria && (
          <div className="col-6 col-md-2">
            <label htmlFor="f-categoria" className="form-label small fw-medium">Categoría</label>
            <select id="f-categoria" className="form-select" value={filtros.categoriaId} onChange={set("categoriaId")}>
              <option value="">Todas</option>
              {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
          </div>
        )}
        <div className="col-6 col-md-2">
          <label htmlFor="f-orden" className="form-label small fw-medium">Ordenar</label>
          <select id="f-orden" className="form-select" value={filtros.orden} onChange={set("orden")}>
            <option value="">Relevancia</option>
            <option value="precio-asc">Menor precio</option>
            <option value="precio-desc">Mayor precio</option>
            <option value="nombre">Nombre A-Z</option>
          </select>
        </div>
        <div className="col-6 col-md-2">
          <label htmlFor="f-max" className="form-label small fw-medium">Precio máx.</label>
          <input id="f-max" type="number" min="0" step="1000" className="form-control" placeholder="Sin límite" value={filtros.precioMax} onChange={set("precioMax")} />
        </div>
        <div className="col-6 col-md-2">
          <div className="form-check mb-2">
            <input id="f-stock" type="checkbox" className="form-check-input" checked={filtros.soloStock} onChange={set("soloStock")} />
            <label htmlFor="f-stock" className="form-check-label small">Sólo con stock</label>
          </div>
        </div>
      </div>
    </form>
  );
}
