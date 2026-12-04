/* ============================================================
   AuthContext: sesión del usuario (cliente o administrador) con JWT.
   - Login / registro contra el backend (POST /api/auth/login | /registro).
   - Los tokens se guardan en localStorage (services/sesion.js), así la
     sesión se mantiene al recargar la página.
   - Al montar, si hay sesión guardada se valida con GET /api/auth/me
     (si el token venció, api.js lo renueva solo con el refresh token).
   - Bloqueo de 60 s tras 3 intentos fallidos (regla de la Evaluación 1).
   ============================================================ */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authService } from "../services";
import { actualizarUsuarioSesion, borrarSesion, guardarSesion, leerSesion, suscribirSesion } from "../services/sesion";

export { KEY_SESION, leerSesion } from "../services/sesion";
export const KEY_INTENTOS = "toyworld_intentos";
export const MAX_INTENTOS = 3;
export const BLOQUEO_MS = 60000;

const AuthContext = createContext(null);

function leerIntentos() {
  try {
    return JSON.parse(localStorage.getItem(KEY_INTENTOS)) || { n: 0, hasta: 0 };
  } catch (e) {
    return { n: 0, hasta: 0 };
  }
}

export function segundosBloqueo() {
  const d = leerIntentos();
  return d.hasta > Date.now() ? Math.ceil((d.hasta - Date.now()) / 1000) : 0;
}

function registrarFallo() {
  const d = leerIntentos();
  d.n += 1;
  if (d.n >= MAX_INTENTOS) {
    d.hasta = Date.now() + BLOQUEO_MS;
    d.n = 0;
  }
  localStorage.setItem(KEY_INTENTOS, JSON.stringify(d));
}

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(() => leerSesion()?.usuario || null);

  // Cualquier cambio de sesión (login, refresh, vencimiento detectado por api.js) actualiza la interfaz
  useEffect(() => suscribirSesion((s) => setUsuario(s?.usuario || null)), []);

  // Al recargar la página: confirma que el token guardado sigue siendo válido
  useEffect(() => {
    if (!leerSesion()) return;
    let activo = true;
    authService.me()
      .then((u) => { if (activo) actualizarUsuarioSesion(u); })
      .catch((e) => { if (activo && e.status === 401) borrarSesion(); });
    return () => { activo = false; };
  }, []);

  /** Inicia sesión. Devuelve { ok, error?, usuario? }. */
  const login = useCallback(async (correo, clave) => {
    const espera = segundosBloqueo();
    if (espera > 0) return { ok: false, error: `Demasiados intentos fallidos. Intenta de nuevo en ${espera} segundos.` };
    try {
      const r = await authService.login(String(correo).trim().toLowerCase(), clave);
      localStorage.removeItem(KEY_INTENTOS);
      guardarSesion(r);
      return { ok: true, usuario: r.usuario };
    } catch (e) {
      if (e.status === 401) {
        registrarFallo();
        return { ok: false, error: "Correo o contraseña incorrectos." };
      }
      return { ok: false, error: e.message };
    }
  }, []);

  /** Cierra la sesión local y revoca el refresh token en el backend. */
  const logout = useCallback(() => {
    const s = leerSesion();
    borrarSesion();
    if (s?.refreshToken) authService.logout(s.refreshToken).catch(() => {});
  }, []);

  /** Registra un cliente nuevo (POST /api/auth/registro) y deja la sesión iniciada. */
  const registrar = useCallback(async (datos) => {
    try {
      const r = await authService.registro({
        run: datos.run,
        nombre: datos.nombre,
        apellidos: datos.apellidos,
        correo: String(datos.correo).trim().toLowerCase(),
        clave: datos.clave,
        telefono: datos.telefono || "",
        direccion: { calle: datos.calle || "", depto: datos.depto || "", region: datos.region, comuna: datos.comuna }
      });
      guardarSesion(r);
      return { ok: true, usuario: r.usuario };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  }, []);

  /** Refresca los datos del usuario en la sesión (después de editar el perfil). */
  const actualizarUsuario = useCallback((u) => actualizarUsuarioSesion(u), []);

  const valor = useMemo(
    () => ({ usuario, esAdmin: usuario?.rol === "admin", login, logout, registrar, actualizarUsuario }),
    [usuario, login, logout, registrar, actualizarUsuario]
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return ctx;
}
