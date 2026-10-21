const API_URL = "https://raiseit-1.onrender.com";
// ==================================================
// LOAD ALL ASSIGNED COMPLAINTS
// ==================================================

async function loadOfficialComplaints() {

    const container = document.getElementById("complaintsContainer");

    if (!container) {
        console.error("complaintsContainer not found");
        return;
    }

    container.innerHTML = `
        <p class="no-complaints">Loading complaints...</p>
    `;

    try {

        const response = await fetch(
    `${API_URL}/api/complaints`,
    {
        method: "GET",
        credentials: "include"
    }
);
        if (!response.ok) {
            throw new Error(`Server returned ${response.status}`);
        }

        const data = await response.json();

        if (!data.success) {
            throw new Error(
                data.message || "Failed to load complaints"
            );
        }

        const complaints = data.complaints || [];

        // Dynamic total
        const totalElement =
            document.querySelector(".total-complaints strong");

        if (totalElement) {
            totalElement.textContent = complaints.length;
        }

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
                createOfficialComplaintCard(complaint)
            );

        });

    } catch (error) {

        console.error(
            "Failed to load official complaints:",
            error
        );

        container.innerHTML = `
            <p class="no-complaints">
                Unable to load complaints.
                Please try again.
            </p>
        `;
    }
}


// ==================================================
// CREATE OFFICIAL COMPLAINT CARD
// ==================================================

function createOfficialComplaintCard(complaint) {

    const complaintId =
        complaint.complaint_id || "N/A";

    const category =
        complaint.category || "Complaint";

    const status =
        complaint.status || "Pending";

    const photoUrl = complaint.photo
    ? (
        complaint.photo.startsWith("http")
            ? complaint.photo
            : `${API_URL}/uploads/${String(complaint.photo)
                .replace(/^\/?uploads\//, "")
                .replace(/^\/+/, "")}`
      )
    : "";

    const proofUrl =
    complaint.official_proof_photo
        ? (
            complaint.official_proof_photo.startsWith("http")
                ? complaint.official_proof_photo
                : `${API_URL}/uploads/${encodeURIComponent(
                    complaint.official_proof_photo
                  )}`
          )
        : "";

    const location =
        complaint.manual_location ||
        (
            complaint.latitude !== null &&
            complaint.longitude !== null
        )
            ? (
                complaint.manual_location ||
                `${complaint.latitude}, ${complaint.longitude}`
            )
            : "Location not available";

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

    return `

        <div
            class="complaint-card"
            data-complaint-id="${escapeHtml(complaintId)}"
        >

            <div class="complaint-top">

                <div>

                    <span class="complaint-id">
                        #${escapeHtml(complaintId)}
                    </span>

                    <h2>
                        ${escapeHtml(category)}
                    </h2>

                </div>

                <span class="complaint-status ${getStatusClass(status)}">
                    ${escapeHtml(status)}
                </span>

            </div>

            <div class="complaint-info">

                ${
                    photoUrl
                    ?
                    `
                    <img
                        src="${photoUrl}"
                        alt="Complaint photo"
                        class="complaint-photo"
                         onerror="console.error('IMAGE FAILED:', this.src)"
                    >
                    `
                    :
                    `
                    <div class="no-photo">
                        No photo available
                    </div>
                    `
                }

                <div class="complaint-details">

                    <div>
                        <label>Location</label>
                        <p>${escapeHtml(location)}</p>
                    </div>

                    <div>
                        <label>Date</label>
                        <p>${escapeHtml(date)}</p>
                    </div>

                    <div class="description">
                        <label>Description</label>
                        <p>
                            ${escapeHtml(
                                complaint.description ||
                                "No description provided."
                            )}
                        </p>
                    </div>

                    <div class="official-actions">

                        ${
                            proofUrl
                            ?
                            `
                            <button
                                class="view-proof-btn"
                                onclick="viewProof('${proofUrl}')"
                            >
                                <i class="fa-solid fa-image"></i>
                                View Proof
                            </button>
                            `
                            :
                            ""
                        }

                        ${
                            status !== "Resolved"
                            ?
                            `
                            <button
                                class="update-status-btn"
                                onclick="openStatusModal('${escapeHtml(complaintId)}')"
                            >
                                <i class="fa-solid fa-pen-to-square"></i>
                                Update Status
                            </button>
                            `
                            :
                            ""
                        }

                    </div>

                </div>

            </div>

        </div>

    `;
}


