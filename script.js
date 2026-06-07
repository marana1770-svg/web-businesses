// --- PRODUCT DATABASE (MOCK DATA) ---
const productsData = [
    { id: 1, title: "Classic Navy Blazer", category: "Suits", price: 249, rating: 5, img: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=500&q=80" },
    { id: 2, title: "Premium Suede Jacket", category: "Jackets", price: 189, rating: 4, img: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=500&q=80" },
    { id: 3, title: "Oxford Cotton Shirt", category: "Shirts", price: 69, rating: 5, img: "https://images.unsplash.com/photo-1620012253295-c05518e99342?auto=format&fit=crop&w=500&q=80" },
    { id: 4, title: "Italian Leather Loafers", category: "Shoes", price: 149, rating: 4, img: "https://images.unsplash.com/photo-1539185441755-769473a23570?auto=format&fit=crop&w=500&q=80" },
    { id: 5, title: "Slim-Fit Charcoal Suit", category: "Suits", price: 299, rating: 5, img: "https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?auto=format&fit=crop&w=500&q=80" },
    { id: 6, title: "Water-Resistant Trench Coat", category: "Jackets", price: 210, rating: 4, img: "https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=500&q=80" },
    { id: 7, title: "Linen Casual Shirt", category: "Shirts", price: 59, rating: 4, img: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=500&q=80" },
    { id: 8, title: "Chelsea Suede Boots", category: "Shoes", price: 179, rating: 5, img: "https://images.unsplash.com/photo-1638247025967-b4e38f787b76?auto=format&fit=crop&w=500&q=80" }
];

// --- APP STATE CONTAINER ---
let cart = JSON.parse(localStorage.getItem('vanguard_cart')) || [];

// --- DOM ELEMENTS ---
const productsDisplay = document.getElementById('productsDisplay');
const categoryFilter = document.getElementById('categoryFilter');
const sortFilter = document.getElementById('sortFilter');
const priceFilter = document.getElementById('priceFilter');
const priceLabel = document.getElementById('priceLabel');

const cartBtn = document.getElementById('cartBtn');
const cartModal = document.getElementById('cartModal');
const closeCart = document.getElementById('closeCart');
const cartItemsContainer = document.getElementById('cartItemsContainer');
const cartTotalSum = document.getElementById('cartTotalSum');
const cartCountElement = document.getElementById('cart-count');

// --- INITIALIZE APPLICATION ---
document.addEventListener('DOMContentLoaded', () => {
    renderProducts(productsData);
    updateCartUI();
    setupEventListeners();
});

// --- RENDER PRODUCTS GRID ---
function renderProducts(products) {
    productsDisplay.innerHTML = "";
    if(products.length === 0) {
        productsDisplay.innerHTML = `<p class="no-results">No premium assets match your criteria.</p>`;
        return;
    }
    
    products.forEach(product => {
        let stars = '<i class="fas fa-star"></i>'.repeat(product.rating);
        const card = document.createElement('div');
        card.classList.add('product-card');
        card.innerHTML = `
            <div class="product-img-holder">
                <img src="${product.img}" alt="${product.title}">
            </div>
            <div class="product-details">
                <span class="product-category">${product.category}</span>
                <h3 class="product-title">${product.title}</h3>
                <div class="product-rating">${stars}</div>
                <span class="product-price">$${product.price}</span>
                <button class="add-cart-btn" onclick="addToCart(${product.id})">Add To Bag</button>
            </div>
        `;
        productsDisplay.appendChild(card);
    });
}

// --- FILTER & SORT ENGINE ---
function processFilters() {
    let selectedCat = categoryFilter.value;
    let selectedSort = sortFilter.value;
    let maxPrice = parseInt(priceFilter.value);
    
    priceLabel.innerText = `Max Price: $${maxPrice}`;

    // Apply Filters
    let filtered = productsData.filter(product => {
        let matchCat = (selectedCat === 'all' || product.category === selectedCat);
        let matchPrice = product.price <= maxPrice;
        return matchCat && matchPrice;
    });

    // Apply Sorting Rules
    if(selectedSort === 'low-high') {
        filtered.sort((a, b) => a.price - b.price);
    } else if(selectedSort === 'high-low') {
        filtered.sort((a, b) => b.price - a.price);
    }

    renderProducts(filtered);
}

// --- QUICK CATEGORY NAVIGATION SHORTCUT ---
function setCategoryFilter(categoryName) {
    categoryFilter.value = categoryName;
    processFilters();
    document.getElementById('shop').scrollIntoView({ behavior: 'smooth' });
}

// --- SHOPPING CART LOGIC ---
function addToCart(id) {
    const targetItem = productsData.find(p => p.id === id);
    const existingInCart = cart.find(item => item.id === id);

    if (existingInCart) {
        existingInCart.quantity += 1;
    } else {
        cart.push({ ...targetItem, quantity: 1 });
    }

    syncAndSaveCart();
}

function changeQuantity(id, element) {
    let value = parseInt(element.value);
    if (value < 1 || isNaN(value)) value = 1;
    
    const cartItem = cart.find(item => item.id === id);
    if(cartItem) {
        cartItem.quantity = value;
    }
    syncAndSaveCart();
}

function removeCartItem(id) {
    cart = cart.filter(item => item.id !== id);
    syncAndSaveCart();
}

function syncAndSaveCart() {
    localStorage.setItem('vanguard_cart', JSON.stringify(cart));
    updateCartUI();
}

function updateCartUI() {
    // Refresh Icon indicators
    let totalItems = cart.reduce((acc, current) => acc + current.quantity, 0);
    cartCountElement.innerText = totalItems;

    // Refresh Modal Body layout contents
    cartItemsContainer.innerHTML = "";
    let overallCost = 0;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `<p style="text-align:center; color:var(--text-light); margin-top:20px;">Your shopping bag is empty.</p>`;
    } else {
        cart.forEach(item => {
            overallCost += (item.price * item.quantity);
            const cartRow = document.createElement('div');
            cartRow.classList.add('cart-item');
            cartRow.innerHTML = `
                <img src="${item.img}" alt="${item.title}">
                <div class="cart-item-details">
                    <div class="cart-item-title">${item.title}</div>
                    <div class="cart-item-price">$${item.price}</div>
                    <div class="cart-item-qty">
                        <input type="number" min="1" value="${item.quantity}" onchange="changeQuantity(${item.id}, this)">
                    </div>
                </div>
                <button class="remove-item-btn" onclick="removeCartItem(${item.id})"><i class="fas fa-trash-alt"></i></button>
            `;
            cartItemsContainer.appendChild(cartRow);
        });
    }
    cartTotalSum.innerText = `$${overallCost.toLocaleString()}`;
}

// --- INTERACTION EVENT LISTENERS SETUP ---
function setupEventListeners() {
    categoryFilter.addEventListener('change', processFilters);
    sortFilter.addEventListener('change', processFilters);
    priceFilter.addEventListener('input', processFilters);

    // Modal Visibility Triggers
    cartBtn.addEventListener('click', () => cartModal.classList.add('active'));
    closeCart.addEventListener('click', () => cartModal.classList.remove('active'));
    
    // Dim-Dismiss when clicking off-workspace boundaries
    cartModal.addEventListener('click', (e) => {
        if(e.target === cartModal) cartModal.classList.remove('active');
    });
}