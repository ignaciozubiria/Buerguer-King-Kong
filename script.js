/* =========================================
   CONFIGURACIÓN INICIAL
   ========================================= */

// 1. URL de tu Google Sheet (Publicado como CSV)
// IMPORTANTE: Cuando tengas tu sheet, ve a Archivo > Compartir > Publicar en la web > Formato CSV
const SHEET_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSLGuZMbSozghOdEiw9Z_qeWUhbw4J6dGzKvuzR9LcRdiPSaJ35YLlsk8Ne48TUCsuRO3UgPTcuaI5N/pub?output=csv'; 
// (Arriba puse una URL falsa de ejemplo, funcionará cuando pongas la tuya real o uses datos de prueba)

// 2. Número de WhatsApp para recibir pedidos (Sin símbolos, solo números con código de país)
const WHATSAPP_PHONE = '5491112345678';

/* =========================================
   DATOS DE PRUEBA (FALLBACK)
   Si no carga el Sheet, se usarán estos datos para que veas el diseño.
   ========================================= */
const DEMO_PRODUCTS = [
    { id: '1', titulo: 'KONG DOUBLE', precio: 12500, imagen: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80', categoria: 'Burgers', descripcion: 'Doble carne smasheada, cuádruple cheddar, bacon crocante y salsa King.', etiqueta_destacada: 'BEST SELLER' },
    { id: '2', titulo: 'GORILA CHEESE', precio: 11000, imagen: 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?auto=format&fit=crop&w=800&q=80', categoria: 'Burgers', descripcion: 'Inyección de cheddar líquido, cebolla crispy y pan de papa.', etiqueta_destacada: '' },
    { id: '3', titulo: 'PAPAS CRIMINALES', precio: 6500, imagen: 'https://images.unsplash.com/photo-1630384060421-cb20d0e0649d?auto=format&fit=crop&w=800&q=80', categoria: 'Acompañamientos', descripcion: 'Con cheddar, panceta y huevo frito.', etiqueta_destacada: 'PARA COMPARTIR' },
    { id: '4', titulo: 'MONSTER SHAKE', precio: 5500, imagen: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=800&q=80', categoria: 'Bebidas', descripcion: 'Batido de chocolate con oreo y crema.', etiqueta_destacada: '' },
];

let products = [];
let cart = [];

/* =========================================
   LÓGICA PRINCIPAL
   ========================================= */

document.addEventListener('DOMContentLoaded', () => {
    loadProducts();
    setupCartListeners();
});

// Cargar productos (Intenta Sheet, sino usa Demo)
async function loadProducts() {
    try {
        const response = await fetch(SHEET_URL);
        if (!response.ok) throw new Error('Error al cargar Sheet');
        const text = await response.text();
        products = parseCSV(text);
        
        // Si el CSV está vacío o falla el parseo, usar demo
        if (products.length === 0) products = DEMO_PRODUCTS;
        
    } catch (error) {
        console.warn('Usando datos de demostración:', error);
        products = DEMO_PRODUCTS;
    }

    renderCategories();
    renderMenu(products);
}

// Renderizar el Grid de Productos
function renderMenu(items) {
    const container = document.getElementById('menu-container');
    container.innerHTML = '';

    items.forEach(product => {
        // Lógica de etiqueta destacada
        const badgeHTML = product.etiqueta_destacada 
            ? `<span class="absolute top-4 right-4 bg-brandRed text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg rotate-3 border border-brandBlack z-10">${product.etiqueta_destacada}</span>` 
            : '';

        const card = document.createElement('div');
        card.className = 'group bg-brandGray rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-800 hover:border-brandYellow relative flex flex-col';
        
        card.innerHTML = `
            ${badgeHTML}
            <div class="h-56 overflow-hidden relative">
                <img src="${product.imagen}" alt="${product.titulo}" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110">
                <div class="absolute inset-0 bg-gradient-to-t from-brandGray to-transparent opacity-60"></div>
            </div>

            <div class="p-6 flex-1 flex flex-col">
                <div class="flex justify-between items-start mb-2">
                    <h3 class="font-display text-2xl text-white tracking-wide group-hover:text-brandYellow transition-colors">${product.titulo}</h3>
                </div>

                <p class="text-brandRed font-bold text-xl mb-3 drop-shadow-sm">$${formatPrice(product.precio)}</p>

                <p class="text-gray-400 text-sm mb-6 leading-relaxed flex-1">${product.descripcion}</p>

                <button onclick="addToCart('${product.id}')" class="w-full bg-brandYellow text-brandBlack font-bold py-3 rounded hover:bg-white hover:scale-[1.02] transition-all uppercase tracking-wider shadow-[4px_4px_0px_0px_rgba(255,255,255,0.2)] active:shadow-none active:translate-x-[2px] active:translate-y-[2px]">
                    AGREGAR <i class="fa-solid fa-plus ml-1"></i>
                </button>
            </div>
        `;
        container.appendChild(card);
    });
}

// Filtros de Categoría
function renderCategories() {
    const categories = ['Todo', ...new Set(products.map(p => p.categoria))];
    const container = document.getElementById('category-filters');
    container.innerHTML = '';

    categories.forEach(cat => {
        const btn = document.createElement('button');
        btn.textContent = cat;
        btn.className = `category-btn px-6 py-2 rounded-full font-bold border-2 transition-all uppercase text-sm ${cat === 'Todo' ? 'bg-brandYellow text-brandBlack border-brandYellow' : 'bg-transparent text-gray-400 border-gray-600 hover:border-brandYellow hover:text-white'}`;
        
        btn.onclick = () => {
            // Estilos activos
            document.querySelectorAll('.category-btn').forEach(b => {
                b.className = 'category-btn px-6 py-2 rounded-full font-bold border-2 transition-all uppercase text-sm bg-transparent text-gray-400 border-gray-600 hover:border-brandYellow hover:text-white';
            });
            btn.className = 'category-btn px-6 py-2 rounded-full font-bold border-2 transition-all uppercase text-sm bg-brandYellow text-brandBlack border-brandYellow';

            // Filtrado
            const filtered = cat === 'Todo' ? products : products.filter(p => p.categoria === cat);
            renderMenu(filtered);
        };
        container.appendChild(btn);
    });
}

/* =========================================
   LÓGICA DEL CARRITO
   ========================================= */

function addToCart(id) {
    const product = products.find(p => p.id === id);
    const existingItem = cart.find(item => item.id === id);

    if (existingItem) {
        existingItem.qty++;
    } else {
        cart.push({ ...product, qty: 1 });
    }
    
    updateCartUI();
    openCart(); // Opcional: abrir carrito al agregar
}

function removeFromCart(id) {
    const index = cart.findIndex(item => item.id === id);
    if (index !== -1) {
        if (cart[index].qty > 1) {
            cart[index].qty--;
        } else {
            cart.splice(index, 1);
        }
    }
    updateCartUI();
}

function updateCartUI() {
    const container = document.getElementById('cart-items');
    const countBadge = document.getElementById('cart-count');
    const totalEl = document.getElementById('cart-total');
    
    container.innerHTML = '';
    
    let total = 0;
    let totalQty = 0;

    if (cart.length === 0) {
        container.innerHTML = `
            <div class="text-center text-gray-500 mt-10">
                <i class="fa-solid fa-burger text-4xl mb-4 opacity-50"></i>
                <p>Tu carrito está vacío, bestia.</p>
            </div>`;
    } else {
        cart.forEach(item => {
            total += item.precio * item.qty;
            totalQty += item.qty;

            const itemEl = document.createElement('div');
            itemEl.className = 'flex items-center gap-4 bg-gray-800 p-3 rounded-lg border border-gray-700';
            itemEl.innerHTML = `
                <img src="${item.imagen}" class="w-16 h-16 object-cover rounded bg-gray-700" alt="img">
                <div class="flex-1">
                    <h4 class="font-display text-white tracking-wide">${item.titulo}</h4>
                    <p class="text-brandRed text-sm">$${formatPrice(item.precio)}</p>
                </div>
                <div class="flex items-center gap-3 bg-brandBlack rounded px-2 py-1 border border-gray-600">
                    <button onclick="removeFromCart('${item.id}')" class="text-gray-400 hover:text-white">-</button>
                    <span class="font-bold text-white text-sm w-4 text-center">${item.qty}</span>
                    <button onclick="addToCart('${item.id}')" class="text-brandYellow hover:text-white">+</button>
                </div>
            `;
            container.appendChild(itemEl);
        });
    }

    countBadge.textContent = totalQty;
    countBadge.classList.toggle('hidden', totalQty === 0);
    totalEl.textContent = `$${formatPrice(total)}`;
}

// Event Listeners del Carrito
function setupCartListeners() {
    const modal = document.getElementById('cart-modal');
    const openBtn = document.getElementById('cart-btn');
    const closeBtn = document.getElementById('close-cart-btn');
    const bgOverlay = document.getElementById('close-cart-bg');
    const checkoutBtn = document.getElementById('checkout-btn');

    const toggleModal = (show) => {
        if (show) {
            modal.classList.remove('hidden');
        } else {
            modal.classList.add('hidden');
        }
    };

    openBtn.onclick = () => toggleModal(true);
    closeBtn.onclick = () => toggleModal(false);
    bgOverlay.onclick = () => toggleModal(false);

    checkoutBtn.onclick = checkout;
}

function openCart() {
    document.getElementById('cart-modal').classList.remove('hidden');
}

/* =========================================
   CHECKOUT (WHATSAPP)
   ========================================= */

function checkout() {
    if (cart.length === 0) return alert('El carrito está vacío');

    let message = `*¡HOLA BURGER KING KONG!* 🦍\nQuiero realizar el siguiente pedido:\n\n`;
    let total = 0;

    cart.forEach(item => {
        const subtotal = item.precio * item.qty;
        total += subtotal;
        message += `▪️ ${item.qty}x *${item.titulo}*\n   ($${formatPrice(item.precio)} c/u) = $${formatPrice(subtotal)}\n`;
    });

    message += `\n*TOTAL A PAGAR: $${formatPrice(total)}* 💰\n\n`;
    message += `📍 *Dirección de envío:* (Escribe aquí tu dirección)\n`;
    message += `💳 *Forma de pago:* (Efectivo / Transferencia)`;

    const url = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
}

/* =========================================
   UTILIDADES
   ========================================= */

// Parseador CSV simple (maneja comas básicas)
// Nota: Para descripciones con comas, idealmente usar un parser más robusto o evitar comas en el CSV.
function parseCSV(text) {
    const lines = text.split('\n').filter(l => l.trim() !== '');
    const headers = lines[0].split(',').map(h => h.trim()); // id,titulo,precio...
    
    return lines.slice(1).map(line => {
        // Regex para separar por comas pero ignorar las que están entre comillas
        const values = line.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g) || []; 
        
        // Fallback simple si el regex falla
        const simpleValues = line.split(',');

        const rowData = {};
        headers.forEach((header, index) => {
            let val = (values[index] || simpleValues[index] || '').trim().replace(/^"|"$/g, ''); // Quitar comillas
            if (header === 'precio') val = parseFloat(val) || 0;
            rowData[header] = val;
        });
        return rowData;
    });
}

function formatPrice(num) {
    return num.toLocaleString('es-AR');
}