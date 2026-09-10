document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById("forgotPasswordForm");

    const toggleIcons = document.querySelectorAll(".toggle-password");

    toggleIcons.forEach(function (icon) {

        icon.addEventListener("click", function () {

            const input = this.previousElementSibling;

            if (input.type === "password") {
                input.type = "text";
                this.classList.remove("fa-eye");
                this.classList.add("fa-eye-slash");
            } else {
                input.type = "password";
                this.classList.remove("fa-eye-slash");
                this.classList.add("fa-eye");
            }

        });

    });

    form.addEventListener("submit", function (e) {

        e.preventDefault();

        const email = document.getElementById("email").value.trim();
        const employeeId = document.getElementById("employeeId").value.trim();
        const newPassword = document.getElementById("newPassword").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (email === "") {
            alert("Please enter your official email.");
            return;
        }

        if (!emailPattern.test(email)) {
            alert("Please enter a valid official email.");
            return;
        }

        if (employeeId === "") {
            alert("Please enter your Employee ID.");
            return;
        }

        if (newPassword.length < 8) {
            alert("Password must contain at least 8 characters.");
            return;
        }

        if (newPassword !== confirmPassword) {
            alert("Passwords do not match.");
            return;
        }

        alert("Password reset successful!");

        form.reset();

    });

});