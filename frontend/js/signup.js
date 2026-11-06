const API_URL = "https://raiseit-1.onrender.com/api";
let emailVerified = false;

// ========================================
// EMAIL OTP ELEMENTS
// ========================================

const emailInput = document.getElementById("email");
const verifyEmailBtn = document.getElementById("verifyEmailBtn");
const otpGroup = document.getElementById("otpGroup");
const otpInput = document.getElementById("otp");
const verifyOtpBtn = document.getElementById("verifyOtpBtn");
const verificationMessage = document.getElementById("verificationMessage");


// ========================================
// SHOW MESSAGE
// ========================================

function showMessage(message, type) {

    verificationMessage.textContent = message;

    verificationMessage.className =
        "verification-message " + type;
}


// ========================================
// SEND OTP
// ========================================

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

            otpGroup.classList.remove("hidden");

            showMessage(
                "OTP sent to your email successfully",
                "success-message"
            );

            verifyEmailBtn.textContent = "Resend";

        }

        else {

            showMessage(
                data.message || "Failed to send OTP",
                "error-message"
            );

            verifyEmailBtn.textContent = "Verify";
        }

    }

    catch (error) {

        console.error("OTP Error:", error);

        showMessage(
            "Cannot connect to server",
            "error-message"
        );

        verifyEmailBtn.textContent = "Verify";
    }


    verifyEmailBtn.disabled = false;

});


// ========================================
// VERIFY OTP
// ========================================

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
    `       ${API_URL}/verify-otp`,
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

        }

        else {

            showMessage(
                data.message || "Invalid OTP",
                "error-message"
            );

            verifyOtpBtn.textContent = "Confirm";
        }

    }

    catch (error) {

        console.error("Verification Error:", error);

        showMessage(
            "Cannot connect to server",
            "error-message"
        );

        verifyOtpBtn.textContent = "Confirm";
    }


    verifyOtpBtn.disabled = false;

});


// ========================================
// RESET OTP IF EMAIL CHANGES
// ========================================

emailInput.addEventListener("input", function () {

    if (emailInput.readOnly) {
        return;
    }

    emailVerified = false;

    otpGroup.classList.add("hidden");

    otpInput.value = "";

    verificationMessage.textContent = "";

});


// ========================================
// OTHER DESIGNATION
// ========================================

const designation =
    document.getElementById("designation");

const otherDesignationGroup =
    document.getElementById("otherDesignationGroup");


if (designation && otherDesignationGroup) {

    designation.addEventListener(
        "change",
        function () {

            if (designation.value === "Other") {

                otherDesignationGroup
                    .classList
                    .remove("hidden");

            }

            else {

                otherDesignationGroup
                    .classList
                    .add("hidden");

            }

        }
    );

}


// ========================================
// OTHER DISTRICT
// ========================================

const district =
    document.getElementById("district");

const otherDistrictGroup =
    document.getElementById("otherDistrictGroup");


if (district && otherDistrictGroup) {

    district.addEventListener(
        "change",
        function () {

            if (district.value === "Other") {

                otherDistrictGroup
                    .classList
                    .remove("hidden");

            }

            else {

                otherDistrictGroup
                    .classList
                    .add("hidden");

            }

        }
    );

}


// ========================================
// SHOW / HIDE PASSWORD
// ========================================

document
    .querySelectorAll(".toggle-password")
    .forEach(function (icon) {

        icon.addEventListener(
            "click",
            function () {

                const input =
                    icon.previousElementSibling;


                if (input.type === "password") {

                    input.type = "text";

                    icon.classList.remove("fa-eye");

                    icon.classList.add(
                        "fa-eye-slash"
                    );

                }

                else {

                    input.type = "password";

                    icon.classList.remove(
                        "fa-eye-slash"
                    );

                    icon.classList.add(
                        "fa-eye"
                    );

                }

            }
        );

    });


// ========================================
// CREATE ACCOUNT
// ========================================

const signupForm =
    document.getElementById("signupForm");


