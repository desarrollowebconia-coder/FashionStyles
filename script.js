document.addEventListener('DOMContentLoaded', () => {

  /* ==========================================================================
     1. Menú Hamburguesa para Dispositivos Móviles (Ya existente mejorado)
     ========================================================================== */
  const hamburgerBtn = document.getElementById('hamburger-btn');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  const toggleMenu = () => {
    hamburgerBtn.classList.toggle('active');
    navMenu.classList.toggle('active');
    const isExpanded = hamburgerBtn.classList.contains('active');
    hamburgerBtn.setAttribute('aria-expanded', isExpanded);
  };

  hamburgerBtn.addEventListener('click', toggleMenu);

  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (navMenu.classList.contains('active')) {
        toggleMenu();
      }
    });
  });

  /* ==========================================================================
     ✋ NUEVO: Lógica completa del Carrito de Compras, Modal y WhatsApp
     ========================================================================== */
  let cartItems = []; // Array que almacena los productos añadidos con su cantidad

  // Referencias a elementos del DOM del Carrito
  const cartBtn = document.getElementById('cart-btn');
  const cartModal = document.getElementById('cart-modal');
  const cartCloseBtn = document.getElementById('cart-close-btn');
  const continueShoppingBtn = document.getElementById('continue-shopping-btn');
  const whatsappCheckoutBtn = document.getElementById('whatsapp-checkout-btn');
  const cartItemsContainer = document.getElementById('cart-items-container');
  const cartCountBadge = document.getElementById('cart-count');
  const cartTotalAmount = document.getElementById('cart-total-amount');

  // Función para abrir y cerrar el modal del carrito
  const toggleCartModal = () => {
    cartModal.classList.toggle('active');
    if (cartModal.classList.contains('active')) {
      renderCartItems();
    }
  };

  cartBtn.addEventListener('click', toggleCartModal);
  cartCloseBtn.addEventListener('click', toggleCartModal);
  continueShoppingBtn.addEventListener('click', toggleCartModal); // Cierra el modal y mantiene los productos

  // Cerrar modal haciendo clic fuera de la caja
  cartModal.addEventListener('click', (e) => {
    if (e.target === cartModal) {
      toggleCartModal();
    }
  });

  // Función para agregar un producto al carrito (Modificada de la anterior)
  window.agregarAlCarrito = (idProducto) => {
    const productoEncontrado = productosData.find(p => p.id === idProducto);
    if (!productoEncontrado) return;

    // Verificar si ya está en el carrito
    const itemExistente = cartItems.find(item => item.id === idProducto);
    if (itemExistente) {
      itemExistente.cantidad++;
    } else {
      cartItems.push({
        ...productoEncontrado,
        cantidad: 1
      });
    }

    actualizarContadorCarrito();
    
    // Feedback visual flotante en el icono del carrito
    cartCountBadge.style.transform = 'scale(1.3)';
    setTimeout(() => {
      cartCountBadge.style.transform = 'scale(1)';
    }, 200);
  };

  // Actualizar el número total en el badge rojo superior
  const actualizarContadorCarrito = () => {
    const totalUnidades = cartItems.reduce((acc, item) => acc + item.cantidad, 0);
    cartCountBadge.textContent = totalUnidades;
  };

  // Renderizar los productos dentro del modal del carrito
  const renderCartItems = () => {
    if (cartItems.length === 0) {
      cartItemsContainer.innerHTML = `<p class="cart-empty-msg">Tu carrito está vacío</p>`;
      cartTotalAmount.textContent = '$0.00';
      return;
    }

    cartItemsContainer.innerHTML = '';
    let totalPrecio = 0;

    cartItems.forEach(item => {
      // Limpiar el string del precio (ej: "$120.00" -> 120.00) para calcular la suma matemática
      const precioLimpio = parseFloat(item.precio.replace('$', '').replace(',', ''));
      const subtotalItem = precioLimpio * item.cantidad;
      totalPrecio += subtotalItem;

      const itemElement = document.createElement('div');
      itemElement.className = 'cart-item';
      itemElement.innerHTML = `
        <img src="${item.imagen}" alt="${item.titulo}" class="cart-item-img">
        <div class="cart-item-details">
          <h4 class="cart-item-title">${item.titulo}</h4>
          <p class="cart-item-price">${item.precio}</p>
          <div class="cart-item-controls">
            <button class="qty-btn" onclick="cambiarCantidad(${item.id}, -1)">-</button>
            <span class="cart-item-qty">${item.cantidad}</span>
            <button class="qty-btn" onclick="cambiarCantidad(${item.id}, 1)">+</button>
            <button class="cart-item-remove" onclick="eliminarDelCarrito(${item.id})">Eliminar</button>
          </div>
        </div>
      `;
      cartItemsContainer.appendChild(itemElement);
    });

    cartTotalAmount.textContent = `$${totalPrecio.toFixed(2)}`;
  };

  // ✋ NUEVO: Función global para aumentar o disminuir cantidad
  window.cambiarCantidad = (id, cambio) => {
    const item = cartItems.find(i => i.id === id);
    if (item) {
      item.cantidad += cambio;
      if (item.cantidad <= 0) {
        cartItems = cartItems.filter(i => i.id !== id);
      }
      actualizarContadorCarrito();
      renderCartItems();
    }
  };

  // ✋ NUEVO: Función global para eliminar un producto completo del carrito
  window.eliminarDelCarrito = (id) => {
    cartItems = cartItems.filter(i => i.id !== id);
    actualizarContadorCarrito();
    renderCartItems();
  };

  // ✋ NUEVO: Enviar pedido con formato detallado al WhatsApp 3002311877
  whatsappCheckoutBtn.addEventListener('click', () => {
    if (cartItems.length === 0) {
      alert('Tu carrito está vacío. Agrega productos antes de enviar el pedido.');
      return;
    }

    let mensaje = `¡Hola! Me gustaría hacer el siguiente pedido en *Fashion Styles*:\n\n`;
    let totalGeneral = 0;

    cartItems.forEach((item, index) => {
      const precioLimpio = parseFloat(item.precio.replace('$', '').replace(',', ''));
      const subtotal = precioLimpio * item.cantidad;
      totalGeneral += subtotal;

      mensaje += `${index + 1}. *${item.titulo}* \n   Cantidad: ${item.cantidad} \n   Precio Unit: ${item.precio} \n   Subtotal: $${subtotal.toFixed(2)}\n\n`;
    });

    mensaje += `----------------------------------\n`;
    mensaje += `*Total a pagar: $${totalGeneral.toFixed(2)}*\n`;
    mensaje += `----------------------------------\n`;
    mensaje += `Quedo atento a la confirmación de disponibilidad y envío. ¡Gracias!`;

    // Codificar mensaje para URL de WhatsApp
    const mensajeCodificado = encodeURIComponent(mensaje);
    const numeroWhatsApp = '573002311877'; // Prefijo de Colombia (57) + tu número
    const urlWhatsApp = `https://wa.me/${numeroWhatsApp}?text=${mensajeCodificado}`;

    // Abrir WhatsApp en una nueva pestaña
    window.open(urlWhatsApp, '_blank');
  });

  /* ==========================================================================
     3. Validación y Manejo del Formulario de Newsletter (Ya existente)
     ========================================================================== */
  const newsletterForm = document.getElementById('newsletter-form');
  const emailInput = document.getElementById('newsletter-email');
  const formMessage = document.getElementById('newsletter-message');

  const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  newsletterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const emailValue = emailInput.value.trim();

    if (emailValue === '') {
      showMessage('Por favor, ingresa tu correo electrónico.', 'error');
      return;
    }

    if (!isValidEmail(emailValue)) {
      showMessage('Por favor, ingresa un correo válido.', 'error');
      return;
    }

    showMessage('¡Gracias por suscribirte! Revisa tu bandeja de entrada.', 'success');
    emailInput.value = '';
  });

  function showMessage(msg, type) {
    formMessage.textContent = msg;
    formMessage.className = `form-message ${type}`;

    setTimeout(() => {
      formMessage.textContent = '';
      formMessage.className = 'form-message';
    }, 5000);
  }

});

