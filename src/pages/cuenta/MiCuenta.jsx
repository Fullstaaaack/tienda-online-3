import { Link } from "react-router-dom";
import PerfilForm from "../../components/cuenta/PerfilForm";
import EstadoCarga from "../../components/common/EstadoCarga";
import { useAuth } from "../../context/AuthContext";
import { useApi } from "../../hooks/useApi";
import { authService, ordenesService } from "../../services";
import { formatoCLP, formatoFecha } from "../../utils/formato";

export const COLOR_ESTADO = { pagada: "success", rechazada: "danger", pendiente: "secondary" };

/** "Mi cuenta": perfil del cliente y su historial de compras (GET /api/ordenes/mias). */
export default function MiCuenta() {
  const { usuario, actualizarUsuario } = useAuth();
  const { datos: perfil, cargando, error } = useApi(() => authService.me(), [usuario.id]);
  const { datos: compras, cargando: cargandoCompras, error: errorCompras } = useApi(() => ordenesService.mias(), [usuario.id], []);

  const guardar = async (datos) => actualizarUsuario(await authService.actualizarPerfil(datos));

  return (
    <div className="container">
      <h1 className="h4 fw-bold mb-3">Mi cuenta</h1>
      <div className="row g-4">
        <div className="col-lg-7 order-lg-2">
          <section className="card card-toy p-3 p-md-4" aria-labelledby="titulo-compras">
            <h2 id="titulo-compras" className="h5 fw-bold">Mis compras</h2>
            <EstadoCarga cargando={cargandoCompras} error={errorCompras}>
              {compras.length ? (
                <div className="table-responsive">
                  <table className="table align-middle mb-0">
                    <thead className="table-light"><tr><th>N° orden</th><th>Fecha</th><th>Total</th><th>Estado</th><th /></tr></thead>
                    <tbody>
                      {compras.map((o) => (
                        <tr key={o.id}>
                          <td>{o.numero}</td>
                          <td className="small">{formatoFecha(o.fecha)}</td>
                          <td>{formatoCLP(o.total)}</td>
                          <td><span className={`badge bg-${COLOR_ESTADO[o.estado]}`}>{o.estado}</span></td>
                          <td className="text-end"><Link className="btn btn-sm btn-outline-primary" to={`/mi-cuenta/compras/${o.id}`}>Ver detalle</Link></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-secondary mb-0">Aún no tienes compras. <Link to="/productos">Ir al catálogo</Link></p>
              )}
            </EstadoCarga>
          </section>
        </div>
        <div className="col-lg-5 order-lg-1">
          <section className="card card-toy p-3 p-md-4" aria-label="Mi perfil">
            <h2 className="h5 fw-bold">Mis datos</h2>
            {cargando || error ? <EstadoCarga cargando={cargando} error={error} /> : <PerfilForm key={perfil.id} perfil={perfil} onGuardar={guardar} />}
          </section>
        </div>
      </div>
    </div>
  );
}
