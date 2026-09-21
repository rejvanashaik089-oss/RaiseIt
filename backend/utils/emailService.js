const { Resend } = require("resend");

const resend = new Resend(process.env.RESEND_API_KEY);

async function sendEmail({ to, subject, html }) {
    const { data, error } = await resend.emails.send({
        from: process.env.EMAIL_FROM,
        to,
        subject,
        html
    });

    if (error) {
    console.error("❌ RESEND ERROR");
    console.error("Name:", error.name);
    console.error("Message:", error.message);
    console.error("Full error:", error);

    throw new Error(error.message || "Email sending failed");
}
    console.log("✅ EMAIL SENT");
    console.log("EMAIL TO:", to);
    console.log("EMAIL ID:", data?.id);

    return data;
}

async function sendComplaintEmail(officer, complaint) {
    if (!officer || !officer.email) {
        console.log("No officer email available");
        return null;
    }

    return await sendEmail({
        to: officer.email,

        subject:
            `Raise It - New Complaint ${complaint.complaint_id}`,

        html: `
            <div style="font-family: Arial; padding: 20px;">
                <h2 style="color: #2E7D32;">
                    Raise It - New Complaint
                </h2>

                <p>Hello <b>${officer.fullname}</b>,</p>

                <p>A new complaint has been assigned to you.</p>

                <p>
                    <b>Complaint ID:</b>
                    ${complaint.complaint_id}
                </p>

                <p>
                    <b>Problem Type:</b>
                    ${complaint.category || "Other"}
                </p>

                <p>
                    <b>Department:</b>
                    ${complaint.department || "Not specified"}
                </p>

                <p>
                    <b>Description:</b>
                    ${complaint.description || "No description provided"}
                </p>

                <p>
                    <b>Location:</b>
                    ${complaint.location || "Location not provided"}
                </p>

                <p>
                    <b>Status:</b> Pending
                </p>

                <p>
                    Please log in to the Raise It portal.
                </p>

                <p>
                    Thank you,<br>
                    <b>Raise It Team</b>
                </p>
            </div>
        `
    });
}

module.exports = {
    sendEmail,
    sendComplaintEmail
};
