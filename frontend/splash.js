// Wait for page to load
window.addEventListener("load", () => {

    const splash = document.querySelector(".splash-container");

    // Redirect after 5 seconds
    setTimeout(() => {

        // Smooth fade-out
        splash.style.transition = "opacity 0.8s ease, transform 0.8s ease";
        splash.style.opacity = "0";
        splash.style.transform = "scale(0.95)";

        document.body.style.transition = "opacity 0.8s ease";
        document.body.style.opacity = "0";

        // Navigate to next page
        setTimeout(() => {
            window.location.href = "choose.html";
        }, 8);

    }, 50);

});