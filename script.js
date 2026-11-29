
let productos = JSON.parse(localStorage.getItem("productos")) || [];
let ventas = JSON.parse(localStorage.getItem("ventas")) || [];
let productoEditando = null;

function guardarDatos() {
    localStorage.setItem("productos", JSON.stringify(productos));
    localStorage.setItem("ventas", JSON.stringify(ventas));
}

function mostrarSeccion(id) {
    document.querySelectorAll(".seccion").forEach(seccion => {
        seccion.classList.add("oculto");
    });

    document.getElementById(id).classList.remove("oculto");
    actualizarSistema();
}

// REGISTRAR Y ACTUALIZAR PRODUCTOS
document.getElementById("formProducto").addEventListener("submit", function(e) {
    e.preventDefault();

    const esNuevo = productoEditando === null;
    const nombre = document.getElementById("nombre").value.trim();
    const precio = Number(document.getElementById("precio").value);
    const stock = Number(document.getElementById("stock").value);

    if (!nombre || !Number.isFinite(precio) || precio <= 0 ||
        !Number.isInteger(stock) || stock < 0) {
        alert("Verifica los datos del producto.");
        return;
    }

    if (esNuevo) {
        productos.push({
            id: Date.now(),
            nombre,
            precio,
            stock
        });
    } else {
        productos = productos.map(p =>
            p.id === productoEditando
                ? { ...p, nombre, precio, stock }
                : p
        );
    }

    productoEditando = null;
    guardarDatos();
    this.reset();

    document.querySelector("#formProducto button[type='submit']")
        .textContent = "Registrar producto";

    actualizarSistema();

    alert(esNuevo
        ? "Producto registrado correctamente."
        : "Producto actualizado correctamente."
    );
});

// EDITAR PRODUCTOS
function editarProducto(id) {
    const producto = productos.find(p => p.id === id);
    if (!producto) return;

    document.getElementById("nombre").value = producto.nombre;
    document.getElementById("precio").value = producto.precio;
    document.getElementById("stock").value = producto.stock;

    productoEditando = id;

    document.querySelector("#formProducto button[type='submit']")
        .textContent = "Guardar cambios";

    mostrarSeccion("productos");
}

// ELIMINAR PRODUCTOS
function eliminarProducto(id) {
    const tieneVentas = ventas.some(v => v.productoId === id);

    if (tieneVentas) {
        alert("No puedes eliminar un producto que tiene ventas registradas.");
        return;
    }

    if (confirm("¿Deseas eliminar este producto?")) {
        productos = productos.filter(p => p.id !== id);
        guardarDatos();
        actualizarSistema();
    }
}

// REGISTRAR VENTAS
document.getElementById("formVenta").addEventListener("submit", function(e) {
    e.preventDefault();

    const id = Number(document.getElementById("productoVenta").value);
    const cantidad = Number(document.getElementById("cantidadVenta").value);

    const producto = productos.find(p => p.id === id);

    if (!producto) {
        alert("Debes seleccionar un producto.");
        return;
    }

    if (!Number.isInteger(cantidad) || cantidad <= 0) {
        alert("Ingresa una cantidad válida.");
        return;
    }

    if (cantidad > producto.stock) {
        alert("No hay suficientes unidades disponibles.");
        return;
    }

    ventas.push({
        id: Date.now(),
        productoId: producto.id,
        nombre: producto.nombre,
        cantidad,
        total: cantidad * producto.precio,
        fecha: new Date().toLocaleString("es-CO")
    });

    producto.stock -= cantidad;

    guardarDatos();
    this.reset();
    actualizarSistema();

    alert("Venta registrada correctamente.");
});

// ACTUALIZAR EL SISTEMA
function actualizarSistema() {
    document.getElementById("totalProductos").textContent = productos.length;
    document.getElementById("totalVentas").textContent = ventas.length;

    document.getElementById("totalStock").textContent =
        productos.reduce((total, p) => total + p.stock, 0);

    document.getElementById("listaProductos").innerHTML =
        productos.map(p => `
            <article class="registro">
                <div>
                    <strong>${escapar(p.nombre)}</strong>
                    <p>Precio: ${formato(p.precio)}</p>
                    <p>Stock disponible: ${p.stock}</p>
                    <p>Estado: ${
                        p.stock === 0
                            ? "Agotado"
                            : p.stock <= 5
                                ? "Stock bajo"
                                : "Disponible"
                    }</p>
                </div>
                <div>
                    <button class="editar" onclick="editarProducto(${p.id})">Editar</button>
                    <button onclick="eliminarProducto(${p.id})">Eliminar</button>
                </div>
            </article>
        `).join("") || "<p>No hay productos registrados.</p>";

    document.getElementById("productoVenta").innerHTML =
        '<option value="">Seleccionar producto</option>' +
        productos.filter(p => p.stock > 0).map(p =>
            `<option value="${p.id}">${escapar(p.nombre)} (${p.stock} disponibles)</option>`
        ).join("");

    document.getElementById("listaVentas").innerHTML =
        ventas.map(v => `
            <article class="registro">
                <div>
                    <strong>${escapar(v.nombre)}</strong>
                    <p>Cantidad: ${v.cantidad} | Fecha: ${escapar(v.fecha)}</p>
                </div>
                <strong>${formato(v.total)}</strong>
            </article>
        `).join("") || "<p>No hay ventas registradas.</p>";

    const ingresos = ventas.reduce((total, v) => total + v.total, 0);
    const promedioVenta = ventas.length > 0
        ? ingresos / ventas.length
        : 0;

    document.getElementById("ingresos").textContent =
        "Ingresos: " + formato(ingresos);

    document.getElementById("reporteVentas").innerHTML =
        `<p>Productos registrados: ${productos.length}</p>
         <p>Operaciones de venta: ${ventas.length}</p>
         <p>Unidades disponibles: ${productos.reduce((t, p) => t + p.stock, 0)}</p>
         <p>Ingresos acumulados: ${formato(ingresos)}</p>
         <p>Promedio por venta: ${formato(promedioVenta)}</p>`;
}

function formato(valor) {
    return new Intl.NumberFormat("es-CO", {
        style: "currency",
        currency: "COP"
    }).format(valor);
}

function escapar(texto) {
    return String(texto).replace(/[&<>"']/g, caracter => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[caracter]);
}

alert("JavaScript está funcionando");
actualizarSistema();
