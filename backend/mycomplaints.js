const API_URL = "http://localhost:5000";

document.addEventListener("DOMContentLoaded", loadMyComplaints);

async function loadMyComplaints() {

    const token = localStorage.getItem("citizen_token");

    if (!token) {
        console.error("Citizen token not found");

        showMessage("Citizen information not found. Please open the Citizen Portal again.");

        return;
    }

    try {

        const response = await fetch(
            `${API_URL}/api/complaints/my?citizen_token=${encodeURIComponent(token)}`
        );

        if (!response.ok) {
            throw new Error(`Server returned ${response.status}`);
        }

        const data = await response.json();

        if (!data.success) {
            throw new Error(data.message || "Failed to load complaints");
        }

        if (!data.complaints || data.complaints.length === 0) {
            showMessage("You have not submitted any complaints yet.");
            return;
        }

        displayComplaints(data.complaints);

    } catch (error) {

        console.error("Failed to load complaints:", error);

        showMessage(
            "Unable to load your complaints. Please make sure the backend is running."
        );
    }
}


// ==================================================
// DISPLAY COMPLAINTS
// ==================================================

function displayComplaints(complaints) {

    const page = document.querySelector(".my-complaint-page");

    if (!page) {
        console.error("My complaints page not found");
        return;
    }

    // Remove existing hardcoded complaint content
    const oldCards = page.querySelectorAll(
        ".dynamic-complaint-card"
    );

    oldCards.forEach(card => card.remove());


    // Find the original complaint card and status card
    const originalComplaintCard =
        page.querySelector(".complaint-card");

    const originalStatusCard =
        page.querySelector(".status-card");


    if (originalComplaintCard) {
        originalComplaintCard.style.display = "none";
    }

    if (originalStatusCard) {
        originalStatusCard.style.display = "none";
    }


    // Create a card for every complaint
    complaints.forEach(complaint => {

        const card = createComplaintCard(complaint);

        page.appendChild(card);

    });
}


// ==================================================
// CREATE COMPLAINT CARD
// ==================================================

function createComplaintCard(complaint) {

    const wrapper = document.createElement("div");

    wrapper.className = "dynamic-complaint-card";


    const photoUrl = complaint.photo
        ? `${API_URL}/uploads/${encodeURIComponent(complaint.photo)}`
        : "https://via.placeholder.com/600x400?text=No+Photo";


    const location = getLocation(complaint);


    const date = complaint.created_at
        ? formatDate(complaint.created_at)
        : "Not available";


    wrapper.innerHTML = `

        <div class="complaint-card">

            <!-- PHOTO -->

            <div class="complaint-photo">

                <img
                    src="${photoUrl}"
                    alt="Complaint photo"
                    onerror="this.src='https://via.placeholder.com/600x400?text=Photo+Unavailable'"
                >

            </div>


            <!-- DETAILS -->

            <div class="complaint-details">

                <div class="complaint-status">

                    <span class="status-dot"></span>

                    ${escapeHtml(complaint.status || "Pending")}

                </div>


                <h2>
                    ${escapeHtml(complaint.category || "Complaint")}
                </h2>


                <p class="complaint-description">

                    ${escapeHtml(
                        complaint.description ||
                        "No description provided."
                    )}

                </p>


                <!-- LOCATION -->

                <div class="detail-row">

                    <i class="fa-solid fa-location-dot"></i>

                    <div>

                        <small>Location</small>

                        <strong>
                            ${escapeHtml(location)}
                        </strong>

                    </div>

                </div>


                <!-- DATE -->

                <div class="detail-row">

                    <i class="fa-regular fa-calendar"></i>

                    <div>

                        <small>Date Submitted</small>

                        <strong>
                            ${escapeHtml(date)}
                        </strong>

                    </div>

                </div>


                <!-- COMPLAINT ID -->

                <div class="detail-row">

                    <i class="fa-solid fa-hashtag"></i>

                    <div>

                        <small>Complaint ID</small>

                        <strong>
                            ${escapeHtml(complaint.complaint_id)}
                        </strong>

                    </div>

                </div>

            </div>

        </div>


        ${createStatusCard(complaint)}

    `;

    return wrapper;
}


// ==================================================
// LOCATION
// ==================================================

function getLocation(complaint) {

    if (
        complaint.manual_location &&
        complaint.manual_location.trim() !== ""
    ) {

        return complaint.manual_location;

    }


    if (
        complaint.latitude !== null &&
        complaint.longitude !== null
    ) {

        return `GPS: ${complaint.latitude}, ${complaint.longitude}`;

    }


    return "Location not available";
}


// ==================================================
// STATUS CARD
// ==================================================

function createStatusCard(complaint) {

    const status =
        (complaint.status || "Pending").toLowerCase();


    const submittedActive = true;

    const reviewActive =
        status === "under review" ||
        status === "work started" ||
        status === "resolved";


    const workActive =
        status === "work started" ||
        status === "resolved";


    const resolvedActive =
        status === "resolved";


    const date = complaint.created_at
        ? formatDate(complaint.created_at)
        : "Submitted";


    return `

        <div class="status-card">

            <h2>Complaint Status</h2>

            <div class="status-line">


                <!-- SUBMITTED -->

                <div class="status-item ${submittedActive ? "active" : ""}">

                    <div class="status-circle">

                        <i class="fa-solid fa-check"></i>

                    </div>

                    <div>

                        <strong>Complaint Submitted</strong>

                        <small>${date}</small>

                    </div>

                </div>


                <!-- UNDER REVIEW -->

                <div class="status-item ${reviewActive ? "active" : ""}">

                    <div class="status-circle">

                        <i class="fa-solid fa-clock"></i>

                    </div>

                    <div>

                        <strong>Under Review</strong>

                        <small>
                            ${
                                reviewActive
                                    ? "In progress"
                                    : "Waiting for officer"
                            }
                        </small>

                    </div>

                </div>


                <!-- WORK STARTED -->

                <div class="status-item ${workActive ? "active" : ""}">

                    <div class="status-circle">

                        <i class="fa-solid fa-screwdriver-wrench"></i>

                    </div>

                    <div>

                        <strong>Work Started</strong>

                        <small>
                            ${
                                workActive
                                    ? "Work in progress"
                                    : "Not started"
                            }
                        </small>

                    </div>

                </div>


                <!-- RESOLVED -->

                <div class="status-item ${resolvedActive ? "active" : ""}">

                    <div class="status-circle">

                        <i class="fa-solid fa-circle-check"></i>

                    </div>

                    <div>

                        <strong>Resolved</strong>

                        <small>
                            ${
                                resolvedActive
                                    ? "Complaint resolved"
                                    : "Not resolved"
                            }
                        </small>

                    </div>

                </div>


            </div>

        </div>

    `;
}


// ==================================================
// FORMAT DATE
// ==================================================

function formatDate(dateString) {

    const date = new Date(dateString);

    if (isNaN(date.getTime())) {
        return "Not available";
    }

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}


// ==================================================
// MESSAGE
// ==================================================

function showMessage(message) {

    const page =
        document.querySelector(".my-complaint-page");

    if (!page) {
        return;
    }

    const messageBox =
        document.createElement("div");

    messageBox.className =
        "complaint-message";

    messageBox.textContent = message;

    page.appendChild(messageBox);
}


// ==================================================
// SECURITY / TEXT ESCAPING
// ==================================================

function escapeHtml(value) {

    if (value === null || value === undefined) {
        return "";
    }

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
