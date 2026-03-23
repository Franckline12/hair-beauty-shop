// Base de données des produits
const products = [
    {
        id: 1,
        name: "Shampoing Hydratant",
        category: "shampooing",
        price: 12.99,
        image: "images/shampoing1.png",
        description: "Shampoing hydratant pour cheveux secs, enrichi en aloé vera.",
        rating: 4.5
    },
    {
        id: 2,
        name: "Shampoing Réparateur",
        category: "shampooing",
        price: 14.99,
        image: "images/shampoing2.png",
        description: "Réparation intense pour cheveux abîmés, à la kératine.",
        rating: 4.2
    },
    {
        id: 3,
        name: "Huile de Ricin",
        category: "huile",
        price: 9.99,
        image: "images/huile1.png",
        description: "Huile 100% naturelle pour favoriser la pousse.",
        rating: 4.8
    },
    {
        id: 4,
        name: "Crème Coiffante",
        category: "creme",
        price: 11.99,
        image: "images/creme1.png",
        description: "Fixation souple et brillance naturelle.",
        rating: 4.0
    }
];

// Panier
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Sauvegarder le panier
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
}

// Mettre à jour le compteur du panier
function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const cartCountElements = document.querySelectorAll('#cartCount');
    cartCountElements.forEach(el => {
        el.textContent = totalItems;
    });
}

// Générer les étoiles
function generateStars(rating) {
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 >= 0.5 ? 1 : 0;
    let stars = '';
    
    for (let i = 0; i < fullStars; i++) {
        stars += '<i class="fas fa-star"></i>';
    }
    if (halfStar) {
        stars += '<i class="fas fa-star-half-alt"></i>';
    }
    const emptyStars = 5 - fullStars - halfStar;
    for (let i = 0; i < emptyStars; i++) {
        stars += '<i class="far fa-star"></i>';
    }
    return stars;
}

// Afficher les produits
function displayProducts(productsToDisplay) {
    const grid = document.getElementById('productsGrid');
    if (!grid) return;
    
    if (productsToDisplay.length === 0) {
        grid.innerHTML = '<div style="text-align: center; padding: 3rem;"><p>Aucun produit trouvé.</p></div>';
        return;
    }
    
    grid.innerHTML = productsToDisplay.map(product => `
        <div class="product-card">
            <a href="detail.html?id=${product.id}" style="text-decoration: none; color: inherit;">
                <img src="${product.image}" alt="${product.name}" style="width: 100%; height: 250px; object-fit: cover;">
                <div class="product-info">
                    <h3>${product.name}</h3>
                    <div class="rating">
                        ${generateStars(product.rating)}
                    </div>
                    <div class="price">${product.price.toFixed(2)} €</div>
                </div>
            </a>
            <button class="btn-add" onclick="addToCart(${product.id})">
                <i class="fas fa-shopping-cart"></i> Ajouter au panier
            </button>
        </div>
    `).join('');
}

// Ajouter au panier
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const existingItem = cart.find(item => item.id === productId);
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: 1,
            image: product.image
        });
    }
    
    saveCart();
    alert(`${product.name} ajouté au panier !`);
}

// Filtrer les produits
function filterProducts(category) {
    if (category === 'all') {
        displayProducts(products);
    } else {
        const filtered = products.filter(p => p.category === category);
        displayProducts(filtered);
    }
}

// Rechercher des produits
function searchProducts(query) {
    if (query.trim() === '') {
        displayProducts(products);
    } else {
        const filtered = products.filter(p => 
            p.name.toLowerCase().includes(query.toLowerCase())
        );
        displayProducts(filtered);
    }
}

// Afficher le panier
function displayCartModal() {
    const cartItemsDiv = document.getElementById('cartItems');
    const cartTotalSpan = document.getElementById('cartTotal');
    
    if (!cartItemsDiv) return;
    
    if (cart.length === 0) {
        cartItemsDiv.innerHTML = '<p style="text-align: center; padding: 2rem;">Votre panier est vide.</p>';
        cartTotalSpan.textContent = '0.00 €';
        return;
    }
    
    cartItemsDiv.innerHTML = cart.map((item, index) => `
        <div class="cart-item">
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <p>${item.price.toFixed(2)} € x ${item.quantity}</p>
                <small>Total: ${(item.price * item.quantity).toFixed(2)} €</small>
            </div>
            <div class="cart-item-actions">
                <button onclick="updateQuantity(${index}, -1)">-</button>
                <span>${item.quantity}</span>
                <button onclick="updateQuantity(${index}, 1)">+</button>
                <button onclick="removeFromCart(${index})" style="color: red; background: none; border: none; font-size: 1.2rem; cursor: pointer;">🗑️</button>
            </div>
        </div>
    `).join('');
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotalSpan.textContent = total.toFixed(2) + ' €';
}

// Mettre à jour la quantité
function updateQuantity(index, change) {
    const newQuantity = cart[index].quantity + change;
    if (newQuantity <= 0) {
        cart.splice(index, 1);
    } else {
        cart[index].quantity = newQuantity;
    }
    saveCart();
    displayCartModal();
}

// Supprimer du panier
function removeFromCart(index) {
    cart.splice(index, 1);
    saveCart();
    displayCartModal();
}

// Vider le panier
function clearCart() {
    if (confirm('Voulez-vous vraiment vider votre panier ?')) {
        cart = [];
        saveCart();
        displayCartModal();
    }
}

// Passer la commande
function checkout() {
    if (cart.length === 0) {
        alert('Votre panier est vide. Ajoutez des produits avant de passer commande.');
    } else {
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        alert(`Merci pour votre commande !\nTotal : ${total.toFixed(2)} €\n\nVotre commande a bien été enregistrée.`);
        cart = [];
        saveCart();
        displayCartModal();
        const modal = document.getElementById('cartModal');
        if (modal) {
            modal.style.display = 'none';
        }
    }
}

// Initialiser le modal
function initModal() {
    const modal = document.getElementById('cartModal');
    const cartIcon = document.querySelector('.cart-icon');
    const closeBtn = document.querySelector('.close');
    const clearBtn = document.getElementById('clearCartBtn');
    const checkoutBtn = document.getElementById('checkoutBtn');
    
    if (!modal) return;
    
    if (cartIcon) {
        cartIcon.addEventListener('click', () => {
            displayCartModal();
            modal.style.display = 'block';
        });
    }
    
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            modal.style.display = 'none';
        });
    }
    
    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });
    
    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            clearCart();
        });
    }
    
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            checkout();
        });
    }
}

// Initialisation au chargement de la page
document.addEventListener('DOMContentLoaded', () => {
    displayProducts(products);
    updateCartCount();
    initModal();
    
    // Filtres
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            filterProducts(btn.dataset.category);
        });
    });
    
    // Recherche
    const searchBtn = document.getElementById('searchBtn');
    const searchInput = document.getElementById('searchInput');
    
    if (searchBtn && searchInput) {
        searchBtn.addEventListener('click', () => {
            searchProducts(searchInput.value);
        });
        searchInput.addEventListener('keyup', (e) => {
            if (e.key === 'Enter') {
                searchProducts(searchInput.value);
            }
        });
    }
});