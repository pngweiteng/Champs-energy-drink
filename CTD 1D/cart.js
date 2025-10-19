// Shopping Cart Functionality
let cart = JSON.parse(localStorage.getItem('champsCart')) || {};
let quantities = JSON.parse(localStorage.getItem('champsQuantities')) || {};

// Initialize cart on page load
document.addEventListener('DOMContentLoaded', function() {
    updateCartDisplay();
    updateQuantityDisplays();
});

// Update quantity for a specific product
function updateQuantity(productId, change) {
    if (!quantities[productId]) {
        quantities[productId] = 0;
    }
    
    quantities[productId] = Math.max(0, quantities[productId] + change);
    
    // Update the quantity display
    document.getElementById(productId + '-qty').textContent = quantities[productId];
    
    // Save to localStorage
    localStorage.setItem('champsQuantities', JSON.stringify(quantities));
}

// Add item to cart
function addToCart(productId, productName, price) {
    const quantity = quantities[productId] || 0;
    
    if (quantity > 0) {
        if (cart[productId]) {
            cart[productId].quantity += quantity;
        } else {
            cart[productId] = {
                name: productName,
                price: price,
                quantity: quantity
            };
        }
        
        // Reset quantity to 0 after adding to cart
        quantities[productId] = 0;
        document.getElementById(productId + '-qty').textContent = '0';
        
        // Save to localStorage
        localStorage.setItem('champsCart', JSON.stringify(cart));
        localStorage.setItem('champsQuantities', JSON.stringify(quantities));
        
        // Update cart display
        updateCartDisplay();
        
        // Show success message
        showMessage(`${quantity} x ${productName} added to cart!`, 'success');
    } else {
        showMessage('Please select a quantity first!', 'error');
    }
}

// Update cart display
function updateCartDisplay() {
    const cartCount = document.getElementById('cart-count');
    const cartItems = document.getElementById('cart-items');
    
    let totalItems = 0;
    let subtotal = 0;
    
    // Update cart count in navigation
    for (let productId in cart) {
        totalItems += cart[productId].quantity;
    }
    cartCount.textContent = totalItems;
    
    // Update cart items display
    cartItems.innerHTML = '';
    
    if (Object.keys(cart).length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
    } else {
        for (let productId in cart) {
            const item = cart[productId];
            const itemTotal = item.price * item.quantity;
            subtotal += itemTotal;
            
            const cartItem = document.createElement('div');
            cartItem.className = 'cart-item';
            cartItem.innerHTML = `
                <div class="cart-item-info">
                    <span class="cart-item-name">${item.name}</span>
                    <span class="cart-item-price">$${item.price.toFixed(2)} each</span>
                </div>
                <div class="cart-item-controls">
                    <button class="cart-quantity-btn" onclick="updateCartQuantity('${productId}', -1)">-</button>
                    <span class="cart-item-quantity">${item.quantity}</span>
                    <button class="cart-quantity-btn" onclick="updateCartQuantity('${productId}', 1)">+</button>
                    <button class="remove-item-btn" onclick="removeFromCart('${productId}')">×</button>
                </div>
                <div class="cart-item-total">$${itemTotal.toFixed(2)}</div>
            `;
            cartItems.appendChild(cartItem);
        }
    }
    
    // Update subtotal
    document.getElementById('subtotal').textContent = subtotal.toFixed(2);
    
    // Check if all 5 flavors are in cart for multipack discount
    const allFlavors = ['oreno', 'merlion', 'teh', 'skyline', 'larca'];
    const hasAllFlavors = allFlavors.every(flavor => cart[flavor] && cart[flavor].quantity > 0);
    
    const multipackCheckbox = document.getElementById('multipack-discount');
    if (multipackCheckbox) {
        multipackCheckbox.disabled = !hasAllFlavors;
        if (!hasAllFlavors && multipackCheckbox.checked) {
            multipackCheckbox.checked = false;
        }
    }
    
    // Apply discounts
    applyDiscounts();
}