// Array de productos (Ya existente)
const productosData = [
  { id: 1, categoria: "Chaquetas", titulo: "Chaqueta Biker Cuero Noir", precio: "$120.00", imagen: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=600&q=80", tag: "Nuevo" },
  { id: 2, categoria: "Camisetas", titulo: "Camiseta Algodón Minimalist", precio: "$35.00", imagen: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=600&q=80", tag: "Popular" },
  { id: 3, categoria: "Pantalones", titulo: "Jeans Slim Fit Grey", precio: "$65.00", imagen: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=600&q=80", tag: null },
  { id: 4, categoria: "Sudaderas", titulo: "Hoodie Oversize Neutral", precio: "$55.00", imagen: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=600&q=80", tag: "Oferta" },
  { id: 5, categoria: "Chaquetas", titulo: "Chaqueta Denim Vintage", precio: "$85.00", imagen: "https://images.unsplash.com/photo-1576871337622-98d48d1cf531?auto=format&fit=crop&w=600&q=80", tag: null },
  { id: 6, categoria: "Camisetas", titulo: "Camiseta Gráfica Urban", precio: "$25.00", imagen: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=600&q=80", tag: null },
  { id: 7, categoria: "Pantalones", titulo: "Pantalón Cargo Negro", precio: "$70.00", imagen: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=600&q=80", tag: "Nuevo" },
  { id: 8, categoria: "Sudaderas", titulo: "Sudadera Cuello Redondo", precio: "$45.00", imagen: "https://images.unsplash.com/photo-1572495641004-28421ae52e52?auto=format&fit=crop&w=600&q=80", tag: null },
  { id: 9, categoria: "Chaquetas", titulo: "Cortavientos Ligero", precio: "$60.00", imagen: "https://images.unsplash.com/photo-1505022610485-0249ba5b3675?auto=format&fit=crop&w=600&q=80", tag: null },
  { id: 10, categoria: "Camisetas", titulo: "Polo Básico Azul", precio: "$30.00", imagen: "https://images.unsplash.com/photo-1581655353564-df123a1eb820?auto=format&fit=crop&w=600&q=80", tag: "Popular" },
  { id: 11, categoria: "Pantalones", titulo: "Chinos Beige Clasicos", precio: "$50.00", imagen: "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=600&q=80", tag: null }
];

const ITEMS_POR_PAGINA = 10;
let itemsMostrados = 0;
let productosFiltrados = [];

const gridContenedor = document.getElementById('dynamic-products-grid');
const btnCargarMas = document.getElementById('load-more-btn');
const botonesFiltro = document.querySelectorAll('.filter-btn');

function inicializarCatalogo() {
  productosFiltrados = [...productosData];
  renderizarProductos(true);
}

// ✋ MODIFICADO: Se actualiza el botón de la tarjeta para invocar la función global "agregarAlCarrito" pasándole su ID
function crearTarjetaProducto(producto) {
  const etiquetaHtml = producto.tag ? `<span class="product-tag">${producto.tag}</span>` : '';
  
  return `
    <article class="product-card">
      <div class="product-image-container">
        ${etiquetaHtml}
        <img src="${producto.imagen}" alt="${producto.titulo}" class="product-image" loading="lazy">
      </div>
      <div class="product-info">
        <span class="product-category">${producto.categoria}</span>
        <h3 class="product-title">${producto.titulo}</h3>
        <p class="product-price">${producto.precio}</p>
        <button class="btn btn-secondary btn-add-cart" onclick="agregarAlCarrito(${producto.id})">Agregar al carrito</button>
      </div>
    </article>
  `;
}

function renderizarProductos(reiniciar = false) {
  if (reiniciar) {
    gridContenedor.innerHTML = '';
    itemsMostrados = 0;
  }

  const loteProductos = productosFiltrados.slice(itemsMostrados, itemsMostrados + ITEMS_POR_PAGINA);
  
  loteProductos.forEach(producto => {
    gridContenedor.innerHTML += crearTarjetaProducto(producto);
  });

  itemsMostrados += loteProductos.length;

  if (itemsMostrados >= productosFiltrados.length) {
    btnCargarMas.style.display = 'none';
  } else {
    btnCargarMas.style.display = 'inline-block';
  }
}

btnCargarMas.addEventListener('click', () => {
  renderizarProductos(false);
});

botonesFiltro.forEach(boton => {
  boton.addEventListener('click', (e) => {
    botonesFiltro.forEach(b => b.classList.remove('active'));
    e.target.classList.add('active');

    const categoriaSeleccionada = e.target.getAttribute('data-category');

    if (categoriaSeleccionada === 'todos') {
      productosFiltrados = [...productosData];
    } else {
      productosFiltrados = productosData.filter(prod => prod.categoria === categoriaSeleccionada);
    }

    renderizarProductos(true);
  });
});

document.addEventListener('DOMContentLoaded', inicializarCatalogo);