
const API_URL = "http://127.0.0.1:5050/api";

// ======================================
// GET LOGGED-IN USER
// ======================================

function getUser() {
    try {
        return JSON.parse(localStorage.getItem("freshcartUser"));
    } catch {
        return null;
    }
}


// ======================================
// PRODUCT EMOJI
// ======================================

function getProductEmoji(product) {
    const name = product.name.toLowerCase();

    if (name.includes("apple")) return "🍎";
    if (name.includes("milk")) return "🥛";
    if (name.includes("tomato")) return "🍅";
    if (name.includes("rice")) return "🍚";

    return "🛒";
}


// ======================================
// PRODUCT IMAGE
// ======================================

function getProductImage(product) {
    const name = product.name.toLowerCase();

    if (name.includes("apple")) return "images/apple.png";
    if (name.includes("milk")) return "images/milk.png";
    if (name.includes("tomato")) return "images/tomatoes.png";
    if (name.includes("rice")) return "images/rice.png";

    return null;
}


// ======================================
// DISPLAY PRODUCT IMAGE WITH FALLBACK
// ======================================

function getProductVisual(product) {
    const image = getProductImage(product);
    const emoji = getProductEmoji(product);

    if (!image) {
        return `<span class="product-emoji">${emoji}</span>`;
    }

    return `
        <img
            src="${image}"
            alt="${escapeHTML(product.name)}"
            class="product-photo"
            onerror="this.style.display='none'; this.nextElementSibling.style.display='inline';"
        >
        <span class="product-emoji" style="display:none;">
            ${emoji}
        </span>
    `;
}


// ======================================
// ESCAPE HTML
// ======================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}


// ======================================
// UPDATE NAVIGATION
// ======================================

function updateNavigation() {
    const user = getUser();

    const loginLink = document.getElementById("loginLink");
    const registerLink = document.getElementById("registerLink");
    const logoutBtn = document.getElementById("logoutBtn");

    if (loginLink) {
        loginLink.classList.toggle("hidden", !!user);
    }

    if (registerLink) {
        registerLink.classList.toggle("hidden", !!user);
    }

    if (logoutBtn) {
        logoutBtn.classList.toggle("hidden", !user);
    }
}


// ======================================
// LOGOUT
// ======================================

document.addEventListener("click", event => {
    if (event.target.closest("#logoutBtn")) {
        localStorage.removeItem("freshcartUser");
        localStorage.removeItem("freshcartToken");

        window.location.href = "index.html";
    }
});


// ======================================
// USER REGISTRATION
// ======================================

const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async event => {
        event.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        const message = document.getElementById("registerMessage");

        try {
            const response = await fetch(`${API_URL}/auth/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ name, email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Registration failed");
            }

            message.textContent = "Registration successful!";
            message.classList.remove("error-message");

            registerForm.reset();

            setTimeout(() => {
                window.location.href = "login.html";
            }, 1200);

        } catch (error) {
            message.textContent = error.message;
            message.classList.add("error-message");
        }
    });
}


// ======================================
// USER LOGIN
// ======================================

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async event => {
        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        const message = document.getElementById("loginMessage");

        try {
            const response = await fetch(`${API_URL}/auth/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Login failed");
            }

            localStorage.setItem(
                "freshCartUser",
                JSON.stringify(data.user)
            );

            // Keep the existing key used by other pages
            localStorage.removeItem("freshCartUser");
            localStorage.setItem(
                "freshcartUser",
                JSON.stringify(data.user)
            );

            localStorage.setItem("freshcartToken", data.token);

            message.textContent = "Login successful!";
            message.classList.remove("error-message");

            setTimeout(() => {
                window.location.href = "index.html";
            }, 800);

        } catch (error) {
            message.textContent = error.message;
            message.classList.add("error-message");
        }
    });
}


// ======================================
// LOAD PRODUCTS
// ======================================

