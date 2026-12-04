# 🧸 ToyWorld — Frontend React (Evaluación Final Transversal)

Proyecto semestral de **DSY1104 Desarrollo Fullstack II**. Tienda online de juguetes en **React 18 + Bootstrap 5**
con navegación **React Router 6**, conectada al **backend Spring Boot** (`toyworld-backend`) mediante una API REST
con autenticación **JWT** y **renovación automática de token**. Pruebas con **Jasmine + Karma**.

## Requisitos
- Node.js 18 o superior (probado con Node 22)
- Google Chrome (o Chromium) para ejecutar las pruebas
- El backend `toyworld-backend` corriendo en `http://localhost:8080` (con su MySQL)

## Cómo levantar todo

```bash
# Terminal 1 — backend (en la carpeta toyworld-backend)
docker compose up -d
mvn spring-boot:run

# Terminal 2 — frontend (en esta carpeta)
npm install
npm run dev          # http://localhost:5173
```

| Comando | Qué hace |
|---|---|
| `npm run dev` | Frontend en http://localhost:5173 (requiere el backend encendido) |
| `npm run build` | Compila a `/dist` |
| `npm test` | Pruebas (Karma + Jasmine, Chrome Headless) con reporte de cobertura en `coverage/html/index.html` |
| `npm run test:watch` | Pruebas en modo observador |

Para apuntar a un backend en otra dirección: `VITE_API_TARGET=http://mi-servidor:8080 npm run dev`.

## Cuentas de prueba (las crea el backend al iniciar)
| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | admin@toyworld.cl | Admin1234 |
| Cliente | alagos@example.com | Cliente123 |
| Cliente desactivado | alfus@example.com | Cliente123 |

> En el checkout existe el interruptor **"Modo demostración: simular pago rechazado"** para mostrar la vista de pago fallido.

## Conexión con el backend

Vite redirige `/api` → `http://localhost:8080/api` (ver `vite.config.js`), así el frontend usa rutas relativas.

```
React (5173) ──/api──▶ proxy de Vite ──▶ Spring Boot (8080) ──▶ MySQL (3307)
```

### Sesión con JWT (`src/services/sesion.js`, `src/services/api.js`, `src/context/AuthContext.jsx`)
1. **Login / registro**: `POST /api/auth/login` o `/api/auth/registro` devuelven `accessToken`, `refreshToken` y `usuario`,
   que se guardan en `localStorage`.
2. **Cada petición** lleva `Authorization: Bearer <accessToken>`.
3. **Renovación**: si la API responde 401 (token vencido), `api.js` llama una sola vez a `POST /api/auth/refresh`,
   guarda los tokens nuevos y repite la petición. Si varias peticiones fallan a la vez, comparten la misma renovación.
   Si el refresh token también venció, se cierra la sesión.
4. **Al recargar la página** la sesión se restaura desde `localStorage` y se valida con `GET /api/auth/me`.
5. **Logout**: borra los tokens y revoca el refresh token con `POST /api/auth/logout`.
6. Se mantiene el bloqueo de 60 s tras 3 intentos fallidos de login.

### Restricciones por rol
- `RutaProtegida` exige sesión (`/mi-cuenta`) o rol admin (`/admin/*`) en el frontend.
- El backend vuelve a validar cada permiso: un cliente que llame a un endpoint de admin recibe 403.

### Endpoints usados
| Pantalla | Endpoint |
|---|---|
| Home, catálogo, ofertas, detalle | `GET /api/productos?activo=true&destacado=…&enOferta=…&categoriaId=…`, `GET /api/productos/{id}` |
| Categorías | `GET /api/categorias`, `GET /api/categorias/slug/{slug}` |
| Blog | `GET /api/blogs`, `GET /api/blogs/{id}` |
| Login, registro, sesión | `POST /api/auth/login`, `/registro`, `/refresh`, `/logout`, `GET /api/auth/me` |
| Checkout | `POST /api/ordenes` (solo productos y cantidades: precios, total y stock los calcula el backend) |
| Mi cuenta | `GET/PUT /api/auth/me`, `GET /api/ordenes/mias`, `GET /api/ordenes/{id}` |
| Admin productos | `GET/POST/PUT/DELETE /api/productos`, `GET /api/productos/criticos` |
| Admin categorías | `POST/PUT/DELETE /api/categorias` |
| Admin usuarios | `GET/POST/PUT/DELETE /api/usuarios`, historial `GET /api/ordenes?usuarioId=` |
| Admin órdenes y reportes | `GET /api/ordenes?estado=`, `GET /api/ordenes/{id}` |
| Perfil admin | `GET/PUT /api/auth/me` |

Los errores del backend (`{ status, message, errors }`) se muestran tal cual al usuario, por ejemplo
"Stock insuficiente para Cubo Mágico 3x3 (quedan 1)".

## Estructura
```
src/
├── data/            seed.js (regiones y envíos para formularios; copia de los datos iniciales usada por las pruebas)
├── services/        api.js (fetch + JWT + renovación + CRUD genérico) · sesion.js (tokens) · index.js (servicios por entidad)
├── context/         AuthContext (sesión JWT) · CartContext (carrito)
├── hooks/           useApi (conecta componentes con la API y se actualiza tras cada escritura)
├── utils/           precios, carrito, filtros, validaciones, pago (lógica pura y testeable)
├── components/      common · layout · productos · carrito · checkout · home · admin · cuenta
├── pages/tienda/    Home, Productos, Detalle, Categorías, Ofertas, Carrito, Checkout, Compra exitosa/fallida,
│                    Login, Registro, Nosotros, Blog, Detalle blog, Contacto
├── pages/cuenta/    Mi cuenta (perfil + mis compras), Detalle de compra
├── pages/admin/     Dashboard, Órdenes/Boleta, Productos (CRUD, críticos, reportes), Categorías,
│                    Usuarios (CRUD, historial), Reportes, Perfil
└── styles/app.css   identidad visual sobre Bootstrap
tests/
├── helpers/         setup global, API falsa (mock de fetch que imita el backend: rutas, roles, JWT y refresh)
├── unit/            lógica pura, cliente API (JWT y renovación), servicios y hook useApi
├── components/      componentes aislados (render, props, estado, eventos)
└── pages/           vistas integradas (sesión, navegación, CRUD, checkout con pasarela mock, mi cuenta)
```

## Pruebas
Las pruebas no necesitan el backend: `tests/helpers/apiFalsa.js` reemplaza `fetch` por un mock que responde
como la API real (mismas rutas, códigos 401/403/404/409, tokens y renovación).

## Tecnologías
React 18 · React Router 6 · Bootstrap 5.3 · Bootstrap Icons · Vite 5 · Jasmine 5 · Karma 6 · Testing Library · Istanbul
· Backend: Spring Boot 3.5 · Spring Security · JWT · MySQL 8
