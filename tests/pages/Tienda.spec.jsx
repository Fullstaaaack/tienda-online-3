import { fireEvent, screen, within } from "@testing-library/react";
import { apiDb, restaurarServidor, simularServidorCaido } from "../helpers/apiFalsa";
import { esperarRuta, iniciarSesionComo, prepararCarrito, renderApp } from "../helpers/render";

const tarjetas = () => screen.findAllByTestId("product-card");

describe("Vistas públicas de la tienda (integración con la API mock)", () => {
  it("Home muestra el carrusel, las categorías y los productos destacados desde la API", async () => {
    renderApp("/");
    expect(screen.getByTestId("slide-activo")).toBeTruthy();
    expect((await tarjetas()).length).toBe(4);
    expect(window.fetch).toHaveBeenCalledWith("/api/productos?activo=true&destacado=true", jasmine.any(Object));
  });

  it("muestra un aviso con 'Reintentar' si la API no responde", async () => {
    simularServidorCaido();
    renderApp("/productos");
    const alerta = await screen.findByText(/No se pudo conectar con el servidor/);
    expect(alerta).toBeTruthy();
    expect(screen.getByRole("button", { name: "Reintentar" })).toBeTruthy();
  });

  it("'Reintentar' vuelve a consultar la API cuando el servidor se recupera", async () => {
    simularServidorCaido();
    renderApp("/ofertas");
    const reintentar = await screen.findByRole("button", { name: "Reintentar" });
    restaurarServidor();
    fireEvent.click(reintentar);
    expect((await tarjetas()).length).toBe(5);
  });

  it("Header: el menú móvil se abre y cierra (estado del componente)", () => {
    renderApp("/");
    const toggler = screen.getByLabelText("Abrir menú");
    const menu = document.getElementById("menu-principal");
    expect(menu.classList.contains("show")).toBeFalse();
    fireEvent.click(toggler);
    expect(menu.classList.contains("show")).toBeTrue();
    expect(toggler.getAttribute("aria-expanded")).toBe("true");
  });

  it("Header: el dropdown de categorías lista las categorías de la API", async () => {
    renderApp("/");
    fireEvent.click(screen.getByRole("button", { name: "Categorías" }));
    expect(await screen.findByRole("link", { name: "Didácticos" })).toBeTruthy();
  });

  it("Header: el buscador navega al catálogo con el texto buscado (react-router)", async () => {
    renderApp("/");
    const [buscador] = screen.getAllByLabelText("Buscar");
    fireEvent.change(buscador, { target: { value: "lego" } });
    fireEvent.submit(buscador.closest("form"));
    expect(screen.getByTestId("ubicacion").textContent).toBe("/productos");
    await screen.findByText("Set Lego Star Wars X-Wing");
    expect(screen.getAllByTestId("product-card").length).toBe(1);
  });

  it("al añadir un producto se actualiza el total y el contador del carrito en el header", async () => {
    renderApp("/productos");
    await tarjetas();
    expect(screen.queryByTestId("badge-carrito")).toBeNull();
    const tarjeta = screen.getByText("Oso de Peluche Gigante 1m").closest("article");
    fireEvent.click(within(tarjeta).getByRole("button", { name: /Añadir/ }));
    fireEvent.click(within(tarjeta).getByRole("button", { name: /Añadir/ }));
    expect(screen.getByTestId("badge-carrito").textContent).toBe("2");
    expect(screen.getByTestId("total-carrito").textContent).toBe("$39.980");
    expect(screen.getAllByText(/agregado al carrito/).length).toBeGreaterThan(0);
  });

  it("Productos filtra la lista al escribir en el buscador", async () => {
    renderApp("/productos");
    const total = (await tarjetas()).length;
    fireEvent.change(screen.getByLabelText("Buscar", { selector: "#f-texto" }), { target: { value: "peluche" } });
    const filtrados = screen.getAllByTestId("product-card").length;
    expect(filtrados).toBeLessThan(total);
    expect(filtrados).toBe(2);
  });

  it("DetalleProducto (ruta /productos/:id) muestra la información y añade la cantidad elegida", async () => {
    renderApp("/productos/3");
    expect((await screen.findByRole("heading", { level: 1 })).textContent).toBe("Set Lego Star Wars X-Wing");
    fireEvent.change(screen.getByLabelText("Cantidad"), { target: { value: "3" } });
    fireEvent.click(screen.getAllByRole("button", { name: /Añadir al carrito/ })[0]);
    expect(screen.getByTestId("badge-carrito").textContent).toBe("3");
  });

  it("DetalleProducto muestra 'no encontrado' para un producto inactivo", async () => {
    renderApp("/productos/6");
    expect(await screen.findByText("Producto no encontrado")).toBeTruthy();
  });

  it("DetalleProducto muestra 'no encontrado' cuando la API responde 404", async () => {
    renderApp("/productos/999");
    expect(await screen.findByText("Producto no encontrado")).toBeTruthy();
  });

  it("Categorías (ruta /categorias/:slug) muestra sólo los productos de la categoría", async () => {
    renderApp("/categorias/vehiculos");
    expect(await screen.findByRole("heading", { name: "Vehículos", level: 2 })).toBeTruthy();
    await screen.findByText("Pista de Autos Hot Wheels");
    const nombres = screen.getAllByTestId("product-card").map((c) => c.querySelector("h3").textContent);
    expect(nombres).toEqual(["Auto Ferrari Control Remoto", "Pista de Autos Hot Wheels"]);
  });

  it("Ofertas lista únicamente productos con descuento, ordenados de mayor a menor", async () => {
    renderApp("/ofertas");
    const lista = await tarjetas();
    expect(lista.length).toBe(5);
    expect(lista[0].textContent).toContain("-25%");
  });

  it("Carrito: cambiar cantidades y vaciar actualiza la vista", async () => {
    prepararCarrito([{ id: 1, cantidad: 1 }, { id: 4, cantidad: 2 }]);
    renderApp("/carrito");
    expect((await screen.findAllByTestId("fila-carrito")).length).toBe(2);
    fireEvent.click(screen.getByRole("button", { name: "Sumar Oso de Peluche Gigante 1m" }));
    expect(screen.getByTestId("total-carrito-pagina").textContent).toBe("$65.960");
    fireEvent.click(screen.getByRole("button", { name: "Eliminar Muñeca Articulada Barbie" }));
    expect(screen.getAllByTestId("fila-carrito").length).toBe(1);
    fireEvent.click(screen.getByRole("button", { name: "Limpiar carrito" }));
    expect(screen.getByText("Tu carrito está vacío")).toBeTruthy();
  });

  it("Carrito: 'Comprar ahora' lleva al checkout", async () => {
    prepararCarrito([{ id: 1, cantidad: 1 }]);
    renderApp("/carrito");
    fireEvent.click(await screen.findByRole("button", { name: "Comprar ahora" }));
    expect(screen.getByTestId("ubicacion").textContent).toBe("/checkout");
    expect(await screen.findByRole("button", { name: /Pagar ahora/ })).toBeTruthy(); // checkout terminó de cargar
  });

  it("Login: muestra el error sólo cuando las credenciales son incorrectas", async () => {
    renderApp("/login");
    expect(screen.queryByRole("alert")).toBeNull();
    fireEvent.change(screen.getByLabelText("Correo electrónico"), { target: { value: "alagos@example.com" } });
    fireEvent.change(screen.getByLabelText("Contraseña"), { target: { value: "incorrecta" } });
    fireEvent.click(screen.getByRole("button", { name: "Entrar" }));
    expect((await screen.findByRole("alert")).textContent).toContain("incorrectos");
    expect(screen.getByLabelText("Contraseña").value).toBe("");
  });

  it("Login: valida campos vacíos y redirige al administrador al panel", async () => {
    renderApp("/login");
    fireEvent.click(screen.getByRole("button", { name: "Entrar" }));
    expect(screen.getByText("Ingresa tu correo electrónico.")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Correo electrónico"), { target: { value: "admin@toyworld.cl" } });
    fireEvent.change(screen.getByLabelText("Contraseña"), { target: { value: "Admin1234" } });
    fireEvent.click(screen.getByRole("button", { name: "Entrar" }));
    await esperarRuta(/^\/admin$/);
    expect(JSON.parse(localStorage.getItem("toyworld_sesion")).accessToken).toBeTruthy();
  });

  it("Mi cuenta: el cliente ve su perfil y sus compras (GET /api/ordenes/mias)", async () => {
    iniciarSesionComo("alagos@example.com");
    renderApp("/mi-cuenta");
    expect(await screen.findByText("TW-20261001")).toBeTruthy();
    expect(screen.getByText("TW-20261028")).toBeTruthy();
    expect(screen.queryByText("TW-20261012")).toBeNull(); // compra de otra clienta
    expect((await screen.findByLabelText(/^Nombre/)).value).toBe("Alejandra");
    fireEvent.click(screen.getAllByRole("link", { name: "Ver detalle" })[0]);
    expect(await screen.findByRole("heading", { name: /Boleta TW-/ })).toBeTruthy();
  });

  it("Mi cuenta: sin sesión redirige al login", () => {
    renderApp("/mi-cuenta");
    expect(screen.getByTestId("ubicacion").textContent).toBe("/login");
  });

  it("Registro: valida el RUN y crea la cuenta en la API con sesión iniciada", async () => {
    renderApp("/registro");
    const llenar = (l, v) => fireEvent.change(screen.getByLabelText(l), { target: { value: v } });
    llenar(/RUN/, "12345678-9");
    fireEvent.click(screen.getByRole("button", { name: "Registrarme" }));
    expect(screen.getByText("El dígito verificador del RUN no es correcto.")).toBeTruthy();
    llenar(/RUN/, "10000013-K"); llenar(/^Nombre/, "Rosa"); llenar(/^Apellidos/, "Mora"); llenar(/^Correo/, "rosa@mail.cl");
    llenar(/^Contraseña/, "abcd"); llenar(/Confirmar/, "abcd"); llenar(/Región/, "Región de Antofagasta"); llenar(/Comuna/, "Calama");
    fireEvent.click(screen.getByRole("button", { name: "Registrarme" }));
    await esperarRuta(/^\/$/);
    expect(apiDb().usuarios.at(-1).direccion.comuna).toBe("Calama");
    expect(screen.getAllByText("Rosa").length).toBeGreaterThan(0);
  });

  it("Registro: muestra error si el correo ya existe", async () => {
    renderApp("/registro");
    const llenar = (l, v) => fireEvent.change(screen.getByLabelText(l), { target: { value: v } });
    llenar(/RUN/, "10000013-K"); llenar(/^Nombre/, "Ale"); llenar(/^Apellidos/, "Lagos"); llenar(/^Correo/, "alagos@example.com");
    llenar(/^Contraseña/, "abcd"); llenar(/Confirmar/, "abcd"); llenar(/Región/, "Región de Antofagasta"); llenar(/Comuna/, "Calama");
    fireEvent.click(screen.getByRole("button", { name: "Registrarme" }));
    expect((await screen.findByRole("alert")).textContent).toContain("Ya existe una cuenta");
  });

  it("Contacto: confirma el envío y limpia el formulario", () => {
    renderApp("/contacto");
    fireEvent.change(screen.getByLabelText(/Nombre completo/), { target: { value: "Luis" } });
    fireEvent.change(screen.getByLabelText(/^Correo/), { target: { value: "luis@mail.cl" } });
    fireEvent.change(screen.getByLabelText(/Comentario/), { target: { value: "¿Tienen Lego?" } });
    fireEvent.click(screen.getByRole("button", { name: "Enviar mensaje" }));
    expect(screen.getByRole("alert").textContent).toContain("Gracias Luis");
    expect(screen.getByLabelText(/Comentario/).value).toBe("");
  });

  it("Blogs lista los artículos y el detalle (ruta /blogs/:id) muestra el contenido", async () => {
    renderApp("/blogs");
    expect((await screen.findAllByRole("article")).length).toBe(2);
    fireEvent.click(screen.getAllByRole("link", { name: "Ver caso" })[1]);
    expect((await screen.findByRole("heading", { level: 1 })).textContent).toBe("Cómo elegir el juguete según la edad");
  });

  it("Nosotros y la página 404 se renderizan", () => {
    renderApp("/nosotros");
    expect(screen.getByText("Misión")).toBeTruthy();
    renderApp("/no-existe");
    expect(screen.getByText("Página no encontrada")).toBeTruthy();
  });

  it("cerrar sesión desde el header vuelve a mostrar 'Iniciar sesión'", () => {
    iniciarSesionComo("alagos@example.com");
    renderApp("/");
    fireEvent.click(screen.getAllByRole("button", { name: /Alejandra/ })[0]);
    fireEvent.click(screen.getAllByRole("button", { name: /Cerrar sesión/ })[0]);
    expect(screen.getAllByRole("link", { name: "Iniciar sesión" }).length).toBeGreaterThan(0);
  });
});
