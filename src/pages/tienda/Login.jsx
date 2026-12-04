import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Alerta from "../../components/common/Alerta";
import { CampoTexto } from "../../components/common/Campos";
import { useAuth } from "../../context/AuthContext";
import { hayErrores, validarLogin } from "../../utils/validaciones";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [valores, setValores] = useState({ correo: "", clave: "" });
  const [errores, setErrores] = useState({});
  const [error, setError] = useState("");

  const cambiar = (campo, valor) => {
    setValores((v) => ({ ...v, [campo]: valor }));
    setErrores((e) => ({ ...e, [campo]: undefined }));
  };

  const [enviando, setEnviando] = useState(false);

  const enviar = async (e) => {
    e.preventDefault();
    setError("");
    const encontrados = validarLogin(valores);
    setErrores(encontrados);
    if (hayErrores(encontrados)) return;
    setEnviando(true);
    const r = await login(valores.correo, valores.clave);
    setEnviando(false);
    if (!r.ok) {
      setError(r.error);
      setValores((v) => ({ ...v, clave: "" }));
      return;
    }
    const destino = location.state?.desde || (r.usuario.rol === "admin" ? "/admin" : "/");
    navigate(destino, { replace: true });
  };

  return (
    <div className="container auth-container">
      <div className="card card-toy auth-card p-4 p-md-5 mx-auto">
        <h1 className="h4 text-center text-brand fw-bold mb-1">🧸 Bienvenido a ToyWorld</h1>
        <p className="text-secondary small text-center mb-4">Ingresa con tu cuenta para continuar.</p>
        <Alerta mensaje={error} />
        <form onSubmit={enviar} noValidate aria-label="Formulario de inicio de sesión">
          <CampoTexto id="correo" label="Correo electrónico" tipo="email" valor={valores.correo} onChange={cambiar} error={errores.correo} autoComplete="username" />
          <CampoTexto id="clave" label="Contraseña" tipo="password" valor={valores.clave} onChange={cambiar} error={errores.clave} autoComplete="current-password" />
          <button type="submit" className="btn btn-toyworld w-100" disabled={enviando}>{enviando ? "Ingresando..." : "Entrar"}</button>
        </form>
        <p className="small text-center mt-3 mb-0">¿No tienes cuenta? <Link to="/registro">Regístrate</Link></p>
        <hr />
        <p className="small text-secondary mb-0">
          Cuentas de prueba:<br />
          <code>admin@toyworld.cl / Admin1234</code> — administrador<br />
          <code>alagos@example.com / Cliente123</code> — cliente
        </p>
      </div>
    </div>
  );
}
