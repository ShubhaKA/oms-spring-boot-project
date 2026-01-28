const BASE_URL = "http://localhost:8080";

// ✅ Register
async function registerUser() {
    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    const res = await fetch(BASE_URL + "/api/users/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password })
    });

    if (res.ok) {
        alert("Registration successful!");
        window.location.href = "login.html";
    } else {
        alert("Registration failed");
    }
}

// ✅ Login
async function loginUser() {
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    const res = await fetch(BASE_URL + "/api/users/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
    });

    if (res.ok) {
        const user = await res.json();
        alert("Login success!");

        // Save user in browser
		localStorage.setItem("user", JSON.stringify(user));


        // Redirect
        if (user.role === "ADMIN") {
            window.location.href = "admin.html"; // later
        } else {
            window.location.href = "products.html"; // next step
        }
    } else {
        alert("Invalid login");
    }
}
