/* ==========================================================================
   RAISE IT — main.js
   Shared behaviour used across every page: sidebar toggle, mobile nav,
   active-link highlighting, and a reusable toast notification helper.
   ========================================================================== */

(function () {
  "use strict";

  /* ---------------------- Sidebar / mobile nav ---------------------- */
  function initSidebar() {
    const shell = document.querySelector(".app-shell");
    const sidebar = document.querySelector(".sidebar");
    const overlay = document.querySelector(".sidebar__overlay");
    const menuBtn = document.querySelector(".topbar__menu-btn");

    if (!shell || !sidebar || !menuBtn) return;

    const isMobile = () => window.matchMedia("(max-width: 900px)").matches;

    function openMobile() {
      sidebar.classList.add("mobile-open");
      overlay && overlay.classList.add("visible");
      menuBtn.setAttribute("aria-expanded", "true");
    }

    function closeMobile() {
      sidebar.classList.remove("mobile-open");
      overlay && overlay.classList.remove("visible");
      menuBtn.setAttribute("aria-expanded", "false");
    }

    function toggleDesktopCollapse() {
      shell.classList.toggle("sidebar-collapsed");
      localStorage.setItem(
        "raiseit_sidebar_collapsed",
        shell.classList.contains("sidebar-collapsed") ? "1" : "0"
      );
    }

    // Restore desktop collapse preference
    if (!isMobile() && localStorage.getItem("raiseit_sidebar_collapsed") === "1") {
      shell.classList.add("sidebar-collapsed");
    }

    menuBtn.addEventListener("click", function () {
      if (isMobile()) {
        sidebar.classList.contains("mobile-open") ? closeMobile() : openMobile();
      } else {
        toggleDesktopCollapse();
      }
    });

    overlay && overlay.addEventListener("click", closeMobile);

    // Close mobile sidebar on Escape
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && sidebar.classList.contains("mobile-open")) {
        closeMobile();
        menuBtn.focus();
      }
    });

    // Reset state when resizing across the breakpoint
    window.addEventListener("resize", function () {
      if (!isMobile()) closeMobile();
    });
  }

  /* ---------------------- Active link highlighting ---------------------- */
  function initActiveLink() {
    const current = window.location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".sidebar__link").forEach(function (link) {
      const href = link.getAttribute("href");
      if (href === current) {
        link.classList.add("active");
        link.setAttribute("aria-current", "page");
      }
    });
  }

  /* ---------------------- Toast notifications ---------------------- */
  function ensureToastStack() {
    let stack = document.querySelector(".toast-stack");
    if (!stack) {
      stack = document.createElement("div");
      stack.className = "toast-stack";
      stack.setAttribute("role", "status");
      stack.setAttribute("aria-live", "polite");
      document.body.appendChild(stack);
    }
    return stack;
  }

  function showToast(title, text, type) {
    const stack = ensureToastStack();
    const toast = document.createElement("div");
    toast.className = "toast" + (type === "error" ? " toast-error" : "");
    const icon = type === "error" ? "fa-circle-exclamation" : "fa-circle-check";

    toast.innerHTML =
      '<i class="fa-solid ' + icon + '"></i>' +
      '<div class="toast__body">' +
      '<div class="toast__title"></div>' +
      '<div class="toast__text"></div>' +
      "</div>" +
      '<button class="toast__close" aria-label="Dismiss notification"><i class="fa-solid fa-xmark"></i></button>';

    toast.querySelector(".toast__title").textContent = title;
    toast.querySelector(".toast__text").textContent = text || "";
    stack.appendChild(toast);

    function remove() {
      toast.classList.add("toast-out");
      setTimeout(function () { toast.remove(); }, 260);
    }

    toast.querySelector(".toast__close").addEventListener("click", remove);
    setTimeout(remove, 4200);
  }

  // Expose globally so page-specific scripts can use it
  window.RaiseIt = window.RaiseIt || {};
  window.RaiseIt.showToast = showToast;

  /* ---------------------- Notification badge sync ---------------------- */
  // Keeps the topbar bell badge in sync with unread count stored by the
  // notifications page. Falls back gracefully if no data exists yet.
  function syncNotificationBadge() {
    const badge = document.querySelector('[data-role="notif-count"]');
    if (!badge) return;
    let unread = 0;
    try {
      const stored = JSON.parse(localStorage.getItem("raiseit_notifications") || "null");
      if (Array.isArray(stored)) {
        unread = stored.filter(function (n) { return !n.read; }).length;
      } else {
        unread = 4; // sensible default before the store is initialised
      }
    } catch (e) {
      unread = 0;
    }
    badge.textContent = unread > 9 ? "9+" : String(unread);
    badge.style.display = unread > 0 ? "flex" : "none";
  }

  document.addEventListener("DOMContentLoaded", function () {
    initSidebar();
    initActiveLink();
    syncNotificationBadge();
  });
})();
// =====================================================
// LOAD OFFICIAL PROFILE PHOTO EVERYWHERE
// =====================================================

function loadOfficialProfilePhoto() {

    const savedProfilePhoto =
        localStorage.getItem("raiseitProfilePhoto");

    if (!savedProfilePhoto) {
        return;
    }

    const avatars =
        document.querySelectorAll(
            ".topbar__avatar"
        );

    avatars.forEach(function (avatar) {

        avatar.src =
            savedProfilePhoto;

        avatar.alt =
            "Officer profile picture";

    });


    // Also update profile page image if present
    const profileImage =
        document.getElementById(
            "profileImage"
        );

    if (profileImage) {

        profileImage.src =
            savedProfilePhoto;

    }
}


// Run when page loads
document.addEventListener(
    "DOMContentLoaded",
    function () {

        loadOfficialProfilePhoto();

    }
);
