import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import CartTable from "../../components/carrito/CartTable";
import CheckoutForm from "../../components/checkout/CheckoutForm";
import Alerta from "../../components/common/Alerta";
import EstadoCarga from "../../components/common/EstadoCarga";
import EstadoVacio from "../../components/common/EstadoVacio";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { useApi } from "../../hooks/useApi";
import { authService, ordenesService } from "../../services";
import { formatoCLP } from "../../utils/formato";
import { procesarPago } from "../../utils/pago";

/**
 * Paso de pago. Procesa el pago en la pasarela simulada y registra la compra
 * con POST /api/ordenes. El backend valida el stock, calcula precios y total
 * con los datos de la base de datos y descuenta el stock si el pago fue aprobado.
 * La pasarela se recibe por props (inyección de dependencias) para reemplazarla
 * por un mock en las pruebas.
 */
export default function Checkout({ pasarela = procesarPago }) {
  const { detalle, total, vaciar, cargando: cargandoCarrito, items: itemsCarrito } = useCart();
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState("");
  const { datos: perfil, cargando: cargandoPerfil } = useApi(
    () => (usuario ? authService.me() : Promise.resolve(null)), [usuario?.id]
  );

  if ((cargandoCarrito && itemsCarrito.length) || cargandoPerfil) return <div className="container"><EstadoCarga cargando /></div>;

  if (!detalle.length) {
    return (
      <div className="container">
        <EstadoVacio icono="cart-x" titulo="No hay productos para pagar" mensaje="Tu carrito está vacío.">
          <Link to="/productos" className="btn btn-toyworld">Ir al catálogo</Link>
        </EstadoVacio>
      </div>
    );
  }

  // Si hay sesión, se autocompletan los datos del cliente y su dirección
  const iniciales = perfil
    ? { nombre: perfil.nombre, apellidos: perfil.apellidos, correo: perfil.correo, ...(perfil.direccion || {}) }
    : {};

  const pagar = async (datos) => {
    setProcesando(true);
    setError("");
    try {
      const resultado = await pasarela({ total: datos.total, simularRechazo: datos.simularRechazo });

      // Solo se envían productos y cantidades: los precios los pone el servidor
      const orden = await ordenesService.crear({
        cliente: { nombre: datos.nombre.trim(), apellidos: datos.apellidos.trim(), correo: datos.correo.trim() },
        direccion: { calle: datos.calle.trim(), depto: datos.depto.trim(), region: datos.region, comuna: datos.comuna, indicaciones: datos.indicaciones.trim() },
        tipoEnvio: datos.envio,
        items: detalle.map((l) => ({ productoId: l.producto.id, cantidad: l.cantidad })),
        simularRechazo: !resultado.aprobado
      });

      if (orden.estado === "pagada") {
        vaciar();
        navigate(`/compra/exitosa/${orden.id}`, { state: { orden } });
      } else {
        setProcesando(false);
        navigate(`/compra/error/${orden.id}`, { state: { orden, motivo: resultado.motivo } });
      }
    } catch (e) {
      setProcesando(false);
      setError(e.message);
    }
  };

  return (
    <div className="container" style={{ maxWidth: 900 }}>
      <div className="card card-toy p-3 p-md-4">
        <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-start gap-2 mb-3">
          <div>
            <h1 className="h4 fw-bold mb-0">Carrito de compra</h1>
            <p className="small text-secondary mb-0">Revisa tu pedido y completa tus datos.</p>
          </div>
          <span className="badge bg-primary fs-6 p-2">Total a pagar: {formatoCLP(total)}</span>
        </div>
        <CartTable detalle={detalle} editable={false} />
        <hr className="my-4" />
        <Alerta mensaje={error} />
        {perfil && <p className="small text-success"><i className="bi bi-person-check me-1" />Datos autocompletados desde tu cuenta.</p>}
        <CheckoutForm key={perfil ? perfil.id : "anonimo"} valoresIniciales={iniciales} subtotal={total} onSubmit={pagar} procesando={procesando} />
      </div>
    </div>
  );
}
