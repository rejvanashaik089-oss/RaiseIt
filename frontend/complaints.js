
const API_URL = "https://raiseit-1.onrender.com";

// ==================================================
// LOAD MY COMPLAINTS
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

        // ------------------------------------------
        // GET CITIZEN TOKEN
        // ------------------------------------------

        const citizenToken =
            localStorage.getItem("citizen_token");

        console.log("Citizen token:", citizenToken);

        if (!citizenToken) {

            container.innerHTML = `
                <p class="no-complaints">
                    Citizen session not found.
                    Please submit a complaint again.
                </p>
            `;

            return;
        }


        // ------------------------------------------
        // CALL MY COMPLAINTS API
        // ------------------------------------------

        const response = await fetch(
            `${API_URL}/api/complaints/my?citizen_token=${encodeURIComponent(citizenToken)}`
        );


        console.log(
            "My complaints response status:",
            response.status
        );


        if (!response.ok) {

            throw new Error(
                `Server returned ${response.status}`
            );
        }


        const data =
            await response.json();


        console.log(
            "My complaints data:",
            data
        );


        if (!data.success) {

            throw new Error(
                data.message ||
                "Failed to load complaints"
            );
        }


        const complaints =
            data.complaints || [];


        // ------------------------------------------
        // NO COMPLAINTS
        // ------------------------------------------

        if (complaints.length === 0) {

            container.innerHTML = `
                <p class="no-complaints">
                    You have not submitted any complaints yet.
                </p>
            `;

            return;
        }


        // ------------------------------------------
        // DISPLAY COMPLAINTS
        // ------------------------------------------

        container.innerHTML = "";


        complaints.forEach(complaint => {

            container.insertAdjacentHTML(
                "beforeend",
                createComplaintCard(complaint)
            );

        });


    } catch (error) {

        console.error(
            "Failed to load my complaints:",
            error
        );


        container.innerHTML = `
            <p class="no-complaints">
                Unable to load your complaints.
                Please try again.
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

const photoUrl =
    complaint.photo
        ? (
            complaint.photo.startsWith("http")
                ? complaint.photo
                : `${API_URL}/uploads/${encodeURIComponent(
                    complaint.photo
                  )}`
          )
        : "";
    const category =
        complaint.category || "Complaint";


    const status =
        complaint.status || "Pending";
 
  


    let location = "Location not available";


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
            `${complaint.latitude}, ${complaint.longitude}`;
    }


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

                    `
                    <img
                        src="${photoUrl}"
                        alt="Complaint photo"
                        onerror="this.style.display='none'"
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
                          ${
    proofUrl
        ?
        `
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
        :
        ""
}

                </div>

            </div>

        </div>

    `;
}



// ==================================================
// STATUS CSS CLASS
// ==================================================

function getStatusClass(status) {

    switch (status) {

        case "In Progress":
            return "progress";

        case "Resolved":
            return "resolved";

        case "Rejected":
            return "rejected";

        case "Pending":
        default:
            return "pending";
    }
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
    function () {

        console.log(
            "My Complaints page loaded"
        );

        loadComplaints();

    }
);

// ==================================================
// CITIZEN VIEW PROOF
// ==================================================

function viewCitizenProof(imageUrl) {

    const modal =
        document.getElementById("citizenProofModal");

    const image =
        document.getElementById("citizenProofImage");

    if (!modal || !image) {
        console.error("Citizen proof modal not found");
        return;
    }

    image.src = imageUrl;

    modal.classList.add("show");
}


function closeCitizenProof() {

    const modal =
        document.getElementById("citizenProofModal");

    if (modal) {
        modal.classList.remove("show");
    }
}
