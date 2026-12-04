/* ============================================================
   api.js — Cliente HTTP de ToyWorld contra el backend Spring Boot.

   Vite redirige /api → http://localhost:8080 (ver vite.config.js).
   Cada petición:
   1. Agrega "Authorization: Bearer <accessToken>" si hay sesión.
   2. Si la API responde 401 (token expirado), llama una sola vez a
      POST /api/auth/refresh, guarda los tokens nuevos y repite la petición.
      Si la renovación falla, cierra la sesión.
   3. Si la respuesta es un error, lanza ApiError con el mensaje que envía
      el backend ({ status, message, errors }).

   Cada escritura notifica a los suscriptores para que la interfaz
   se actualice en tiempo real (ver hooks/useApi.js).
   ============================================================ */
import { borrarSesion, guardarSesion, leerSesion } from "./sesion";

export const API_URL = "/api";

export class ApiError extends Error {
  constructor(mensaje, status = 0, errores = null) {
    super(mensaje);
    this.name = "ApiError";
    this.status = status;
    this.errores = errores; // { campo: "mensaje" } en errores de validación (400)
  }
}

const suscriptores = new Set();

/** Registra una función que se ejecuta cuando cambia un recurso. Devuelve la función para desuscribirse. */
export function suscribir(listener) {
  suscriptores.add(listener);
  return () => suscriptores.delete(listener);
}

/** Avisa a los componentes que un recurso cambió (para que vuelvan a consultar). */
export function notificar(recurso) {
  suscriptores.forEach((fn) => fn(recurso));
}

/** Construye la query string ignorando valores vacíos. */
export function construirQuery(params = {}) {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") q.append(k, v);
  });
  const s = q.toString();
  return s ? `?${s}` : "";
}

const SIN_CONEXION = "No se pudo conectar con el servidor. ¿Está corriendo el backend (puerto 8080)?";

async function leerJson(respuesta) {
  const texto = await respuesta.text();
  if (!texto) return null;
  try {
    return JSON.parse(texto);
  } catch (e) {
    return null;
  }
}

function enviar(metodo, ruta, cuerpo) {
  const headers = {};
  if (cuerpo !== undefined) headers["Content-Type"] = "application/json";
  const sesion = leerSesion();
  if (sesion) headers.Authorization = `Bearer ${sesion.accessToken}`;
  return fetch(`${API_URL}${ruta}`, {
    method: metodo,
    headers,
    body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined
  });
}

/** En estas rutas un 401 significa "credenciales malas", no "token vencido". */
const RUTAS_SIN_RENOVAR = /^\/auth\/(login|registro|refresh|logout)/;

let renovando = null;

/**
 * Pide tokens nuevos con el refreshToken. Si varias peticiones fallan a la vez,
 * todas esperan la MISMA renovación (el refresh token solo sirve una vez).
 * Devuelve true si se renovó.
 */
export function renovarSesion() {
  if (!renovando) {
    renovando = (async () => {
      const sesion = leerSesion();
      if (!sesion?.refreshToken) return false;
      let respuesta;
      try {
        respuesta = await fetch(`${API_URL}/auth/refresh`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken: sesion.refreshToken })
        });
      } catch (e) {
        return false; // sin conexión: se mantiene la sesión para reintentar después
      }
      if (!respuesta.ok) {
        borrarSesion(); // refresh vencido o revocado: hay que volver a iniciar sesión
        return false;
      }
      guardarSesion(await leerJson(respuesta));
      return true;
    })().finally(() => { renovando = null; });
  }
  return renovando;
}

/** Realiza una petición HTTP y devuelve el JSON de respuesta. Lanza ApiError si falla. */
export async function request(metodo, ruta, cuerpo, { renovar = true } = {}) {
  let respuesta;
  try {
    respuesta = await enviar(metodo, ruta, cuerpo);
  } catch (e) {
    throw new ApiError(SIN_CONEXION);
  }

  // Token vencido: se renueva y se repite la petición una sola vez
  if (respuesta.status === 401 && renovar && leerSesion() && !RUTAS_SIN_RENOVAR.test(ruta)) {
    if (await renovarSesion()) return request(metodo, ruta, cuerpo, { renovar: false });
  }

  if (!respuesta.ok) {
    const error = await leerJson(respuesta);
    const mensaje = error?.message
      ? error.message + (error.errors ? `: ${Object.values(error.errors).join(", ")}` : "")
      : `Error ${respuesta.status} al ${metodo} ${ruta}`;
    throw new ApiError(mensaje, respuesta.status, error?.errors || null);
  }
  if (respuesta.status === 204) return null;
  return leerJson(respuesta);
}

/** Crea un servicio CRUD (listar, obtener, crear, actualizar, eliminar) para un recurso REST. */
export function crearRecurso(recurso) {
  return {
    listar: (params) => request("GET", `/${recurso}${construirQuery(params)}`),
    async obtener(id) {
      try {
        return await request("GET", `/${recurso}/${id}`);
      } catch (e) {
        if (e.status === 404) return null;
        throw e;
      }
    },
    async crear(datos) {
      const nuevo = await request("POST", `/${recurso}`, datos);
      notificar(recurso);
      return nuevo;
    },
    /** PUT: el backend recibe el objeto completo. */
    async actualizar(id, datos) {
      const actualizado = await request("PUT", `/${recurso}/${id}`, datos);
      notificar(recurso);
      return actualizado;
    },
    async eliminar(id) {
      await request("DELETE", `/${recurso}/${id}`);
      notificar(recurso);
      return true;
    }
  };
}
