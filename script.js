class StoneAPI {
    constructor() {
        this.baseUrl = 'https://jsonplaceholder.typicode.com/posts';
    }

    async fetchStonesWithLoading(loaderSelector) {
        const loader = document.querySelector(loaderSelector);
        if (loader) loader.style.display = 'block';

        try {
            const response = await fetch(`${this.baseUrl}?_limit=6`);
            if (!response.ok) throw new Error('Failed to fetch stones');
            
            const data = await response.json();
            
            return data.map((item, index) => ({
                id: index + 1,
                name: this.getStoneName(index + 1),
                price: (index + 1) * 15 + 20,
                img: `img/img${[6, 7, 8, 10, 5, 3][index]}.jpeg`
            }));
        } catch (error) {
            console.error(error);
            throw error;
        } finally {
            if (loader) loader.style.display = 'none';
        }
    }

    getStoneName(id) {
        const names = {
            1: "Stone of Power",
            2: "Stone of Wisdom",
            3: "Stone of the Soul",
            4: "Stones of Light",
            5: "Stones of Intuition",
            6: "Stone of Clarity"
        };
        return names[id] || "Mystic Stone";
    }
}

class Cart {
    constructor() {
        this.storageKey = 'stonecraft_cart';
        this.items = JSON.parse(localStorage.getItem(this.storageKey)) || [];
    }

    addItem(product) {
        const existingItem = this.items.find(item => item.id === product.id);
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.items.push({ ...product, quantity: 1 });
        }
        this.save();
    }

    getItems() {
        return this.items;
    }

    updateQuantity(id, amount) {
        const item = this.items.find(item => item.id === id);
        if (item) {
            item.quantity += amount;
            if (item.quantity <= 0) {
                this.removeItem(id);
            } else {
                this.save();
            }
        }
    }

    removeItem(id) {
        this.items = this.items.filter(item => item.id !== id);
        this.save();
    }

    clear() {
        this.items = [];
        this.save();
    }

    save() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.items));
    }

    getTotalPrice() {
        return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
    }
}

class UIManager {
    static renderProducts(products, containerSelector) {
        const container = document.querySelector(containerSelector);
        if (!container) return;

        container.innerHTML = products.map(product => `
            <div class="Stones" style="border: 1px solid #eee; padding: 15px; border-radius: 12px; background: #fff;">
                <div class="img-box">
                    <img src="${product.img}" alt="${product.name}">
                </div>
                <p>${product.name}</p>
                <span class="product-price" style="font-weight: bold; color: #8d7b68;">$${product.price}</span>
                <button type="button" class="btn add-to-cart" data-id="${product.id}" data-name="${product.name}" data-price="${product.price}">
                    <i class="fa-solid fa-cart-plus"></i> Add to cart
                </button>
            </div>
        `).join('');
    }

