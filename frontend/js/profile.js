document.addEventListener("DOMContentLoaded", async function () {

    console.log("RaiseIt profile page loaded");

    // =====================================================
    // CHECK SERVER SESSION FIRST
    // =====================================================

    try {

        const sessionResponse = await fetch(
            "https://raiseit-1.onrender.com/api/officials/session",
            {
                method: "GET",
                credentials: "include",
                cache: "no-store"
            }
        );

        if (!sessionResponse.ok) {

            console.warn(
                "Official session is invalid. Redirecting to login."
            );

            // Remove locally stored official data
            localStorage.removeItem("official");

            window.location.replace("official-login.html");

            return;
        }

        const sessionData = await sessionResponse.json();

        if (
            !sessionData.success ||
            !sessionData.loggedIn ||
            sessionData.role !== "official"
        ) {

            console.warn(
                "Official is not authenticated."
            );

            localStorage.removeItem("official");

            window.location.replace("official-login.html");

            return;
        }

        console.log(
            "Official server session verified:",
            sessionData
        );

    } catch (error) {

        console.error(
            "Unable to verify official session:",
            error
        );

        localStorage.removeItem("official");

        window.location.replace("official-login.html");

        return;
    }


    // =====================================================
    // OPEN CHANGE PASSWORD MODAL
    // =====================================================

    const params =
        new URLSearchParams(window.location.search);

    if (params.get("changePassword") === "true") {

        const changePasswordModal =
            document.getElementById("changePasswordModal");

        if (changePasswordModal) {
            changePasswordModal.hidden = false;
        }
    }


    // =====================================================
    // GET REGISTERED OFFICIAL
    // =====================================================

    const savedProfile =
        localStorage.getItem("official");

    if (!savedProfile) {

        console.warn(
            "No official profile found in localStorage"
        );

        alert(
            "Official profile not found. Please register or login."
        );

        window.location.replace(
            "official-login.html"
        );

        return;
    }


    let official;

    try {

        official = JSON.parse(savedProfile);

    } catch (error) {

        console.error(
            "Invalid profile data:",
            error
        );

        localStorage.removeItem("official");

        window.location.replace(
            "official-login.html"
        );

        return;
    }


    console.log(
        "Loaded official:",
        official
    );


    // =====================================================
    // HELPER
    // =====================================================

    function setText(id, value) {

        const element = document.getElementById(id);

        if (element) {
            element.textContent = value || "-";
        }
    }


    // =====================================================
    // FORMAT OFFICIAL ID
    // =====================================================

    const officialId =
        official.id ? "OFF-" + official.id : "-";


    // =====================================================
    // JOINED DATE
    // =====================================================

    let joinedDate = "-";

    if (official.created_at) {

        const date = new Date(official.created_at);

        if (!isNaN(date.getTime())) {

            joinedDate = date.toLocaleDateString(
                "en-IN",
                {
                    day: "2-digit",
                    month: "long",
                    year: "numeric"
                }
            );
        }
    }


    // =====================================================
    // PROFILE SUMMARY
    // =====================================================

    setText("profile-name", official.fullname);
    setText("profile-role", official.designation);
    setText("profile-official-id", officialId);
    setText("profile-department", official.department);
    setText("profile-joined", joinedDate);


    // =====================================================
    // ACCOUNT DETAILS
    // =====================================================

    setText("detail-official-id", officialId);
    setText("detail-department", official.department);
    setText("detail-designation", official.designation);
    setText("detail-email", official.email);
    setText("detail-mobile", official.mobile);
    setText("detail-district", official.district);
    setText("detail-mandal", official.mandal);
    setText("detail-village", official.village);
    setText("detail-joined", joinedDate);


    // =====================================================
    // EDIT PROFILE FORM INPUTS
    // =====================================================

    const fullNameInput =
        document.getElementById("fullName");

    const emailInput =
        document.getElementById("email");

    const phoneInput =
        document.getElementById("phone");

    const departmentInput =
        document.getElementById("department");

    const designationInput =
        document.getElementById("designation");

    const districtInput =
        document.getElementById("district");

    const mandalInput =
        document.getElementById("mandal");

    const villageInput =
        document.getElementById("village");


    if (fullNameInput)
        fullNameInput.value = official.fullname || "";

    if (emailInput)
        emailInput.value = official.email || "";

    if (phoneInput)
        phoneInput.value = official.mobile || "";

    if (departmentInput)
        departmentInput.value = official.department || "";

    if (designationInput)
        designationInput.value = official.designation || "";

    if (districtInput)
        districtInput.value = official.district || "";

    if (mandalInput)
        mandalInput.value = official.mandal || "";

    if (villageInput)
        villageInput.value = official.village || "";


    // =====================================================
    // EDIT PROFILE MODAL
    // =====================================================

    const editProfileBtn =
        document.getElementById("editProfileBtn");

    const editProfileModal =
        document.getElementById("editProfileModal");


    if (editProfileBtn && editProfileModal) {

        editProfileBtn.addEventListener(
            "click",
            function () {

                editProfileModal.hidden = false;

            }
        );
    }


    // =====================================================
    // CHANGE PASSWORD MODAL
    // =====================================================

    const changePasswordBtn =
        document.getElementById("changePasswordBtn");

    const changePasswordModal =
        document.getElementById("changePasswordModal");


    if (changePasswordBtn && changePasswordModal) {

        changePasswordBtn.addEventListener(
            "click",
            function () {

                changePasswordModal.hidden = false;

            }
        );
    }


    // =====================================================
    // CLOSE MODALS
    // =====================================================

    const closeButtons =
        document.querySelectorAll("[data-close-modal]");


    closeButtons.forEach(function (button) {

        button.addEventListener(
            "click",
            function () {

                const modal =
                    this.closest(".modal-overlay");

                if (modal) {
                    modal.hidden = true;
                }

            }
        );

    });


    // =====================================================
    // EDIT PROFILE
    // =====================================================

    const editProfileForm =
        document.getElementById("editProfileForm");


    if (editProfileForm) {

        editProfileForm.addEventListener(
            "submit",
            function (event) {

                event.preventDefault();

                official.fullname =
                    fullNameInput.value.trim();

                official.mobile =
                    phoneInput.value.trim();

                official.department =
                    departmentInput.value.trim();

                official.designation =
                    designationInput.value.trim();

                official.district =
                    districtInput.value.trim();

                official.mandal =
                    mandalInput.value.trim();

                official.village =
                    villageInput.value.trim();


                localStorage.setItem(
                    "official",
                    JSON.stringify(official)
                );


                setText(
                    "profile-name",
                    official.fullname
                );

                setText(
                    "profile-role",
                    official.designation
                );

                setText(
                    "profile-department",
                    official.department
                );

                setText(
                    "detail-department",
                    official.department
                );

                setText(
                    "detail-designation",
                    official.designation
                );

                setText(
                    "detail-mobile",
                    official.mobile
                );

                setText(
                    "detail-district",
                    official.district
                );

                setText(
                    "detail-mandal",
                    official.mandal
                );

                setText(
                    "detail-village",
                    official.village
                );


                editProfileModal.hidden = true;

                alert("Profile updated successfully.");

            }
        );
    }


    // =====================================================
    // CHANGE PASSWORD
    // =====================================================

    const changePasswordForm =
        document.getElementById("changePasswordForm");


    if (changePasswordForm) {

        changePasswordForm.addEventListener(
            "submit",
            async function (event) {

                event.preventDefault();


                const currentPassword =
                    document.getElementById(
                        "currentPassword"
                    ).value;

                const newPassword =
                    document.getElementById(
                        "newPassword"
                    ).value;

                const confirmPassword =
                    document.getElementById(
                        "confirmPassword"
                    ).value;


                // VALIDATION

                if (newPassword.length < 8) {

                    alert(
                        "New password must contain at least 8 characters."
                    );

                    return;
                }


                if (newPassword !== confirmPassword) {

                    alert(
                        "New passwords do not match."
                    );

                    return;
                }


                try {

                    const response =
                        await fetch(
                      "https://raiseit-1.onrender.com/api/officials/change-password",
                            {
                                method: "POST",

                                headers: {
                                    "Content-Type":
                                        "application/json"
                                },

                                credentials: "include",

                                body: JSON.stringify({
                                    currentPassword:
                                        currentPassword,

                                    newPassword:
                                        newPassword
                                })
                            }
                        );


                    const data =
                        await response.json();


                    if (!response.ok) {

                        alert(
                            data.message ||
                            "Failed to change password."
                        );

                        return;
                    }


                    alert(
                        data.message ||
                        "Password changed successfully."
                    );


                    changePasswordForm.reset();

                    changePasswordModal.hidden = true;

                } catch (error) {

                    console.error(
                        "Change password error:",
                        error
                    );

                    alert(
                        "Unable to connect to the server."
                    );
                }

            }
        );
    }


    // =====================================================
    // PROFILE PHOTO
    // =====================================================

    const changeProfilePhotoBtn =
        document.getElementById(
            "changeProfilePhotoBtn"
        );

    const profilePhotoInput =
        document.getElementById(
            "profilePhotoInput"
        );

    const profileImage =
        document.getElementById(
            "profileImage"
        );

    const topbarAvatar =
        document.querySelector(
            ".topbar__avatar"
        );


    if (changeProfilePhotoBtn && profilePhotoInput) {

        changeProfilePhotoBtn.addEventListener(
            "click",
            function () {

                profilePhotoInput.click();

            }
        );
    }


    if (profilePhotoInput) {

        profilePhotoInput.addEventListener(
            "change",
            function () {

                const file = this.files[0];

                if (!file) return;


                if (!file.type.startsWith("image/")) {

                    alert("Please select a valid image.");

                    return;
                }


                const reader = new FileReader();


                reader.onload = function (event) {

                    const imageData =
                        event.target.result;


                    if (profileImage) {
                        profileImage.src = imageData;
                    }


                    if (topbarAvatar) {
                        topbarAvatar.src = imageData;
                    }


                    localStorage.setItem(
                        "raiseitProfilePhoto",
                        imageData
                    );

                };


                reader.readAsDataURL(file);

            }
        );
    }


    // =====================================================
    // LOAD SAVED PROFILE PHOTO
    // =====================================================

    const savedProfilePhoto =
        localStorage.getItem(
            "raiseitProfilePhoto"
        );


    if (savedProfilePhoto) {

        if (profileImage) {
            profileImage.src = savedProfilePhoto;
        }

        if (topbarAvatar) {
            topbarAvatar.src = savedProfilePhoto;
        }
    }

});