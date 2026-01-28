window.onload = function () {
    const user = JSON.parse(localStorage.getItem("user"));

    if (!user || user.role !== "ADMIN") {
        alert("Admin access only!");
        window.location.href = "login.html";
        return;
    }

    loadDashboard();
    loadAllOrders();
};

// ================= DASHBOARD =================

async function loadDashboard() {
    const res = await fetch(`${BASE_URL}/api/admin/dashboard`);

    if (!res.ok) {
        console.error("Failed to load dashboard data");
        return;
    }

    const data = await res.json();

    document.getElementById("totalOrders").innerText = data.totalOrders;
    document.getElementById("onlineOrders").innerText = data.onlineOrders;
    document.getElementById("offlineOrders").innerText = data.codOrders; // ✅ correct field
    //document.getElementById("totalRevenue").innerText = data.totalRevenue;
}

// ================= ORDER LOADERS =================

// Load ALL orders
async function loadAllOrders() {
    document.getElementById("ordersTitle").innerText = "All Orders";

    const res = await fetch(`${BASE_URL}/api/admin/orders`);
    if (!res.ok) {
        alert("Failed to load orders");
        return;
    }

    const orders = await res.json();
    renderOrders(orders);
}

// Load ONLY ONLINE orders
async function loadOnlineOrders() {
    document.getElementById("ordersTitle").innerText = "Online Orders";

    const res = await fetch(`${BASE_URL}/api/admin/orders`);
    const orders = await res.json();

    const onlineOrders = orders.filter(o => o.orderType === "ONLINE");
    renderOrders(onlineOrders);
}

// Load ONLY OFFLINE / COD orders
async function loadOfflineOrders() {
    document.getElementById("ordersTitle").innerText = "COD Orders";

    const res = await fetch(`${BASE_URL}/api/admin/orders`);
    const orders = await res.json();

    const offlineOrders = orders.filter(o => o.orderType === "OFFLINE");
    renderOrders(offlineOrders);
}

// ================= RENDER FUNCTION =================

function renderOrders(orders) {
    const div = document.getElementById("ordersList");
    div.innerHTML = "";

    if (orders.length === 0) {
        div.innerHTML = "<p>No orders found</p>";
        return;
    }

    orders.forEach(order => {
        const d = document.createElement("div");

        d.innerHTML = `
            <div class="card">
                <h3>
                    Order ID: ${order.id}
                    ${order.orderType === "ONLINE"
                        ? `<span class="badge-online">ONLINE</span>`
                        : `<span class="badge-offline">COD</span>`}
                </h3>
				
                <p><b>User:</b> ${order.user.name}</p>
                <p><b>Product:</b> ${order.product.name}</p>
                <p><b>Quantity:</b> ${order.quantity}</p>
                <p><b>Total:</b> ₹${order.totalPrice}</p>
                <p><b>Status:</b> <span class="badge-status">${order.status}</span></p>

                <div id="actions-${order.id}"></div>
            </div>
        `;

        div.appendChild(d);

        const actionsDiv = document.getElementById("actions-" + order.id);

		// Update Shipment button
		if (order.status !== "CANCELLED" && order.status !== "RETURNED" && order.status !== "DELIVERED") {
		    const shipBtn = document.createElement("button");
		    shipBtn.className = "secondary";
		    shipBtn.innerText = "Update Shipment";
		    shipBtn.onclick = () => openShipmentModal(order.id, order.shipmentStatus);
		    actionsDiv.appendChild(shipBtn);
		}

        // View Invoice button
		if (order.status === "DELIVERED") {
        const viewInvoiceBtn = document.createElement("button");
        viewInvoiceBtn.innerText = "View Invoice";
        viewInvoiceBtn.className = "secondary";
        viewInvoiceBtn.onclick = () => openAdminInvoice(order.id);
        actionsDiv.appendChild(viewInvoiceBtn);
		}
		
    });
}

// ================= ACTIONS =================

// Mark order as delivered
async function markDelivered(orderId) {
    if (!confirm("Mark this order as DELIVERED?")) return;

    const res = await fetch(`${BASE_URL}/api/orders/status?orderId=${orderId}&status=DELIVERED`, {
        method: "PUT"
    });

    if (res.ok) {
        alert("Order marked as DELIVERED");
        loadAllOrders();
        loadDashboard();
    } else {
        alert("Failed to update status");
    }
}

async function openAdminInvoice(orderId) {
    const modal = document.getElementById("invoiceModal");
    const content = document.getElementById("invoiceContent");

    modal.style.display = "block";
    content.innerHTML = "Loading invoice...";

	const user = JSON.parse(localStorage.getItem("user"));

	const res = await fetch(`${BASE_URL}/api/admin/invoices/order/${orderId}?userId=${user.id}`);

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
        <p><b>Customer:</b> ${inv.order.user.name}</p>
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

    const printWindow = window.open("", "", "width=800,height=600");
    printWindow.document.write(`
        <html>
        <head>
            <title>Print Invoice</title>
        </head>
        <body>
            <h2>Invoice</h2>
            ${content}
        </body>
        </html>
    `);
    printWindow.document.close();
    printWindow.print();
}


let currentShipmentOrderId = null;

function openShipmentModal(orderId, currentStatus) {
    currentShipmentOrderId = orderId;

    document.getElementById("shipOrderId").innerText = orderId;
    document.getElementById("shipmentStatusSelect").value = currentStatus;

    document.getElementById("shipmentModal").style.display = "block";
}

function closeShipmentModal() {
    document.getElementById("shipmentModal").style.display = "none";
    currentShipmentOrderId = null;
}

async function saveShipmentStatus() {
    if (!currentShipmentOrderId) return;

    const newStatus = document.getElementById("shipmentStatusSelect").value;

    const res = await fetch(`${BASE_URL}/api/orders/shipment-status?orderId=${currentShipmentOrderId}&status=${newStatus}`, {
        method: "PUT"
    });

    if (res.ok) {
        alert("Shipment status updated to " + newStatus);
        closeShipmentModal();
        loadAllOrders();
        loadDashboard();
    } else {
        alert("Failed to update shipment status");
    }
}

function goManageProducts() {
    window.location.href = "admin-products.html";
}
// Logout
function logout() {
    localStorage.removeItem("user");
    localStorage.removeItem("cart");
    window.location.href = "login.html";
}
