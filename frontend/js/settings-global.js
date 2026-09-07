/* =========================================================
   RAISE IT — GLOBAL SETTINGS
   Applies saved settings to every page
   ========================================================= */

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

    function getSettings() {
        try {
            const saved = JSON.parse(
                localStorage.getItem(STORAGE_KEY) || "null"
            );

            return Object.assign({}, DEFAULTS, saved || {});
        } catch (error) {
            return Object.assign({}, DEFAULTS);
        }
    }

    function applyGlobalSettings() {
        const settings = getSettings();

        /* -----------------------------
           DARK MODE
        ----------------------------- */
        document.body.classList.toggle(
            "dark-mode",
            settings.darkMode === true
        );

        /* -----------------------------
           FONT SIZE
        ----------------------------- */
        document.body.setAttribute(
            "data-font-size",
            settings.fontSize
        );

        /* -----------------------------
           LANGUAGE
        ----------------------------- */
        document.documentElement.setAttribute(
            "lang",
            settings.language || "en"
        );

        /* -----------------------------
           Store globally available settings
        ----------------------------- */
        window.RaiseItSettings = settings;
    }

    /*
       Apply after DOM is ready
    */
    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            applyGlobalSettings
        );
    } else {
        applyGlobalSettings();
    }

    /*
       Allow other JavaScript files to
       manually re-apply settings
    */
    window.RaiseIt = window.RaiseIt || {};

    window.RaiseIt.applySettings = applyGlobalSettings;

    window.RaiseIt.getSettings = getSettings;

})();