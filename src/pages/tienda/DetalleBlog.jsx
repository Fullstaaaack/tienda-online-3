import { Link, useParams } from "react-router-dom";
import EstadoVacio from "../../components/common/EstadoVacio";
import EstadoCarga from "../../components/common/EstadoCarga";
import { blogsService } from "../../services";
import { useApi } from "../../hooks/useApi";
import { formatoFecha } from "../../utils/formato";

export default function DetalleBlog() {
  const { id } = useParams();
  const { datos: blog, cargando, error } = useApi(() => blogsService.obtener(id), [id]);
  if (cargando || error) return <div className="container"><EstadoCarga cargando={cargando} error={error} /></div>;
  if (!blog) return <div className="container"><EstadoVacio icono="journal-x" titulo="Artículo no encontrado"><Link to="/blogs" className="btn btn-toyworld">Volver al blog</Link></EstadoVacio></div>;
  return (
    <div className="container" style={{ maxWidth: 800 }}>
      <Link to="/blogs" className="small"><i className="bi bi-arrow-left me-1" />Volver al blog</Link>
      <h1 className="h2 fw-bold mt-3">{blog.titulo}</h1>
      <p className="small text-secondary">{blog.autor} · {formatoFecha(blog.fecha + "T12:00:00")}</p>
      <img src={blog.img} alt="" className="img-fluid rounded-4 mb-4 w-100 object-fit-cover" style={{ maxHeight: 360 }} />
      {blog.contenido.map((p, i) => <p key={i}>{p}</p>)}
    </div>
  );
}
