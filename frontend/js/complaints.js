



// ==================================================
// LOAD CITIZEN'S COMPLAINTS
// ==================================================

async function loadComplaints() {

    const container =
        document.getElementById("complaintsContainer");

    if (!container) {
        console.error("complaintsContainer not found");
        return;
    }

    container.innerHTML = `
        <p class="no-complaints">
            Loading complaints...
        </p>
    `;

    try {

        const citizenToken =
            localStorage.getItem("citizen_token");

        console.log("Citizen token:", citizenToken);

        if (!citizenToken) {

            container.innerHTML = `
                <p class="no-complaints">
                    Citizen session not found.
                </p>
            `;

            return;
        }


        // ------------------------------------------
        // GET THIS CITIZEN'S COMPLAINTS
        // ------------------------------------------

        const response = await fetch(
            API_URL +
            "/api/complaints/my?citizen_token=" +
            encodeURIComponent(citizenToken)
        );


        const data =
            await response.json();


        console.log("My complaints:", data);


        if (!response.ok || !data.success) {

            throw new Error(
                data.message ||
                "Failed to load complaints"
            );
        }


        const complaints =
            data.complaints || [];


        if (complaints.length === 0) {

            container.innerHTML = `
                <p class="no-complaints">
                    No complaints submitted yet.
                </p>
            `;

            return;
        }


        container.innerHTML = "";


        complaints.forEach(function (complaint) {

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
        complaint.complaint_id || "N/A";


    const category =
        complaint.category || "Complaint";


    const status =
        complaint.status || "Pending";
 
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

    const description =
        complaint.description ||
        "No description provided.";


    // ------------------------------------------
    // PHOTO
    // ----------------------------------------
let photoHTML = `
    <div class="no-photo">
        No photo available
    </div>
`;

const complaintPhoto =
    complaint.photo ||
    complaint.photo_url ||
    complaint.image_url ||
    complaint.complaint_photo;

if (complaintPhoto) {

    const photoUrl = complaintPhoto.startsWith("http")
        ? complaintPhoto
        : `${API_URL}/uploads/${encodeURIComponent(complaintPhoto)}`;

    photoHTML = `
        <img
            src="${escapeHtml(photoUrl)}"
            alt="Complaint photo"
            class="complaint-photo-img"
            onerror="this.style.display='none'; this.parentElement.innerHTML='<div class=&quot;no-photo&quot;>Photo unavailable</div>';"
        >
    `;
}


    // ------------------------------------------
    // LOCATION
    // ------------------------------------------

    let location =
        "Location not available";


    if (complaint.manual_location) {

        location =
            complaint.manual_location;

    } else if (
        complaint.latitude !== null &&
        complaint.latitude !== undefined &&
        complaint.longitude !== null &&
        complaint.longitude !== undefined
    ) {

        location =
            complaint.latitude +
            ", " +
            complaint.longitude;
    }


    // ------------------------------------------
    // DATE
    // ------------------------------------------

    let date =
        "Date unavailable";


    if (complaint.created_at) {

        date = new Date(
            complaint.created_at
        ).toLocaleDateString(
            "en-IN",
            {
                day: "2-digit",
                month: "short",
                year: "numeric"
            }
        );
    }


    // ------------------------------------------
    // STATUS CLASS
    // ------------------------------------------

    let statusClass = "pending";


    if (status === "In Progress") {
        statusClass = "progress";
    }

    else if (status === "Resolved") {
        statusClass = "resolved";
    }

    else if (status === "Rejected") {
        statusClass = "rejected";
    }


    // ------------------------------------------
    // RETURN CARD
    // ------------------------------------------

    return `

        <div class="complaint-card">

            <div class="complaint-top">

                <div>

                    <span class="complaint-id">
                        #${escapeHtml(complaintId)}
                    </span>

                    <h2>
                        ${escapeHtml(category)}
                    </h2>

                </div>


                <span class="complaint-status ${statusClass}">
                    ${escapeHtml(status)}
                </span>

            </div>


            <div class="complaint-info">

                <div class="complaint-image">
                    ${photoHTML}
                </div>


                <div class="complaint-details">

                    <div class="detail-row">

                        <label>
                            Location
                        </label>

                        <p>
                            ${escapeHtml(location)}
                        </p>

                    </div>


                    <div class="detail-row">

                        <label>
                            Date Submitted
                        </label>

                        <p>
                            ${escapeHtml(date)}
                        </p>

                    </div>


                    <div class="detail-row">

                        <label>
                            Complaint ID
                        </label>

                        <p>
                            ${escapeHtml(complaintId)}
                        </p>

                    </div>


                    <div class="detail-row">

                        <label>
                            Description
                        </label>

                        <p>
                            ${escapeHtml(description)}
                        </p>

                    </div>
                       ${
    proofUrl
        ? `
        <div class="proof-action">
            <button
                type="button"
                class="view-proof-btn"
                onclick="viewCitizenProof('${proofUrl}')"
            >
                <i class="fa-solid fa-image"></i>
                View Proof
            </button>
        </div>
        `
        : ""
}
                </div>

            </div>

        </div>

    `;
}



// ==================================================
// ESCAPE HTML
// ==================================================

function escapeHtml(value) {

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}



// ==================================================
// LOAD WHEN PAGE OPENS
// ==================================================
function viewCitizenProof(imageUrl) {
    const modal = document.getElementById("citizenProofModal");
    const image = document.getElementById("citizenProofImage");

    if (!modal || !image) {
        console.error("Citizen proof modal not found");
        return;
    }

    image.src = imageUrl;
    modal.classList.add("show");
}

function closeCitizenProof() {
    const modal = document.getElementById("citizenProofModal");

    if (modal) {
        modal.classList.remove("show");
    }
} 

document.addEventListener(
    "DOMContentLoaded",
    function () {

        console.log(
            "Complaints JS loaded"
        );

        loadComplaints();

    }
);

