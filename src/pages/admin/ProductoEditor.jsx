import { Link, useNavigate, useParams } from "react-router-dom";
import ProductoForm from "../../components/admin/ProductoForm";
import EstadoCarga from "../../components/common/EstadoCarga";
import { useNotificaciones } from "../../components/common/Notificaciones";
import { useApi } from "../../hooks/useApi";
import { categoriasService, productosService } from "../../services";

/** Nuevo producto (sin :id → POST) o Editar producto (con :id → PATCH). */
export default function ProductoEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { notificar } = useNotificaciones();
  const { datos: categorias } = useApi(() => categoriasService.listar(), [], []);
  const { datos: productos, cargando, error } = useApi(() => productosService.listar(), [], []);

  if (cargando || error) return <EstadoCarga cargando={cargando} error={error} />;
  const producto = id ? productos.find((p) => p.id === Number(id)) : null;
  if (id && !producto) return <p>Producto no encontrado. <Link to="/admin/productos">Volver</Link></p>;

  // El código debe ser único (se valida contra la lista obtenida de la API)
  const codigoDisponible = (codigo) =>
    !productos.some((p) => p.codigo.toLowerCase() === codigo.trim().toLowerCase() && p.id !== producto?.id);

  const guardar = async (datos) => {
    try {
      if (producto) await productosService.actualizar(producto.id, datos);
      else await productosService.crear(datos);
      notificar(producto ? "Producto actualizado correctamente." : "Producto creado correctamente.");
      navigate("/admin/productos");
    } catch (e) {
      notificar(e.message, "danger");
    }
  };

  return (
    <>
      <Link to="/admin/productos" className="small"><i className="bi bi-arrow-left me-1" />Volver a productos</Link>
      <h1 className="h4 fw-bold mt-2">{producto ? `Editar producto: ${producto.nombre}` : "Nuevo producto"}</h1>
      <div className="card card-toy p-3 p-md-4">
        <ProductoForm key={producto?.id || "nuevo"} inicial={producto || {}} categorias={categorias} onGuardar={guardar}
          onCancelar={() => navigate("/admin/productos")} validarCodigo={codigoDisponible} />
      </div>
    </>
  );
}
