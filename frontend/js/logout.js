/* ==========================================================================
   RAISE IT — logout.js
   Handles the logout confirmation flow: confirm → loading → success →
   redirect. Swap the LOGIN_URL constant for the Django login route.
   ========================================================================== */

(function () {
  "use strict";

  // TODO: point this at the Django login URL, e.g. "{% url 'login' %}"
  const LOGIN_URL = "official-login.html";
  const REDIRECT_DELAY_MS = 1800;
  const LOADING_DURATION_MS = 550;

  function showState(id) {
    ["confirmState", "loadingState", "successState"].forEach(function (stateId) {
      const el = document.getElementById(stateId);
      if (el) el.hidden = stateId !== id;
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    const logoutBtn = document.getElementById("logoutBtn");

    logoutBtn && logoutBtn.addEventListener("click", async function () {

  showState("loadingState");

  try {

    await fetch(
      "http://localhost:5000/api/officials/logout",
      {
        method: "POST",
        credentials: "include"
      }
    );

    localStorage.removeItem("raiseit_session");

  } catch (error) {

    console.error(
      "Logout API Error:",
      error
    );

  }

  setTimeout(function () {

    showState("successState");

    setTimeout(function () {

      window.location.href = LOGIN_URL;

    }, REDIRECT_DELAY_MS);

  }, LOADING_DURATION_MS);

});
});
})();
