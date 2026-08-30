

document.addEventListener("DOMContentLoaded", loadMyComplaints);


async function loadMyComplaints() {

    const token = localStorage.getItem("citizen_token");

    if (!token) {
        console.error("Citizen token not found");
        return;
    }

    try {

        const response = await fetch(
            `${API_URL}/api/complaints/my?citizen_token=${encodeURIComponent(token)}`
        );

        const data = await response.json();

        console.log("My complaints:", data);

        if (!data.success) {
            throw new Error(
                data.message || "Failed to load complaints"
            );
        }

        displayComplaints(data.complaints);

    } catch (error) {

        console.error(
            "Failed to load complaints:",
            error
        );

    }
}


function displayComplaints(complaints) {

    const page =
        document.querySelector(".my-complaint-page");

    if (!page) {
        console.error("My complaint page not found");
        return;
    }


    // Hide the old hardcoded sample
    const oldComplaint =
        page.querySelector(".complaint-card");

    if (oldComplaint) {
        oldComplaint.style.display = "none";
    }


    // Hide old hardcoded status
    const oldStatus =
        page.querySelector(".status-card");

    if (oldStatus) {
        oldStatus.style.display = "none";
    }


    // If there are no complaints
    if (!complaints || complaints.length === 0) {

        const message =
            document.createElement("p");

        message.textContent =
            "You have not submitted any complaints yet.";

        page.appendChild(message);

        return;
    }


    // Display every complaint
    complaints.forEach(complaint => {

        const wrapper =
            document.createElement("div");

        wrapper.className =
            "dynamic-complaint";


        const photoUrl =
            complaint.photo
                ? `${API_URL}/uploads/${encodeURIComponent(complaint.photo)}`
                : "";


        let location =
            "Location not available";


        if (
            complaint.manual_location &&
            complaint.manual_location.trim() !== ""
        ) {

            location =
                complaint.manual_location;

        } else if (
            complaint.latitude &&
            complaint.longitude
        ) {

            location =
                `GPS: ${complaint.latitude}, ${complaint.longitude}`;

        }


        let date =
            "Not available";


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


        wrapper.innerHTML = `

            <div class="complaint-card">

                <div class="complaint-photo">

                    ${
                        photoUrl
                        ?
                        `<img
                            src="${photoUrl}"
                            alt="Complaint photo"
                        >`
                        :
                        `<p>No photo available</p>`
                    }

                </div>


                <div class="complaint-details">


                    <div class="complaint-status">

                        <span class="status-dot"></span>

                        ${complaint.status || "Pending"}

                    </div>


                    <h2>
                        ${complaint.category || "Complaint"}
                    </h2>


                    <p class="complaint-description">

                        ${
                            complaint.description ||
                            "No description provided."
                        }

                    </p>


                    <!-- LOCATION -->

                    <div class="detail-row">

                        <i class="fa-solid fa-location-dot"></i>

                        <div>

                            <small>Location</small>

                            <strong>
                                ${location}
                            </strong>

                        </div>

                    </div>


                    <!-- DATE -->

                    <div class="detail-row">

                        <i class="fa-regular fa-calendar"></i>

                        <div>

                            <small>Date Submitted</small>

                            <strong>
                                ${date}
                            </strong>

                        </div>

                    </div>


                    <!-- COMPLAINT ID -->

                    <div class="detail-row">

                        <i class="fa-solid fa-hashtag"></i>

                        <div>

                            <small>Complaint ID</small>

                            <strong>
                                ${complaint.complaint_id}
                            </strong>

                        </div>

                    </div>


                </div>

            </div>

        `;


        page.appendChild(wrapper);

    });

}
