// On load
window.onload = function () {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) {
        alert("Please login first");
        window.location.href = "login.html";
        return;
    }
    loadProducts();
};

// Fetch products
async function loadProducts() {
    const res = await fetch(BASE_URL + "/api/products");

    if (!res.ok) {
        alert("Failed to load products");
        return;
    }

    const products = await res.json();
    renderProducts(products);
}

// Render products in CARD GRID UI
function renderProducts(products) {
    const productList = document.getElementById("productsList");
    productList.innerHTML = "";

    products.forEach(p => {
        const d = document.createElement("div");
        d.className = "product-card";

        let stockHtml = "";
        let disabledAttr = "";

        if (p.stock === 0) {
            stockHtml = "<p style='color:red; font-weight:bold;'>Out of Stock</p>";
            disabledAttr = "disabled";
        } else if (p.stock <= 5) {
            stockHtml = "<p style='color:orange; font-weight:bold;'>Only " + p.stock + " left!</p>";
        }

        d.innerHTML =
            "<h3>" + p.name + "</h3>" +
            "<p>" + (p.description || "") + "</p>" +
            "<p><b>Price:</b> Rs. " + p.price + "</p>" +
            stockHtml +
            "<div style='margin-top:10px;'>" +
			"<label><b>Quantity:</b></label> " +
                "<input type='number' id='qty-" + p.id + "' value='1' min='1' max='" + p.stock + "' style='width:30px;' " + (p.stock === 0 ? "disabled" : "") + ">" +
                "<br><br>" +
                "<button " + disabledAttr + " onclick=\"addToCart(" + p.id + ", '" + p.name + "', " + p.price + ")\">Add to Cart</button> " +
                "<button class='success' " + disabledAttr + " onclick=\"buyNow(" + p.id + ")\">Buy Now</button>" +
            "</div>";

        productList.appendChild(d);
    });
}

// Add to cart (localStorage)
function addToCart(id, name, price) {
    const qty = parseInt(document.getElementById("qty-" + id).value);

    if (qty <= 0) {
        alert("Quantity must be at least 1");
        return;
    }

    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    const existing = cart.find(item => item.id === id);
    if (existing) {
        existing.quantity += qty;
    } else {
        cart.push({ id, name, price, quantity: qty });
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    alert("Added to cart!");
}

// Buy Now (direct checkout page)
function buyNow(productId) {
    const qty = parseInt(document.getElementById("qty-" + productId).value);

    if (qty <= 0) {
        alert("Quantity must be at least 1");
        return;
    }

    // Find product from current products list (or store minimal info)
    // We will fetch product details again to be safe
    fetch(`${BASE_URL}/api/products`)
        .then(res => res.json())
        .then(products => {
            const p = products.find(pr => pr.id === productId);
            if (!p) {
                alert("Product not found");
                return;
            }

            // Put ONLY this product into cart
            const cart = [{
                id: p.id,
                name: p.name,
                price: p.price,
                quantity: qty
            }];

            localStorage.setItem("cart", JSON.stringify(cart));

            // Go to cart page
            window.location.href = "cart.html";
        });
}

// ================= NAVBAR FUNCTIONS =================

function goProducts() {
    window.location.href = "products.html";
}

function goMyOrders() {
    window.location.href = "my-orders.html";
}

function goCart() {
    window.location.href = "cart.html";
}

// Logout
function logout() {
    localStorage.removeItem("user");
    localStorage.removeItem("cart");
    window.location.href = "login.html";
}
