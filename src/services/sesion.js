/* ============================================================
   sesion.js — Tokens de la sesión (JWT) en localStorage.

   Se guarda { accessToken, refreshToken, usuario }:
   - accessToken: JWT que se envía en "Authorization: Bearer ..." (dura 30 min).
   - refreshToken: sirve para pedir un accessToken nuevo sin volver a loguearse (7 días).
   - usuario: datos básicos para pintar la interfaz al recargar la página.
   Se usa localStorage para que la sesión sobreviva a recargas y pestañas nuevas.
   ============================================================ */

export const KEY_SESION = "toyworld_sesion";

const oyentes = new Set();

/** Devuelve la sesión guardada o null si no hay (o está corrupta). */
export function leerSesion() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY_SESION));
    return s && s.accessToken && s.usuario ? s : null;
  } catch (e) {
    return null;
  }
}

function avisar() {
  const s = leerSesion();
  oyentes.forEach((fn) => fn(s));
}

/** Guarda la respuesta de /auth/login, /auth/registro o /auth/refresh. */
export function guardarSesion({ accessToken, refreshToken, usuario }) {
  localStorage.setItem(KEY_SESION, JSON.stringify({ accessToken, refreshToken, usuario }));
  avisar();
}

/** Actualiza solo los datos del usuario (por ejemplo, después de editar el perfil). */
export function actualizarUsuarioSesion(usuario) {
  const s = leerSesion();
  if (!s) return;
  localStorage.setItem(KEY_SESION, JSON.stringify({ ...s, usuario }));
  avisar();
}

export function borrarSesion() {
  localStorage.removeItem(KEY_SESION);
  avisar();
}

/** Escucha cambios de sesión (login, renovación, logout o sesión vencida). Devuelve la función para dejar de escuchar. */
export function suscribirSesion(fn) {
  oyentes.add(fn);
  return () => oyentes.delete(fn);
}
