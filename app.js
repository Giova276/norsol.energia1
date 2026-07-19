let productos = [];
let filtroCategoria = "Todos";

// Relación entre subcategorías y categorías principales
const categoriasPadre = {

    // 🔥 Productos
    "Productos Destacados": "Productos Destacados",
    "Novedades": "Novedades",

    // 🎧 Audio
    "Audífonos con cable": "Audio",
    "Audífonos Bluetooth": "Audio",
    "Parlantes Bluetooth": "Audio",

    // 📱 Celulares
    "Cargadores": "Accesorios para Celulares",
    "Cables USB": "Accesorios para Celulares",
    "Soportes para celular": "Accesorios para Celulares",
    "Popsockets": "Accesorios para Celulares",
    "Smartwatch": "Accesorios para Celulares",

    // 💻 Computación
    "Mouse": "Computación",
    "Teclados": "Computación",
    "Adaptadores USB": "Computación",
    "Accesorios para notebook": "Computación",

    // 💡 Iluminación
    "Luces LED": "Iluminación",
    "Lámparas LED": "Iluminación",
    "Aros de luz": "Iluminación",
    "Luces decorativas": "Iluminación",
    "Focos recargables": "Iluminación",

    // 🔋 Energía
    "Power Bank": "Energía y Carga",
    "Cargadores rápidos": "Energía y Carga",
    "Cables de carga": "Energía y Carga",
    "Paneles solares pequeños": "Energía y Carga",
    "Linternas recargables": "Energía y Carga",

    // 🏡 Hogar
    "Luces de emergencia": "Hogar",
    "Iluminación solar": "Hogar",
    "Accesorios para casa": "Hogar",

    // 🚗 Auto
    "Cargadores para auto": "Accesorios para Auto",
    "Soportes para celular de auto": "Accesorios para Auto",
    "Otros accesorios automotrices": "Accesorios para Auto",

    // 🛠 Herramientas
    "Cúter": "Herramientas",
    "Destornilladores": "Herramientas",
    "Cuchillos": "Herramientas",
    "Otros accesorios": "Herramientas"
};

// Inicializar la aplicación
function iniciarApp() {

    const datosLocales = localStorage.getItem("inventario_pyme");

    if (datosLocales) {
        productos = JSON.parse(datosLocales);
    } else {
        productos = [];
        guardarEnLocalStorage();
    }

    filtrarYMostrar();
    inicializarEventosFiltros();
}
    
function guardarEnLocalStorage() {
    localStorage.setItem("inventario_pyme", JSON.stringify(productos));
}

// Renderizar las tarjetas
function mostrarProductos(lista) {

    const contenedor = document.getElementById("contenedorProductos");
    contenedor.innerHTML = "";

    if (lista.length === 0) {
        contenedor.innerHTML = `
            <div class="empty-state">
                <i class="fa-solid fa-box-open"></i>
                <p>No hay productos en esta sección.</p>
            </div>`;
        return;
    }

    lista.forEach(p => {

        const categoriaPrincipal =
            categoriasPadre[p.categoria] || p.categoria;

        contenedor.innerHTML += `
        <div class="card">

            <img
                src="${p.imagen}"
                alt="${p.nombre}"
                onerror="this.src='https://images.unsplash.com/photo-1509391366360-2e959784a276?q=80&w=400'">

            <div class="card-body">

                <span class="categoria">
                    ${categoriaPrincipal}
                </span>

                <h2>${p.nombre}</h2>

                <small class="subcategoria">
                    ${p.categoria}
                </small>

                <p class="precio">
                    ${formatearPrecio(p.precio)}
                </p>

                <div class="stock-control">
                    <button onclick="cambiarStock(${p.id},-1)">−</button>

                    <span>
                        Stock:
                        <strong>${p.stock}</strong> u.
                    </span>

                    <button onclick="cambiarStock(${p.id},1)">+</button>
                </div>

                <div class="botones-acciones">

                    <button class="btn-editar"
                        onclick="abrirModalEditar(${p.id})">

                        <i class="fa-solid fa-pen"></i>
                        Editar

                    </button>

                    <button class="btn-eliminar"
                        onclick="eliminarProducto(${p.id})">

                        <i class="fa-solid fa-trash"></i>

                    </button>

                </div>

            </div>

        </div>`;
    });

}

// Cálculos financieros en tiempo real
function actualizarEstadisticas(lista) {
    const totalProductos = lista.length;
    const stockTotal = lista.reduce((total, p) => total + p.stock, 0);
    // Dinero total invertido (Precio * Cantidad disponible)
    const valorInventario = lista.reduce((total, p) => total + (p.precio * p.stock), 0);

    document.getElementById("totalProductos").textContent = totalProductos;
    document.getElementById("stockTotal").textContent = stockTotal;
    document.getElementById("valorInventario").textContent = formatearPrecio(valorInventario);
}

function filtrarYMostrar() {
    
    const texto = document
    .getElementById("buscador")
    .value
    .toLowerCase();

    const filtrados = productos.filter(p => {

        const categoriaPrincipal =
            categoriasPadre[p.categoria] || p.categoria;

        const coincideBusqueda = 
            p.nombre.toLowerCase().includes(texto) || 
            p.descripcion.toLowerCase().includes(texto);

        const coincideCategoria =
            filtroCategoria === "Todos" ||
            categoriaPrincipal === filtroCategoria ||
            p.categoria === filtroCategoria;
        
        return coincideBusqueda && coincideCategoria;
    });

    mostrarProductos(filtrados);
    actualizarEstadisticas(filtrados);
}

