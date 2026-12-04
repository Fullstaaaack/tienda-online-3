import { Link } from "react-router-dom";
import EstadoVacio from "../../components/common/EstadoVacio";

export default function NoEncontrado() {
  return (
    <div className="container">
      <EstadoVacio icono="signpost-split" titulo="Página no encontrada" mensaje="La página que buscas no existe.">
        <Link to="/" className="btn btn-toyworld">Volver al inicio</Link>
      </EstadoVacio>
    </div>
  );
}
