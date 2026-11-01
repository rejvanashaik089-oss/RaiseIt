document.addEventListener("DOMContentLoaded", () => {
    const API = "https://raiseit-1.onrender.com/api/officials";

    let official = null;
    let webcamStream = null;

    const $ = (id) => document.getElementById(id);

    // =================================================
    // API HELPER
    // =================================================

    async function apiRequest(endpoint, options = {}) {
        const response = await fetch(`${API}${endpoint}`, {
            credentials: "include",
            cache: "no-store",
            ...options
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(data.message || "Something went wrong");
        }

        return data;
    }

    function showMessage(message, type = "success") {
        // Use existing notification system if available.
        if (typeof window.showToast === "function") {
            window.showToast(message, type);
        } else {
            alert(message);
        }
    }

    // =================================================
    // MODAL HELPERS
    // =================================================

    function openModal(id) {
        const modal = $(id);
        if (!modal) return;

        modal.style.display = "flex";
        modal.classList.add("active");
    }

    function closeModal(id) {
        const modal = $(id);
        if (!modal) return;

        modal.classList.remove("active");
        modal.style.display = "none";
    }

    // =================================================
    // LOAD OFFICIAL PROFILE
    // =================================================

    async function loadProfile() {
        try {
            const session = await apiRequest("/session");

            if (
                !session.loggedIn ||
                session.role !== "official"
            ) {
                window.location.href = "official-login.html";
                return;
            }

            const result = await apiRequest("/profile");

            if (!result.success || !result.official) {
                throw new Error("Unable to load official profile");
            }

            official = result.official;

            localStorage.setItem(
                "official",
                JSON.stringify(official)
            );

            displayProfile();

        } catch (error) {
            console.error("Profile loading error:", error);

            if (
                error.message.toLowerCase().includes("login") ||
                error.message.toLowerCase().includes("not logged")
            ) {
                window.location.href = "official-login.html";
                return;
            }

            showMessage(error.message, "error");
        }
    }

    // =================================================
    // DISPLAY PROFILE DETAILS
    // =================================================

    function setText(id, value) {
        const element = $(id);

        if (element) {
            element.textContent = value || "Not provided";
        }
    }

    function displayProfile() {
        if (!official) return;

        setText("profile-name", official.fullname);
        setText("profile-role", official.designation);
        setText("profile-official-id", official.id);
        setText("profile-department", official.department);
        setText("profile-joined", formatDate(official.created_at));

        setText("detail-official-id", official.id);
        setText("detail-department", official.department);
        setText("detail-designation", official.designation);
        setText("detail-email", official.email);
        setText("detail-mobile", official.mobile);
        setText("detail-district", official.district);
        setText("detail-mandal", official.mandal);
        setText("detail-village", official.village);
        setText("detail-joined", formatDate(official.created_at));

        // Populate edit form
        const fields = {
            fullName: official.fullname,
            email: official.email,
            phone: official.mobile,
            department: official.department,
            designation: official.designation,
            district: official.district,
            mandal: official.mandal,
            village: official.village
        };

        Object.entries(fields).forEach(([id, value]) => {
            const element = $(id);

            if (element) {
                element.value = value || "";
            }
        });

        displayPhoto(official.profile_photo);
    }

    function formatDate(date) {
        if (!date) return "Not available";

        const parsedDate = new Date(date);

        if (isNaN(parsedDate.getTime())) {
            return "Not available";
        }

        return parsedDate.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }

    // =================================================
    // DISPLAY PROFILE PHOTO
    // =================================================

    function displayPhoto(photoUrl) {
        const defaultPhoto = "images/officer-avatar.svg";
        const imageUrl = photoUrl || defaultPhoto;

        const profileImage = $("profileImage");

        if (profileImage) {
            profileImage.src = imageUrl;
            profileImage.onerror = () => {
                profileImage.src = defaultPhoto;
            };
        }

        document.querySelectorAll(".topbar__avatar").forEach(element => {
            if (element.tagName === "IMG") {
                element.src = imageUrl;
                element.onerror = () => {
                    element.src = defaultPhoto;
                };
            }
        });
    }

    // =================================================
    // EDIT PROFILE
    // =================================================

    const editForm = $("editProfileForm");

    if (editForm) {
        editForm.addEventListener("submit", async (event) => {
            event.preventDefault();

            const submitButton = editForm.querySelector(
                'button[type="submit"]'
            );

            if (submitButton) submitButton.disabled = true;

            const profileData = {
                fullname: $("fullName")?.value.trim(),
                mobile: $("phone")?.value.trim(),
                department: $("department")?.value.trim(),
                designation: $("designation")?.value.trim(),
                district: $("district")?.value.trim(),
                mandal: $("mandal")?.value.trim(),
                village: $("village")?.value.trim()
            };

            if (
                !profileData.fullname ||
                !profileData.mobile ||
                !profileData.department ||
                !profileData.designation ||
                !profileData.district ||
                !profileData.mandal ||
                !profileData.village
            ) {
                showMessage("Please complete all profile fields.", "error");

                if (submitButton) submitButton.disabled = false;
                return;
            }

            if (!/^[6-9]\d{9}$/.test(profileData.mobile)) {
                showMessage("Enter a valid 10-digit mobile number.", "error");

                if (submitButton) submitButton.disabled = false;
                return;
            }

            try {
                const result = await apiRequest("/profile", {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(profileData)
                });

                official = result.official;

                localStorage.setItem(
                    "official",
                    JSON.stringify(official)
                );

                displayProfile();
                closeModal("editProfileModal");

                showMessage("Profile updated successfully!");

            } catch (error) {
                console.error("Profile update error:", error);
                showMessage(error.message, "error");

            } finally {
                if (submitButton) submitButton.disabled = false;
            }
        });
    }

    // =================================================
    // EDIT PROFILE MODAL BUTTONS
    // =================================================

    document.querySelectorAll(
        '[data-open-modal="editProfileModal"], #editProfileBtn'
    ).forEach(button => {
        button.addEventListener("click", () => {
            openModal("editProfileModal");
        });
    });

    document.querySelectorAll(
        '[data-close-modal="editProfileModal"]'
    ).forEach(button => {
        button.addEventListener("click", () => {
            closeModal("editProfileModal");
        });
    });

    // =================================================
    // CHANGE PASSWORD
    // =================================================

    const passwordForm = $("changePasswordForm");

    function validatePassword(password) {
        return {
            length: password.length >= 8,
            uppercase: /[A-Z]/.test(password),
            lowercase: /[a-z]/.test(password),
            number: /\d/.test(password),
            special: /[^A-Za-z0-9]/.test(password)
        };
    }

    function updatePasswordRules() {
        const password = $("newPassword")?.value || "";
        const rules = validatePassword(password);

        const ruleElements = {
            length: "rule-length",
            uppercase: "rule-uppercase",
            lowercase: "rule-lowercase",
            number: "rule-number",
            special: "rule-special"
        };

        Object.entries(ruleElements).forEach(([rule, id]) => {
            const element = $(id);

            if (element) {
                element.classList.toggle("valid", rules[rule]);
                element.classList.toggle("invalid", !rules[rule]);

                const icon = element.querySelector("i");

                if (icon) {
                    icon.className = rules[rule]
                        ? "fas fa-check-circle"
                        : "fas fa-circle";
                }
            }
        });

        updatePasswordMatch();

        return Object.values(rules).every(Boolean);
    }

    function updatePasswordMatch() {
        const newPassword = $("newPassword")?.value || "";
        const confirmPassword = $("confirmPassword")?.value || "";
        const message = $("passwordMatchMessage");

        if (!message) return;

        if (!confirmPassword) {
            message.textContent = "";
            return;
        }

        if (newPassword === confirmPassword) {
            message.textContent = "Passwords match";
            message.style.color = "green";
        } else {
            message.textContent = "Passwords do not match";
            message.style.color = "red";
        }
    }

    $("newPassword")?.addEventListener(
        "input",
        updatePasswordRules
    );

    $("confirmPassword")?.addEventListener(
        "input",
        updatePasswordMatch
    );

    // =================================================
    // PASSWORD VISIBILITY TOGGLE
    // =================================================

    document.querySelectorAll("[data-toggle-password]").forEach(button => {
        button.addEventListener("click", () => {
            const inputId = button.dataset.togglePassword;
            const input = $(inputId);

            if (!input) return;

            const showPassword = input.type === "password";

            input.type = showPassword ? "text" : "password";

            const icon = button.querySelector("i");

            if (icon) {
                icon.classList.toggle("fa-eye", !showPassword);
                icon.classList.toggle("fa-eye-slash", showPassword);
            }

            button.setAttribute(
                "aria-label",
                showPassword ? "Hide password" : "Show password"
            );
        });
    });

    // =================================================
    // SUBMIT NEW PASSWORD
    // =================================================

    if (passwordForm) {
        passwordForm.addEventListener("submit", async (event) => {
            event.preventDefault();

            const currentPassword = $("currentPassword")?.value || "";
            const newPassword = $("newPassword")?.value || "";
            const confirmPassword = $("confirmPassword")?.value || "";

            if (!currentPassword || !newPassword || !confirmPassword) {
                showMessage("Please fill in all password fields.", "error");
                return;
            }

            if (!updatePasswordRules()) {
                showMessage(
                    "Please satisfy all password requirements.",
                    "error"
                );
                return;
            }

            if (newPassword !== confirmPassword) {
                showMessage("Passwords do not match.", "error");
                return;
            }

            if (currentPassword === newPassword) {
                showMessage(
                    "New password must be different from current password.",
                    "error"
                );
                return;
            }

            const submitButton = passwordForm.querySelector(
                'button[type="submit"]'
            );

            if (submitButton) submitButton.disabled = true;

            try {
                const result = await apiRequest("/change-password", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        currentPassword,
                        newPassword
                    })
                });

                showMessage(
                    result.message || "Password changed successfully!"
                );

                passwordForm.reset();
                updatePasswordRules();

                closeModal("changePasswordModal");

            } catch (error) {
                console.error("Password change error:", error);
                showMessage(error.message, "error");

            } finally {
                if (submitButton) submitButton.disabled = false;
            }
        });
    }

    // =================================================
    // CHANGE PASSWORD MODAL BUTTONS
    // =================================================

    document.querySelectorAll(
        '[data-open-modal="changePasswordModal"], #changePasswordBtn'
    ).forEach(button => {
        button.addEventListener("click", () => {
            openModal("changePasswordModal");
        });
    });

    document.querySelectorAll(
        '[data-close-modal="changePasswordModal"]'
    ).forEach(button => {
        button.addEventListener("click", () => {
            closeModal("changePasswordModal");
        });
    });

    // =================================================
    // PROFILE PHOTO OPTIONS
    // =================================================

    const photoOptions = $("profilePhotoOptions");

    $("changeProfilePhotoBtn")?.addEventListener("click", (event) => {
        event.preventDefault();
        openModal("profilePhotoOptions");
    });

    $("closeProfilePhotoOptions")?.addEventListener("click", () => {
        closeModal("profilePhotoOptions");
    });

    // =================================================
    // PHOTO INPUT HELPERS
    // =================================================

    function openPhotoInput(inputId) {
        const input = $(inputId);

        if (input) {
            input.value = "";
            input.click();
        }
    }

    $("openUploadBtn")?.addEventListener("click", () => {
        closeModal("profilePhotoOptions");
        openPhotoInput("profileUploadInput");
    });

    $("openPhoneCameraBtn")?.addEventListener("click", () => {
        closeModal("profilePhotoOptions");
        openPhotoInput("profilePhoneCameraInput");
    });

    // =================================================
    // UPLOAD PHOTO TO CLOUDINARY
    // =================================================

    async function uploadProfilePhoto(file) {
        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            showMessage(
                "Please select a JPG, PNG or WEBP image.",
                "error"
            );
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            showMessage(
                "Profile photo must be smaller than 5 MB.",
                "error"
            );
            return;
        }

        const formData = new FormData();
        formData.append("profilePhoto", file);

        try {
            const result = await apiRequest("/profile/photo", {
                method: "POST",
                body: formData
            });

            if (!result.success) {
                throw new Error(result.message || "Upload failed");
            }

            official.profile_photo = result.profile_photo;

            localStorage.setItem(
                "official",
                JSON.stringify(official)
            );

            displayPhoto(result.profile_photo);

            closeModal("profilePhotoOptions");

            showMessage("Profile photo uploaded successfully!");

        } catch (error) {
            console.error("Photo upload error:", error);
            showMessage(error.message, "error");
        }
    }

    $("profileUploadInput")?.addEventListener("change", event => {
        uploadProfilePhoto(event.target.files[0]);
    });

    $("profilePhoneCameraInput")?.addEventListener("change", event => {
        uploadProfilePhoto(event.target.files[0]);
    });

    $("profilePhotoInput")?.addEventListener("change", event => {
        uploadProfilePhoto(event.target.files[0]);
    });

    // =================================================
    // REMOVE PROFILE PHOTO
    // =================================================

    $("removeProfilePhotoBtn")?.addEventListener("click", async () => {
        if (!official?.profile_photo) {
            showMessage("There is no profile photo to remove.", "error");
            return;
        }

        const confirmed = confirm(
            "Are you sure you want to remove your profile photo?"
        );

        if (!confirmed) return;

        try {
            const result = await apiRequest("/profile/photo", {
                method: "DELETE"
            });

            official.profile_photo = null;
            official.profile_photo_public_id = null;

            localStorage.setItem(
                "official",
                JSON.stringify(official)
            );

            displayPhoto(null);

            closeModal("profilePhotoOptions");

            showMessage(
                result.message || "Profile photo removed successfully!"
            );

        } catch (error) {
            console.error("Photo removal error:", error);
            showMessage(error.message, "error");
        }
    });

    // =================================================
    // WEBCAM
    // =================================================

    async function openWebcam() {
        try {
            const video = $("profileWebcamVideo");

            if (!video) {
                throw new Error("Webcam video element not found");
            }

            webcamStream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: "user"
                },
                audio: false
            });

            video.srcObject = webcamStream;

            openModal("profileWebcamModal");
            closeModal("profilePhotoOptions");

        } catch (error) {
            console.error("Webcam error:", error);

            showMessage(
                "Unable to access webcam. Please allow camera permission.",
                "error"
            );
        }
    }

    function stopWebcam() {
        if (webcamStream) {
            webcamStream.getTracks().forEach(track => track.stop());
            webcamStream = null;
        }

        const video = $("profileWebcamVideo");

        if (video) {
            video.srcObject = null;
        }

        closeModal("profileWebcamModal");
    }

    $("openWebcamBtn")?.addEventListener("click", openWebcam);

    $("closeProfileWebcam")?.addEventListener("click", stopWebcam);
    $("cancelWebcam")?.addEventListener("click", stopWebcam);

    // =================================================
    // CAPTURE WEBCAM PHOTO
    // =================================================

    $("captureWebcamPhoto")?.addEventListener("click", () => {
        const video = $("profileWebcamVideo");
        const canvas = $("profileWebcamCanvas");

        if (!video || !canvas) {
            showMessage("Camera is not available.", "error");
            return;
        }

        if (!video.videoWidth || !video.videoHeight) {
            showMessage("Please wait for the camera to start.", "error");
            return;
        }

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        const context = canvas.getContext("2d");

        context.drawImage(
            video,
            0,
            0,
            canvas.width,
            canvas.height
        );

        canvas.toBlob(async (blob) => {
            if (!blob) {
                showMessage("Unable to capture photo.", "error");
                return;
            }

            const file = new File(
                [blob],
                "official-profile.jpg",
                { type: "image/jpeg" }
            );

            stopWebcam();

            await uploadProfilePhoto(file);

        }, "image/jpeg", 0.9);
    });

    // =================================================
    // INITIALIZE
    // =================================================

    loadProfile();
});