// Modificar stock directamente (+ / -) desde la tarjeta
function cambiarStock(id, cambio) {
    const producto = productos.find(p => p.id === id);
    if (producto) {
        producto.stock = Math.max(0, producto.stock + cambio); // Impide stock negativo
        guardarEnLocalStorage();
        filtrarYMostrar();
    }
}

// Filtros de categoría superiores
function inicializarEventosFiltros() {
    const chips = document.querySelectorAll(".chip");
    chips.forEach(chip => {
        chip.addEventListener("click", () => {
            chips.forEach(c => c.classList.remove("active"));
            chip.classList.add("active");
            filtroCategoria = chip.getAttribute("data-cat");
            filtrarYMostrar();
        });
    });
    document.getElementById("buscador").addEventListener("input", filtrarYMostrar);
}

// LÓGICA DEL FORMULARIO (CREAR / EDITAR)
const modalForm = document.getElementById("modalFormulario");

function abrirModalAgregar() {
    document.getElementById("formProducto").reset();
    document.getElementById("prodId").value = "";
    document.getElementById("formTitulo").textContent = "Nuevo Producto";
    modalForm.style.display = "flex";
}

function abrirModalEditar(id) {
    const p = productos.find(prod => prod.id === id);
    if (!p) return;

    document.getElementById("previewContenedor").style.display = "none";
    document.getElementById("prodImagenBase64").value = "";
    document.getElementById("prodId").value = p.id;
    document.getElementById("prodNombre").value = p.nombre;
    document.getElementById("prodCategoria").value = p.categoria;
    document.getElementById("prodPrecio").value = p.precio;
    document.getElementById("prodStock").value = p.stock;
    
    // Limpiamos el input de archivo por seguridad
    document.getElementById("prodImagenFile").value = "";
    // Cargamos la imagen actual en el campo oculto y mostramos preview
    document.getElementById("prodImagenBase64").value = p.imagen;
    
    const previewContenedor = document.getElementById("previewContenedor");
    const previewImagen = document.getElementById("previewImagen");
    
    if (p.imagen) {
        previewImagen.src = p.imagen;
        previewContenedor.style.display = "block";
    } else {
        previewContenedor.style.display = "none";
    }

    document.getElementById("prodDescripcion").value = p.descripcion;
    document.getElementById("formTitulo").textContent = "Editar Producto";
    modalForm.style.display = "flex";
}

// --- Convertir imagen subida a Base64 en tiempo real ---
document.getElementById("prodImagenFile").addEventListener("change", function(e) {
    const archivo = e.target.files[0];
    const previewContenedor = document.getElementById("previewContenedor");
    const previewImagen = document.getElementById("previewImagen");
    const inputHidden = document.getElementById("prodImagenBase64");

    if (archivo) {
        const lector = new FileReader();
        
        lector.onload = function(evento) {
            // Guardamos el resultado (Base64) en el input oculto
            inputHidden.value = evento.target.result;
            // Mostramos una miniatura en el formulario para que se vea pro
            previewImagen.src = evento.target.result;
            previewContenedor.style.display = "block";
        }
        
        lector.readAsDataURL(archivo);
    }
});

function cerrarModalFormulario() {
    modalForm.style.display = "none";
}

// Guardar los datos del formulario
document.getElementById("formProducto").addEventListener("submit", (e) => {
    e.preventDefault();
    
    const id = document.getElementById("prodId").value;
    const nombre = document.getElementById("prodNombre").value;
    const categoria = document.getElementById("prodCategoria").value;
    const precio = parseInt(document.getElementById("prodPrecio").value);
    const stock = parseInt(document.getElementById("prodStock").value);
    let imagen = document.getElementById("prodImagenBase64").value;
    const descripcion = document.getElementById("prodDescripcion").value;

    if(!imagen) {
        imagen = "https://images.unsplash.com/photo-1509391366360-2e959784a276?q=80&w=400";
    }
    
    if (id) {
        // Modo Edición
        const index = productos.findIndex(p => p.id === parseInt(id));
        if (index !== -1) {
            productos[index] = { id: parseInt(id), nombre, categoria, precio, stock, imagen, descripcion };
        }
    } else {
        // Modo Nuevo Producto
        const nuevoProd = {
            id: Date.now(), // ID único basado en milisegundos
            nombre, categoria, precio, stock, imagen, descripcion
        };
        productos.push(nuevoProd);
    }

    guardarEnLocalStorage();
    cerrarModalFormulario();
    filtrarYMostrar();
});

// Eliminar Producto
function eliminarProducto(id) {
    if (confirm("¿Estás seguro de que deseas eliminar este producto del inventario?")) {
        productos = productos.filter(p => p.id !== id);
        guardarEnLocalStorage();
        filtrarYMostrar();
    }
}

function formatearPrecio(num) {
    return new Intl.NumberFormat("es-CL", { style: "currency", currency: "CLP", maximumFractionDigits: 0 }).format(num);
}

// Iniciar ejecutor
iniciarApp();