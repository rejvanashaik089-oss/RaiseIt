/* ==========================================================================
   RAISE IT — profile.js
   Handles the Edit Profile and Change Password dialogs.
   ========================================================================== */

(function () {
  "use strict";

  function openModal(modal) {
    modal.hidden = false;
    const firstField = modal.querySelector("input, textarea, button");
    firstField && firstField.focus();
    document.body.style.overflow = "hidden";
  }

  function closeModal(modal) {
    modal.hidden = true;
    document.body.style.overflow = "";
  }

  document.addEventListener("DOMContentLoaded", function () {
    const editBtn = document.getElementById("editProfileBtn");
    const editModal = document.getElementById("editProfileModal");
    const editForm = document.getElementById("editProfileForm");

    const pwBtn = document.getElementById("changePasswordBtn");
    const pwModal = document.getElementById("changePasswordModal");
    const pwForm = document.getElementById("changePasswordForm");

    editBtn && editBtn.addEventListener("click", function () { openModal(editModal); });
    pwBtn && pwBtn.addEventListener("click", function () { openModal(pwModal); });

    // Close buttons + overlay click
    document.querySelectorAll("[data-close-modal]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        closeModal(btn.closest(".modal-overlay"));
      });
    });

    [editModal, pwModal].forEach(function (modal) {
      if (!modal) return;
      modal.addEventListener("click", function (e) {
        if (e.target === modal) closeModal(modal);
      });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      [editModal, pwModal].forEach(function (modal) {
        if (modal && !modal.hidden) closeModal(modal);
      });
    });

    // Edit profile submit — updates the visible detail values (front-end only)
    editForm && editForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const name = document.getElementById("fullName").value.trim();
      const email = document.getElementById("email").value.trim();
      const phone = document.getElementById("phone").value.trim();
      const address = document.getElementById("address").value.trim();

      const nameEl = document.getElementById("profile-name");
      if (nameEl) nameEl.textContent = name;

      const values = document.querySelectorAll(".detail-item__value");
      values.forEach(function (el) {
        const label = el.closest(".detail-item").querySelector(".detail-item__label").textContent;
        if (label === "Email") el.textContent = email;
        if (label === "Phone Number") el.textContent = phone;
        if (label === "Office Address") el.textContent = address;
      });

      closeModal(editModal);
      window.RaiseIt && window.RaiseIt.showToast("Profile updated", "Your profile details were saved successfully.");
    });

    // Change password submit — front-end validation only, ready to wire to Django
    pwForm && pwForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const current = document.getElementById("currentPassword").value;
      const next = document.getElementById("newPassword").value;
      const confirm = document.getElementById("confirmPassword").value;

      if (next !== confirm) {
        window.RaiseIt && window.RaiseIt.showToast("Passwords do not match", "Re-enter the new password and confirmation.", "error");
        return;
      }
      if (next.length < 6) {
        window.RaiseIt && window.RaiseIt.showToast("Password too short", "Use at least 6 characters.", "error");
        return;
      }

      pwForm.reset();
      closeModal(pwModal);
      window.RaiseIt && window.RaiseIt.showToast("Password changed", "Your account password was updated.");
    });
  });
})();