async function loadProducts() {
    const productList = document.getElementById("productList");

    if (!productList) return;

    try {
        const response = await fetch(`${API_URL}/products`);

        if (!response.ok) {
            throw new Error("Unable to load products");
        }

        const products = await response.json();

        if (!products.length) {
            productList.innerHTML = "<p>No products available yet.</p>";
            return;
        }

        productList.innerHTML = products.map(product => `
            <div class="product-card">

                <div class="product-image">
                    ${getProductVisual(product)}
                </div>

                <h3>${escapeHTML(product.name)}</h3>

                <p class="product-description">
                    ${escapeHTML(product.description)}
                </p>

                <p class="product-price">
                    ₹${product.price}
                </p>

                <p class="stock-text">
                    Available stock: ${product.stock}
                </p>

                <button
                    class="btn add-cart-btn"
                    data-id="${escapeHTML(product._id)}"
                    ${product.stock < 1 ? "disabled" : ""}
                >
                    ${product.stock < 1 ? "Out of Stock" : "Add to Cart"}
                </button>

            </div>
        `).join("");

    } catch (error) {
        productList.innerHTML = `<p>${escapeHTML(error.message)}</p>`;
    }
}


// ======================================
// ADD PRODUCT TO CART
// ======================================

document.addEventListener("click", async event => {
    const button = event.target.closest(".add-cart-btn");

    if (!button) return;

    const user = getUser();

    if (!user) {
        alert("Please login before adding products.");
        window.location.href = "login.html";
        return;
    }

    try {
        button.disabled = true;

        const response = await fetch(`${API_URL}/cart/add`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                userId: user.id,
                productId: button.dataset.id,
                quantity: 1
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to add product");
        }

        alert("Product added to your cart!");

    } catch (error) {
        alert(error.message);

    } finally {
        button.disabled = false;
    }
});


// ======================================
// LOAD CART
// ======================================

async function loadCart() {
    const cartItems = document.getElementById("cartItems");
    const cartSummary = document.getElementById("cartSummary");

    if (!cartItems) return;

    const user = getUser();

    if (!user) {
        cartItems.innerHTML =
            '<p>Please <a href="login.html">login</a> to view your cart.</p>';

        cartSummary?.classList.add("hidden");
        return;
    }

    try {
        const response = await fetch(`${API_URL}/cart/${user.id}`);
        const cart = await response.json();

        if (!response.ok) {
            throw new Error(cart.message || "Unable to load cart");
        }

        if (!cart.items || cart.items.length === 0) {
            cartItems.innerHTML =
                "<p>Your cart is empty. Start shopping!</p>";

            cartSummary?.classList.add("hidden");
            return;
        }

        let total = 0;

        cartItems.innerHTML = cart.items.map(item => {
            const product = item.product;

            if (!product) return "";

            const subtotal = product.price * item.quantity;
            total += subtotal;

            return `
                <div class="cart-item">

                    <div class="cart-product-info">

                        <div class="cart-product-image">
                            ${getProductVisual(product)}
                        </div>

                        <div>
                            <h3>${escapeHTML(product.name)}</h3>
                            <p>Price: ₹${product.price}</p>
                            <p>Subtotal: ₹${subtotal}</p>
                        </div>

                    </div>

                    <div class="cart-actions">

                        <input
                            type="number"
                            class="quantity-input"
                            min="1"
                            max="${product.stock + item.quantity}"
                            value="${item.quantity}"
                            data-product-id="${escapeHTML(product._id)}"
                            aria-label="Quantity"
                        >

                        <button
                            class="remove-btn"
                            data-remove-id="${escapeHTML(product._id)}"
                        >
                            Remove
                        </button>

                    </div>

                </div>
            `;
        }).join("");

        document.getElementById("cartTotal").textContent = `₹${total}`;

        cartSummary?.classList.remove("hidden");

    } catch (error) {
        cartItems.textContent = error.message;
    }
}


// ======================================
// UPDATE CART QUANTITY
// ======================================

document.addEventListener("change", async event => {
    if (!event.target.classList.contains("quantity-input")) {
        return;
    }

    const user = getUser();
    const productId = event.target.dataset.productId;
    const quantity = Number(event.target.value);

    if (!user || !Number.isInteger(quantity) || quantity < 1) {
        alert("Please enter a valid quantity.");
        await loadCart();
        return;
    }

    try {
        const response = await fetch(`${API_URL}/cart/update`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                userId: user.id,
                productId,
                quantity
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to update quantity");
        }

        await loadCart();

    } catch (error) {
        alert(error.message);
        await loadCart();
    }
});


// ======================================
// REMOVE PRODUCT FROM CART
// ======================================

