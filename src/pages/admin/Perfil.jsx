import PerfilForm from "../../components/cuenta/PerfilForm";
import EstadoCarga from "../../components/common/EstadoCarga";
import { useAuth } from "../../context/AuthContext";
import { useApi } from "../../hooks/useApi";
import { authService } from "../../services";

/** Perfil del administrador (GET / PUT /api/auth/me). */
export default function Perfil() {
  const { usuario, actualizarUsuario } = useAuth();
  const { datos: perfil, cargando, error } = useApi(() => authService.me(), [usuario.id]);

  const guardar = async (datos) => actualizarUsuario(await authService.actualizarPerfil(datos));

  if (cargando || error) return <EstadoCarga cargando={cargando} error={error} />;

  return (
    <>
      <h1 className="h4 fw-bold">Perfil</h1>
      <div className="row g-4">
        <div className="col-lg-8">
          <div className="card card-toy p-3 p-md-4">
            <PerfilForm key={perfil.id} perfil={perfil} onGuardar={guardar} />
          </div>
        </div>
        <div className="col-lg-4">
          <div className="card card-toy p-3 p-md-4">
            <h2 className="h6 fw-bold">Sesión</h2>
            <p className="small text-secondary mb-2">
              Rol: <strong>{perfil.rol}</strong>. La sesión usa un token JWT que se renueva automáticamente
              mientras navegas; al cerrar sesión el token de renovación se revoca en el servidor.
            </p>
            <p className="small text-secondary mb-0">API: <code>/api</code> · documentación en <code>/swagger-ui.html</code> del backend.</p>
          </div>
        </div>
      </div>
    </>
  );
}
