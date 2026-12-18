const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");
const loginBtn = document.getElementById("loginBtn");

// Redirect if already logged in
if (localStorage.getItem("adminToken")) {
    window.location.href = "/dashboard";
}

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    loginBtn.disabled = true;
    loginBtn.textContent = "Logging in...";

    try {
        const response = await fetch("/api/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Login failed.");
        }

        localStorage.setItem("adminToken", result.token);
        localStorage.setItem(
            "adminUser",
            JSON.stringify(result.admin)
        );

        loginMessage.style.color = "green";
        loginMessage.textContent = "Login successful! Redirecting...";

        setTimeout(() => {
            window.location.href = "/";
        }, 800);

    } catch (error) {
        loginMessage.style.color = "red";
        loginMessage.textContent = error.message;

    } finally {
        loginBtn.disabled = false;
        loginBtn.textContent = "Login to Dashboard";
    }
});
