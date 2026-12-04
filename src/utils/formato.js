/* Utilidades de formato (moneda y fechas) */

export function formatoCLP(numero) {
  const valor = Number(numero) || 0;
  return "$" + Math.round(valor).toLocaleString("es-CL");
}

export function formatoFecha(iso) {
  const d = new Date(iso);
  if (isNaN(d)) return "";
  return d.toLocaleDateString("es-CL", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export function nombreCompleto(persona) {
  if (!persona) return "";
  return `${persona.nombre || ""} ${persona.apellidos || ""}`.trim();
}
