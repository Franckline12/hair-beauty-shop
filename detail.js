// Base de données des produits
const products = [
    {
        id: 1,
        name: "Shampoing Hydratant",
        category: "shampooing",
        price: 12.99,
        image: "images/shampoing1.png",
        description: "Shampoing hydratant pour cheveux secs, enrichi en aloé vera. Idéal pour une hydratation en profondeur sans alourdir les cheveux. Formulé avec des ingrédients naturels pour nourrir et protéger votre chevelure.",
        rating: 4.5
    },
    {
        id: 2,
        name: "Shampoing Réparateur",
        category: "shampooing",
        price: 14.99,
        image: "images/shampoing2.png",
        description: "Réparation intense pour cheveux abîmés, à la kératine. Restaure la fibre capillaire et prévient la casse. Idéal pour les cheveux colorés ou traités chimiquement.",
        rating: 4.2
    },
    {
        id: 3,
        name: "Huile de Ricin",
        category: "huile",
        price: 9.99,
        image: "images/huile1.png",
        description: "Huile 100% naturelle pour favoriser la pousse et épaissir les cheveux. Riche en acides gras essentiels et en vitamine E. Parfaite pour les soins des cils et sourcils également.",
        rating: 4.8
    },
    {
        id: 4,
        name: "Crème Coiffante",
        category: "creme",
        price: 11.99,
        image: "images/creme1.png",
        description: "Fixation souple et brillance naturelle. Sans effet carton, discipline les frisottis et facilite le coiffage. Texture légère qui n'alourdit pas les cheveux.",
        rating: 4.0
    }
];

// Panier
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let currentProduct = null;
let currentQuantity = 1;
let userRating = 0;

// Sauvegarder le panier
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
}

// Mettre à jour le compteur
function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const cartCountElements = document.querySelectorAll('#cartCount');
    cartCountElements.forEach(el => {
        el.textContent = totalItems;
    });
}

// Récupérer l'ID du produit depuis l'URL
function getProductIdFromUrl() {
    const params = new URLSearchParams(window.location.search);
    return parseInt(params.get('id'));
}

// Générer les étoiles pour la notation
function generateStarInputs() {
    let starsHtml = '';
    for (let i = 1; i <= 5; i++) {
        starsHtml += `<i class="far fa-star star" data-value="${i}"></i>`;
    }
    return starsHtml;
}

// Afficher le produit
function displayProductDetail() {
    const productId = getProductIdFromUrl();
    currentProduct = products.find(p => p.id === productId);
    
    if (!currentProduct) {
        window.location.href = 'index.html';
        return;
    }
    
    const detailDiv = document.getElementById('productDetail');
    if (!detailDiv) return;
    
    detailDiv.innerHTML = `
        <div class="detail-image">
            <img src="${currentProduct.image}" alt="${currentProduct.name}" style="width: 100%; border-radius: 10px;">
        </div>
        <div class="detail-info">
            <h2>${currentProduct.name}</h2>
            <div class="detail-rating">
                <div class="stars" id="ratingStars">
                    ${generateStarInputs()}
                </div>
                <p style="margin-top: 0.5rem;">Note moyenne : ${currentProduct.rating.toFixed(1)} / 5</p>
            </div>
            <div class="detail-price">${currentProduct.price.toFixed(2)} €</div>
            <p class="detail-description">${currentProduct.description}</p>
            <div class="quantity-selector">
                <button id="decrementQty">-</button>
                <span id="quantity">1</span>
                <button id="incrementQty">+</button>
            </div>
            <button id="addToCartDetailBtn" class="btn-add">
                <i class="fas fa-shopping-cart"></i> Ajouter au panier
            </button>
        </div>
    `;
    
    // Gestion de la quantité
    const decrementBtn = document.getElementById('decrementQty');
    const incrementBtn = document.getElementById('incrementQty');
    const quantitySpan = document.getElementById('quantity');
    
    if (decrementBtn && incrementBtn && quantitySpan) {
        decrementBtn.addEventListener('click', () => {
            if (currentQuantity > 1) {
                currentQuantity--;
                quantitySpan.textContent = currentQuantity;
            }
        });
        
        incrementBtn.addEventListener('click', () => {
            currentQuantity++;
            quantitySpan.textContent = currentQuantity;
        });
    }
    
    // Ajout au panier
    const addBtn = document.getElementById('addToCartDetailBtn');
    if (addBtn) {
        addBtn.addEventListener('click', () => {
            addToCart(currentProduct.id, currentQuantity);
        });
    }
    
    // Initialiser les étoiles
    initRatingStars();
    
    // Charger la note sauvegardée
    const savedRating = localStorage.getItem(`rating_${currentProduct.id}`);
    if (savedRating) {
        userRating = parseInt(savedRating);
        updateStarDisplay();
    }
}

// Initialiser les étoiles
function initRatingStars() {
    const stars = document.querySelectorAll('.star');
    stars.forEach(star => {
        star.addEventListener('click', () => {
            const value = parseInt(star.dataset.value);
            userRating = value;
            localStorage.setItem(`rating_${currentProduct.id}`, userRating);
            updateStarDisplay();
            alert(`Merci d'avoir noté ${currentProduct.name} avec ${userRating} étoile(s) !`);
        });
        
        star.addEventListener('mouseenter', () => {
            const value = parseInt(star.dataset.value);
            previewStars(value);
        });
        
        star.addEventListener('mouseleave', () => {
            updateStarDisplay();
        });
    });
}

// Aperçu des étoiles
function previewStars(value) {
    const stars = document.querySelectorAll('.star');
    stars.forEach((star, index) => {
        if (index < value) {
            star.className = 'fas fa-star star';
        } else {
            star.className = 'far fa-star star';
        }
    });
}

// Mettre à jour l'affichage des étoiles
function updateStarDisplay() {
    const stars = document.querySelectorAll('.star');
    stars.forEach((star, index) => {
        if (index < userRating) {
            star.className = 'fas fa-star star selected';
        } else {
            star.className = 'far fa-star star';
        }
    });
}

// Ajouter au panier
function addToCart(productId, quantity) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const existingItem = cart.find(item => item.id === productId);
    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: quantity,
            image: product.image
        });
    }
    saveCart();
    alert(`${quantity} x ${product.name} ajouté(s) au panier !`);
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

// Initialisation au chargement
document.addEventListener('DOMContentLoaded', () => {
    displayProductDetail();
    updateCartCount();
    initModal();
});