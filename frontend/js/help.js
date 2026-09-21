/* =========================================================
   RAISE IT - HELP PAGE JAVASCRIPT
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {

  /* =======================================================
     ELEMENTS
     ======================================================= */

  const menuButton =
    document.querySelector(".topbar__menu-btn");

  const sidebar =
    document.querySelector(".sidebar");

  const overlay =
    document.querySelector(".sidebar__overlay");

  const contactSupportBtn =
    document.getElementById("contactSupportBtn");

  const faqBtn =
    document.getElementById("faqBtn");

  const faqSection =
    document.getElementById("faq");


  /* =======================================================
     OPEN SIDEBAR
     ======================================================= */

  function openSidebar() {

    if (!sidebar || !overlay) {
      return;
    }

    sidebar.classList.add("help-sidebar-open");

    overlay.classList.add("help-overlay-open");


    if (menuButton) {

      menuButton.setAttribute(
        "aria-expanded",
        "true"
      );

    }


    document.body.classList.add("sidebar-open");
  }


  /* =======================================================
     CLOSE SIDEBAR
     ======================================================= */

  function closeSidebar() {

    if (!sidebar || !overlay) {
      return;
    }

    sidebar.classList.remove("help-sidebar-open");

    overlay.classList.remove("help-overlay-open");


    if (menuButton) {

      menuButton.setAttribute(
        "aria-expanded",
        "false"
      );

    }


    document.body.classList.remove("sidebar-open");
  }


  /* =======================================================
     THREE-LINE MENU BUTTON
     ======================================================= */

  if (menuButton) {

    menuButton.addEventListener(
      "click",
      function () {

        const isOpen =
          sidebar &&
          sidebar.classList.contains(
            "help-sidebar-open"
          );


        if (isOpen) {

          closeSidebar();

        } else {

          openSidebar();

        }

      }
    );

  }


  /* =======================================================
     SIDEBAR OVERLAY
     ======================================================= */

  if (overlay) {

    overlay.addEventListener(
      "click",
      function () {

        closeSidebar();

      }
    );

  }


  /* =======================================================
     SIDEBAR LINKS
     ======================================================= */

  if (sidebar) {

    const sidebarLinks =
      sidebar.querySelectorAll(
        ".sidebar__link"
      );


    sidebarLinks.forEach(
      function (link) {

        link.addEventListener(
          "click",
          function () {

            closeSidebar();

          }
        );

      }
    );

  }


  /* =======================================================
     ESC KEY
     ======================================================= */

  document.addEventListener(
    "keydown",
    function (event) {

      if (event.key === "Escape") {

        closeSidebar();

      }

    }
  );


  /* =======================================================
     WINDOW RESIZE
     ======================================================= */

  window.addEventListener(
    "resize",
    function () {

      if (window.innerWidth > 900) {

        closeSidebar();

      }

    }
  );


  /* =======================================================
     CONTACT SUPPORT
     ======================================================= */

  if (contactSupportBtn) {

    contactSupportBtn.addEventListener(
      "click",
      function () {

        window.location.href =
          "mailto:support@raiseit.gov.in?subject=Raise%20It%20Technical%20Support";

      }
    );

  }


  /* =======================================================
     FAQ BUTTON
     ======================================================= */

  if (faqBtn && faqSection) {

    faqBtn.addEventListener(
      "click",
      function () {

        faqSection.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });

      }
    );

  }


  /* =======================================================
     FAQ ACCORDION
     ======================================================= */

  const faqItems =
    document.querySelectorAll(
      ".faq-item"
    );


  faqItems.forEach(
    function (item) {

      item.addEventListener(
        "toggle",
        function () {

          if (!item.open) {
            return;
          }


          faqItems.forEach(
            function (otherItem) {

              if (otherItem !== item) {

                otherItem.removeAttribute(
                  "open"
                );

              }

            }
          );

        }
      );

    }
  );

});