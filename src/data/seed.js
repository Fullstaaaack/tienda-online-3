/* ============================================================
   Datos de referencia de ToyWorld.
   - REGIONES y OPCIONES_ENVIO los usa la interfaz (formularios).
   - SEED_* son una copia de los datos iniciales que carga el backend
     (DataSeeder de Spring Boot); el frontend ya no los usa en producción,
     solo las pruebas (tests/helpers/apiFalsa.js) para simular la API.
   ============================================================ */

export const SEED_CATEGORIAS = [
  { id: 1, nombre: "Peluches", slug: "peluches", descripcion: "Amigos suaves para abrazar.", img: "/img/oso-peluche.webp" },
  { id: 2, nombre: "Vehículos", slug: "vehiculos", descripcion: "Autos, pistas y control remoto.", img: "/img/auto-control-remoto.avif" },
  { id: 3, nombre: "Construcción", slug: "construccion", descripcion: "Bloques y sets para crear.", img: "/img/set-lego.jpg" },
  { id: 4, nombre: "Muñecas", slug: "munecas", descripcion: "Muñecas y accesorios.", img: "/img/muneca-barbie.webp" },
  { id: 5, nombre: "Juegos de Mesa", slug: "juegos-de-mesa", descripcion: "Diversión en familia.", img: "/img/monopoly.jpg" },
  { id: 6, nombre: "Aire Libre", slug: "aire-libre", descripcion: "Para jugar al sol.", img: "/img/pistola-agua.webp" },
  { id: 7, nombre: "Didácticos", slug: "didacticos", descripcion: "Aprender jugando.", img: "/img/kit-ciencia.svg" }
];

export const SEED_PRODUCTOS = [
  { id: 1, codigo: "JW-001", nombre: "Oso de Peluche Gigante 1m", categoriaId: 1, precio: 19990, descuento: 0, stock: 12, stockCritico: 5, activo: true, destacado: true,
    img: "/img/oso-peluche.webp", descripcion: "Oso de peluche de un metro de alto, relleno hipoalergénico y tela ultra suave. Ideal para regalar." },
  { id: 2, codigo: "JW-002", nombre: "Auto Ferrari Control Remoto", categoriaId: 2, precio: 24990, descuento: 15, stock: 30, stockCritico: 8, activo: true, destacado: true,
    img: "/img/auto-control-remoto.avif", descripcion: "Réplica a escala 1:18 con control remoto de 2.4 GHz, luces LED y batería recargable." },
  { id: 3, codigo: "JW-003", nombre: "Set Lego Star Wars X-Wing", categoriaId: 3, precio: 45990, descuento: 10, stock: 15, stockCritico: 5, activo: true, destacado: true,
    img: "/img/set-lego.jpg", descripcion: "Set de construcción de 474 piezas con 3 minifiguras. Recomendado desde los 9 años." },
  { id: 4, codigo: "JW-004", nombre: "Muñeca Articulada Barbie", categoriaId: 4, precio: 12990, descuento: 0, stock: 45, stockCritico: 10, activo: true, destacado: false,
    img: "/img/muneca-barbie.webp", descripcion: "Muñeca con 22 puntos de articulación, incluye ropa intercambiable y accesorios." },
  { id: 5, codigo: "JW-005", nombre: "Juego de Mesa Monopoly", categoriaId: 5, precio: 18990, descuento: 20, stock: 4, stockCritico: 5, activo: true, destacado: false,
    img: "/img/monopoly.jpg", descripcion: "El clásico juego de compra y venta de propiedades. De 2 a 6 jugadores." },
  { id: 6, codigo: "JW-006", nombre: "Pistola de Agua Nerf Super", categoriaId: 6, precio: 15990, descuento: 0, stock: 0, stockCritico: 5, activo: false, destacado: false,
    img: "/img/pistola-agua.webp", descripcion: "Lanzador de agua con depósito de 1 litro y alcance de hasta 10 metros." },
  { id: 7, codigo: "JW-007", nombre: "Pista de Autos Hot Wheels", categoriaId: 2, precio: 29990, descuento: 0, stock: 20, stockCritico: 5, activo: true, destacado: true,
    img: "/img/pista-autos.jpg", descripcion: "Pista con loop, lanzador y 2 autos incluidos. Compatible con otras pistas Hot Wheels." },
  { id: 8, codigo: "JW-008", nombre: "Rompecabezas 1000 Piezas", categoriaId: 5, precio: 9990, descuento: 0, stock: 0, stockCritico: 3, activo: true, destacado: false,
    img: "/img/rompecabezas.webp", descripcion: "Rompecabezas de paisaje de 1000 piezas, 70 x 50 cm terminado." },
  { id: 9, codigo: "JW-009", nombre: "Kit de Ciencia Volcán", categoriaId: 7, precio: 14990, descuento: 25, stock: 18, stockCritico: 5, activo: true, destacado: false,
    img: "/img/kit-ciencia.svg", descripcion: "Construye y haz erupcionar tu propio volcán. Incluye guía de 10 experimentos." },
  { id: 10, codigo: "JW-010", nombre: "Cubo Mágico 3x3", categoriaId: 7, precio: 6990, descuento: 0, stock: 3, stockCritico: 5, activo: true, destacado: false,
    img: "/img/cubo-magico.svg", descripcion: "Cubo de velocidad con giro suave y stickers de alta durabilidad." },
  { id: 11, codigo: "JW-011", nombre: "Dinosaurio T-Rex de Peluche", categoriaId: 1, precio: 11990, descuento: 10, stock: 22, stockCritico: 5, activo: true, destacado: false,
    img: "/img/trex-peluche.svg", descripcion: "Tiranosaurio de peluche de 45 cm con detalles bordados." },
  { id: 12, codigo: "JW-012", nombre: "Bicicleta Infantil Aro 12", categoriaId: 6, precio: 69990, descuento: 0, stock: 6, stockCritico: 3, activo: true, destacado: false,
    img: "/img/bicicleta.svg", descripcion: "Bicicleta con ruedas de apoyo, frenos V-brake y canasto delantero." }
];

