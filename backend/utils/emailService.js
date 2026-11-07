const crypto = require("crypto");

// ========================================
// BREVO API CONFIGURATION
// ========================================

const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";

const SENDER_EMAIL = process.env.BREVO_FROM_EMAIL || "raiseit84@gmail.com";
const SENDER_NAME = "Raise It";

// ========================================
// SEND EMAIL THROUGH BREVO API
// ========================================

async function sendEmail({ to, subject, html }) {
    if (!to) {
        throw new Error("Recipient email is required");
    }

    if (!subject) {
        throw new Error("Email subject is required");
    }

    if (!html) {
        throw new Error("Email HTML is required");
    }

    if (!process.env.BREVO_API_KEY) {
        throw new Error("BREVO_API_KEY is missing");
    }

    const response = await fetch(BREVO_API_URL, {
        method: "POST",

        headers: {
            "accept": "application/json",
            "api-key": process.env.BREVO_API_KEY,
            "content-type": "application/json"
        },

        body: JSON.stringify({
            sender: {
                name: SENDER_NAME,
                email: SENDER_EMAIL
            },

            to: [
                {
                    email: to
                }
            ],

            subject: subject,
            htmlContent: html
        })
    });

    const responseData = await response.json().catch(() => ({}));

    if (!response.ok) {
        console.error("Brevo API Error:", response.status, responseData);

        throw new Error(
            responseData.message ||
            `Brevo email sending failed with status ${response.status}`
        );
    }

    console.log("Email sent successfully to:", to);

    return responseData;
}

// ========================================
// SEND OTP EMAIL
// ========================================

async function sendOTP(email) {
    if (!email) {
        throw new Error("Recipient email is required");
    }

    const otp = crypto.randomInt(100000, 1000000).toString();

    const sessionId = crypto.randomUUID();

    const expiresAt = new Date(
        Date.now() + 10 * 60 * 1000
    ).toISOString();

    const html = `
        <div style="
            font-family:Arial,sans-serif;
            padding:25px;
            background:#f5f5f5;
        ">

            <div style="
                max-width:500px;
                margin:auto;
                background:white;
                padding:30px;
                border-radius:10px;
            ">

                <h2 style="color:#2E7D32">
                    Raise It Email Verification
                </h2>

                <p>Hello,</p>

                <p>
                    Your email verification OTP is:
                </p>

                <h1 style="
                    letter-spacing:8px;
                    color:#2E7D32;
                ">
                    ${otp}
                </h1>

                <p>
                    This OTP expires in 10 minutes.
                </p>

                <p>
                    If you did not request this,
                    please ignore this email.
                </p>

                <hr>

                <p style="
                    color:#777;
                    font-size:12px;
                ">
                    Raise It - Village Grievance Portal
                </p>

            </div>
        </div>
    `;

    await sendEmail({
        to: email,
        subject: "Raise It - Email Verification OTP",
        html
    });

    console.log("OTP email sent successfully to:", email);

    return {
        data: {
            sessionId,
            expiresAt,
            otp
        }
    };
}

// ========================================
// SEND COMPLAINT EMAIL
// ONLY TO ASSIGNED OFFICER
// ========================================

async function sendComplaintEmail(officer, complaint) {

    if (!officer) {
        console.log("No assigned officer.");
        return null;
    }

    if (!officer.email) {
        console.log("Assigned officer has no email.");
        return null;
    }

    const officerName =
        officer.fullname || "Officer";

    const officerEmail =
        officer.email;

    const designation =
        officer.designation || "Not specified";

    const officerDepartment =
        officer.department ||
        complaint.department ||
        "Not specified";

    const village =
        complaint.village ||
        officer.village ||
        "Not specified";

    const mandal =
        complaint.mandal ||
        officer.mandal ||
        "Not specified";

    const district =
        complaint.district ||
        officer.district ||
        "Not specified";

    const category =
        complaint.category || "Other";

    const description =
        complaint.description ||
        "No description provided";

    const location =
        complaint.location ||
        "Location not provided";

    const status =
        complaint.status || "Pending";

    const subject =
        `Raise It - New Complaint ${complaint.complaint_id}`;

    const html = `
        <!DOCTYPE html>
        <html>

        <head>
            <meta charset="UTF-8">
            <title>Raise It - New Complaint</title>
        </head>

        <body style="
            margin:0;
            padding:0;
            background:#f5f5f5;
            font-family:Arial,Helvetica,sans-serif;
        ">

            <div style="
                max-width:650px;
                margin:30px auto;
                background:#ffffff;
                padding:30px;
                border-radius:10px;
            ">

                <h2 style="
                    color:#2E7D32;
                    margin-top:0;
                ">
                    Raise It - New Complaint
                </h2>

                <p>
                    Hello
                    <strong>${officerName}</strong>,
                </p>

                <p>
                    A new complaint has been
                    <strong>assigned to you</strong>.
                </p>

                <hr style="
                    border:none;
                    border-top:1px solid #dddddd;
                    margin:20px 0;
                ">

                <h3 style="color:#2E7D32">
                    Complaint Details
                </h3>

                <p>
                    <strong>Complaint ID:</strong>
                    ${complaint.complaint_id}
                </p>

                <p>
                    <strong>Problem Type:</strong>
                    ${category}
                </p>

                <p>
                    <strong>Department:</strong>
                    ${officerDepartment}
                </p>

                <p>
                    <strong>Designation:</strong>
                    ${designation}
                </p>

                <p>
                    <strong>Village:</strong>
                    ${village}
                </p>

                <p>
                    <strong>Mandal:</strong>
                    ${mandal}
                </p>

                <p>
                    <strong>District:</strong>
                    ${district}
                </p>

                <p>
                    <strong>Description:</strong>
                    ${description}
                </p>

                <p>
                    <strong>Location:</strong>
                    ${location}
                </p>

                <p>
                    <strong>Status:</strong>
                    ${status}
                </p>

                <hr style="
                    border:none;
                    border-top:1px solid #dddddd;
                    margin:20px 0;
                ">

                <p>
                    Please log in to the
                    <strong>Raise It</strong>
                    portal to view and process this complaint.
                </p>

                <p>
                    Thank you,<br>
                    <strong>Raise It Team</strong>
                </p>

            </div>

        </body>
        </html>
    `;

    console.log("================================");
    console.log("COMPLAINT EMAIL");
    console.log("Complaint:", complaint.complaint_id);
    console.log("Assigned Officer:", officerName);
    console.log("Officer Email:", officerEmail);
    console.log("================================");

    return await sendEmail({
        to: officerEmail,
        subject,
        html
    });
}

// ========================================
// EXPORT FUNCTIONS
// ========================================

module.exports = {
    sendOTP,
    sendEmail,
    sendComplaintEmail
};