const RISU_API_URL = "https://risumail.risu.in";

// ==================================================
// SEND OTP THROUGH RISU
// ==================================================

async function sendOTP(email) {
    try {
        const response = await fetch(
            `${RISU_API_URL}/api/v1/backend-otp/send`,
            {
                method: "POST",

                headers: {
                    "Authorization":
                        `Bearer ${process.env.RISU_API_KEY}`,

                    "Content-Type":
                        "application/json"
                },

                body: JSON.stringify({
                    email: email,
                    expiresInSeconds: 600
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            console.error("❌ RISU OTP ERROR");
            console.error("Status:", response.status);
            console.error("Response:", data);

            throw new Error(
                data.message ||
                "Failed to send OTP"
            );
        }

        console.log("================================");
        console.log("✅ RISU OTP SENT");
        console.log("OTP EMAIL:", email);
        console.log("================================");

        return data;

    } catch (error) {
        console.error(
            "❌ Risu OTP Error:",
            error
        );

        throw error;
    }
}


// ==================================================
// VERIFY OTP THROUGH RISU
// ==================================================

async function verifyOTP(
    email,
    sessionId,
    code
) {
    try {
        const response = await fetch(
            `${RISU_API_URL}/api/v1/backend-otp/verify`,
            {
                method: "POST",

                headers: {
                    "Authorization":
                        `Bearer ${process.env.RISU_API_KEY}`,

                    "Content-Type":
                        "application/json"
                },

                body: JSON.stringify({
                    sessionId: sessionId,
                    email: email,
                    code: code
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            console.error(
                "❌ RISU OTP VERIFY ERROR"
            );

            console.error(
                "Status:",
                response.status
            );

            console.error(
                "Response:",
                data
            );

            throw new Error(
                data.message ||
                "Invalid OTP"
            );
        }

        console.log("================================");
        console.log("✅ RISU OTP VERIFIED");
        console.log("EMAIL:", email);
        console.log("================================");

        return data;

    } catch (error) {
        console.error(
            "❌ Risu OTP Verify Error:",
            error
        );

        throw error;
    }
}


// ==================================================
// SEND NORMAL EMAIL THROUGH RISU
// Used for complaint emails
// ==================================================

async function sendEmail({
    to,
    subject,
    html
}) {

    if (!to) {
        throw new Error(
            "Recipient email is required"
        );
    }

    if (!subject) {
        throw new Error(
            "Email subject is required"
        );
    }

    if (!html) {
        throw new Error(
            "Email HTML is required"
        );
    }

    if (!process.env.RISU_API_KEY) {
        throw new Error(
            "RISU_API_KEY is not configured"
        );
    }

    try {

        console.log("================================");
        console.log("📧 SENDING EMAIL THROUGH RISU");
        console.log("TO:", to);
        console.log("SUBJECT:", subject);
        console.log("================================");


        const response = await fetch(
            `${RISU_API_URL}/api/v1/emails`,
            {
                method: "POST",

                headers: {
                    "Authorization":
                        `Bearer ${process.env.RISU_API_KEY}`,

                    "Content-Type":
                        "application/json"
                },

                body: JSON.stringify({
                    to: [to],
                    subject: subject,
                    html: html
                })
            }
        );


        const data = await response.json();


        if (!response.ok) {

            console.error(
                "================================"
            );

            console.error(
                "❌ RISU EMAIL ERROR"
            );

            console.error(
                "Status:",
                response.status
            );

            console.error(
                "Response:",
                data
            );

            console.error(
                "================================"
            );


            throw new Error(
                data.message ||
                data.error ||
                "Failed to send email"
            );
        }


        console.log(
            "================================"
        );

        console.log(
            "✅ EMAIL SENT SUCCESSFULLY"
        );

        console.log(
            "TO:",
            to
        );

        console.log(
            "RISU RESPONSE:",
            data
        );

        console.log(
            "================================"
        );


        return data;

    } catch (error) {

        console.error(
            "❌ Complaint email error:",
            error
        );

        throw error;
    }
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


// ==================================================
// EXPORT
// ==================================================

module.exports = {

    sendOTP,

    verifyOTP,

    sendEmail,

    sendComplaintEmail

};