document.addEventListener("DOMContentLoaded", function () {

    const department = document.getElementById("department");
    const otherDepartmentGroup = document.getElementById("otherDepartmentGroup");

    const designation = document.getElementById("designation");
    const otherDesignationGroup = document.getElementById("otherDesignationGroup");

    const district = document.getElementById("district");
    const otherDistrictGroup = document.getElementById("otherDistrictGroup");

    const form = document.getElementById("signupForm");

    // Department Other

    department.addEventListener("change", function () {
        if (this.value === "other") {
            otherDepartmentGroup.classList.remove("hidden");
        } else {
            otherDepartmentGroup.classList.add("hidden");
        }
    });

    // Designation Other

    designation.addEventListener("change", function () {
        if (this.value === "other") {
            otherDesignationGroup.classList.remove("hidden");
        } else {
            otherDesignationGroup.classList.add("hidden");
        }
    });

    // District Other

    district.addEventListener("change", function () {
        if (this.value === "other") {
            otherDistrictGroup.classList.remove("hidden");
        } else {
            otherDistrictGroup.classList.add("hidden");
        }
    });

    // Show / Hide Password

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

    // Form Validation

    form.addEventListener("submit", function (e) {

        e.preventDefault();

        const fullname = document.getElementById("fullname").value.trim();
        const email = document.getElementById("email").value.trim();
        const mobile = document.getElementById("mobile").value.trim();
        const employeeId = document.getElementById("employeeId").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;
        const agree = document.getElementById("agree").checked;

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (fullname === "") {
            alert("Please enter your full name.");
            return;
        }

        if (!emailPattern.test(email)) {
            alert("Please enter a valid official email.");
            return;
        }

        if (!/^[6-9]\d{9}$/.test(mobile)) {
            alert("Enter a valid 10-digit mobile number.");
            return;
        }

        if (employeeId === "") {
            alert("Please enter your Employee ID.");
            return;
        }

        if (password.length < 8) {
            alert("Password must contain at least 8 characters.");
            return;
        }

        if (password !== confirmPassword) {
            alert("Passwords do not match.");
            return;
        }

        if (!agree) {
            alert("Please accept the declaration.");
            return;
        }

        alert("Registration Successful!");

        //form.reset();
        window.location.href="profile.html";

        otherDepartmentGroup.classList.add("hidden");
        otherDesignationGroup.classList.add("hidden");
        otherDistrictGroup.classList.add("hidden");

    });

});