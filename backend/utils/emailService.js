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
// EXISTING GENERIC EMAIL
// KEEPING THIS FOR COMPLAINT EMAILS
// ========================================

async function sendEmail({
    to,
    subject,
    html
}) {

    /*
     * Keep this temporarily.
     * We will connect complaint emails
     * to Risu Mail API after OTP works.
     */

    console.log(
        "⚠️ Generic email:",
        to,
        subject
    );

    return null;
}


// ========================================
// COMPLAINT EMAIL
// ========================================

async function sendComplaintEmail(
    officer,
    complaint
) {

    if (
        !officer ||
        !officer.email
    ) {

        console.log(
            "No officer email available"
        );

        return null;
    }

    return await sendEmail({

        to: officer.email,

        subject:
            `Raise It - New Complaint ${complaint.complaint_id}`,

        html: `
            <div style="
                font-family: Arial;
                padding: 20px;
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
                    <b>Status:</b>
                    Pending
                </p>

                <p>
                    Please log in to the
                    Raise It portal.
                </p>

                <p>
                    Thank you,<br>
                    <b>Raise It Team</b>
                </p>

            </div>
        `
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