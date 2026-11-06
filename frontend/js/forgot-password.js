const API_URL = "https://raiseit-1.onrender.com/api";

let emailVerified = false;

document.addEventListener("DOMContentLoaded", function () {

    // ========================================
    // FORM ELEMENTS
    // ========================================

    const form = document.getElementById("forgotPasswordForm");

    const emailInput = document.getElementById("email");
    const verifyEmailBtn = document.getElementById("verifyEmailBtn");
    const otpGroup = document.getElementById("otpGroup");
    const otpInput = document.getElementById("otp");
    const verifyOtpBtn = document.getElementById("verifyOtpBtn");
    const verificationMessage = document.getElementById("verificationMessage");

    const newPasswordInput = document.getElementById("newPassword");
    const confirmPasswordInput = document.getElementById("confirmPassword");

    const requirements = document.getElementById("passwordRequirements");
    const matchMessage = document.getElementById("passwordMatchMessage");

    // ========================================
    // SHOW EMAIL VERIFICATION MESSAGE
    // ========================================

    function showMessage(message, type) {
        if (!verificationMessage) return;

        verificationMessage.textContent = message;
        verificationMessage.className = "verification-message " + type;
    }

    // ========================================
    // PASSWORD REQUIREMENTS
    // ========================================

    const rules = {
        length: password => password.length >= 8,
        uppercase: password => /[A-Z]/.test(password),
        lowercase: password => /[a-z]/.test(password),
        number: password => /[0-9]/.test(password),
        special: password => /[^A-Za-z0-9]/.test(password)
    };

    // Check whether the password satisfies every requirement
    window.isStrongPassword = function (password) {
        return Object.values(rules).every(check => check(password));
    };

    // Update the live password requirement indicators
    function validatePassword() {

        if (!newPasswordInput) return;

        const password = newPasswordInput.value;

        if (requirements) {
            Object.entries(rules).forEach(([name, check]) => {

                const item = requirements.querySelector(
                    `[data-rule="${name}"]`
                );

                if (!item) return;

                const icon = item.querySelector("i");
                const valid = check(password);

                item.classList.toggle("valid", valid);

                if (icon) {
                    icon.classList.toggle("fa-circle-check", valid);
                    icon.classList.toggle("fa-circle-xmark", !valid);
                }
            });
        }

        checkPasswordMatch();
    }

    // ========================================
    // CHECK PASSWORD MATCH
    // ========================================

    function checkPasswordMatch() {

        if (!newPasswordInput || !confirmPasswordInput || !matchMessage) {
            return;
        }

        const password = newPasswordInput.value;
        const confirmPassword = confirmPasswordInput.value;

        if (!confirmPassword) {
            matchMessage.textContent = "";
            matchMessage.className = "password-match-message";
            return;
        }

        if (password === confirmPassword) {
            matchMessage.textContent = "Passwords match.";
            matchMessage.className =
                "password-match-message match";
        } else {
            matchMessage.textContent = "Passwords do not match.";
            matchMessage.className =
                "password-match-message mismatch";
        }
    }

    if (newPasswordInput) {
        newPasswordInput.addEventListener("input", validatePassword);
    }

    if (confirmPasswordInput) {
        confirmPasswordInput.addEventListener(
            "input",
            checkPasswordMatch
        );
    }

    // ========================================
    // SHOW / HIDE PASSWORD
    // ========================================

    document.querySelectorAll(".toggle-password").forEach(icon => {

        function togglePassword() {

            const input = icon
                .closest(".input-box")
                ?.querySelector("input");

            if (!input) return;

            const showing = input.type === "password";

            input.type = showing ? "text" : "password";

            icon.classList.toggle("fa-eye", !showing);
            icon.classList.toggle("fa-eye-slash", showing);

            icon.setAttribute(
                "aria-label",
                showing ? "Hide password" : "Show password"
            );
        }

        icon.addEventListener("click", togglePassword);

        icon.addEventListener("keydown", function (event) {

            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                togglePassword();
            }
        });
    });

    // ========================================
    // SEND OTP
    // ========================================

    if (verifyEmailBtn) {

        verifyEmailBtn.addEventListener("click", async function () {

            const email = emailInput.value.trim();

            if (!email || !emailInput.checkValidity()) {
                showMessage(
                    "Please enter a valid email address",
                    "error-message"
                );
                return;
            }

            verifyEmailBtn.disabled = true;
            verifyEmailBtn.textContent = "Sending...";

            try {

                const response = await fetch(
                    `${API_URL}/send-otp`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            email: email
                        })
                    }
                );

                const data = await response.json();

                if (data.success) {

                    if (otpGroup) {
                        otpGroup.classList.remove("hidden");
                    }

                    showMessage(
                        "OTP sent to your email successfully",
                        "success-message"
                    );

                    verifyEmailBtn.textContent = "Resend";

                } else {

                    showMessage(
                        data.message || "Failed to send OTP",
                        "error-message"
                    );

                    verifyEmailBtn.textContent = "Verify";
                }

            } catch (error) {

                console.error("OTP Error:", error);

                showMessage(
                    "Cannot connect to server",
                    "error-message"
                );

                verifyEmailBtn.textContent = "Verify";

            } finally {

                verifyEmailBtn.disabled = false;
            }
        });
    }

    // ========================================
    // VERIFY OTP
    // ========================================

    if (verifyOtpBtn) {

        verifyOtpBtn.addEventListener("click", async function () {

            const email = emailInput.value.trim();
            const otp = otpInput.value.trim();

            if (!/^\d{6}$/.test(otp)) {

                showMessage(
                    "Please enter a valid 6-digit OTP",
                    "error-message"
                );

                return;
            }

            verifyOtpBtn.disabled = true;
            verifyOtpBtn.textContent = "Checking...";

            try {

                const response = await fetch(
                    `${API_URL}/verify-otp`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            email: email,
                            otp: otp
                        })
                    }
                );

                const data = await response.json();

                if (data.success) {

                    emailVerified = true;

                    emailInput.readOnly = true;
                    otpInput.readOnly = true;

                    verifyEmailBtn.style.display = "none";
                    verifyOtpBtn.style.display = "none";

                    showMessage(
                        "✓ Email verified successfully",
                        "success-message"
                    );

                } else {

                    showMessage(
                        data.message || "Invalid OTP",
                        "error-message"
                    );

                    verifyOtpBtn.textContent = "Confirm";
                }

            } catch (error) {

                console.error("Verification Error:", error);

                showMessage(
                    "Cannot connect to server",
                    "error-message"
                );

                verifyOtpBtn.textContent = "Confirm";

            } finally {

                verifyOtpBtn.disabled = false;
            }
        });
    }

    // ========================================
    // RESET OTP IF EMAIL CHANGES
    // ========================================

    if (emailInput) {

        emailInput.addEventListener("input", function () {

            if (emailInput.readOnly) return;

            emailVerified = false;

            if (otpGroup) {
                otpGroup.classList.add("hidden");
            }

            if (otpInput) {
                otpInput.value = "";
            }

            if (verificationMessage) {
                verificationMessage.textContent = "";
            }
        });
    }

    // ========================================
    // RESET PASSWORD
    // ========================================

    if (form) {

        form.addEventListener("submit", async function (event) {

            event.preventDefault();

            // Email must be verified first
            if (!emailVerified) {

                alert(
                    "Please verify your email using the OTP before resetting your password."
                );

                return;
            }

            const email = emailInput.value.trim();
            const newPassword = newPasswordInput.value;
            const confirmPassword = confirmPasswordInput.value;

            // ========================================
            // EMAIL VALIDATION
            // ========================================

            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!email) {
                alert("Please enter your official email.");
                return;
            }

            if (!emailPattern.test(email)) {
                alert("Please enter a valid official email.");
                return;
            }

            // ========================================
            // PASSWORD VALIDATION
            // ========================================

            if (!newPassword) {
                alert("Please enter a new password.");
                return;
            }

            if (!window.isStrongPassword(newPassword)) {

                alert(
                    "Password must contain at least 8 characters, " +
                    "an uppercase letter, a lowercase letter, " +
                    "a number, and a special character."
                );

                newPasswordInput.focus();
                return;
            }

            if (!confirmPassword) {
                alert("Please confirm your new password.");
                return;
            }

            if (newPassword !== confirmPassword) {
                alert("Passwords do not match.");
                confirmPasswordInput.focus();
                return;
            }

            // ========================================
            // SUBMIT BUTTON
            // ========================================

            const submitBtn = form.querySelector(
                'button[type="submit"]'
            );

            try {

                if (submitBtn) {
                    submitBtn.disabled = true;
                    submitBtn.textContent = "Updating...";
                }

                // ========================================
                // SEND RESET REQUEST TO BACKEND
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
                            newPassword: newPassword
                        })
                    }
                );

                const data = await response.json();

                // ========================================
                // SUCCESS / FAILURE
                // ========================================

                if (response.ok && data.success) {

                    alert(
                        "Password reset successful! " +
                        "Please login with your new password."
                    );

                    form.reset();

                    window.location.href = "official-login.html";

                } else {

                    alert(
                        data.message ||
                        "Password reset failed. Please try again."
                    );
                }

            } catch (error) {

                console.error("Password reset error:", error);

                alert("Unable to connect to server.");

            } finally {

                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML =
                        '<i class="fa-solid fa-rotate-right"></i> Reset Password';
                }
            }
        });
    }
});
