/* ==========================================================================
   RAISE IT — settings.js
   Applies and persists Dark Mode, Language, Font Size and notification
   toggles. Settings are stored in localStorage and ready to be synced to
   a Django user-preferences endpoint later.
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_KEY = "raiseit_settings";

  const DEFAULTS = {
    notifNewComplaint: true,
    notifEscalation: true,
    notifEmail: false,
    darkMode: false,
    language: "en",
    fontSize: "medium"
  };

  function loadSettings() {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      return stored ? Object.assign({}, DEFAULTS, stored) : Object.assign({}, DEFAULTS);
    } catch (e) {
      return Object.assign({}, DEFAULTS);
    }
  }

  function saveSettings(settings) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  }

  function applySettings(settings) {
    document.body.classList.toggle("dark-mode", !!settings.darkMode);
    document.body.setAttribute("data-font-size", settings.fontSize);
  }

  function populateForm(settings) {
    document.getElementById("notifNewComplaint").checked = settings.notifNewComplaint;
    document.getElementById("notifEscalation").checked = settings.notifEscalation;
    document.getElementById("notifEmail").checked = settings.notifEmail;
    document.getElementById("darkModeToggle").checked = settings.darkMode;
    document.getElementById("languageSelect").value = settings.language;

    document.querySelectorAll(".font-size-btn").forEach(function (btn) {
      btn.classList.toggle("active", btn.dataset.size === settings.fontSize);
      btn.setAttribute("aria-checked", btn.dataset.size === settings.fontSize ? "true" : "false");
    });
  }

  function readForm() {
    const activeFontBtn = document.querySelector(".font-size-btn.active");
    return {
      notifNewComplaint: document.getElementById("notifNewComplaint").checked,
      notifEscalation: document.getElementById("notifEscalation").checked,
      notifEmail: document.getElementById("notifEmail").checked,
      darkMode: document.getElementById("darkModeToggle").checked,
      language: document.getElementById("languageSelect").value,
      fontSize: activeFontBtn ? activeFontBtn.dataset.size : "medium"
    };
  }

  document.addEventListener("DOMContentLoaded", function () {
    let settings = loadSettings();
    applySettings(settings);
    populateForm(settings);

    // Live preview: dark mode toggles instantly, before Save is pressed
    const darkModeToggle = document.getElementById("darkModeToggle");
    darkModeToggle.addEventListener("change", function () {
      document.body.classList.toggle("dark-mode", darkModeToggle.checked);
    });

    // Font size buttons behave as a single-select group
    document.querySelectorAll(".font-size-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        document.querySelectorAll(".font-size-btn").forEach(function (b) {
          b.classList.remove("active");
          b.setAttribute("aria-checked", "false");
        });
        btn.classList.add("active");
        btn.setAttribute("aria-checked", "true");
        document.body.setAttribute("data-font-size", btn.dataset.size);
      });
    });

    const form = document.getElementById("settingsForm");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      settings = readForm();
      saveSettings(settings);
      applySettings(settings);
      showSuccessPopup();
    });

    document.getElementById("resetSettingsBtn").addEventListener("click", function () {
      settings = Object.assign({}, DEFAULTS);
      saveSettings(settings);
      applySettings(settings);
      populateForm(settings);
      window.RaiseIt && window.RaiseIt.showToast("Settings reset", "All preferences were restored to their defaults.");
    });

    function showSuccessPopup() {
      const popup = document.getElementById("successPopup");
      popup.hidden = false;
      document.body.style.overflow = "hidden";
      document.getElementById("successPopupClose").focus();
    }

    function hideSuccessPopup() {
      const popup = document.getElementById("successPopup");
      popup.hidden = true;
      document.body.style.overflow = "";
    }

    document.getElementById("successPopupClose").addEventListener("click", hideSuccessPopup);
    document.getElementById("successPopup").addEventListener("click", function (e) {
      if (e.target.id === "successPopup") hideSuccessPopup();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") hideSuccessPopup();
    });
  });
})();
