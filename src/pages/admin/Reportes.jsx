import EstadoCarga from "../../components/common/EstadoCarga";
import { useApi } from "../../hooks/useApi";
import { categoriasService, ordenesService, productosService } from "../../services";
import { formatoCLP } from "../../utils/formato";

/** Calcula métricas de ventas a partir de las órdenes pagadas (función pura, testeable). */
export function calcularReporte(ordenes, productos, categorias) {
  const pagadas = ordenes.filter((o) => o.estado === "pagada");
  const unidadesPorProducto = {};
  pagadas.forEach((o) => o.items.forEach((i) => {
    unidadesPorProducto[i.productoId] = (unidadesPorProducto[i.productoId] || 0) + i.cantidad;
  }));
  const ranking = Object.entries(unidadesPorProducto)
    .map(([id, unidades]) => ({ producto: productos.find((p) => p.id === Number(id)), unidades }))
    .filter((r) => r.producto)
    .sort((a, b) => b.unidades - a.unidades);
  const porCategoria = categorias.map((c) => ({
    categoria: c.nombre,
    productos: productos.filter((p) => p.categoriaId === c.id).length,
    stock: productos.filter((p) => p.categoriaId === c.id).reduce((a, p) => a + p.stock, 0)
  }));
  const ingresos = pagadas.reduce((a, o) => a + o.total, 0);
  return {
    ingresos,
    ordenesPagadas: pagadas.length,
    ordenesRechazadas: ordenes.filter((o) => o.estado === "rechazada").length,
    ticketPromedio: pagadas.length ? Math.round(ingresos / pagadas.length) : 0,
    valorInventario: productos.reduce((a, p) => a + p.precio * p.stock, 0),
    ranking,
    porCategoria
  };
}

export default function Reportes({ soloProductos = false }) {
  const { datos: ordenes, cargando, error, recargar } = useApi(() => ordenesService.listar(), [], []);
  const { datos: productos } = useApi(() => productosService.listar(), [], []);
  const { datos: categorias } = useApi(() => categoriasService.listar(), [], []);
  if (cargando || error) return <EstadoCarga cargando={cargando} error={error} onReintentar={recargar} />;
  const r = calcularReporte(ordenes, productos, categorias);
  const maxStock = Math.max(1, ...r.porCategoria.map((c) => c.stock));

  return (
    <>
      <h1 className="h4 fw-bold">{soloProductos ? "Reporte de productos" : "Reportes"}</h1>
      {!soloProductos && (
        <div className="row g-3 mb-4">
          {[["Ingresos", formatoCLP(r.ingresos)], ["Órdenes pagadas", r.ordenesPagadas], ["Órdenes rechazadas", r.ordenesRechazadas], ["Ticket promedio", formatoCLP(r.ticketPromedio)]].map(([t, v]) => (
            <div key={t} className="col-6 col-lg-3"><div className="card card-toy p-3 h-100"><div className="small text-secondary">{t}</div><div className="fs-4 fw-bold">{v}</div></div></div>
          ))}
        </div>
      )}
      <div className="row g-4">
        <div className="col-lg-6">
          <div className="card card-toy p-3 h-100">
            <h2 className="h6 fw-bold">Productos más vendidos</h2>
            <ol className="list-group list-group-numbered list-group-flush">
              {r.ranking.slice(0, 5).map((x) => (
                <li key={x.producto.id} className="list-group-item d-flex justify-content-between"><span className="ms-2 me-auto small">{x.producto.nombre}</span><span className="badge bg-primary">{x.unidades} u.</span></li>
              ))}
              {!r.ranking.length && <li className="list-group-item small text-secondary">Sin ventas registradas.</li>}
            </ol>
          </div>
        </div>
        <div className="col-lg-6">
          <div className="card card-toy p-3 h-100">
            <h2 className="h6 fw-bold">Stock por categoría</h2>
            {r.porCategoria.map((c) => (
              <div key={c.categoria} className="mb-2">
                <div className="d-flex justify-content-between small"><span>{c.categoria} ({c.productos})</span><span>{c.stock} u.</span></div>
                <div className="progress" role="progressbar" aria-label={`Stock ${c.categoria}`} aria-valuenow={c.stock} aria-valuemin="0" aria-valuemax={maxStock} style={{ height: 8 }}>
                  <div className="progress-bar bg-brand" style={{ width: `${(c.stock / maxStock) * 100}%` }} />
                </div>
              </div>
            ))}
            <p className="small text-secondary mt-2 mb-0">Valor del inventario: <strong>{formatoCLP(r.valorInventario)}</strong></p>
          </div>
        </div>
      </div>
    </>
  );
}
