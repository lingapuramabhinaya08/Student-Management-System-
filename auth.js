
// REGISTER FUNCTION

const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", function(e) {
        e.preventDefault();

        const name = document.getElementById("registerName").value.trim();
        const email = document.getElementById("registerEmail").value.trim().toLowerCase();
        const password = document.getElementById("registerPassword").value;
        const confirmPassword = document.getElementById("confirmPassword").value;
        const message = document.getElementById("registerMessage");

        if (password !== confirmPassword) {
            message.textContent = "Passwords do not match!";
            message.style.color = "red";
            return;
        }

        let users = JSON.parse(localStorage.getItem("attendproUsers")) || [];

        const existingUser = users.find(user => user.email === email);

        if (existingUser) {
            message.textContent = "Email already registered!";
            message.style.color = "red";
            return;
        }

        users.push({ name, email, password });

        localStorage.setItem("attendproUsers", JSON.stringify(users));

        message.textContent = "Registration successful! Please login.";
        message.style.color = "green";

        registerForm.reset();
    });
}


// LOGIN FUNCTION

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", function(e) {
        e.preventDefault();

        const email = document.getElementById("loginEmail").value.trim().toLowerCase();
        const password = document.getElementById("loginPassword").value;
        const message = document.getElementById("loginMessage");

        let users = JSON.parse(localStorage.getItem("attendproUsers")) || [];

        const user = users.find(
            user => user.email === email && user.password === password
        );

        if (user) {
            localStorage.setItem("attendproLoggedInUser", JSON.stringify({
                name: user.name,
                email: user.email
            }));

            window.location.href = "index.html";
        } else {
            message.textContent = "Invalid email or password!";
            message.style.color = "red";
        }
    });
}
