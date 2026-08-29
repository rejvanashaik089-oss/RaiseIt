const API_URL = "http://localhost:5000/api";

const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const email =
        document.getElementById("email").value.trim();

    const password =
        document.getElementById("password").value;


    if (!email || !password) {

        alert("Please enter email and password");

        return;
    }


    try {

        const response = await fetch(
            `${API_URL}/officials/login`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    email,
                    password
                })
            }
        );


        const data = await response.json();


        if (!response.ok) {

            alert(data.message || "Login failed");

            return;
        }


        // =========================================
        // SAVE OFFICIAL INFORMATION
        // =========================================

        localStorage.setItem(
            "official",
            JSON.stringify(data.official)
        );


        // =========================================
        // GO TO DASHBOARD
        // =========================================

        window.location.href =
            "dashboard.html";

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

});