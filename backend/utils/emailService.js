const RISU_API_URL = "https://risumail.risu.in";

// ========================================
// SEND OTP THROUGH RISU
// ========================================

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
            console.error(data);

            throw new Error(
                data.message ||
                "Failed to send OTP"
            );
        }

        console.log("✅ RISU OTP SENT");
        console.log("OTP email:", email);
        console.log("Risu response:", data);

        return data;

    } catch (error) {
        console.error(
            "❌ Risu OTP Error:",
            error
        );

        throw error;
    }
}


// ========================================
// VERIFY OTP THROUGH RISU
// ========================================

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

            console.error(data);

            throw new Error(
                data.message ||
                "Invalid OTP"
            );
        }

        console.log(
            "✅ RISU OTP VERIFIED:",
            email
        );

        return data;

    } catch (error) {
        console.error(
            "❌ Risu OTP Verify Error:",
            error
        );

        throw error;
    }
}


// ========================================
// SEND NORMAL EMAIL THROUGH RISU
// Used for complaint emails
// ========================================

async function sendEmail({
    to,
    subject,
    html
}) {

    try {

        console.log(
            "📧 Sending complaint email to:",
            to
        );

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

            throw new Error(
                data.message ||
                "Failed to send complaint email"
            );
        }

        console.log(
            "✅ COMPLAINT EMAIL SENT"
        );

        console.log(
            "EMAIL TO:",
            to
        );

        console.log(
            "RISU RESPONSE:",
            data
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


// ========================================
// SEND COMPLAINT EMAIL
// ========================================

async function sendComplaintEmail(
    officer,
    complaint
) {

    // ------------------------------------
    // CHECK OFFICER
    // ------------------------------------

    if (
        !officer ||
        !officer.email
    ) {

        console.log(
            "❌ No officer email available"
        );

        return null;
    }


    // ------------------------------------
    // EMAIL SUBJECT
    // ------------------------------------

    const subject =
        `Raise It - New Complaint ${complaint.complaint_id}`;


    // ------------------------------------
    // EMAIL HTML
    // ------------------------------------

    const html = `

        <div style="
            font-family: Arial, sans-serif;
            padding: 20px;
            line-height: 1.6;
        ">

            <h2 style="
                color: #2E7D32;
            ">
                Raise It - New Complaint
            </h2>

            <p>
                Hello
                <b>${officer.fullname}</b>,
            </p>

            <p>
                A new complaint has been
                assigned to you.
            </p>

            <hr>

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
                <b>Designation:</b>
                ${officer.designation || "Not specified"}
            </p>

            <p>
                <b>Mandal:</b>
                ${officer.mandal || complaint.mandal || "Not specified"}
            </p>

            <p>
                <b>Village:</b>
                ${officer.village || complaint.village || "Not specified"}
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
                <b>Status:</b>
                Pending
            </p>

            <hr>

            <p>
                Please log in to the
                <b>Raise It</b> portal
                to view and process this complaint.
            </p>

            <p>
                Thank you,<br>
                <b>Raise It Team</b>
            </p>

        </div>

    `;


    // ------------------------------------
    // SEND ONLY TO ASSIGNED OFFICER
    // ------------------------------------

    return await sendEmail({

        to: officer.email,

        subject: subject,

        html: html

    });
}


// ========================================
// EXPORT
// ========================================

module.exports = {
    sendOTP,
    verifyOTP,
    sendEmail,
    sendComplaintEmail
};