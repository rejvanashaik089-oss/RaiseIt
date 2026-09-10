// Wait until the page is fully loaded
window.addEventListener("load", () => {

    const splash = document.querySelector(".splash");

    // Show splash for 5 seconds
    setTimeout(() => {

        // Smooth fade-out animation
        splash.style.transition = "opacity 0.8s ease, transform 0.8s ease";
        splash.style.opacity = "0";
        splash.style.transform = "scale(0.95)";

        document.body.style.transition = "opacity 0.8s ease";
        document.body.style.opacity = "0";

        // Redirect to Choose Role page
        setTimeout(() => {
            window.location.href = "choose.html";
        }, 800);

    }, 5000);

});