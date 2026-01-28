window.onload = function () {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) {
        alert("Please login first");
        window.location.href = "login.html";
        return;
    }
    loadMyOrders();
};

// Load user's orders
async function loadMyOrders() {
    const user = JSON.parse(localStorage.getItem("user"));

    const res = await fetch(`${BASE_URL}/api/orders/user/${user.id}`);

    if (!res.ok) {
        alert("Failed to load orders");
        return;
    }

    const orders = await res.json();
    renderOrders(orders);
}

// Render in card grid
function renderOrders(orders) {
    const div = document.getElementById("ordersList1");
    div.innerHTML = "";

    if (orders.length === 0) {
        div.innerHTML = "<p>No orders found</p>";
        return;
    }

    orders.forEach(order => {
        const d = document.createElement("div");

        d.innerHTML = `
            <div class="card">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <h3>Order #${order.id}</h3>
                    ${order.orderType === "ONLINE"
                        ? `<span class="badge-online">ONLINE</span>`
                        : `<span class="badge-offline">COD</span>`}
                </div>

                <p><b>Product:</b> ${order.product.name}</p>
                <p><b>Quantity:</b> ${order.quantity}</p>
                <p><b>Total:</b> ₹${order.totalPrice}</p>
                <p><b>Status:</b> <span class="badge-status">${order.status}</span></p>

                <div style="margin-top:10px;" id="actions-${order.id}"></div>
            </div>
        `;

        div.appendChild(d);

        const actionsDiv = document.getElementById("actions-" + order.id);

        // Cancel button
        if (order.status === "PLACED" || order.status === "PACKED" ||   order.status === "CONFIRMED") {
            const cancelBtn = document.createElement("button");
            cancelBtn.className = "danger";
            cancelBtn.innerText = "Cancel Order";
            cancelBtn.onclick = () => cancelOrder(order.id);
            actionsDiv.appendChild(cancelBtn);
        }

        // Return button
        if (order.status === "DELIVERED" ) {
            const returnBtn = document.createElement("button");
            returnBtn.className = "secondary";
            returnBtn.innerText = "Return";
            returnBtn.onclick = () => returnOrder(order.id);
            actionsDiv.appendChild(returnBtn);
        }

        // View Invoice
		if (order.status === "DELIVERED") {
        const invoiceBtn = document.createElement("button");
        invoiceBtn.innerText = "View Invoice";
        invoiceBtn.onclick = () => openInvoice(order.id);
        actionsDiv.appendChild(invoiceBtn);
		}
		
		// Track Shipment button (only if order is not cancelled)
		if (order.status !== "CANCELLED" && order.status !== "DELIVERED" && order.status !== "RETURNED") {
		    const trackBtn = document.createElement("button");
		    trackBtn.className = "secondary";
		    trackBtn.innerText = "Track Shipment";
			trackBtn.onclick = () => openShipmentModal(order);
		    actionsDiv.appendChild(trackBtn);
		}
    });
}

// ================= ACTIONS =================

// Cancel order
async function cancelOrder(orderId) {
    if (!confirm("Cancel this order?")) return;

    const res = await fetch(`${BASE_URL}/api/orders/cancel?orderId=${orderId}`, {
        method: "PUT"
    });

    if (res.ok) {
        alert("Order cancelled");
        loadMyOrders();
    } else {
        alert("Failed to cancel");
    }
}

// Return order
async function returnOrder(orderId) {
    if (!confirm("Return this order?")) return;

    const res = await fetch(`${BASE_URL}/api/orders/return/${orderId}`, {
        method: "PUT"
    });

    if (res.ok) {
        alert("Order returned successfully!");
        loadMyOrders();
    } else {
        const msg = await res.text();
        alert(msg); 
    }
}

// ================= INVOICE POPUP =================

async function openInvoice(orderId) {
    const modal = document.getElementById("invoiceModal");
    const content = document.getElementById("invoiceContent");

    modal.style.display = "block";
    content.innerHTML = "Loading invoice...";

    const user = JSON.parse(localStorage.getItem("user"));

    const res = await fetch(`${BASE_URL}/api/invoices/order/${orderId}?userId=${user.id}`);

    if (!res.ok) {
        content.innerHTML = "<p style='color:red;'>Invoice not found.</p>";
        return;
    }

    const inv = await res.json();

    content.innerHTML = `
        <p><b>Invoice No:</b> ${inv.invoiceNumber}</p>
        <p><b>Date:</b> ${inv.invoiceDate}</p>
        <hr>
        <p><b>Order ID:</b> ${inv.order.id}</p>
        <p><b>Product:</b> ${inv.order.product.name}</p>
        <p><b>Quantity:</b> ${inv.order.quantity}</p>
        <p><b>Total Amount:</b> ₹${inv.totalAmount}</p>
        <p><b>Payment Method:</b> ${inv.paymentMethod}</p>
        <p><b>Payment Status:</b> ${inv.paymentStatus}</p>
		${inv.deliveryAddress ? `<p><b>Delivery Address:</b> ${inv.deliveryAddress}</p>` : ""}
    `;
}

function closeInvoiceModal() {
    document.getElementById("invoiceModal").style.display = "none";
}

function printInvoice() {
    const content = document.getElementById("invoiceContent").innerHTML;
    const w = window.open("", "", "width=800,height=600");
    w.document.write("<h2>Invoice</h2>" + content);
    w.document.close();
    w.print();
}

function openShipmentModal(order) {
    const modal = document.getElementById("shipmentModal");
    const content = document.getElementById("shipmentContent");

    modal.style.display = "block";

    const steps = [
        "ORDER_PLACED",
        "PACKED",
        "SHIPPED",
        "OUT_FOR_DELIVERY",
        "DELIVERED"
    ];

    let html = "<p><b>Order ID:</b> " + order.id + "</p><hr>";

    const currentIndex = steps.indexOf(order.shipmentStatus);

    steps.forEach((step, index) => {
        const label = step.replaceAll("_", " ");

        if (index < currentIndex) {
            // ✅ Completed steps (green)
            html += "<p style='color:green; font-weight:bold;'>✔ " + label + "</p>";
        }
        else if (index === currentIndex) {
            // ✅ Current step (green + current)
            html += "<p style='color:green; font-weight:bold;'>✔ " + label + " (Current)</p>";
        }
        else {
            // ⏳ Future steps
            html += "<p style='color:#555;'>○ " + label + "</p>";
        }
    });

    content.innerHTML = html;
}

function closeShipmentModal() {
    document.getElementById("shipmentModal").style.display = "none";
}
// ================= NAVBAR =================

function goProducts() {
    window.location.href = "products.html";
}

function goMyOrders() {
    window.location.href = "my-orders.html";
}

function goCart() {
    window.location.href = "cart.html";
}

function logout() {
    localStorage.removeItem("user");
    localStorage.removeItem("cart");
    window.location.href = "login.html";
}
