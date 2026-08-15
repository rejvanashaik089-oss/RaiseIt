function updateStatus(select) {

    const card = select.closest(".complaint-card");

    const status = card.querySelector(".complaint-status");

    const newStatus = select.value;

    status.textContent = newStatus;

    status.classList.remove(
        "pending",
        "progress",
        "resolved"
    );

    if (newStatus === "Pending") {
        status.classList.add("pending");
    }

    else if (newStatus === "In Progress") {
        status.classList.add("progress");
    }

    else if (newStatus === "Resolved") {
        status.classList.add("resolved");
    }
}
function previewResolutionPhoto(input) {

    const previewId =
        input.id.replace(
            "resolutionPhoto",
            "resolutionPreview"
        );

    const preview =
        document.getElementById(previewId);

    if (input.files && input.files[0]) {

        const reader = new FileReader();

        reader.onload = function(e) {

            preview.src = e.target.result;

            preview.style.display = "block";

        };

        reader.readAsDataURL(input.files[0]);
    }
}


function updateStatus(select) {

    const card =
        select.closest(".complaint-card");

    const status =
        card.querySelector(".complaint-status");

    const newStatus =
        select.value;

    status.textContent = newStatus;

    status.classList.remove(
        "pending",
        "progress",
        "resolved"
    );

    if (newStatus === "Pending") {

        status.classList.add("pending");

    } else if (newStatus === "In Progress") {

        status.classList.add("progress");

    } else if (newStatus === "Resolved") {

        status.classList.add("resolved");

    }
}


function saveComplaint(button) {

    const card =
        button.closest(".complaint-card");

    const status =
        card.querySelector("select").value;

    const photo =
        card.querySelector(
            'input[type="file"]'
        );

    if (status === "Resolved" &&
        photo.files.length === 0) {

        alert(
            "Please upload a resolution photo before marking the complaint as resolved."
        );

        return;
    }

    alert("Complaint updated successfully!");

    // Later:
    // Send status + photo to your backend
}