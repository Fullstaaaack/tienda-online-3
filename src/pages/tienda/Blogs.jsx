import { Link } from "react-router-dom";
import EstadoCarga from "../../components/common/EstadoCarga";
import { blogsService } from "../../services";
import { useApi } from "../../hooks/useApi";
import { formatoFecha } from "../../utils/formato";

export default function Blogs() {
  const { datos: blogs, cargando, error, recargar } = useApi(() => blogsService.listar(), [], []);
  return (
    <div className="container">
      <h1 className="h3 fw-bold mb-4">Noticias importantes</h1>
      <EstadoCarga cargando={cargando} error={error} onReintentar={recargar}>
      <div className="d-flex flex-column gap-4">
        {blogs.map((b) => (
          <article key={b.id} className="card card-toy overflow-hidden">
            <div className="row g-0">
              <div className="col-md-4"><img src={b.img} alt="" className="w-100 h-100 object-fit-cover blog-img" /></div>
              <div className="col-md-8">
                <div className="card-body p-4">
                  <h2 className="h5 fw-bold">{b.titulo}</h2>
                  <p className="small text-secondary">{b.autor} · {formatoFecha(b.fecha + "T12:00:00")}</p>
                  <p>{b.resumen}</p>
                  <Link to={`/blogs/${b.id}`} className="btn btn-outline-brand btn-sm">Ver caso</Link>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
      </EstadoCarga>
    </div>
  );
}
