import { Link, useNavigate, useParams } from "react-router-dom";
import CategoriaForm from "../../components/admin/CategoriaForm";
import EstadoCarga from "../../components/common/EstadoCarga";
import { useNotificaciones } from "../../components/common/Notificaciones";
import { useApi } from "../../hooks/useApi";
import { categoriasService } from "../../services";

export default function CategoriaEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { notificar } = useNotificaciones();
  const { datos: categoria, cargando, error } = useApi(() => (id ? categoriasService.obtener(id) : Promise.resolve(null)), [id]);

  if (cargando || error) return <EstadoCarga cargando={cargando} error={error} />;
  if (id && !categoria) return <p>Categoría no encontrada. <Link to="/admin/categorias">Volver</Link></p>;

  const guardar = async (datos) => {
    try {
      if (categoria) await categoriasService.actualizar(categoria.id, datos);
      else await categoriasService.crear(datos);
      notificar(categoria ? "Categoría actualizada." : "Categoría creada.");
      navigate("/admin/categorias");
    } catch (e) {
      notificar(e.message, "danger");
    }
  };

  return (
    <>
      <Link to="/admin/categorias" className="small"><i className="bi bi-arrow-left me-1" />Volver a categorías</Link>
      <h1 className="h4 fw-bold mt-2">{categoria ? `Editar categoría: ${categoria.nombre}` : "Nueva categoría"}</h1>
      <div className="card card-toy p-3 p-md-4" style={{ maxWidth: 640 }}>
        <CategoriaForm key={categoria?.id || "nueva"} inicial={categoria || {}} onGuardar={guardar} onCancelar={() => navigate("/admin/categorias")} />
      </div>
    </>
  );
}
