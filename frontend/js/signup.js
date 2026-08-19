document.addEventListener("DOMContentLoaded", function () {

    console.log("Government registration page loaded");


    /* =====================================================
       ELEMENTS
    ===================================================== */

    const form =
        document.getElementById("signupForm");

    const department =
        document.getElementById("department");

    const designation =
        document.getElementById("designation");

    const district =
        document.getElementById("district");

    const otherDesignationGroup =
        document.getElementById("otherDesignationGroup");

    const otherDistrictGroup =
        document.getElementById("otherDistrictGroup");

    const otherDesignation =
        document.getElementById("otherDesignation");

    const otherDistrict =
        document.getElementById("otherDistrict");

    const signupBtn =
        document.getElementById("signupBtn");


    /* =====================================================
       DESIGNATION - OTHER
    ===================================================== */

    if (designation) {

        designation.addEventListener(
            "change",
            function () {

                if (this.value === "Other") {

                    otherDesignationGroup
                        .classList
                        .remove("hidden");

                    otherDesignation.required = true;

                } else {

                    otherDesignationGroup
                        .classList
                        .add("hidden");

                    otherDesignation.required = false;

                    otherDesignation.value = "";
                }

            }
        );
    }


    /* =====================================================
       DISTRICT - OTHER
    ===================================================== */

    if (district) {

        district.addEventListener(
            "change",
            function () {

                if (this.value === "Other") {

                    otherDistrictGroup
                        .classList
                        .remove("hidden");

                    otherDistrict.required = true;

                } else {

                    otherDistrictGroup
                        .classList
                        .add("hidden");

                    otherDistrict.required = false;

                    otherDistrict.value = "";
                }

            }
        );
    }


    /* =====================================================
       SHOW / HIDE PASSWORD
    ===================================================== */

    const toggleIcons =
        document.querySelectorAll(
            ".toggle-password"
        );


    toggleIcons.forEach(function (icon) {

        icon.addEventListener(
            "click",
            function () {

                const input =
                    this
                    .parentElement
                    .querySelector("input");

                if (!input) {
                    return;
                }


                if (input.type === "password") {

                    input.type = "text";

                    this.classList.remove(
                        "fa-eye"
                    );

                    this.classList.add(
                        "fa-eye-slash"
                    );

                } else {

                    input.type = "password";

                    this.classList.remove(
                        "fa-eye-slash"
                    );

                    this.classList.add(
                        "fa-eye"
                    );
                }

            }
        );

    });


    /* =====================================================
       REGISTRATION
    ===================================================== */

    if (!form) {

        console.error(
            "signupForm not found"
        );

        return;
    }


    form.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();


            /* =============================================
               GET VALUES
            ============================================= */

            const fullname =
                document
                .getElementById("fullname")
                .value
                .trim();


            const email =
                document
                .getElementById("email")
                .value
                .trim();


            const mobile =
                document
                .getElementById("mobile")
                .value
                .trim();


            let departmentValue =
                department.value;


            let designationValue =
                designation.value;


            let districtValue =
                district.value;


            const mandal =
                document
                .getElementById("mandal")
                .value
                .trim();


            const village =
                document
                .getElementById("village")
                .value
                .trim();


            const password =
                document
                .getElementById("password")
                .value;


            const confirmPassword =
                document
                .getElementById("confirmPassword")
                .value;


            const agree =
                document
                .getElementById("agree")
                .checked;


            /* =============================================
               OTHER VALUES
            ============================================= */

            if (
                designationValue === "Other"
            ) {

                designationValue =
                    otherDesignation.value.trim();
            }


            if (
                districtValue === "Other"
            ) {

                districtValue =
                    otherDistrict.value.trim();
            }


            /* =============================================
               VALIDATION
            ============================================= */

            if (!fullname) {

                alert(
                    "Please enter your full name."
                );

                return;
            }


            const emailPattern =
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


            if (
                !emailPattern.test(email)
            ) {

                alert(
                    "Please enter a valid official email."
                );

                return;
            }


            if (
                !/^[6-9]\d{9}$/.test(mobile)
            ) {

                alert(
                    "Enter a valid 10-digit mobile number."
                );

                return;
            }


            if (!departmentValue) {

                alert(
                    "Please select your department."
                );

                return;
            }


            if (!designationValue) {

                alert(
                    "Please select your designation."
                );

                return;
            }


            if (!districtValue) {

                alert(
                    "Please select your district."
                );

                return;
            }


            if (!mandal) {

                alert(
                    "Please enter your mandal."
                );

                return;
            }


            if (!village) {

                alert(
                    "Please enter your village / gram panchayat."
                );

                return;
            }


            if (password.length < 8) {

                alert(
                    "Password must contain at least 8 characters."
                );

                return;
            }


            if (
                password !== confirmPassword
            ) {

                alert(
                    "Passwords do not match."
                );

                return;
            }


            if (!agree) {

                alert(
                    "Please accept the declaration."
                );

                return;
            }


            /* =============================================
               DISABLE BUTTON
            ============================================= */

            if (signupBtn) {

                signupBtn.disabled = true;

                signupBtn.innerHTML =
                    '<i class="fa-solid fa-spinner fa-spin"></i> Creating Account...';
            }


            /* =============================================
               DATA TO BACKEND
            ============================================= */

            const officialData = {

                fullname: fullname,

                email: email,

                mobile: mobile,

                department: departmentValue,

                designation: designationValue,

                district: districtValue,

                mandal: mandal,

                village: village,

                password: password
            };


            console.log(
                "Sending registration data..."
            );


            /* =============================================
               SEND TO BACKEND
            ============================================= */

            try {

                const response =
                    await fetch(
                        "http://localhost:5000/api/officials/register",
                        {

                            method: "POST",

                            headers: {

                                "Content-Type":
                                    "application/json"

                            },

                            body:
                                JSON.stringify(
                                    officialData
                                )
                        }
                    );


                const data =
                    await response.json();


                console.log(
                    "Registration response:",
                    data
                );


                /* =========================================
                   SUCCESS
                ========================================= */

                if (
                    response.ok &&
                    data.success
                ) {

                    /*
                       Save official information
                       temporarily for profile page.
                    */

                    if (data.official) {

                        localStorage.setItem(
                            "official_profile",
                            JSON.stringify(
                                data.official
                            )
                        );

                    }


                    if (data.token) {

                        localStorage.setItem(
                            "official_token",
                            data.token
                        );

                    }


                    alert(
                        "Registration successful!"
                    );


                    /*
                       OPEN PROFILE PAGE
                    */

                    window.location.href =
                        "profile.html";


                    return;
                }


                /* =========================================
                   BACKEND ERROR
                ========================================= */

                alert(
                    data.message ||
                    "Registration failed."
                );


                if (signupBtn) {

                    signupBtn.disabled = false;

                    signupBtn.innerHTML =
                        '<i class="fa-solid fa-user-plus"></i> Create Account';

                }

            }


            catch (error) {

                console.error(
                    "Registration error:",
                    error
                );


                alert(
                    "Unable to connect to RaiseIt server. " +
                    "Please make sure the backend is running."
                );


                if (signupBtn) {

                    signupBtn.disabled = false;

                    signupBtn.innerHTML =
                        '<i class="fa-solid fa-user-plus"></i> Create Account';

                }

            }

        }
    );

});