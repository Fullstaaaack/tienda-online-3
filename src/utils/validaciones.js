/* ============================================================
   Validaciones de formularios.
   Cada validador devuelve un objeto { campo: "mensaje" } con los
   errores encontrados; si el objeto está vacío el formulario es válido.
   ============================================================ */

export const PATRON_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const esVacio = (v) => v === undefined || v === null || String(v).trim() === "";

export function validarCorreo(correo) {
  if (esVacio(correo)) return "Ingresa tu correo electrónico.";
  if (!PATRON_CORREO.test(String(correo).trim())) return "El correo no tiene un formato válido (ej: nombre@correo.com).";
  return "";
}

/** Valida un RUN chileno con dígito verificador (formato 12345678-5, sin puntos). */
export function validarRun(run) {
  if (esVacio(run)) return "Ingresa tu RUN.";
  const limpio = String(run).replace(/\./g, "").trim().toUpperCase();
  if (!/^\d{7,8}-[\dK]$/.test(limpio)) return "Formato de RUN inválido (ej: 12345678-5).";
  const [cuerpo, dv] = limpio.split("-");
  let suma = 0;
  let multiplo = 2;
  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += Number(cuerpo[i]) * multiplo;
    multiplo = multiplo === 7 ? 2 : multiplo + 1;
  }
  const resto = 11 - (suma % 11);
  const esperado = resto === 11 ? "0" : resto === 10 ? "K" : String(resto);
  return esperado === dv ? "" : "El dígito verificador del RUN no es correcto.";
}

export function validarLogin({ correo, clave }) {
  const e = {};
  const errCorreo = validarCorreo(correo);
  if (errCorreo) e.correo = errCorreo;
  if (esVacio(clave)) e.clave = "Ingresa tu contraseña.";
  else if (String(clave).trim().length < 4) e.clave = "La contraseña debe tener al menos 4 caracteres.";
  return e;
}

export function validarRegistro(d) {
  const e = {};
  const errRun = validarRun(d.run);
  if (errRun) e.run = errRun;
  if (esVacio(d.nombre)) e.nombre = "Ingresa tu nombre.";
  else if (d.nombre.trim().length > 50) e.nombre = "Máximo 50 caracteres.";
  if (esVacio(d.apellidos)) e.apellidos = "Ingresa tus apellidos.";
  else if (d.apellidos.trim().length > 100) e.apellidos = "Máximo 100 caracteres.";
  const errCorreo = validarCorreo(d.correo);
  if (errCorreo) e.correo = errCorreo;
  if (esVacio(d.clave)) e.clave = "Ingresa una contraseña.";
  else if (d.clave.length < 4 || d.clave.length > 10) e.clave = "La contraseña debe tener entre 4 y 10 caracteres.";
  if (d.confirmarClave !== d.clave) e.confirmarClave = "Las contraseñas no coinciden.";
  if (esVacio(d.region)) e.region = "Selecciona una región.";
  if (esVacio(d.comuna)) e.comuna = "Selecciona una comuna.";
  return e;
}

export function validarCheckout(d) {
  const e = {};
  if (esVacio(d.nombre)) e.nombre = "Ingresa tu nombre.";
  if (esVacio(d.apellidos)) e.apellidos = "Ingresa tus apellidos.";
  const errCorreo = validarCorreo(d.correo);
  if (errCorreo) e.correo = errCorreo;
  if (esVacio(d.calle)) e.calle = "Ingresa la calle y número.";
  if (esVacio(d.region)) e.region = "Selecciona una región.";
  if (esVacio(d.comuna)) e.comuna = "Selecciona una comuna.";
  if (d.indicaciones && d.indicaciones.length > 200) e.indicaciones = "Máximo 200 caracteres.";
  return e;
}

export function validarContacto(d) {
  const e = {};
  if (esVacio(d.nombre)) e.nombre = "Ingresa tu nombre.";
  else if (d.nombre.trim().length > 100) e.nombre = "Máximo 100 caracteres.";
  const errCorreo = validarCorreo(d.correo);
  if (errCorreo) e.correo = errCorreo;
  if (esVacio(d.comentario)) e.comentario = "Escribe tu mensaje.";
  else if (d.comentario.length > 500) e.comentario = "Máximo 500 caracteres.";
  return e;
}

export function validarProducto(d) {
  const e = {};
  if (esVacio(d.codigo)) e.codigo = "El código es obligatorio.";
  else if (d.codigo.trim().length < 3) e.codigo = "El código debe tener al menos 3 caracteres.";
  if (esVacio(d.nombre)) e.nombre = "El nombre es obligatorio.";
  else if (d.nombre.trim().length > 100) e.nombre = "Máximo 100 caracteres.";
  if (d.descripcion && d.descripcion.length > 500) e.descripcion = "Máximo 500 caracteres.";
  if (esVacio(d.categoriaId)) e.categoriaId = "Selecciona una categoría.";
  const precio = Number(d.precio);
  if (esVacio(d.precio) || isNaN(precio) || precio < 0) e.precio = "Ingresa un precio válido (0 o mayor).";
  const stock = Number(d.stock);
  if (esVacio(d.stock) || !Number.isInteger(stock) || stock < 0) e.stock = "Ingresa un stock entero (0 o mayor).";
  if (!esVacio(d.stockCritico)) {
    const sc = Number(d.stockCritico);
    if (!Number.isInteger(sc) || sc < 0) e.stockCritico = "Ingresa un stock crítico entero (0 o mayor).";
  }
  const desc = Number(d.descuento || 0);
  if (isNaN(desc) || desc < 0 || desc > 90) e.descuento = "El descuento debe estar entre 0 y 90%.";
  return e;
}

export function validarCategoria(d) {
  const e = {};
  if (esVacio(d.nombre)) e.nombre = "El nombre es obligatorio.";
  else if (d.nombre.trim().length > 40) e.nombre = "Máximo 40 caracteres.";
  return e;
}

export function validarUsuario(d, { requiereClave = true } = {}) {
  const e = {};
  const errRun = validarRun(d.run);
  if (errRun) e.run = errRun;
  if (esVacio(d.nombre)) e.nombre = "Ingresa el nombre.";
  if (esVacio(d.apellidos)) e.apellidos = "Ingresa los apellidos.";
  const errCorreo = validarCorreo(d.correo);
  if (errCorreo) e.correo = errCorreo;
  if (requiereClave || !esVacio(d.clave)) {
    if (esVacio(d.clave) || d.clave.length < 4 || d.clave.length > 10) e.clave = "La contraseña debe tener entre 4 y 10 caracteres.";
  }
  if (!["admin", "cliente"].includes(d.rol)) e.rol = "Selecciona un rol válido.";
  return e;
}

export const hayErrores = (errores) => Object.keys(errores).length > 0;
