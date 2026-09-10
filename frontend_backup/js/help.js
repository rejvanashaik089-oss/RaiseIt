/* ==========================================================================
   RAISE IT — help.js
   Wires up the Contact Support and FAQ shortcuts on the Help / About page.
   ========================================================================== */

(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    const contactBtn = document.getElementById("contactSupportBtn");
    const faqBtn = document.getElementById("faqBtn");

    contactBtn && contactBtn.addEventListener("click", function () {
      window.RaiseIt && window.RaiseIt.showToast(
        "Support request noted",
        "Our team will reach you at support@raiseit.gov.in shortly."
      );
    });

    faqBtn && faqBtn.addEventListener("click", function () {
      const faqSection = document.getElementById("faq");
      if (faqSection) {
        faqSection.scrollIntoView({ behavior: "smooth", block: "start" });
        const firstItem = faqSection.querySelector(".faq-item");
        if (firstItem) firstItem.setAttribute("open", "");
      }
    });
  });
})();
