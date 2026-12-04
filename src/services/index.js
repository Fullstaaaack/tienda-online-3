/* ============================================================
   Servicios por entidad contra la API REST de Spring Boot.
   Las reglas de negocio (stock, precios, totales, permisos) viven
   en el backend; aquí solo se arman las peticiones.
   ============================================================ */
import { crearRecurso, notificar, request } from "./api";

const productos = crearRecurso("productos");
const categorias = crearRecurso("categorias");
const usuarios = crearRecurso("usuarios");
const ordenes = crearRecurso("ordenes");
const blogs = crearRecurso("blogs");

/** "Juegos de Mesa" -> "juegos-de-mesa" (el backend usa la misma regla para generar el slug). */
export function crearSlug(texto) {
  return String(texto)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export const productosService = {
  ...productos,
  /** Productos visibles en la tienda (activos). */
  publicos: () => productos.listar({ activo: true }),
  porCategoria: (categoriaId) => productos.listar({ activo: true, categoriaId }),
  /** Productos con descuento, del mayor al menor descuento. */
  async enOferta() {
    const lista = await productos.listar({ activo: true, enOferta: true });
    return lista.slice().sort((a, b) => b.descuento - a.descuento);
  },
  destacados: () => productos.listar({ activo: true, destacado: true }),
  /** Productos con stock igual o menor a su stock crítico [ADMIN]. */
  criticos: () => request("GET", "/productos/criticos")
};

export const categoriasService = {
  ...categorias,
  async obtenerPorSlug(slug) {
    try {
      return await request("GET", `/categorias/slug/${encodeURIComponent(slug)}`);
    } catch (e) {
      if (e.status === 404) return null;
      throw e;
    }
  },
  /** El backend no elimina una categoría con productos (409). Devuelve false en ese caso. */
  async eliminar(id) {
    try {
      return await categorias.eliminar(id);
    } catch (e) {
      if (e.status === 409) return false;
      throw e;
    }
  }
};

export const usuariosService = usuarios;

export const ordenesService = {
  ...ordenes,
  /** Todas las órdenes [ADMIN]. Filtros opcionales: { estado, usuarioId }. */
  listar: (params) => ordenes.listar(params),
  /** Historial de un usuario [ADMIN]. */
  porUsuario: (usuarioId) => ordenes.listar({ usuarioId }),
  /** Compras del usuario logueado. */
  mias: () => request("GET", "/ordenes/mias"),
  /**
   * Compra: el backend valida stock, calcula precios y total, descuenta stock
   * y devuelve la orden con estado "pagada" o "rechazada".
   */
  async crear(datos) {
    const orden = await request("POST", "/ordenes", datos);
    notificar("ordenes");
    notificar("productos");
    return orden;
  },
  /** Cambio manual de estado [ADMIN] (anular devuelve el stock). */
  async cambiarEstado(id, estado) {
    const orden = await request("PATCH", `/ordenes/${id}/estado`, { estado });
    notificar("ordenes");
    notificar("productos");
    return orden;
  }
};

export const blogsService = blogs;

export const authService = {
  login: (correo, clave) => request("POST", "/auth/login", { correo, clave }),
  registro: (datos) => request("POST", "/auth/registro", datos),
  me: () => request("GET", "/auth/me"),
  async actualizarPerfil(datos) {
    const usuario = await request("PUT", "/auth/me", datos);
    notificar("usuarios");
    return usuario;
  },
  logout: (refreshToken) => request("POST", "/auth/logout", { refreshToken })
};
