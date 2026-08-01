document.addEventListener("DOMContentLoaded", function () {

    const loginForm = document.getElementById("loginForm");
    const password = document.getElementById("password");
    const togglePassword = document.querySelector(".toggle-password");

    // Show / Hide Password

    togglePassword.addEventListener("click", function () {

        if (password.type === "password") {
            password.type = "text";
            this.classList.remove("fa-eye");
            this.classList.add("fa-eye-slash");
        } else {
            password.type = "password";
            this.classList.remove("fa-eye-slash");
            this.classList.add("fa-eye");
        }

    });

    // Login Validation

    loginForm.addEventListener("submit", function (e) {

        e.preventDefault();

        const email = document.getElementById("email").value.trim();
        const passwordValue = password.value.trim();

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (email === "") {
            alert("Please enter your official email.");
            return;
        }

        if (!emailPattern.test(email)) {
            alert("Please enter a valid official email.");
            return;
        }

        if (passwordValue === "") {
            alert("Please enter your password.");
            return;
        }

        if (passwordValue.length < 8) {
            alert("Password must contain at least 8 characters.");
            return;
        }
          window.location.href = "govt-dashboard.html";
      
        
 

        // Future Django Redirect
        // window.location.href = "official-dashboard.html";

    });

});
