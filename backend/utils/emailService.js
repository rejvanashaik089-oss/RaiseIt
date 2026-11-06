const nodemailer = require("nodemailer");
const crypto = require("crypto");

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD
    }
});


// SEND OTP THROUGH RESEND
async function sendOTP(email) {
    if (!email) {
        throw new Error("Recipient email is required");
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    const sessionId = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

    const result = await transporter.sendMail({
    from: process.env.GMAIL_USER,
    to: email,
        subject: "Raise It - Email Verification OTP",
        html: `
            <div style="font-family:Arial,sans-serif;padding:20px">
                <h2 style="color:#2E7D32">Raise It Email Verification</h2>
                <p>Your verification OTP is:</p>
                <h1 style="letter-spacing:5px">${otp}</h1>
                <p>This OTP expires in 10 minutes.</p>
                <p>If you did not request this, please ignore this email.</p>
            </div>
        `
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

// SEND NORMAL EMAIL THROUGH RESEND
// SEND NORMAL EMAIL THROUGH GMAIL
async function sendEmail({ to, subject, html }) {
    if (!to) throw new Error("Recipient email is required");
    if (!subject) throw new Error("Email subject is required");
    if (!html) throw new Error("Email HTML is required");

    const result = await transporter.sendMail({
        from: process.env.GMAIL_USER,
        to,
        subject,
        html
    });

    console.log("Email sent successfully to:", to);
    return result;
}



// ==================================================
// SEND COMPLAINT EMAIL
// ONLY ASSIGNED OFFICER
// ==================================================

async function sendComplaintEmail(
    officer,
    complaint
) {

    // ==================================================
    // CHECK OFFICER
    // ==================================================

    if (!officer) {

        console.log(
            "❌ No assigned officer."
        );

        return null;
    }


    // ==================================================
    // CHECK OFFICER EMAIL
    // ==================================================

    if (!officer.email) {

        console.log(
            "❌ Assigned officer has no email."
        );

        return null;
    }


    // ==================================================
    // SAFE VALUES
    // ==================================================

    const officerName =
        officer.fullname ||
        "Officer";

    const officerEmail =
        officer.email;

    const designation =
        officer.designation ||
        "Not specified";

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
        complaint.category ||
        "Other";

    const description =
        complaint.description ||
        "No description provided";

    const location =
        complaint.location ||
        "Location not provided";

    const status =
        complaint.status ||
        "Pending";


    // ==================================================
    // EMAIL SUBJECT
    // ==================================================

    const subject =
        `Raise It - New Complaint ${complaint.complaint_id}`;


    // ==================================================
    // EMAIL HTML
    // ==================================================

    const html = `

<!DOCTYPE html>

<html>

<head>

    <meta charset="UTF-8">

    <title>
        Raise It - New Complaint
    </title>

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


    <h3 style="
        color:#2E7D32;
    ">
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


    // ==================================================
    // SEND ONLY TO ASSIGNED OFFICER
    // ==================================================

    console.log(
        "================================"
    );

    console.log(
        "📨 COMPLAINT EMAIL"
    );

    console.log(
        "Complaint:",
        complaint.complaint_id
    );

    console.log(
        "Assigned Officer:",
        officerName
    );

    console.log(
        "Officer ID:",
        officer.id
    );

    console.log(
        "Officer Email:",
        officerEmail
    );

    console.log(
        "Department:",
        officerDepartment
    );

    console.log(
        "Designation:",
        designation
    );

    console.log(
        "Village:",
        village
    );

    console.log(
        "Mandal:",
        mandal
    );

    console.log(
        "District:",
        district
    );

    console.log(
        "================================"
    );


    return await sendEmail({

        to: officerEmail,

        subject: subject,

        html: html

    });
}



module.exports = {
    sendOTP,
    sendEmail,
    sendComplaintEmail
};