// ==================================================
// STATUS CLASS
// ==================================================

function getStatusClass(status) {

    switch (status) {

        case "In Progress":
            return "progress";

        case "Resolved":
            return "resolved";

        case "Rejected":
            return "rejected";

        default:
            return "pending";
    }
}


// ==================================================
// ESCAPE HTML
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
// STATUS MODAL
// ==================================================

let selectedComplaintId = null;
let selectedProofFile = null;


function openStatusModal(complaintId) {

    selectedComplaintId = complaintId;
    selectedProofFile = null;

    const modal = document.getElementById("statusModal");

    if (!modal) {
        console.error("statusModal not found");
        return;
    }

    document.getElementById("modalComplaintId").textContent =
        `Complaint #${complaintId}`;

    document.getElementById("proofInput").value = "";

    document.getElementById("proofPreview").style.display = "none";

    document.getElementById("proofPreview").src = "";

    document.getElementById("statusModal").classList.add("show");
}


function closeStatusModal() {

    const modal = document.getElementById("statusModal");

    if (modal) {
        modal.classList.remove("show");
    }

    selectedComplaintId = null;
    selectedProofFile = null;
}


// ==================================================
// PROOF IMAGE PREVIEW
// ==================================================

function handleProofUpload(event) {

    const file = event.target.files[0];

    if (!file) {
        return;
    }

    if (!file.type.startsWith("image/")) {

        alert("Please select an image file.");

        event.target.value = "";

        return;
    }

    selectedProofFile = file;

    const preview =
        document.getElementById("proofPreview");

    preview.src = URL.createObjectURL(file);

    preview.style.display = "block";
}


// ==================================================
// UPDATE STATUS
// ==================================================

async function submitStatusUpdate(status) {

    if (!selectedComplaintId) {
        alert("Complaint not selected.");
        return;
    }

    if (!selectedProofFile) {

        alert(
            "Please upload a proof picture before updating the status."
        );

        return;
    }

    const formData = new FormData();

    formData.append(
        "complaint_id",
        selectedComplaintId
    );

    formData.append(
        "status",
        status
    );

    formData.append(
        "proof",
        selectedProofFile
    );

    try {

        const response = await fetch(
    `${API_URL}/api/complaints/${encodeURIComponent(
        selectedComplaintId
    )}/status`,
    {
        method: "PUT",
        credentials: "include",
        body: formData
    }
);

        const data = await response.json();

        if (!response.ok || !data.success) {

            throw new Error(
                data.message ||
                "Failed to update status"
            );
        }

        alert(
            `Complaint updated to "${status}" successfully.`
        );

        closeStatusModal();

        loadOfficialComplaints();

    } catch (error) {

        console.error(
            "Status update error:",
            error
        );

        alert(
            error.message ||
            "Failed to update complaint."
        );
    }
}


// ==================================================
// VIEW PROOF
// ==================================================

function viewProof(imageUrl) {

    const modal =
        document.getElementById("proofModal");

    const image =
        document.getElementById("proofModalImage");

    if (!modal || !image) {
        return;
    }

    image.src = imageUrl;

    modal.classList.add("show");
}


function closeProofModal() {

    const modal =
        document.getElementById("proofModal");

    if (modal) {
        modal.classList.remove("show");
    }
}


// ==================================================
// LOAD
// ==================================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        loadOfficialComplaints();

    }
);
