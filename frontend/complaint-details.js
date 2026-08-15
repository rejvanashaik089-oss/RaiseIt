// ======================================
// COMPLAINT DETAILS JAVASCRIPT
// ======================================


// ======================================
// UPDATE COMPLAINT STATUS
// ======================================

function updateComplaint() {

    const status = document.getElementById("status").value;
    const remarks = document.getElementById("remarks").value.trim();

    if (remarks === "") {
        alert("Please enter resolution remarks.");
        return;
    }

    // Update status in the summary
    const statusBox = document.querySelector(".status");

    if (statusBox) {
        statusBox.textContent = status;
    }

    // Update current status input
    const currentStatus = document.querySelector(
        'input[readonly]'
    );

    if (currentStatus) {
        currentStatus.value = status;
    }

    // Add new timeline entry
    const timeline = document.querySelector(".timeline");

    if (timeline) {

        const newItem = document.createElement("li");

        const now = new Date();

        const date = now.toLocaleDateString();
        const time = now.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        });

        newItem.innerHTML = `
            <h4>${status}</h4>
            <p>${date} - ${time}</p>
            <p>${remarks}</p>
        `;

        timeline.appendChild(newItem);
    }

    alert("Complaint status updated successfully!");

    // Clear remarks
    document.getElementById("remarks").value = "";
}


// ======================================
// VIEW FULL COMPLAINT IMAGE
// ======================================

const buttons = document.querySelectorAll(".card .btn");

if (buttons.length > 0) {

    buttons[0].addEventListener("click", function () {

        const image = document.querySelector(
            ".left-column .card:first-child img"
        );

        if (image) {
            window.open(image.src, "_blank");
        }

    });

}


// ======================================
// OPEN LOCATION IN GOOGLE MAPS
// ======================================

if (buttons.length > 2) {

    buttons[2].addEventListener("click", function () {

        const location =
            "Ward 12, Village Center, Ongole";

        const mapURL =
            "https://www.google.com/maps/search/?api=1&query=" +
            encodeURIComponent(location);

        window.open(mapURL, "_blank");

    });

}


// ======================================
// BACK BUTTON
// ======================================

// If you add a Back button later
const backButton = document.querySelector(".back-button");

if (backButton) {

    backButton.addEventListener("click", function () {

        window.history.back();

    });

}


// ======================================
// SIDEBAR SETTINGS
// ======================================

const settingsLink = document.querySelector(
    'a[href="settings.html"]'
);

if (settingsLink) {

    settingsLink.addEventListener("click", function () {

        window.location.href = "settings.html";

    });

}


// ======================================
// NOTIFICATIONS
// ======================================

const notificationLink = document.querySelector(
    ".sidebar a .fa-bell"
);

if (notificationLink) {

    notificationLink.parentElement.addEventListener(
        "click",
        function(event) {

            event.preventDefault();

            alert("No new notifications.");

        }
    );

}


// ======================================
// LOGOUT
// ======================================

const logoutIcon = document.querySelector(
    ".fa-right-from-bracket"
);

if (logoutIcon) {

    logoutIcon.parentElement.addEventListener(
        "click",
        function(event) {

            event.preventDefault();

            const confirmLogout =
                confirm("Are you sure you want to logout?");

            if (confirmLogout) {

                window.location.href = "login.html";

            }

        }
    );

}


// ======================================
// PROFILE
// ======================================

const profileIcon = document.querySelector(
    ".fa-user"
);

if (profileIcon) {

    profileIcon.parentElement.addEventListener(
        "click",
        function(event) {

            event.preventDefault();

            alert("Village Officer Profile");

        }
    );

}


// ======================================
// HELP & SUPPORT
// ======================================

const helpIcon = document.querySelector(
    ".fa-circle-question"
);

if (helpIcon) {

    helpIcon.parentElement.addEventListener(
        "click",
        function(event) {

            event.preventDefault();

            alert(
                "Help & Support\n\n" +
                "For assistance, contact the system administrator."
            );

        }
    );

}