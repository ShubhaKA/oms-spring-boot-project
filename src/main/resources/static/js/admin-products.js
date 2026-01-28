const BASE_URL = "http://localhost:8080";
let editingProductId = null;
window.onload = function () {
    const user = JSON.parse(localStorage.getItem("user"));

    if (!user || user.role !== "ADMIN") {
        alert("Admin access only!");
        window.location.href = "login.html";
        return;
    }

    loadProducts();
};

// ================= LOAD PRODUCTS =================

async function loadProducts() {
    const res = await fetch(`${BASE_URL}/api/products`);
    const products = await res.json();

    const div = document.getElementById("productList");
    div.innerHTML = "";

    if (products.length === 0) {
        div.innerHTML = "<p>No products found</p>";
        return;
    }

    products.forEach(p => {
        const d = document.createElement("div");
        d.className = "card";

        d.innerHTML = `
            <h3>${p.name}</h3>
            <p>${p.description}</p>
            <p><b>Price:</b> ₹ ${p.price}</p>
            <p><b>Stock:</b> ${p.stock}</p>
			<button class="secondary" onclick='editProduct(${JSON.stringify(p)})'>Edit</button>
            <button class="danger" onclick="deleteProduct(${p.id})">Delete</button>
        `;

        div.appendChild(d);
    });
}

// ================= ADD PRODUCT =================

async function addProduct() {
    const name = document.getElementById("name").value.trim();
    const description = document.getElementById("description").value.trim();
    const price = parseFloat(document.getElementById("price").value);
    const stock = parseInt(document.getElementById("stock").value);

    if (!name || !description || price <= 0 || stock < 0) {
        alert("Please fill all fields correctly");
        return;
    }

    const product = { name, description, price, stock };

    let url = `${BASE_URL}/api/products`;
    let method = "POST";

    // ✅ If editing → UPDATE
    if (editingProductId !== null) {
        url = `${BASE_URL}/api/products/${editingProductId}`;
        method = "PUT";
    }

    const res = await fetch(url, {
        method: method,
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(product)
    });

    if (res.ok) {
        alert(editingProductId ? "Product updated!" : "Product added!");

        // Reset form
        document.getElementById("name").value = "";
        document.getElementById("description").value = "";
        document.getElementById("price").value = "";
        document.getElementById("stock").value = "";

        editingProductId = null;
        document.querySelector("button[onclick='addProduct()']").innerText = "Add Product";

        loadProducts();
    } else {
        alert("Operation failed");
    }
}
// ================= Update PRODUCT =================

function editProduct(p) {
    document.getElementById("name").value = p.name;
    document.getElementById("description").value = p.description;
    document.getElementById("price").value = p.price;
    document.getElementById("stock").value = p.stock;

    editingProductId = p.id;

    document.querySelector("button[onclick='addProduct()']").innerText = "Update Product";
}
// ================= DELETE PRODUCT =================

async function deleteProduct(id) {
    if (!confirm("Delete this product?")) return;

    const res = await fetch(`${BASE_URL}/api/products/${id}`, {
        method: "DELETE"
    });

    if (res.ok) {
        alert("Product deleted");
        loadProducts();
    } else {
        alert("Failed to delete product");
    }
}

// ================= NAV =================

function goBack() {
    window.location.href = "admin.html";
}