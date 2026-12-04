/**
 * MOCK del backend Spring Boot para las pruebas.
 *
 * Reemplaza window.fetch con un spy de Jasmine que responde como la API real
 * (mismas rutas, códigos HTTP, formato de error { status, message, errors } y
 * reglas de acceso por rol), a partir de una copia en memoria de los datos semilla.
 * Así las pruebas son rápidas, repetibles y no requieren el backend encendido.
 *
 * Tokens: el access token es "acc-<n>" y el refresh token "ref-<n>".
 * expirarTokens() simula que pasaron los 30 minutos del JWT.
 */
import { SEED_BLOGS, SEED_CATEGORIAS, SEED_ORDENES, SEED_PRODUCTOS, SEED_USUARIOS } from "../../src/data/seed";
import { KEY_SESION } from "../../src/services/sesion";

const COSTOS_ENVIO = { estandar: 3990, express: 6990, retiro: 0 };

let db = null;
let accesos = null;   // accessToken -> id usuario
let refrescos = null; // refreshToken -> { id, revocado }
let vencidos = null;  // access tokens expirados
let contador = 0;

const responder = (status, cuerpo) =>
  new Response(status === 204 || cuerpo === undefined ? null : JSON.stringify(cuerpo),
    { status, headers: { "Content-Type": "application/json" } });
const error = (status, message, errors) => responder(status, errors ? { status, message, errors } : { status, message });

const sinClave = ({ clave, ...u }) => u;
const siguienteId = (col) => (col.length ? Math.max(...col.map((x) => x.id)) + 1 : 1);
const precioFinal = (p) => Math.round(p.precio * (1 - (p.descuento || 0) / 100));
const slug = (t) => String(t).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim()
  .replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

/** Crea un par de tokens para el usuario (como AuthService.emitir del backend). */
function emitir(u) {
  contador += 1;
  const accessToken = `acc-${contador}`;
  const refreshToken = `ref-${contador}`;
  accesos.set(accessToken, u.id);
  refrescos.set(refreshToken, { id: u.id, revocado: false });
  return { accessToken, refreshToken, tokenType: "Bearer", expiraEn: 1800, usuario: sinClave(u) };
}

/** Lee el usuario del header Authorization. Devuelve { usuario } o { respuesta } con el 401. */
function autenticar(opciones) {
  const h = opciones.headers?.Authorization || opciones.headers?.authorization;
  if (!h) return { usuario: null };
  const token = h.replace(/^Bearer /, "");
  if (vencidos.has(token)) return { respuesta: error(401, "Token expirado") };
  const id = accesos.get(token);
  const u = db.usuarios.find((x) => x.id === id && x.activo);
  return u ? { usuario: u } : { respuesta: error(401, "Token inválido") };
}

