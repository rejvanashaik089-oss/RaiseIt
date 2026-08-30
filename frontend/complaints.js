const API_URL = "http://localhost:5000";

// ==================================================
// LOAD ALL COMPLAINTS
// ==================================================

async function loadComplaints() {

    const container =
        document.getElementById("complaintsContainer");

    if (!container) {
        return;
    }

    try {

        const response = await fetch(
            `${API_URL}/api/complaints`
        );

        if (!response.ok) {
            throw new Error(
                `Server returned ${response.status}`
            );
        }

        const data = await response.json();

        if (!data.success) {
            throw new Error(
                data.message || "Failed to load complaints"
            );
        }

        const complaints =
            data.complaints || [];

        if (complaints.length === 0) {

            container.innerHTML = `
                <p class="no-complaints">
                    No complaints found.
                </p>
            `;

            return;
        }

        container.innerHTML = "";

        complaints.forEach(complaint => {

            container.insertAdjacentHTML(
                "beforeend",
                createComplaintCard(complaint)
            );

        });

    } catch (error) {

        console.error(
            "Failed to load complaints:",
            error
        );

        container.innerHTML = `
            <p class="no-complaints">
                Unable to load complaints.
            </p>
        `;
    }
}


// ==================================================
// CREATE COMPLAINT CARD
// ==================================================

function createComplaintCard(complaint) {

    const complaintId =
        complaint.complaint_id || "";

    const status =
        complaint.status || "Pending";

    const photoUrl =
        complaint.photo
            ? `${API_URL}/uploads/${encodeURIComponent(
                complaint.photo
            )}`
            : "";

    const location =
        complaint.manual_location ||
        (
            complaint.latitude &&
            complaint.longitude
                ? `${complaint.latitude}, ${complaint.longitude}`
                : "Location not available"
        );

    const date =
        complaint.created_at
            ? new Date(
                complaint.created_at
            ).toLocaleDateString(
                "en-IN",
                {
                    day: "2-digit",
                    month: "short",
                    year: "numeric"
                }
            )
            : "Date unavailable";

    const statusClass =
        getStatusClass(status);

    return `

        <div
            class="complaint-card"
            data-complaint-id="${escapeHtml(
                complaintId
            )}"
        >

            <div class="complaint-top">

                <div>

                    <span class="complaint-id">
                        #${escapeHtml(complaintId)}
                    </span>

                    <h2>
                        ${escapeHtml(
                            complaint.category ||
                            "Complaint"
                        )}
                    </h2>

                </div>

                <span
                    class="complaint-status ${statusClass}"
                >
                    ${escapeHtml(status)}
                </span>

            </div>


            <div class="complaint-info">

                ${
                    photoUrl

                    ?

                    `<img
                        src="${photoUrl}"
                        alt="Complaint"
                    >`

                    :

                    `<div class="no-photo">
                        No photo available
                    </div>`
                }


                <div class="complaint-details">

                    <div>

                        <label>
                            Location
                        </label>

                        <p>
                            ${escapeHtml(location)}
                        </p>

                    </div>


                    <div>

                        <label>
                            Date
                        </label>

                        <p>
                            ${escapeHtml(date)}
                        </p>

                    </div>


                    <div class="description">

                        <label>
                            Description
                        </label>

                        <p>
                            ${escapeHtml(
                                complaint.description ||
                                "No description provided."
                            )}
                        </p>

                    </div>

                </div>

            </div>


            <div class="status-update">

                <label>
                    Update Status
                </label>

                <select
                    onchange="updateStatus(this)"
                >

                    <option
                        value="Pending"
                        ${status === "Pending"
                            ? "selected"
                            : ""}
                    >
                        Pending
                    </option>

                    <option
                        value="In Progress"
                        ${status === "In Progress"
                            ? "selected"
                            : ""}
                    >
                        In Progress
                    </option>

                    <option
                        value="Resolved"
                        ${status === "Resolved"
                            ? "selected"
                            : ""}
                    >
                        Resolved
                    </option>

                </select>


                <button
                    class="update-btn"
                    onclick="saveComplaint(this)"
                >
                    Update
                </button>

            </div>

        </div>

    `;
}


// ==================================================
// UPDATE STATUS VISUALLY
// ==================================================

function updateStatus(select) {

    const card =
        select.closest(".complaint-card");

    const status =
        card.querySelector(".complaint-status");

    const newStatus =
        select.value;

    status.textContent =
        newStatus;

    status.classList.remove(
        "pending",
        "progress",
        "resolved"
    );

    status.classList.add(
        getStatusClass(newStatus)
    );
}


// ==================================================
// SAVE STATUS TO DATABASE
// ==================================================

async function saveComplaint(button) {

    const card =
        button.closest(".complaint-card");

    const complaintId =
        card.dataset.complaintId;

    const select =
        card.querySelector("select");

    const newStatus =
        select.value;

    if (!complaintId) {

        alert(
            "Complaint ID is missing."
        );

        return;
    }

    button.disabled = true;

    button.textContent =
        "Updating...";

    try {

        const response =
            await fetch(
                `${API_URL}/api/complaints/status`,
                {
                    method: "PUT",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({
                        complaint_id:
                            complaintId,

                        status:
                            newStatus
                    })
                }
            );


        const data =
            await response.json();


        if (!response.ok ||
            !data.success) {

            throw new Error(
                data.message ||
                "Failed to update status"
            );
        }


        const statusBadge =
            card.querySelector(
                ".complaint-status"
            );

        statusBadge.textContent =
            newStatus;


        statusBadge.classList.remove(
            "pending",
            "progress",
            "resolved"
        );


        statusBadge.classList.add(
            getStatusClass(newStatus)
        );


        alert(
            "Complaint status updated successfully!"
        );

    } catch (error) {

        console.error(
            "Status update failed:",
            error
        );

        alert(
            "Failed to update complaint status."
        );

    } finally {

        button.disabled = false;

        button.textContent =
            "Update";
    }
}


// ==================================================
// STATUS CSS CLASS
// ==================================================

function getStatusClass(status) {

    if (status === "In Progress") {
        return "progress";
    }

    if (status === "Resolved") {
        return "resolved";
    }

    return "pending";
}


// ==================================================
// HTML ESCAPE
// ==================================================

function escapeHtml(value) {

    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}


// ==================================================
// LOAD WHEN PAGE OPENS
// ==================================================

document.addEventListener(
    "DOMContentLoaded",
    loadComplaints
);