signupForm.addEventListener(
    "submit",

    async function (event) {

        event.preventDefault();


        // CHECK EMAIL VERIFICATION

        if (!emailVerified) {

            alert(
                "Please verify your email first"
            );

            return;
        }


        // CHECK PASSWORD

        const password =
            document
                .getElementById("password")
                .value;


        const confirmPassword =
            document
                .getElementById("confirmPassword")
                .value;


        if (password !== confirmPassword) {

            alert(
                "Passwords do not match"
            );

            return;
        }


        // ========================================
        // HANDLE OTHER DESIGNATION
        // ========================================

        let finalDesignation =
            designation.value;


        if (designation.value === "Other") {

            finalDesignation =
                document
                    .getElementById(
                        "otherDesignation"
                    )
                    .value
                    .trim();


            if (!finalDesignation) {

                alert(
                    "Please enter your designation"
                );

                return;
            }

        }


        // ========================================
        // HANDLE OTHER DISTRICT
        // ========================================

        let finalDistrict =
            district.value;


        if (district.value === "Other") {

            finalDistrict =
                document
                    .getElementById(
                        "otherDistrict"
                    )
                    .value
                    .trim();


            if (!finalDistrict) {

                alert(
                    "Please enter your district"
                );

                return;
            }

        }


        // ========================================
        // COLLECT FORM DATA
        // ========================================

        const userData = {

            fullname:
                document
                    .getElementById("fullname")
                    .value
                    .trim(),

            email:
                emailInput.value
                    .trim(),

            mobile:
                document
                    .getElementById("mobile")
                    .value
                    .trim(),

            department:
                document
                    .getElementById("department")
                    .value,

            designation:
                finalDesignation,

            district:
                finalDistrict,

            mandal:
                document
                    .getElementById("mandal")
                    .value
                    .trim(),

            village:
                document
                    .getElementById("village")
                    .value
                    .trim(),

            password:
                password

        };

// ================= PASSWORD VALIDATION =================

const passwordInput = document.getElementById("password");

const passwordRules = [
    {
        id: "lengthCheck",
        test: password => password.length >= 8
    },
    {
        id: "uppercaseCheck",
        test: password => /[A-Z]/.test(password)
    },
    {
        id: "lowercaseCheck",
        test: password => /[a-z]/.test(password)
    },
    {
        id: "numberCheck",
        test: password => /[0-9]/.test(password)
    },
    {
        id: "specialCheck",
        test: password => /[^A-Za-z0-9]/.test(password)
    }
];

// Update requirements while typing

passwordInput.addEventListener("input", function () {

    const password = passwordInput.value;

    passwordRules.forEach(rule => {

        const requirement = document.getElementById(rule.id);
        const icon = requirement.querySelector("i");

        const isValid = rule.test(password);

        requirement.classList.toggle("valid", isValid);

        if (isValid) {

            icon.classList.remove("fa-circle-xmark");
            icon.classList.add("fa-circle-check");

        } else {

            icon.classList.remove("fa-circle-check");
            icon.classList.add("fa-circle-xmark");

        }

    });

});

// Check whether all password requirements are satisfied

function isPasswordValid() {

    const password = passwordInput.value;

    return passwordRules.every(rule => rule.test(password));

}
        // ========================================
        // SEND DATA TO BACKEND
        // ========================================
if (!isPasswordValid()) {

    alert(
        "Please satisfy all password requirements before creating your account."
    );

    passwordInput.focus();

    return;

}
        try {

            const signupBtn =
                document
                    .getElementById("signupBtn");


            signupBtn.disabled = true;

            signupBtn.innerHTML =
                "Creating Account...";


            const response = await fetch(
                `${API_URL}/register-official`, 

                {

                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body:
                        JSON.stringify(userData)

                }

            );


            const data =
                await response.json();


            if (data.success) {

                alert(
                    "Registration successful!"
                );


                // SAVE OFFICIAL DATA

                localStorage.setItem(
                    "official",
                    JSON.stringify(data.official)
                );


                // GO TO PROFILE PAGE

                window.location.href =
                    "profile.html";

            }

            else {

                alert(
                    data.message ||
                    "Registration failed"
                );


                signupBtn.disabled = false;

                signupBtn.innerHTML =
                    '<i class="fa-solid fa-user-plus"></i> Create Account';

            }

        }

        catch (error) {

            console.error(
                "Registration Error:",
                error
            );


            alert(
                "Cannot connect to server"
            );


            const signupBtn =
                document
                    .getElementById("signupBtn");


            signupBtn.disabled = false;


            signupBtn.innerHTML =
                '<i class="fa-solid fa-user-plus"></i> Create Account';

        }

    }

);
