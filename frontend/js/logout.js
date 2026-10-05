/* ==========================================================================
   RAISE IT — logout.js
   Properly destroys the server-side Express session.
   ========================================================================== */

(function () {
  "use strict";

  const API_BASE_URL = "https://raiseit-1.onrender.com";
  const LOGIN_URL = "official-login.html";

  const REDIRECT_DELAY_MS = 1800;
  const LOADING_DURATION_MS = 550;

  function showState(id) {
    ["confirmState", "loadingState", "successState"].forEach(function (stateId) {
      const el = document.getElementById(stateId);

      if (el) {
        el.hidden = stateId !== id;
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {

    const logoutBtn = document.getElementById("logoutBtn");

    if (!logoutBtn) {
      console.error("logoutBtn not found");
      return;
    }

    logoutBtn.addEventListener("click", async function () {

      logoutBtn.disabled = true;

      showState("loadingState");

      try {

        // =====================================================
        // DESTROY SERVER-SIDE EXPRESS SESSION
        // =====================================================

        const response = await fetch(
          `${API_BASE_URL}/api/officials/logout`,
          {
            method: "POST",
            credentials: "include",
            headers: {
              "Content-Type": "application/json"
            }
          }
        );

        const data = await response.json().catch(() => ({}));

        console.log("Logout response:", response.status, data);

        if (!response.ok) {
          console.error("Server logout failed");
        }

      } catch (error) {

        console.error(
          "Could not contact logout endpoint:",
          error
        );

      }

      // =====================================================
      // CLEAR CLIENT-SIDE SESSION DATA
      // =====================================================

      try {
        localStorage.removeItem("raiseit_session");
        sessionStorage.clear();
      } catch (error) {
        console.warn(
          "Could not clear browser storage:",
          error
        );
      }

      // =====================================================
      // SHOW SUCCESS
      // =====================================================

      setTimeout(function () {

        showState("successState");

        setTimeout(function () {

          // replace() prevents returning to logout page
          window.location.replace(LOGIN_URL);

        }, REDIRECT_DELAY_MS);

      }, LOADING_DURATION_MS);

    });

  });

})();