export const SEED_USUARIOS = [
  { id: 1, run: "11111111-1", nombre: "Fernando", apellidos: "Campos", correo: "admin@toyworld.cl", clave: "Admin1234", rol: "admin", activo: true,
    telefono: "+56912344321", direccion: { calle: "Av. Providencia 1234", depto: "Of. 501", region: "Región Metropolitana de Santiago", comuna: "Providencia" } },
  { id: 2, run: "12345678-5", nombre: "Alejandra", apellidos: "Lagos", correo: "alagos@example.com", clave: "Cliente123", rol: "cliente", activo: true,
    telefono: "+56987654321", direccion: { calle: "Los Crisantemos 450", depto: "Depto 603", region: "Región Metropolitana de Santiago", comuna: "Cerrillos" } },
  { id: 3, run: "9876543-3", nombre: "Elizabeth", apellidos: "Lagos", correo: "el.lagos@example.com", clave: "Cliente123", rol: "cliente", activo: true,
    telefono: "", direccion: { calle: "Calle Valparaíso 77", depto: "", region: "Región de Valparaíso", comuna: "Viña del Mar" } },
  { id: 4, run: "15555555-6", nombre: "Alfonso", apellidos: "Fuentes", correo: "alfus@example.com", clave: "Cliente123", rol: "cliente", activo: false,
    telefono: "", direccion: { calle: "O'Higgins 1020", depto: "", region: "Región del Biobío", comuna: "Concepción" } }
];

const item = (productoId, nombre, img, precioUnitario, cantidad) => ({
  productoId, nombre, img, precioUnitario, cantidad, subtotal: precioUnitario * cantidad
});

function orden(id, numero, fecha, usuarioId, cliente, direccion, items, costoEnvio, estado) {
  const subtotal = items.reduce((a, i) => a + i.subtotal, 0);
  return { id, numero, fecha, usuarioId, cliente, direccion, envio: { tipo: costoEnvio === 6990 ? "express" : costoEnvio ? "estandar" : "retiro", costo: costoEnvio },
    items, subtotal, costoEnvio, total: subtotal + costoEnvio, estado };
}

