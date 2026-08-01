// Get all role cards
const roleCards = document.querySelectorAll(".role-card");

// Add click event to each card
roleCards.forEach(card => {

    card.addEventListener("click", () => {

        // Remove active class from all cards
        roleCards.forEach(c => c.classList.remove("active"));

        // Highlight selected card
        card.classList.add("active");

        // Slight vibration (supported devices only)
        if (navigator.vibrate) {
            navigator.vibrate(50);
        }

        // Navigate after animation
        setTimeout(() => {

            if (card.id === "citizen") {
                window.location.href = "citizenhome.html";
            }

            if (card.id === "officer") {
                window.location.href = "official-login.html";
            }

        }, 450);

    });

});