// Update quantity displays on page load
function updateQuantityDisplays() {
    for (let productId in quantities) {
        const qtyElement = document.getElementById(productId + '-qty');
        if (qtyElement) {
            qtyElement.textContent = quantities[productId];
        }
    }
}

// Update cart quantity
function updateCartQuantity(productId, change) {
    if (cart[productId]) {
        cart[productId].quantity = Math.max(0, cart[productId].quantity + change);
        
        if (cart[productId].quantity === 0) {
            delete cart[productId];
        }
        
        localStorage.setItem('champsCart', JSON.stringify(cart));
        updateCartDisplay();
    }
}

// Remove item from cart
function removeFromCart(productId) {
    delete cart[productId];
    localStorage.setItem('champsCart', JSON.stringify(cart));
    updateCartDisplay();
    showMessage('Item removed from cart', 'info');
}

// Apply discounts function
function applyDiscounts() {
    const subtotal = parseFloat(document.getElementById('subtotal').textContent);
    const studentDiscount = document.getElementById('student-discount').checked;
    const multipackDiscount = document.getElementById('multipack-discount').checked;
    
    let totalDiscount = 0;
    let finalTotal = subtotal;
    
    // Student discount (10%)
    if (studentDiscount) {
        const studentDiscountAmount = subtotal * 0.10;
        totalDiscount += studentDiscountAmount;
        document.getElementById('student-discount-amount').textContent = studentDiscountAmount.toFixed(2);
        document.getElementById('student-discount-line').style.display = 'flex';
    } else {
        document.getElementById('student-discount-line').style.display = 'none';
    }
    
    // Multipack discount (15% - only if all 5 flavors are in cart)
    if (multipackDiscount) {
        const multipackDiscountAmount = subtotal * 0.15;
        totalDiscount += multipackDiscountAmount;
        document.getElementById('multipack-discount-amount').textContent = multipackDiscountAmount.toFixed(2);
        document.getElementById('multipack-discount-line').style.display = 'flex';
    } else {
        document.getElementById('multipack-discount-line').style.display = 'none';
    }
    
    // Calculate final total
    finalTotal = subtotal - totalDiscount;
    document.getElementById('cart-total').textContent = finalTotal.toFixed(2);
}

// Checkout function
function checkout() {
    if (Object.keys(cart).length === 0) {
        showMessage('Your cart is empty!', 'error');
        return;
    }
    
    // Get final total with discounts
    const finalTotal = parseFloat(document.getElementById('cart-total').textContent);
    const studentDiscount = document.getElementById('student-discount').checked;
    const multipackDiscount = document.getElementById('multipack-discount').checked;
    
    // Build confirmation message
    let message = `Thank you for your order! `;
    
    if (studentDiscount || multipackDiscount) {
        message += `You saved with our special offers! `;
    }
    
    message += `Total: $${finalTotal.toFixed(2)}. Your CHAMPS Energy drinks will be delivered soon!`;
    
    showMessage(message, 'success');
    
    // Clear cart
    cart = {};
    quantities = {};
    localStorage.removeItem('champsCart');
    localStorage.removeItem('champsQuantities');
    updateCartDisplay();
    updateQuantityDisplays();
    
    // Reset discount checkboxes
    document.getElementById('student-discount').checked = false;
    document.getElementById('multipack-discount').checked = false;
}

// Show message function
function showMessage(text, type) {
    // Remove existing message
    const existingMessage = document.querySelector('.message');
    if (existingMessage) {
        existingMessage.remove();
    }
    
    // Create new message
    const message = document.createElement('div');
    message.className = `message message-${type}`;
    message.textContent = text;
    
    // Add to page
    document.body.appendChild(message);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        if (message.parentNode) {
            message.remove();
        }
    }, 3000);
}

// Update cart count on all pages
function updateCartCount() {
    const cartCount = document.getElementById('cart-count');
    if (cartCount) {
        let totalItems = 0;
        for (let productId in cart) {
            totalItems += cart[productId].quantity;
        }
        cartCount.textContent = totalItems;
    }
}

// Initialize cart count on all pages
document.addEventListener('DOMContentLoaded', function() {
    updateCartCount();
});
