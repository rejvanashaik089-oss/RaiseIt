const API_URL = "http://localhost:5000/api";

// ========================================
// LOGIN FORM
// ========================================

const loginForm = document.getElementById("loginForm");


// ========================================
// LOGIN SUBMIT
// ========================================

loginForm.addEventListener("submit", async function (event) {

    event.preventDefault();


    // ========================================
    // GET EMAIL AND PASSWORD
    // ========================================

    const email = document
        .getElementById("email")
        .value
        .trim();

    const password = document
        .getElementById("password")
        .value;


    // ========================================
    // VALIDATION
    // ========================================

    if (!email || !password) {

        alert("Please enter email and password");

        return;
    }


    // ========================================
    // LOGIN BUTTON
    // ========================================

    const loginBtn = loginForm.querySelector(
        'button[type="submit"]'
    );


    try {

        // Disable button while logging in

        if (loginBtn) {

            loginBtn.disabled = true;

            loginBtn.textContent = "Logging in...";

        }


        // ========================================
        // SEND LOGIN REQUEST TO BACKEND
        // ========================================

        const response = await fetch(
            `${API_URL}/officials/login`,
            {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    email: email,
                    password: password
                })
            }
        );


        const data = await response.json();


        // ========================================
        // LOGIN FAILED
        // ========================================

        if (!response.ok || !data.success) {

            alert(
                data.message || "Login failed"
            );

            return;
        }


        // ========================================
        // LOGIN SUCCESS
        // SAVE OFFICIAL INFORMATION
        // ========================================

        localStorage.setItem(
            "official",
            JSON.stringify(data.official)
        );


        alert("Login successful!");


        // ========================================
        // REDIRECT TO PROFILE PAGE
        // ========================================

        window.location.href = "dashboard.html";

    }

    catch (error) {

        console.error(
            "Login error:",
            error
        );

        alert(
            "Unable to connect to server"
        );

    }

    finally {

        // Enable login button again if still on page

        if (loginBtn) {

            loginBtn.disabled = false;

            loginBtn.textContent = "Login";

        }

    }

});


// ========================================
// SHOW / HIDE PASSWORD
// ========================================

const togglePassword =
    document.querySelector(".toggle-password");


if (togglePassword) {

    togglePassword.addEventListener(
        "click",
        function () {

            const passwordInput =
                document.getElementById("password");


            if (
                passwordInput.type === "password"
            ) {

                passwordInput.type = "text";

                togglePassword.classList.remove(
                    "fa-eye"
                );

                togglePassword.classList.add(
                    "fa-eye-slash"
                );

            }

            else {

                passwordInput.type = "password";

                togglePassword.classList.remove(
                    "fa-eye-slash"
                );

                togglePassword.classList.add(
                    "fa-eye"
                );

            }

        }
    );

}
