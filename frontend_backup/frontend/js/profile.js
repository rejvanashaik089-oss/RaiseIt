document.addEventListener("DOMContentLoaded", function () {

    console.log("RaiseIt profile page loaded");


    // =====================================================
    // GET REGISTERED OFFICIAL
    // =====================================================

    const savedProfile =
        localStorage.getItem("official_profile");


    if (!savedProfile) {

        console.warn(
            "No official profile found in localStorage"
        );

        alert(
            "Official profile not found. Please register or login."
        );

        window.location.href =
            "official-login.html";

        return;

    }


    let official;

    try {

        official =
            JSON.parse(savedProfile);

    } catch (error) {

        console.error(
            "Invalid profile data:",
            error
        );

        localStorage.removeItem(
            "official_profile"
        );

        window.location.href =
            "official-login.html";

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

        const element =
            document.getElementById(id);

        if (element) {

            element.textContent =
                value || "-";

        }

    }


    // =====================================================
    // FORMAT OFFICIAL ID
    // =====================================================

    const officialId =
        official.id
            ? "OFF-" + official.id
            : "-";


    // =====================================================
    // JOINED DATE
    // =====================================================

    let joinedDate = "-";


    if (official.created_at) {

        const date =
            new Date(
                official.created_at
            );

        if (!isNaN(date.getTime())) {

            joinedDate =
                date.toLocaleDateString(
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

    setText(
        "profile-name",
        official.fullname
    );


    setText(
        "profile-role",
        official.designation
    );


    setText(
        "profile-official-id",
        officialId
    );


    setText(
        "profile-department",
        official.department
    );


    setText(
        "profile-joined",
        joinedDate
    );


    // =====================================================
    // ACCOUNT DETAILS
    // =====================================================

    setText(
        "detail-official-id",
        officialId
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
        "detail-email",
        official.email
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


    setText(
        "detail-joined",
        joinedDate
    );


    // =====================================================
    // EDIT PROFILE FORM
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


    if (fullNameInput) {

        fullNameInput.value =
            official.fullname || "";

    }


    if (emailInput) {

        emailInput.value =
            official.email || "";

    }


    if (phoneInput) {

        phoneInput.value =
            official.mobile || "";

    }


    if (departmentInput) {

        departmentInput.value =
            official.department || "";

    }


    if (designationInput) {

        designationInput.value =
            official.designation || "";

    }


    if (districtInput) {

        districtInput.value =
            official.district || "";

    }


    if (mandalInput) {

        mandalInput.value =
            official.mandal || "";

    }


    if (villageInput) {

        villageInput.value =
            official.village || "";

    }


    // =====================================================
    // EDIT PROFILE MODAL
    // =====================================================

    const editProfileBtn =
        document.getElementById(
            "editProfileBtn"
        );

    const editProfileModal =
        document.getElementById(
            "editProfileModal"
        );


    if (
        editProfileBtn &&
        editProfileModal
    ) {

        editProfileBtn.addEventListener(
            "click",
            function () {

                editProfileModal.hidden =
                    false;

            }
        );

    }


    // =====================================================
    // CHANGE PASSWORD MODAL
    // =====================================================

    const changePasswordBtn =
        document.getElementById(
            "changePasswordBtn"
        );

    const changePasswordModal =
        document.getElementById(
            "changePasswordModal"
        );


    if (
        changePasswordBtn &&
        changePasswordModal
    ) {

        changePasswordBtn.addEventListener(
            "click",
            function () {

                changePasswordModal.hidden =
                    false;

            }
        );

    }


    // =====================================================
    // CLOSE MODALS
    // =====================================================

    const closeButtons =
        document.querySelectorAll(
            "[data-close-modal]"
        );


    closeButtons.forEach(
        function (button) {

            button.addEventListener(
                "click",
                function () {

                    const modal =
                        this.closest(
                            ".modal-overlay"
                        );

                    if (modal) {

                        modal.hidden =
                            true;

                    }

                }
            );

        }
    );


    // =====================================================
    // EDIT PROFILE
    // =====================================================

    const editProfileForm =
        document.getElementById(
            "editProfileForm"
        );


    if (editProfileForm) {

        editProfileForm.addEventListener(
            "submit",
            function (event) {

                event.preventDefault();


                // Update local profile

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


                // Save updated profile

                localStorage.setItem(
                    "official_profile",
                    JSON.stringify(official)
                );


                // Update page immediately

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


                editProfileModal.hidden =
                    true;


                alert(
                    "Profile updated successfully."
                );

            }
        );

    }


    // =====================================================
    // CHANGE PASSWORD
    // =====================================================

    const changePasswordForm =
        document.getElementById(
            "changePasswordForm"
        );


    if (changePasswordForm) {

        changePasswordForm.addEventListener(
            "submit",
            function (event) {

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


                if (
                    newPassword.length < 8
                ) {

                    alert(
                        "New password must contain at least 8 characters."
                    );

                    return;

                }


                if (
                    newPassword !==
                    confirmPassword
                ) {

                    alert(
                        "New passwords do not match."
                    );

                    return;

                }


                /*
                 * IMPORTANT:
                 * Actual password change will later
                 * be connected to the backend.
                 */

                console.log(
                    "Password change requested"
                );


                changePasswordModal.hidden =
                    true;


                changePasswordForm.reset();


                alert(
                    "Password change will be connected to the secure backend."
                );

            }
        );

    }


});
/* =====================================================
   PROFILE PHOTO CHANGE
===================================================== */

const changeProfilePhotoBtn = document.getElementById(
    "changeProfilePhotoBtn"
);

const profilePhotoInput = document.getElementById(
    "profilePhotoInput"
);

const profileImage = document.getElementById(
    "profileImage"
);

const topbarAvatar = document.querySelector(
    ".topbar__avatar"
);


/* Open camera / file picker */

if (changeProfilePhotoBtn && profilePhotoInput) {

    changeProfilePhotoBtn.addEventListener("click", () => {

        profilePhotoInput.click();

    });

}


/* When user selects or captures photo */

if (profilePhotoInput) {

    profilePhotoInput.addEventListener("change", function () {

        const file = this.files[0];

        if (!file) return;


        /* Check if selected file is an image */

        if (!file.type.startsWith("image/")) {

            alert("Please select a valid image.");

            return;

        }


        const reader = new FileReader();


        reader.onload = function (event) {

            const imageData = event.target.result;


            /* Change profile image */

            if (profileImage) {

                profileImage.src = imageData;

            }


            /* Change topbar image also */

            if (topbarAvatar) {

                topbarAvatar.src = imageData;

            }


            /* Save temporarily in browser */

            localStorage.setItem(
                "raiseitProfilePhoto",
                imageData
            );

        };


        reader.readAsDataURL(file);

    });

}


/* Load saved profile photo when page opens */

document.addEventListener("DOMContentLoaded", () => {

    const savedProfilePhoto = localStorage.getItem(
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