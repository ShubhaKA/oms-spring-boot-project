window.onload = function () {
    const params = new URLSearchParams(window.location.search);
    const orderId = params.get("orderId");

    if (!orderId) {
        alert("OrderId missing in URL");
        return;
    }

    loadInvoice(orderId);
};

async function loadInvoice(orderId) {
    try {
		const params = new URLSearchParams(window.location.search);
		const isAdmin = params.get("admin");

		let url = "";

		if (isAdmin) {
			const user = JSON.parse(localStorage.getItem("user"));
			url = `${BASE_URL}/api/admin/invoices/order/${orderId}?userId=${user.id}`;
		} else {
			const user = JSON.parse(localStorage.getItem("user"));
			url = `${BASE_URL}/api/invoices/order/${orderId}?userId=${user.id}`;
		}

		const res = await fetch(url);

        if (!res.ok) {
            document.getElementById("invoiceBox").innerHTML =
                "<p style='color:red;'>Invoice not generated yet.</p>";
            return;
        }

        const inv = await res.json();

        const div = document.getElementById("invoiceBox");

        div.innerHTML = `
            <h3>Invoice Number: ${inv.invoiceNumber}</h3>
            <div class="row"><b>Invoice Date:</b> ${inv.invoiceDate}</div>
            <hr>
            <div class="row"><b>Order ID:</b> ${inv.order.id}</div>
            <div class="row"><b>Product:</b> ${inv.order.product.name}</div>
            <div class="row"><b>Quantity:</b> ${inv.order.quantity}</div>
            <div class="row"><b>Total Amount:</b> ₹${inv.totalAmount}</div>
            <div class="row"><b>Order Type:</b> ${inv.orderType}</div>
            <div class="row"><b>Payment Method:</b> ${inv.paymentMethod}</div>
            <div class="row"><b>Payment Status:</b> ${inv.paymentStatus}</div>
        `;

    } catch (e) {
        console.error(e);
        document.getElementById("invoiceBox").innerHTML =
            "<p style='color:red;'>Error loading invoice.</p>";
    }
}

function goBack() {
    window.location.href = "my-orders.html";
}
