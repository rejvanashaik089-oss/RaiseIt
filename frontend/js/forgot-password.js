const API_URL = "http://localhost:5000/api";

document.addEventListener("DOMContentLoaded", function () {

    // ========================================
    // FORM
    // ========================================

    const form = document.getElementById("forgotPasswordForm");


    // ========================================
    // SHOW / HIDE PASSWORD
    // ========================================

    const toggleIcons =
        document.querySelectorAll(".toggle-password");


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


    // ========================================
    // FORM SUBMIT - RESET PASSWORD
    // ========================================

    form.addEventListener("submit", async function (e) {

        e.preventDefault();


        // ========================================
        // GET FORM VALUES
        // ========================================

        const email =
            document.getElementById("email").value.trim();

        const employeeId =
            document.getElementById("employeeId").value.trim();

        const newPassword =
            document.getElementById("newPassword").value;

        const confirmPassword =
            document.getElementById("confirmPassword").value;


        // ========================================
        // EMAIL VALIDATION
        // ========================================

        const emailPattern =
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


        if (!email) {

            alert("Please enter your official email.");

            return;
        }


        if (!emailPattern.test(email)) {

            alert("Please enter a valid official email.");

            return;
        }


        // ========================================
        // EMPLOYEE ID VALIDATION
        // ========================================

        if (!employeeId) {

            alert("Please enter your Employee ID.");

            return;
        }


        // ========================================
        // PASSWORD VALIDATION
        // ========================================

        if (!newPassword) {

            alert("Please enter a new password.");

            return;
        }


        if (newPassword.length < 8) {

            alert(
                "Password must contain at least 8 characters."
            );

            return;
        }


        if (!confirmPassword) {

            alert("Please confirm your new password.");

            return;
        }


        if (newPassword !== confirmPassword) {

            alert("Passwords do not match.");

            return;
        }


        // ========================================
        // GET SUBMIT BUTTON
        // ========================================

        const submitBtn =
            form.querySelector('button[type="submit"]');


        try {

            // ========================================
            // DISABLE BUTTON WHILE PROCESSING
            // ========================================

            if (submitBtn) {

                submitBtn.disabled = true;

                submitBtn.textContent = "Updating...";

            }


            // ========================================
            // SEND REQUEST TO BACKEND
            // ========================================

            const response = await fetch(

                `${API_URL}/officials/reset-password`,

                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({

                        email: email,

                        employeeId: employeeId,

                        newPassword: newPassword

                    })

                }

            );


            // ========================================
            // GET BACKEND RESPONSE
            // ========================================

            const data = await response.json();


            // ========================================
            // PASSWORD RESET SUCCESS
            // ========================================

            if (response.ok && data.success) {

                alert(
                    "Password reset successful! Please login with your new password."
                );


                form.reset();


                // ========================================
                // REDIRECT TO LOGIN PAGE
                // ========================================

                window.location.href =
                    "official-login.html";

            }

            // ========================================
            // PASSWORD RESET FAILED
            // ========================================

            else {

                alert(
                    data.message ||
                    "Password reset failed. Please try again."
                );

            }

        }

        catch (error) {

            console.error(
                "Password reset error:",
                error
            );


            alert(
                "Unable to connect to server."
            );

        }

        finally {

            // ========================================
            // ENABLE BUTTON AGAIN
            // ========================================

            if (submitBtn) {

                submitBtn.disabled = false;

                submitBtn.textContent = "Confirm";

            }

        }

    });

});