function manejar(url, opciones = {}) {
  const metodo = (opciones.method || "GET").toUpperCase();
  const u = new URL(url, "http://localhost");
  const partes = u.pathname.replace(/^\/api\//, "").split("/");
  const [recurso, id, accion] = partes;
  const cuerpo = opciones.body ? JSON.parse(opciones.body) : undefined;
  const q = u.searchParams;

  // ---------- Autenticación (rutas públicas) ----------
  if (recurso === "auth" && metodo === "POST" && id === "login") {
    const usr = db.usuarios.find((x) => x.correo === String(cuerpo.correo).trim().toLowerCase());
    if (!usr || usr.clave !== cuerpo.clave) return error(401, "Correo o contraseña incorrectos");
    if (!usr.activo) return error(403, "Tu cuenta está desactivada. Contacta a ToyWorld");
    return responder(200, emitir(usr));
  }
  if (recurso === "auth" && metodo === "POST" && id === "registro") {
    const correo = String(cuerpo.correo).trim().toLowerCase();
    if (db.usuarios.some((x) => x.correo === correo)) return error(409, "Ya existe una cuenta con ese correo");
    const nuevo = { ...cuerpo, correo, id: siguienteId(db.usuarios), rol: "cliente", activo: true };
    db.usuarios.push(nuevo);
    return responder(201, emitir(nuevo));
  }
  if (recurso === "auth" && metodo === "POST" && id === "refresh") {
    const r = refrescos.get(cuerpo.refreshToken);
    if (!r || r.revocado) return error(401, "Refresh token inválido");
    r.revocado = true;
    return responder(200, emitir(db.usuarios.find((x) => x.id === r.id)));
  }
  if (recurso === "auth" && metodo === "POST" && id === "logout") {
    const r = refrescos.get(cuerpo.refreshToken);
    if (r) r.revocado = true;
    return responder(204);
  }

  const { usuario, respuesta } = autenticar(opciones);
  if (respuesta) return respuesta;
  const esAdmin = usuario?.rol === "admin";
  const requiereLogin = () => (usuario ? null : error(401, "No autenticado"));
  const requiereAdmin = () => requiereLogin() || (esAdmin ? null : error(403, "No tienes permisos para esta acción"));

  // ---------- Perfil propio ----------
  if (recurso === "auth" && id === "me") {
    const r = requiereLogin();
    if (r) return r;
    if (metodo === "PUT") {
      if (cuerpo.claveNueva && cuerpo.claveActual !== usuario.clave) return error(400, "La contraseña actual no es correcta");
      const { claveActual, claveNueva, ...cambios } = cuerpo;
      Object.assign(usuario, cambios, claveNueva ? { clave: claveNueva } : {});
    }
    return responder(200, sinClave(usuario));
  }

  const coleccion = db[recurso];
  if (!coleccion) return error(404, "Recurso no encontrado");

  // ---------- Rutas especiales ----------
  if (recurso === "productos" && id === "criticos") {
    return requiereAdmin() || responder(200, db.productos.filter((p) => p.stock <= p.stockCritico));
  }
  if (recurso === "categorias" && id === "slug") {
    const c = db.categorias.find((x) => x.slug === accion);
    return c ? responder(200, c) : error(404, "Categoría no encontrada");
  }
  if (recurso === "ordenes" && metodo === "GET" && id === "mias") {
    return requiereLogin() || responder(200, db.ordenes.filter((o) => o.usuarioId === usuario.id)
      .sort((a, b) => (a.fecha < b.fecha ? 1 : -1)));
  }
  if (recurso === "ordenes" && metodo === "PATCH" && accion === "estado") {
    const r = requiereAdmin();
    if (r) return r;
    const o = db.ordenes.find((x) => String(x.id) === id);
    if (!o) return error(404, "Orden no encontrada");
    o.estado = cuerpo.estado;
    return responder(200, o);
  }
  if (recurso === "ordenes" && metodo === "POST") return comprar(cuerpo, usuario);

  // ---------- Permisos (igual que SecurityConfig) ----------
  const lecturaPublica = ["productos", "categorias", "blogs"].includes(recurso) && metodo === "GET";
  if (recurso === "usuarios") {
    const r = requiereAdmin();
    if (r) return r;
  } else if (recurso === "ordenes") {
    const r = id ? requiereLogin() : requiereAdmin();
    if (r) return r;
  } else if (!lecturaPublica) {
    const r = requiereAdmin();
    if (r) return r;
  }

  const limpiar = (x) => (recurso === "usuarios" ? sinClave(x) : x);

  // ---------- CRUD genérico ----------
  if (id) {
    const idx = coleccion.findIndex((x) => String(x.id) === id);
    if (idx === -1) return error(404, "No encontrado");
    const actual = coleccion[idx];
    if (metodo === "GET") {
      if (recurso === "ordenes" && !esAdmin && actual.usuarioId !== usuario.id) return error(404, "Orden no encontrada");
      return responder(200, limpiar(actual));
    }
    if (metodo === "PUT") {
      const datos = { ...cuerpo };
      if (recurso === "categorias") datos.slug = slug(datos.nombre);
      if (recurso === "usuarios" && !datos.clave) datos.clave = actual.clave;
      coleccion[idx] = { ...actual, ...datos, id: actual.id };
      return responder(200, limpiar(coleccion[idx]));
    }
    if (metodo === "DELETE") {
      if (recurso === "categorias" && db.productos.some((p) => p.categoriaId === actual.id)) {
        return error(409, "La categoría tiene productos; muévelos a otra antes de eliminarla");
      }
      if (recurso === "usuarios" && db.ordenes.some((o) => o.usuarioId === actual.id)) {
        return error(409, "El usuario tiene compras registradas; desactívalo en vez de eliminarlo");
      }
      coleccion.splice(idx, 1);
      return responder(204);
    }
    return error(405, "Método no permitido");
  }

  if (metodo === "POST") {
    const nuevo = { ...cuerpo, id: siguienteId(coleccion) };
    if (recurso === "categorias") nuevo.slug = slug(nuevo.nombre);
    if (recurso === "productos" && coleccion.some((p) => p.codigo === nuevo.codigo)) {
      return error(409, `Ya existe un producto con código ${nuevo.codigo}`);
    }
    coleccion.push(nuevo);
    return responder(201, limpiar(nuevo));
  }

  // GET listado con los filtros que acepta el backend
  let lista = coleccion.slice();
  if (recurso === "productos") {
    if (q.has("categoriaId")) lista = lista.filter((p) => String(p.categoriaId) === q.get("categoriaId"));
    if (q.has("activo")) lista = lista.filter((p) => String(p.activo) === q.get("activo"));
    if (q.has("destacado")) lista = lista.filter((p) => String(p.destacado) === q.get("destacado"));
    if (q.has("enOferta")) lista = lista.filter((p) => String(p.descuento > 0) === q.get("enOferta"));
  }
  if (recurso === "ordenes") {
    if (q.has("estado")) lista = lista.filter((o) => o.estado === q.get("estado"));
    if (q.has("usuarioId")) lista = lista.filter((o) => String(o.usuarioId) === q.get("usuarioId"));
    lista.sort((a, b) => (a.fecha < b.fecha ? 1 : -1));
  }
  return responder(200, lista.map(limpiar));
}

/** POST /api/ordenes: precios y total en el "servidor", valida y descuenta stock. */
function comprar(cuerpo, usuario) {
  const items = [];
  for (const { productoId, cantidad } of cuerpo.items) {
    const p = db.productos.find((x) => x.id === productoId);
    if (!p) return error(400, `El producto ${productoId} no existe`);
    if (!p.activo) return error(409, `${p.nombre} ya no está disponible`);
    if (p.stock < cantidad) return error(409, `Stock insuficiente para ${p.nombre} (quedan ${p.stock})`);
    const precio = precioFinal(p);
    items.push({ productoId: p.id, nombre: p.nombre, img: p.img, precioUnitario: precio, cantidad, subtotal: precio * cantidad });
  }
  const aprobado = !cuerpo.simularRechazo;
  if (aprobado) items.forEach((i) => { db.productos.find((p) => p.id === i.productoId).stock -= i.cantidad; });
  const id = siguienteId(db.ordenes);
  const subtotal = items.reduce((a, i) => a + i.subtotal, 0);
  const costoEnvio = COSTOS_ENVIO[cuerpo.tipoEnvio];
  const orden = {
    id, numero: `TW-2026${String(id).padStart(4, "0")}`, fecha: new Date().toISOString(),
    usuarioId: usuario ? usuario.id : null, cliente: cuerpo.cliente, direccion: cuerpo.direccion,
    envio: { tipo: cuerpo.tipoEnvio, costo: costoEnvio }, items, subtotal, costoEnvio, total: subtotal + costoEnvio,
    estado: aprobado ? "pagada" : "rechazada"
  };
  db.ordenes.push(orden);
  return responder(201, orden);
}

/** Instala el mock de fetch con datos frescos. Devuelve el spy y la "base de datos" en memoria. */
export function instalarApiFalsa() {
  db = JSON.parse(JSON.stringify({
    productos: SEED_PRODUCTOS, categorias: SEED_CATEGORIAS, usuarios: SEED_USUARIOS, ordenes: SEED_ORDENES, blogs: SEED_BLOGS
  }));
  accesos = new Map();
  refrescos = new Map();
  vencidos = new Set();
  const spy = spyOn(window, "fetch").and.callFake(async (url, opciones) => manejar(url, opciones));
  return { spy, db };
}

/** Acceso a los datos del servidor falso para verificar el resultado de un CRUD. */
export const apiDb = () => db;

/** Crea tokens válidos para un usuario y deja la sesión guardada (como después de un login). */
export function sesionValidaPara(correo) {
  const u = db.usuarios.find((x) => x.correo === correo);
  const tokens = emitir(u);
  localStorage.setItem(KEY_SESION, JSON.stringify({ accessToken: tokens.accessToken, refreshToken: tokens.refreshToken, usuario: tokens.usuario }));
  return tokens;
}

/** Simula que pasaron los 30 minutos: todos los access tokens emitidos quedan vencidos. */
export function expirarTokens() {
  accesos.forEach((_, token) => vencidos.add(token));
}

/** El refresh token también vence (hay que volver a iniciar sesión). */
export function revocarRefreshTokens() {
  refrescos.forEach((r) => { r.revocado = true; });
}

/** Simula que el servidor está caído (fetch rechaza la conexión). */
export function simularServidorCaido() {
  window.fetch.and.callFake(() => Promise.reject(new TypeError("Failed to fetch")));
}

/** Vuelve a levantar el servidor falso después de simularServidorCaido(). */
export function restaurarServidor() {
  window.fetch.and.callFake(async (url, opciones) => manejar(url, opciones));
}