    static injectCartModal(cart) {
        if (document.getElementById('cart-modal')) return;

        const modalHtml = `
            <div id="cart-modal" style="position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.6); display:none; justify-content:center; align-items:center; z-index:10000;">
                <div style="background:#fff; padding:30px; border-radius:15px; width:90%; max-width:500px; max-height:80vh; overflow-y:auto; position:relative;">
                    <span id="close-modal" style="position:absolute; top:15px; right:20px; font-size:24px; cursor:pointer; font-weight:bold;">&times;</span>
                    <h2 style="margin-bottom:20px; font-family:'myfont2';">Your Cart</h2>
                    <div id="cart-items-container"></div>
                    <div style="margin-top:20px; border-top:2px solid #eee; padding-top:15px; display:flex; justify-content:space-between; font-weight:bold;">
                        <span>Total:</span>
                        <span id="cart-total-price">$0</span>
                    </div>
                    <button id="checkout-btn" class="btn" style="width:100%; margin-top:20px; background:#222;">Checkout</button>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHtml);

        document.getElementById('close-modal').addEventListener('click', () => {
            document.getElementById('cart-modal').style.display = 'none';
        });
        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') document.getElementById('cart-modal').style.display = 'none';
        });
    }

    static updateModalContent(cart) {
        const container = document.getElementById('cart-items-container');
        const totalSpan = document.getElementById('cart-total-price');
        if (!container) return;

        const items = cart.getItems();
        if (items.length === 0) {
            container.innerHTML = `<p style="color:#777; text-align:center;">Your cart is empty.</p>`;
            totalSpan.textContent = `$0`;
            return;
        }

        container.innerHTML = items.map(item => `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:15px; padding-bottom:10px; border-bottom:1px solid #f5f5f5;">
                <div style="flex:2;">
                    <h4 style="margin:0; font-size:16px;">${item.name}</h4>
                    <small style="color:#777;">$${item.price} x ${item.quantity}</small>
                </div>
                <div style="flex:1; display:flex; gap:8px; align-items:center;">
                    <button class="qty-btn minus" data-id="${item.id}" style="padding:2px 8px; cursor:pointer;">-</button>
                    <span>${item.quantity}</span>
                    <button class="qty-btn plus" data-id="${item.id}" style="padding:2px 8px; cursor:pointer;">+</button>
                </div>
                <button class="remove-cart-item" data-id="${item.id}" style="background:none; border:none; color:#d64541; cursor:pointer; margin-left:10px;">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>
        `).join('');

        totalSpan.textContent = `$${cart.getTotalPrice()}`;
    }

    static showNotification(message, type = 'success') {
        const oldNotif = document.querySelector('.custom-notification');
        if (oldNotif) oldNotif.remove();

        const notif = document.createElement('div');
        notif.className = `custom-notification notification visible ${type}`;
        notif.style.position = 'fixed';
        notif.style.bottom = '20px';
        notif.style.right = '20px';
        notif.style.padding = '15px 25px';
        notif.style.borderRadius = '8px';
        notif.style.color = '#fff';
        notif.style.zIndex = '10001';
        notif.style.backgroundColor = type === 'success' ? '#26a65b' : '#d64541';
        notif.textContent = message;

        document.body.appendChild(notif);

        setTimeout(() => {
            notif.classList.remove('visible');
            setTimeout(() => notif.remove(), 300);
        }, 3000);
    }

    static handleFormValidation(formElement) {
        if (!formElement) return;

        formElement.addEventListener('submit', (e) => {
            e.preventDefault();
            const inputs = formElement.querySelectorAll('input[required], textarea[required]');
            let isValid = true;

            inputs.forEach(input => {
                if (!input.value.trim()) {
                    isValid = false;
                    input.style.borderColor = '#d64541';
                } else {
                    input.style.borderColor = '#eee';
                }
            });

            if (!isValid) {
                this.showNotification('Please fill out all required fields!', 'error');
            } else {
                this.showNotification('Message sent successfully!', 'success');
                formElement.reset();
            }
        });
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    const api = new StoneAPI();
    const cart = new Cart();

    const menu = document.querySelector('.menu');
    if (menu && !document.getElementById('nav-cart-trigger')) {
        const cartLi = document.createElement('li');
        cartLi.innerHTML = `<a href="#" id="nav-cart-trigger"><i class="fa-solid fa-cart-shopping"></i> Cart</a>`;
        menu.appendChild(cartLi);
    }

    UIManager.injectCartModal(cart);

    const navCartTriggerEl = document.getElementById('nav-cart-trigger');
    if (navCartTriggerEl) {
        navCartTriggerEl.addEventListener('click', (e) => {
            e.preventDefault();
            UIManager.updateModalContent(cart);
            const modal = document.getElementById('cart-modal');
            if (modal) modal.style.display = 'flex';
        });
    }

    const productsContainer = document.querySelector('.products');
    if (productsContainer) {
        const staticProducts = productsContainer.querySelectorAll('.Stones');
        if (staticProducts && staticProducts.length > 0) {
            staticProducts.forEach((prodEl, idx) => {
                const btn = prodEl.querySelector('.add-to-cart');
                let priceEl = prodEl.querySelector('.product-price') || prodEl.querySelector('span');
                if (btn) {
                    if (!btn.getAttribute('data-id')) btn.setAttribute('data-id', String(idx + 1));
                    if (!btn.getAttribute('data-name')) {
                        const nameEl = prodEl.querySelector('p');
                        const nameText = nameEl && nameEl.textContent ? nameEl.textContent.trim() : `Product ${idx+1}`;
                        btn.setAttribute('data-name', nameText);
                    }
                    if (!btn.getAttribute('data-price')) {
                        const priceVal = priceEl ? parseFloat(priceEl.textContent.replace(/[^0-9.]/g, '')) || (25 + idx*10) : (25 + idx*10);
                        btn.setAttribute('data-price', String(priceVal));
                    }
                }

                if (!priceEl) {
                    const inferredPrice = 25 + idx * 10;
                    const span = document.createElement('span');
                    span.className = 'product-price';
                    span.style.fontWeight = 'bold';
                    span.style.color = '#8d7b68';
                    span.textContent = `$${inferredPrice}`;
                    const refNode = btn || prodEl.querySelector('p')?.nextSibling || null;
                    prodEl.insertBefore(span, refNode);
                }
            });
        } else {
            productsContainer.innerHTML = `<div id="api-loader" style="grid-column: 1/-1; text-align:center; padding:40px; font-size:1.2rem; color:#8d7b68;"><i class="fa-solid fa-spinner fa-spin"></i> Loading Stones...</div>`;
            try {
                const stones = await api.fetchStonesWithLoading('#api-loader');
                UIManager.renderProducts(stones, '.products');
            } catch (err) {
                productsContainer.innerHTML = `<p style="grid-column: 1/-1; color:#d64541; text-align:center;">Error loading products. Please try again later.</p>`;
                UIManager.showNotification('Failed to load data!!', 'error');
            }
        }
    }

    document.body.addEventListener('click', (e) => {
        const target = e.target;

        if (target && target.classList && target.classList.contains('add-to-cart')) {
            const id = parseInt(target.getAttribute('data-id'));
            const name = target.getAttribute('data-name') || "Handmade Stone";
            const price = parseFloat(target.getAttribute('data-price')) || 25;

            cart.addItem({ id, name, price });
            UIManager.showNotification(`${name} Added to cart!`, 'success');
                try {
                    target.classList.add('just-added');
                    setTimeout(() => target.classList.remove('just-added'), 900);
                } catch (err) {
                }
        }

        if (target && target.classList && target.classList.contains('qty-btn') && target.classList.contains('plus')) {
            const id = parseInt(target.getAttribute('data-id'));
            cart.updateQuantity(id, 1);
            UIManager.updateModalContent(cart);
            return;
        }

        if (target && target.classList && target.classList.contains('qty-btn') && target.classList.contains('minus')) {
            const id = parseInt(target.getAttribute('data-id'));
            cart.updateQuantity(id, -1);
            UIManager.updateModalContent(cart);
            return;
        }

        const removeBtn = (typeof target.closest === 'function') ? target.closest('.remove-cart-item') : null;
        if (removeBtn) {
            const id = parseInt(removeBtn.getAttribute('data-id'));
            cart.removeItem(id);
            UIManager.updateModalContent(cart);
            UIManager.showNotification('Item removed from cart.', 'error');
            return;
        }

        if (target && target.id === 'checkout-btn') {
            if (cart.getItems().length === 0) return;
            cart.clear();
            UIManager.updateModalContent(cart);
            const modal = document.getElementById('cart-modal');
            if (modal) modal.style.display = 'none';
            UIManager.showNotification('Order received! Thank you for your trust.', 'success');
            return;
        }
    });

    const contactForm = document.querySelector('.contact-form form');
    if (contactForm) {
        UIManager.handleFormValidation(contactForm);
    }
});

document.addEventListener('DOMContentLoaded', () => {
    if (localStorage.getItem('stonecraft_session') === 'active') {
        window.location.href = 'index.html';
        return;
    }

    document.addEventListener("DOMContentLoaded", () => {
    const currentUrl = window.location.pathname.split("/").pop();
    const menuLinks = document.querySelectorAll(".menu a");

    menuLinks.forEach(link => {
        if (link.getAttribute("href") === currentUrl) {
            link.classList.add("active");
        }
    });

    const contactForm = document.querySelector(".contact-form form");

    if (contactForm) {
        contactForm.addEventListener("submit", (e) => {
            e.preventDefault();

            const nameInput = contactForm.querySelector('input[type="text"]');
            const emailInput = contactForm.querySelector('input[type="email"]');
            const messageInput = contactForm.querySelector('textarea');
            const submitBtn = contactForm.querySelector('.btn');

            if (!nameInput.value.trim() || !emailInput.value.trim() || !messageInput.value.trim()) {
                alert("Please fill out all fields before sending.");
                return;
            }

            const originalBtnText = submitBtn.textContent;
            submitBtn.textContent = "Sending...";
            submitBtn.disabled = true;

            setTimeout(() => {
                alert(`Thank you, ${nameInput.value.trim()}! Your message has been sent successfully.`);
                contactForm.reset();
                submitBtn.textContent = originalBtnText;
                submitBtn.disabled = false;
            }, 1500);
        });
    }
});

    const loginForm = document.getElementById('login-form');
    const errorMsg = document.getElementById('login-error');

    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const usernameInput = document.getElementById('username');
            const passwordInput = document.getElementById('password');

            const username = usernameInput.value.trim();
            const password = passwordInput.value.trim();

            if (username === 'admin' && password === '12345') {
                localStorage.setItem('stonecraft_session', 'active');
                localStorage.setItem('stonecraft_user', username);
                window.location.href = 'index.html';
            } else {
                errorMsg.style.display = 'block';
                usernameInput.style.borderColor = '#d64541';
                passwordInput.style.borderColor = '#d64541';
            }
        });
    }
});