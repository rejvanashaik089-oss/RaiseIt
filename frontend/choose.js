const cards = document.querySelectorAll(".role-card");

const portalPages = {
    citizen: "citizenhome.html",
    officer: "official-login.html"
};

cards.forEach(card => {

    card.addEventListener("click", (event) => {

        if (event.target.closest(".continue-btn")) {
            return;
        }

        card.classList.toggle("flipped");
    });

    card.querySelector(".continue-btn").addEventListener("click", (event) => {

        event.stopPropagation();

        window.location.href = portalPages[card.id];

    });

});