document.addEventListener("click", async event => {
    const button = event.target.closest(".remove-btn");

    if (!button) return;

    const user = getUser();

    if (!user) return;

    try {
        const response = await fetch(`${API_URL}/cart/remove`, {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                userId: user.id,
                productId: button.dataset.removeId
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to remove product");
        }

        await loadCart();

    } catch (error) {
        alert(error.message);
    }
});


// ======================================
// CHECKOUT PAGE ONLY
// checkout.html
// ======================================

const checkoutSection = document.getElementById("checkoutSection");
const orderSuccess = document.getElementById("orderSuccess");
const orderForm = document.getElementById("orderForm");

if (orderForm) {
    orderForm.addEventListener("submit", async event => {
        event.preventDefault();

        const user = getUser();
        const message = document.getElementById("orderMessage");

        if (!user) {
            message.textContent = "Please login before placing an order.";
            message.classList.add("error-message");
            return;
        }

        const name = document.getElementById("customerName").value.trim();
        const phone = document.getElementById("phone").value.trim();
        const email = document.getElementById("customerEmail").value.trim();
        const house = document.getElementById("houseNumber").value.trim();
        const street = document.getElementById("street").value.trim();
        const city = document.getElementById("city").value.trim();
        const state = document.getElementById("state").value.trim();
        const pincode = document.getElementById("pincode").value.trim();

        if (!/^[0-9]{10}$/.test(phone)) {
            message.textContent = "Enter a valid 10-digit phone number.";
            message.classList.add("error-message");
            return;
        }

        if (!/^[0-9]{6}$/.test(pincode)) {
            message.textContent = "Enter a valid 6-digit PIN code.";
            message.classList.add("error-message");
            return;
        }

        const deliveryAddress =
            `Customer Name: ${name}\n` +
            `Phone: ${phone}\n` +
            `Email: ${email}\n` +
            `House Number: ${house}\n` +
            `Street: ${street}\n` +
            `City: ${city}\n` +
            `State: ${state}\n` +
            `PIN Code: ${pincode}`;

        const submitButton =
            orderForm.querySelector('button[type="submit"]');

        try {
            if (submitButton) submitButton.disabled = true;

            message.textContent = "";
            message.classList.remove("error-message");

            const response = await fetch(`${API_URL}/orders/place`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    userId: user.id,
                    deliveryAddress
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to place order");
            }

            checkoutSection?.classList.add("hidden");
            orderSuccess?.classList.remove("hidden");

            orderForm.reset();

        } catch (error) {
            message.textContent = error.message;
            message.classList.add("error-message");

        } finally {
            if (submitButton) submitButton.disabled = false;
        }
    });
}


// ======================================
// MY ORDERS PAGE ONLY
// orders.html
// ======================================

async function loadOrders() {
    const ordersList = document.getElementById("ordersList");

    if (!ordersList) return;

    const user = getUser();

    if (!user) {
        ordersList.innerHTML =
            '<p>Please <a href="login.html">login</a> to view your orders.</p>';
        return;
    }

    try {
        ordersList.innerHTML = "<p>Loading your orders...</p>";

        const response = await fetch(`${API_URL}/orders/${user.id}`);
        const orders = await response.json();

        if (!response.ok) {
            throw new Error(orders.message || "Unable to load orders");
        }

        if (!Array.isArray(orders) || orders.length === 0) {
            ordersList.innerHTML =
                "<p>You haven't placed any orders yet.</p>";
            return;
        }

        ordersList.innerHTML = orders.map(order => `
            <div class="order-card">

                <h3>Order #${escapeHTML(order._id)}</h3>

                <p>
                    <strong>Order Date:</strong>
                    ${new Date(order.createdAt).toLocaleDateString()}
                </p>

                <h4>Customer and Delivery Details</h4>

                <p class="order-address">
                    ${escapeHTML(order.deliveryAddress)}
                </p>

                <p>
                    <strong>Total Amount:</strong>
                    ₹${order.totalAmount}
                </p>

                <p>
                    <strong>Status:</strong>
                    <span class="status">${escapeHTML(order.status)}</span>
                </p>

                <h4>Products</h4>

                ${order.items.map(item => `
                    <p>
                        ${item.product
                            ? escapeHTML(item.product.name)
                            : "Product"
                        }
                        × ${item.quantity}
                        — ₹${item.price * item.quantity}
                    </p>
                `).join("")}

            </div>
        `).join("");

    } catch (error) {
        ordersList.textContent = error.message;
    }
}


// ======================================
// INITIALIZE ALL PAGES
// ======================================

updateNavigation();

loadProducts();

loadCart();

if (document.getElementById("ordersList")) {
    loadOrders();
}
