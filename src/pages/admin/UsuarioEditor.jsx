import { Link, useNavigate, useParams } from "react-router-dom";
import UsuarioForm from "../../components/admin/UsuarioForm";
import EstadoCarga from "../../components/common/EstadoCarga";
import { useNotificaciones } from "../../components/common/Notificaciones";
import { useApi } from "../../hooks/useApi";
import { usuariosService } from "../../services";

export default function UsuarioEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { notificar } = useNotificaciones();
  const { datos: usuarios, cargando, error } = useApi(() => usuariosService.listar(), [], []);

  if (cargando || error) return <EstadoCarga cargando={cargando} error={error} />;
  const usuario = id ? usuarios.find((u) => u.id === Number(id)) : null;
  if (id && !usuario) return <p>Usuario no encontrado. <Link to="/admin/usuarios">Volver</Link></p>;

  const correoDisponible = (correo) => {
    const existente = usuarios.find((u) => u.correo.toLowerCase() === correo.trim().toLowerCase());
    return !existente || existente.id === usuario?.id;
  };

  const guardar = async (datos) => {
    try {
      if (usuario) await usuariosService.actualizar(usuario.id, datos);
      else await usuariosService.crear(datos);
      notificar(usuario ? "Usuario actualizado." : "Usuario creado.");
      navigate("/admin/usuarios");
    } catch (e) {
      notificar(e.message, "danger");
    }
  };

  return (
    <>
      <Link to="/admin/usuarios" className="small"><i className="bi bi-arrow-left me-1" />Volver a usuarios</Link>
      <h1 className="h4 fw-bold mt-2">{usuario ? "Editar usuario" : "Nuevo usuario"}</h1>
      <div className="card card-toy p-3 p-md-4">
        <UsuarioForm key={usuario?.id || "nuevo"} inicial={usuario} esEdicion={!!usuario} onGuardar={guardar} correoDisponible={correoDisponible}
          onCancelar={() => navigate("/admin/usuarios")} />
      </div>
    </>
  );
}
