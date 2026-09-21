const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    service: "gmail",

    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
    },

    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 10000
});

async function sendComplaintEmail(officer, complaint) {
    if (!officer || !officer.email) {
        console.log("No officer email available");
        return null;
    }

    const info = await transporter.sendMail({
        from: process.env.EMAIL_USER,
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

    console.log("EMAIL TO:", officer.email);
console.log("EMAIL ACCEPTED:", info.accepted);
console.log("EMAIL REJECTED:", info.rejected);
console.log("EMAIL RESPONSE:", info.response);

    return info;
}

module.exports = {
    transporter,
    sendComplaintEmail
};
