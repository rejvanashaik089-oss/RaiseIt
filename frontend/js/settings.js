
/* ==========================================================================
   RAISE IT — settings.js
   Handles Settings page navigation.
   ========================================================================== */

(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {

    /* ============================================================
       CHANGE PASSWORD
       ============================================================ */

    const changePasswordBtn =
      document.getElementById("changePasswordBtn");

    if (changePasswordBtn) {
      changePasswordBtn.addEventListener("click", function () {
        window.location.href =
          "profile.html?changePassword=true";
      });
    }


    /* ============================================================
       SUCCESS POPUP
       ============================================================ */

    const popup =
      document.getElementById("successPopup");

    const popupClose =
      document.getElementById("successPopupClose");

    if (popup && popupClose) {

      popupClose.addEventListener("click", function () {
        popup.hidden = true;
        document.body.style.overflow = "";
      });

      popup.addEventListener("click", function (e) {
        if (e.target === popup) {
          popup.hidden = true;
          document.body.style.overflow = "";
        }
      });

      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && !popup.hidden) {
          popup.hidden = true;
          document.body.style.overflow = "";
        }
      });

    }

  });

})();

