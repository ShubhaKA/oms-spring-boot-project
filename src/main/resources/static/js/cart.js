window.onload = function () {
    loadCart();
};

let selectedPaymentType = null;
let finalDeliveryAddress = "";

// ================= CART LOAD =================

function loadCart() {
    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    const div = document.getElementById("cartItems");
    const confirmBtn = document.getElementById("confirmBtn");

    if (!confirmBtn) {
        console.error("confirmBtn not found!");
        return;
    }

    if (cart.length === 0) {
        div.innerHTML = "<p>Your cart is empty</p>";
        document.getElementById("total").innerText = "";

        confirmBtn.disabled = true;
        confirmBtn.style.opacity = "0.5";
        confirmBtn.style.cursor = "not-allowed";
        return;
    }

    confirmBtn.disabled = false;
    confirmBtn.style.opacity = "1";
    confirmBtn.style.cursor = "pointer";

    let total = 0;
    div.innerHTML = "";

    cart.forEach((item, index) => {
        total += item.price * item.quantity;

        const row = document.createElement("div");
        row.className = "cart-row";

        row.innerHTML = `
            <div class="cart-info">
                ${item.name} - ₹${item.price} x ${item.quantity}
            </div>
            <div>
                <button class="danger" onclick="removeItem(${index})">Remove</button>
            </div>
        `;

        div.appendChild(row);
    });

    document.getElementById("total").innerText = "Total = ₹" + total;
}

function removeItem(index) {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    cart.splice(index, 1);
    localStorage.setItem("cart", JSON.stringify(cart));
    loadCart();
}

function confirmOrder() {
    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    if (cart.length === 0) {
        alert("Cart is empty!");
        return;
    }

    const saved = localStorage.getItem("lastAddress");

    if (saved && saved.trim().length > 5) {
        document.getElementById("savedAddressBox").innerText = saved;
        document.getElementById("useAddressModal").style.display = "block";
    } else {
        // No saved address → ask new
        document.getElementById("addressModal").style.display = "block";
    }
}

// ================= ADDRESS =================

function closeAddressModal() {
    document.getElementById("addressModal").style.display = "none";
}

// STEP 2: After entering address → Ask payment method
function placeFinalOrder() {
    const address = document.getElementById("deliveryAddress").value.trim();

    if (address.length < 5) {
        alert("Please enter valid address");
        return;
    }

    finalDeliveryAddress = address;

    // ✅ Save for next time
    localStorage.setItem("lastAddress", address);

    closeAddressModal();

    // Now open payment modal
    document.getElementById("paymentModal").style.display = "block";
}

// ================= PAYMENT SELECTION =================

function closePaymentModal() {
    document.getElementById("paymentModal").style.display = "none";
}

function continuePayment() {
    const method = document.querySelector('input[name="payMethod"]:checked');

    if (!method) {
        alert("Please select payment method");
        return;
    }

    selectedPaymentType = method.value; // "online" or "offline"
    closePaymentModal();

    if (selectedPaymentType === "online") {
        showOnlinePayment();   // Pay first
    } else if (selectedPaymentType === "offline") {
        // COD → directly place order
        placeOrders("offline", finalDeliveryAddress);
    } else {
        alert("Unknown payment type!");
    }
}

// ================= ONLINE PAYMENT =================

function showOnlinePayment() {
    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    let total = 0;
    cart.forEach(i => total += i.price * i.quantity);

    document.getElementById("payAmount").innerText = "Pay ₹" + total;
    document.getElementById("onlineModal").style.display = "block";
}

function closeOnlineModal() {
    document.getElementById("onlineModal").style.display = "none";
}

async function payNow() {
    alert("Payment Successful (Dummy)");
    closeOnlineModal();

    // After payment → place order
    await placeOrders("online", finalDeliveryAddress);
}

// ================= PLACE ORDER (FINAL BACKEND CALL) =================

async function placeOrders(type, address) {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user || !user.id) {
        alert("Please login again");
        window.location.href = "login.html";
        return;
    }

    const cart = JSON.parse(localStorage.getItem("cart")) || [];

    for (let item of cart) {
        let url = "";

        if (type === "online") {
            url = `${BASE_URL}/api/orders/online?userId=${user.id}&productId=${item.id}&quantity=${item.quantity}&address=${encodeURIComponent(address)}`;
        } else {
            url = `${BASE_URL}/api/orders/offline?userId=${user.id}&productId=${item.id}&quantity=${item.quantity}&address=${encodeURIComponent(address)}`;
        }

        const res = await fetch(url, { method: "POST" });

        if (!res.ok) {
            const msg = await res.text();
            alert("Order failed: " + msg);
            return;
        }
    }

    alert("Order placed successfully!");
    localStorage.removeItem("cart");
    window.location.href = "my-orders.html";
}

function useSavedAddress() {
    const saved = localStorage.getItem("lastAddress");
    finalDeliveryAddress = saved;

    closeUseAddressModal();

    // Go to payment
    document.getElementById("paymentModal").style.display = "block";
}

function changeAddress() {
    closeUseAddressModal();
    document.getElementById("addressModal").style.display = "block";
}

function closeUseAddressModal() {
    document.getElementById("useAddressModal").style.display = "none";
}

// ================= NAV =================

function goBack() {
    window.location.href = "products.html";
}