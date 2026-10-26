const API_URL = "https://raiseit-1.onrender.com";

document.addEventListener("DOMContentLoaded", loadMyComplaints);

async function loadMyComplaints() {

    const page = document.querySelector(".my-complaint-page");

    if (!page) {
        console.error("My Complaints page not found.");
        return;
    }

    const citizenToken =
        localStorage.getItem("citizen_token");

    if (!citizenToken) {

        showMessage(
            page,
            "Please login as a citizen to view your complaints."
        );

        return;
    }

    /*
     * Keep the new header designed by your friend.
     * Remove the old static demo complaint/status.
     */

    const header =
        page.querySelector(".my-complaint-header");

    page.querySelectorAll(
        ".complaint-card, .status-card, #complaintsList"
    ).forEach(element => element.remove());


    const complaintsList =
        document.createElement("div");

    complaintsList.id = "complaintsList";

    complaintsList.innerHTML = `
        <div style="
            padding: 30px;
            text-align: center;
            color: #777;
        ">
            Loading your complaints...
        </div>
    `;

    page.appendChild(complaintsList);


    try {

        const response =
            await fetch(
                `${API_URL}/api/complaints/my?citizen_token=${encodeURIComponent(citizenToken)}`
            );

        if (!response.ok) {
            throw new Error(
                `Server returned ${response.status}`
            );
        }

        const data =
            await response.json();

        console.log("My complaints:", data);


        if (
            !data.success ||
            !Array.isArray(data.complaints)
        ) {

            throw new Error(
                "Invalid response from backend."
            );
        }


        complaintsList.innerHTML = "";


        if (data.complaints.length === 0) {

            complaintsList.innerHTML = `
                <div style="
                    background: white;
                    border: 1px solid #dfe7df;
                    border-radius: 14px;
                    padding: 40px 20px;
                    text-align: center;
                    color: #777;
                ">
                    <i
                        class="fa-solid fa-file-circle-xmark"
                        style="
                            font-size: 35px;
                            color: #228b22;
                            margin-bottom: 12px;
                        "
                    ></i>

                    <h3 style="
                        margin: 0 0 6px;
                        color: #333;
                    ">
                        No complaints found
                    </h3>

                    <p style="
                        margin: 0;
                        font-size: 12px;
                    ">
                        You have not submitted any complaints yet.
                    </p>
                </div>
            `;

            return;
        }


        data.complaints.forEach(
            complaint => {

                complaintsList.appendChild(
                    createComplaintCard(complaint)
                );

            }
        );

    }

    catch (error) {

        console.error(
            "Failed to load complaints:",
            error
        );

        complaintsList.innerHTML = `
            <div style="
                background: white;
                border: 1px solid #eadede;
                border-radius: 14px;
                padding: 30px;
                text-align: center;
            ">

                <i
                    class="fa-solid fa-triangle-exclamation"
                    style="
                        font-size: 30px;
                        color: #d9534f;
                        margin-bottom: 10px;
                    "
                ></i>

                <h3 style="
                    margin: 0 0 6px;
                    color: #333;
                ">
                    Failed to load complaints
                </h3>

                <p style="
                    margin: 0;
                    color: #777;
                    font-size: 12px;
                ">
                    Please make sure the backend server is running.
                </p>

            </div>
        `;
    }
}


/* =========================================
   CREATE COMPLAINT CARD
   ========================================= */

function createComplaintCard(complaint) {

    const card =
        document.createElement("div");

    card.className = "complaint-card";


    const status =
        complaint.status || "Pending";


    const statusClass =
        getStatusClass(status);

const photoUrl = complaint.photo
    ? (
        complaint.photo.startsWith("http")
            ? complaint.photo
            : `${API_URL}/uploads/${String(complaint.photo)
                .replace(/^\/?uploads\//, "")
                .replace(/^\/+/, "")}`
      )
    : "";

const proofUrl = complaint.official_proof_photo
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
            complaint.latitude &&
            complaint.longitude
            ?
            `GPS: ${complaint.latitude}, ${complaint.longitude}`
            :
            "Location not available"
        );


    let date = "Not available";


    if (complaint.created_at) {

        date =
            new Date(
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


    card.innerHTML = `

        <div class="complaint-photo">

            ${
                photoUrl

                ?

                `
                <img
                    src="${photoUrl}"
                    alt="${escapeHTML(
                        complaint.category || "Complaint"
                    )}"
                    onerror="this.style.display='none'"
                >
                `

                :

                `
                <div style="
                    height:100%;
                    display:flex;
                    align-items:center;
                    justify-content:center;
                    color:#999;
                    font-size:12px;
                ">
                    No photo available
                </div>
                `
            }

        </div>


        <div class="complaint-details">

            <div class="complaint-status ${statusClass}">

                <span class="status-dot"></span>

                ${escapeHTML(status)}

            </div>


            <h2>
                ${escapeHTML(
                    complaint.category || "Complaint"
                )}
            </h2>


            <p class="complaint-description">

                ${
                    complaint.description
                    ?
                    escapeHTML(complaint.description)
                    :
                    "No description provided."
                }

            </p>


            <!-- LOCATION -->

            <div class="detail-row">

                <i class="fa-solid fa-location-dot"></i>

                <div>

                    <small>
                        Location
                    </small>

                    <strong>
                        ${escapeHTML(location)}
                    </strong>

                </div>

            </div>


            <!-- DATE -->

            <div class="detail-row">

                <i class="fa-regular fa-calendar"></i>

                <div>

                    <small>
                        Date Submitted
                    </small>

                    <strong>
                        ${date}
                    </strong>

                </div>

            </div>


            <!-- COMPLAINT ID -->

            <div class="detail-row">

                <i class="fa-solid fa-hashtag"></i>

                <div>

                    <small>
                        Complaint ID
                    </small>

                    <strong>
                        ${escapeHTML(
                            complaint.complaint_id || "N/A"
                        )}
                    </strong>

                </div>

            </div>

        </div>

    `;


    return card;
}


/* =========================================
   STATUS CLASS
   ========================================= */

function getStatusClass(status) {

    if (status === "Resolved") {
        return "resolved";
    }

    if (status === "In Progress") {
        return "progress";
    }

    return "pending";
}


/* =========================================
   ESCAPE HTML
   ========================================= */

function escapeHTML(value) {

    const div =
        document.createElement("div");

    div.textContent =
        value == null ? "" : String(value);

    return div.innerHTML;
}


/* =========================================
   MESSAGE
   ========================================= */

function showMessage(page, message) {

    const messageBox =
        document.createElement("div");

    messageBox.style.cssText = `
        background:white;
        border:1px solid #dfe7df;
        border-radius:14px;
        padding:30px;
        text-align:center;
        color:#777;
    `;

    messageBox.textContent =
        message;

    page.appendChild(messageBox);
}