export const SEED_ORDENES = [
  orden(1, "TW-20261001", "2026-10-01T14:22:00.000Z", 2,
    { nombre: "Alejandra", apellidos: "Lagos", correo: "alagos@example.com" },
    { calle: "Los Crisantemos 450", depto: "Depto 603", region: "Región Metropolitana de Santiago", comuna: "Cerrillos", indicaciones: "" },
    [item(1, "Oso de Peluche Gigante 1m", "/img/oso-peluche.webp", 19990, 1), item(4, "Muñeca Articulada Barbie", "/img/muneca-barbie.webp", 12990, 2)],
    3990, "pagada"),
  orden(2, "TW-20261012", "2026-10-12T19:05:00.000Z", 3,
    { nombre: "Elizabeth", apellidos: "Lagos", correo: "el.lagos@example.com" },
    { calle: "Calle Valparaíso 77", depto: "", region: "Región de Valparaíso", comuna: "Viña del Mar", indicaciones: "Dejar en conserjería" },
    [item(3, "Set Lego Star Wars X-Wing", "/img/set-lego.jpg", 41391, 1)],
    6990, "pagada"),
  orden(3, "TW-20261020", "2026-10-20T11:40:00.000Z", null,
    { nombre: "Pedro", apellidos: "Soto", correo: "pedro.soto@example.com" },
    { calle: "Av. Alemania 300", depto: "", region: "Región de la Araucanía", comuna: "Temuco", indicaciones: "" },
    [item(7, "Pista de Autos Hot Wheels", "/img/pista-autos.jpg", 29990, 1)],
    3990, "rechazada"),
  orden(4, "TW-20261028", "2026-10-28T16:10:00.000Z", 2,
    { nombre: "Alejandra", apellidos: "Lagos", correo: "alagos@example.com" },
    { calle: "Los Crisantemos 450", depto: "Depto 603", region: "Región Metropolitana de Santiago", comuna: "Cerrillos", indicaciones: "" },
    [item(2, "Auto Ferrari Control Remoto", "/img/auto-control-remoto.avif", 21242, 1), item(9, "Kit de Ciencia Volcán", "/img/kit-ciencia.svg", 11243, 2)],
    0, "pagada")
];

export const SEED_BLOGS = [
  { id: 1, titulo: "5 juguetes que estimulan la creatividad", autor: "Equipo ToyWorld", fecha: "2026-09-15", img: "/img/set-lego.jpg",
    resumen: "Los juguetes de construcción y los kits didácticos ayudan a los niños a resolver problemas mientras se divierten.",
    contenido: [
      "Jugar no es sólo pasar el rato: es la forma en que los niños exploran el mundo. Los juguetes abiertos, aquellos que no tienen una sola forma correcta de usarse, son los que más desarrollan la creatividad.",
      "Los sets de construcción como los bloques encajables permiten planificar, equivocarse y volver a intentar. Los kits de ciencia, por su parte, despiertan la curiosidad con experimentos simples y seguros.",
      "En ToyWorld seleccionamos productos que acompañan cada etapa del desarrollo. Revisa nuestra categoría Didácticos y encuentra el regalo ideal."
    ] },
  { id: 2, titulo: "Cómo elegir el juguete según la edad", autor: "Equipo ToyWorld", fecha: "2026-10-05", img: "/img/oso-peluche.webp",
    resumen: "Una guía rápida para acertar con el regalo: seguridad, intereses y etapas del desarrollo.",
    contenido: [
      "Antes de comprar, revisa la edad recomendada en el empaque: no es una sugerencia de dificultad, sino una indicación de seguridad (por ejemplo, piezas pequeñas en menores de 3 años).",
      "Entre 0 y 3 años, los peluches y juguetes sensoriales son los favoritos. De 4 a 7 años destacan los vehículos, muñecas y juegos de roles. Desde los 8 años, los juegos de mesa y sets complejos ganan protagonismo.",
      "Si tienes dudas, escríbenos desde la página de Contacto y te ayudamos a elegir."
    ] }
];

/* Regiones y comunas (subconjunto) usadas en registro y checkout */
export const REGIONES = [
  { nombre: "Región Metropolitana de Santiago", comunas: ["Cerrillos", "Las Condes", "Maipú", "Ñuñoa", "Providencia", "Puente Alto", "Santiago", "La Florida"] },
  { nombre: "Región de Valparaíso", comunas: ["Valparaíso", "Viña del Mar", "Quilpué", "Villa Alemana", "San Antonio"] },
  { nombre: "Región del Biobío", comunas: ["Concepción", "Talcahuano", "Los Ángeles", "Chiguayante", "San Pedro de la Paz"] },
  { nombre: "Región de la Araucanía", comunas: ["Temuco", "Padre Las Casas", "Villarrica", "Pucón"] },
  { nombre: "Región de Antofagasta", comunas: ["Antofagasta", "Calama", "Mejillones", "Tocopilla"] },
  { nombre: "Región de Los Lagos", comunas: ["Puerto Montt", "Osorno", "Castro", "Puerto Varas"] }
];

/* Opciones de despacho del checkout */
export const OPCIONES_ENVIO = [
  { id: "estandar", nombre: "Despacho estándar (3 a 5 días hábiles)", costo: 3990 },
  { id: "express", nombre: "Despacho express (24 horas)", costo: 6990 },
  { id: "retiro", nombre: "Retiro en tienda (sin costo)", costo: 0 }
];
