import { useState } from "react";
import { Link } from "react-router-dom";
import { useNotificaciones } from "../../components/common/Notificaciones";
import { useAuth } from "../../context/AuthContext";
import EstadoCarga from "../../components/common/EstadoCarga";
import { useApi } from "../../hooks/useApi";
import { usuariosService } from "../../services";
import { nombreCompleto } from "../../utils/formato";

export default function AdminUsuarios({ confirmar = (m) => window.confirm(m) }) {
  const { datos: usuarios, cargando, error, recargar } = useApi(() => usuariosService.listar(), [], []);
  const { usuario: actual } = useAuth();
  const { notificar } = useNotificaciones();
  const [rol, setRol] = useState("");
  const visibles = rol ? usuarios.filter((u) => u.rol === rol) : usuarios;

  const eliminar = async (u) => {
    if (u.id === actual?.id) return notificar("No puedes eliminar tu propia cuenta.", "danger");
    if (!confirmar(`¿Eliminar a ${nombreCompleto(u)}?`)) return;
    try {
      await usuariosService.eliminar(u.id);
      notificar("Usuario eliminado.");
    } catch (e) {
      notificar(e.message, "danger");
    }
  };

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="h4 fw-bold mb-0">Usuarios</h1>
        <div className="d-flex gap-2">
          <select className="form-select form-select-sm w-auto" aria-label="Filtrar por rol" value={rol} onChange={(e) => setRol(e.target.value)}>
            <option value="">Todos</option><option value="admin">Administradores</option><option value="cliente">Clientes</option>
          </select>
          <Link to="/admin/usuarios/nuevo" className="btn btn-sm btn-toyworld text-nowrap"><i className="bi bi-person-plus me-1" />Nuevo usuario</Link>
        </div>
      </div>
      <EstadoCarga cargando={cargando} error={error} onReintentar={recargar}>
      <div className="card card-toy table-responsive">
        <table className="table table-hover align-middle mb-0">
          <thead className="table-light"><tr><th>RUN</th><th>Nombre</th><th className="d-none d-md-table-cell">Correo</th><th>Rol</th><th className="d-none d-sm-table-cell">Estado</th><th /></tr></thead>
          <tbody>
            {visibles.map((u) => (
              <tr key={u.id}>
                <td className="small">{u.run}</td>
                <td>{nombreCompleto(u)}</td>
                <td className="d-none d-md-table-cell small">{u.correo}</td>
                <td><span className={`badge ${u.rol === "admin" ? "bg-dark" : "bg-info text-dark"}`}>{u.rol}</span></td>
                <td className="d-none d-sm-table-cell"><span className={`badge ${u.activo ? "bg-success" : "bg-secondary"}`}>{u.activo ? "Activo" : "Inactivo"}</span></td>
                <td className="text-end text-nowrap">
                  <Link to={`/admin/usuarios/${u.id}/historial`} className="btn btn-sm btn-outline-secondary me-1" aria-label={`Historial de ${u.nombre}`}><i className="bi bi-clock-history" /></Link>
                  <Link to={`/admin/usuarios/${u.id}/editar`} className="btn btn-sm btn-outline-primary me-1" aria-label={`Editar ${u.nombre}`}><i className="bi bi-pencil" /></Link>
                  <button className="btn btn-sm btn-outline-danger" aria-label={`Eliminar ${u.nombre}`} onClick={() => eliminar(u)}><i className="bi bi-trash" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      </EstadoCarga>
    </>
  );
}
