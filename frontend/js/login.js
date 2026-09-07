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

        if (loginBtn) {

            loginBtn.disabled = true;
            loginBtn.textContent = "Logging in...";

        }


        // ========================================
        // LOGIN REQUEST
        // ========================================

        const response = await fetch(
            `${API_URL}/officials/login`,
            {
                method: "POST",

                // IMPORTANT FOR SESSION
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


        console.log("Login response:", data);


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
        // SESSION IS CREATED BY BACKEND
        // ========================================

        console.log("Login successful");
        console.log("Official:", data.official);


        // Keep this if your existing dashboard uses it
        localStorage.setItem(
            "official",
            JSON.stringify(data.official)
        );


        alert("Login successful!");


        // ========================================
        // GO TO DASHBOARD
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