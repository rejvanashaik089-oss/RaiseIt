const express = require("express");
const router = express.Router();

const db = require("../db");
const nodemailer = require("nodemailer");
const bcrypt = require("bcrypt");


// ========================================
// TEMPORARY OTP STORAGE
// OTP DATABASE LO STORE AVVADHU
// ========================================

const otpStore = {};


// ========================================
// EMAIL TRANSPORTER
// ========================================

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

// CHECK EMAIL CONNECTION

transporter.verify(function (error, success) {

    if (error) {

        console.error(
            "Email configuration error:",
            error.message
        );

    } else {

        console.log(
            "Email server is ready to send OTP"
        );

    }

});

// ========================================
// ASSIGN EXISTING COMPLAINTS TO NEW OFFICER
// ========================================

function assignExistingComplaintsToOfficer(officer, callback) {

    const department =
        String(officer.department || "")
            .trim()
            .toLowerCase();

    const village =
        String(officer.village || "")
            .trim()
            .toLowerCase();

    const mandal =
        String(officer.mandal || "")
            .trim()
            .toLowerCase();

    const district =
        String(officer.district || "")
            .trim()
            .toLowerCase();


    let locationColumn;
    let locationValue;


    // ----------------------------------------
    // USE MOST SPECIFIC LOCATION AVAILABLE
    // ----------------------------------------

    if (village) {

        locationColumn = "village";
        locationValue = village;

    }

    else if (mandal) {

        locationColumn = "mandal";
        locationValue = mandal;

    }

    else if (district) {

        locationColumn = "district";
        locationValue = district;

    }

    else {

        console.log(
            "Officer has no usable location."
        );

        return callback(null);
    }


    console.log(
        "Checking existing complaints for:",
        department,
        locationColumn,
        locationValue
    );


    // ----------------------------------------
    // FIND UNASSIGNED MATCHING COMPLAINTS
    // ----------------------------------------

    const query = `

        SELECT
            c.*
        FROM complaints c

        WHERE c.assigned_officer_id IS NULL

        AND LOWER(TRIM(c.${locationColumn})) = ?

        AND LOWER(TRIM(c.department)) = ?

    `;


    db.query(
        query,
        [
            locationValue,
            department
        ],
        async (error, complaints) => {

            if (error) {

                console.error(
                    "Existing complaint search error:",
                    error
                );

                return callback(error);
            }


            if (
                !complaints ||
                complaints.length === 0
            ) {

                console.log(
                    "No existing matching complaints found."
                );

                return callback(null);
            }


            console.log(
                "Matching complaints found:",
                complaints.length
            );


            for (const complaint of complaints) {

                try {

                    // --------------------------------
                    // ASSIGN COMPLAINT
                    // --------------------------------

                    await new Promise(
                        (resolve, reject) => {

                            const updateQuery = `

                                UPDATE complaints

                                SET assigned_officer_id = ?

                                WHERE complaint_id = ?

                                  AND assigned_officer_id IS NULL

                            `;


                            db.query(
                                updateQuery,

                                [
                                    officer.id,
                                    complaint.complaint_id
                                ],

                                (updateError) => {

                                    if (updateError) {
                                        return reject(
                                            updateError
                                        );
                                    }

                                    resolve();
                                }
                            );

                        }
                    );


                    console.log(
                        "Complaint assigned:",
                        complaint.complaint_id,
                        "→",
                        officer.fullname
                    );


                    // --------------------------------
                    // SEND EMAIL
                    // --------------------------------

                    await transporter.sendMail({

                        from:
                            process.env.EMAIL_USER,

                        to:
                            officer.email,

                        subject:
                            `Raise It - New Complaint Assigned #${complaint.complaint_id}`,

                        html: `

                            <div style="
                                font-family: Arial, sans-serif;
                                padding: 20px;
                            ">

                                <h2>
                                    Raise It - Complaint Assigned
                                </h2>

                                <p>
                                    Dear ${officer.fullname},
                                </p>

                                <p>
                                    A complaint matching your
                                    registered department and
                                    location has been assigned
                                    to you.
                                </p>

                                <hr>

                                <p>
                                    <strong>
                                        Complaint ID:
                                    </strong>
                                    ${complaint.complaint_id}
                                </p>

                                <p>
                                    <strong>
                                        Category:
                                    </strong>
                                    ${complaint.category || ""}
                                </p>

                                <p>
                                    <strong>
                                        Description:
                                    </strong>
                                    ${complaint.description || ""}
                                </p>

                                <p>
                                    <strong>
                                        Location:
                                    </strong>
                                    ${complaint.manual_location || ""}
                                </p>

                                <p>
                                    Please log in to Raise It
                                    to view and process this complaint.
                                </p>

                            </div>

                        `

                    });


                    console.log(
                        "Complaint email sent to:",
                        officer.email
                    );

                }

                catch (assignmentError) {

                    console.error(
                        "Assignment/email error for complaint:",
                        complaint.complaint_id,
                        assignmentError
                    );

                }

            }


            return callback(null);
        }
    );
}
// ========================================
// SEND OTP
// POST: /api/send-otp
// ========================================

router.post("/send-otp", async (req, res) => {

    console.log("Send OTP request received");

    try {

        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email is required"
            });
        }


        // Generate 6-digit OTP
        const otp = Math.floor(
            100000 + Math.random() * 900000
        ).toString();


        // Store OTP temporarily in memory
        otpStore[email] = {
            otp: otp,
            expiresAt: Date.now() + 5 * 60 * 1000
        };


        console.log("Trying to send OTP to:", email);


        const info = await transporter.sendMail({

            from: process.env.EMAIL_USER,

            to: email,

            subject: "Raise It - Email Verification OTP",

            html: `
                <div style="font-family: Arial, sans-serif; padding: 20px;">
                    
                    <h2>Raise It Email Verification</h2>
                    
                    <p>Your OTP is:</p>
                    
                    <h1 style="color: #2E7D32; letter-spacing: 5px;">
                        ${otp}
                    </h1>
                    
                    <p>This OTP is valid for 5 minutes.</p>
                    
                    <p>Do not share this OTP with anyone.</p>

                </div>
            `

        });


        console.log(
            "OTP email sent successfully:",
            info.messageId
        );


        return res.status(200).json({
            success: true,
            message: "OTP sent successfully"
        });

    }

    catch (error) {

        console.error(
            "Send OTP Error:",
            error
        );

        return res.status(500).json({
            success: false,
            message: "Failed to send OTP"
        });

    }

});


// ========================================
// VERIFY OTP
// POST: /api/verify-otp
// ========================================

router.post("/verify-otp", (req, res) => {

    try {

        const { email, otp } = req.body;


        if (!email || !otp) {

            return res.status(400).json({

                success: false,

                message:
                    "Email and OTP are required"

            });

        }


        const storedData =
            otpStore[email];


        if (!storedData) {

            return res.status(400).json({

                success: false,

                message:
                    "OTP not found. Please request a new OTP."

            });

        }


        // Check OTP expiration

        if (
            Date.now() >
            storedData.expiresAt
        ) {

            delete otpStore[email];


            return res.status(400).json({

                success: false,

                message:
                    "OTP expired. Please request a new OTP."

            });

        }


        // Check OTP

        if (
            storedData.otp !== otp
        ) {

            return res.status(400).json({

                success: false,

                message:
                    "Invalid OTP"

            });

        }


        // Mark email verified

        otpStore[email].verified = true;


        return res.status(200).json({

            success: true,

            message:
                "Email verified successfully"

        });

    }

    catch (error) {

        console.error(
            "OTP Verification Error:",
            error
        );


        return res.status(500).json({

            success: false,

            message:
                "OTP verification failed"

        });

    }

});


// ========================================
// REGISTER OFFICIAL
// POST: /api/register-official
// ========================================

router.post(
    "/register-official",
    async (req, res) => {

        try {

            const {

                fullname,
                email,
                mobile,
                department,
                designation,
                district,
                mandal,
                village,
                password

            } = req.body;


            // ========================================
            // VALIDATE FIELDS
            // ========================================

            if (

                !fullname ||
                !email ||
                !mobile ||
                !department ||
                !designation ||
                !district ||
                !mandal ||
                !village ||
                !password

            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "All fields are required"

                });

            }


            // ========================================
            // CHECK EMAIL WAS VERIFIED
            // ========================================

            const otpData =
                otpStore[email];


            if (
                !otpData ||
                !otpData.verified
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Please verify your email first"

                });

            }


            // ========================================
            // CHECK OTP EXPIRATION
            // ========================================

            if (
                Date.now() >
                otpData.expiresAt
            ) {

                delete otpStore[email];


                return res.status(400).json({

                    success: false,

                    message:
                        "Email verification expired. Please verify again."

                });

            }


            // ========================================
            // CHECK EMAIL ALREADY EXISTS
            // ========================================

            const checkQuery =

                "SELECT id FROM officials WHERE email = ?";


            db.query(

                checkQuery,

                [email],

                async (error, results) => {

                    if (error) {

                        console.error(
                            "Database Error:",
                            error
                        );


                        return res.status(500).json({

                            success: false,

                            message:
                                "Database error"

                        });

                    }


                    if (
                        results.length > 0
                    ) {

                        return res.status(400).json({

                            success: false,

                            message:
                                "Email is already registered"

                        });

                    }


                    // ========================================
                    // HASH PASSWORD
                    // ========================================

                    const hashedPassword =
                        await bcrypt.hash(
                            password,
                            10
                        );


                    // ========================================
                    // INSERT DATA INTO OFFICIALS TABLE
                    // ========================================

                    const insertQuery = `

                        INSERT INTO officials
                        (
                            fullname,
                            email,
                            mobile,
                            department,
                            designation,
                            district,
                            mandal,
                            village,
                            password,
                            email_verified
                        )

                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)

                    `;


                    db.query(

                        insertQuery,

                        [

                            fullname,
                            email,
                            mobile,
                            department,
                            designation,
                            district,
                            mandal,
                            village,
                            hashedPassword,
                            1

                        ],

                        (error, result) => {

                            if (error) {

                                console.error(
                                    "Registration Error:",
                                    error
                                );


                                return res.status(500).json({

                                    success: false,

                                    message:
                                        "Registration failed"

                                });

                            }


                            // Delete OTP after successful registration

                            delete otpStore[email];


                            return res.status(201).json({

                                success: true,

                                message:
                                    "Registration successful",

                                officialId:
                                    result.insertId

                            });

                        }

                    );

                }

            );

        }

        catch (error) {

            console.error(
                "Register Error:",
                error
            );


            return res.status(500).json({

                success: false,

                message:
                    "Server error"

            });

        }

    }
);


// ========================================
// LOGIN OFFICIAL
// POST: /api/officials/login
// ========================================

router.post(
    "/officials/login",
    async (req, res) => {

        try {

            const {
                email,
                password
            } = req.body;


            if (!email || !password) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Email and password are required"

                });

            }


            const query = `

                SELECT *
                FROM officials
                WHERE email = ?

            `;


            db.query(

                query,

                [email],

                async (error, results) => {

                    if (error) {

                        console.error(
                            "Login Database Error:",
                            error
                        );


                        return res.status(500).json({

                            success: false,

                            message:
                                "Database error"

                        });

                    }


                    if (
                        results.length === 0
                    ) {

                        return res.status(401).json({

                            success: false,

                            message:
                                "Invalid email or password"

                        });

                    }


                    const official =
                        results[0];


                    // Compare entered password
                    // with hashed database password

                    const passwordMatch =
                        await bcrypt.compare(

                            password,

                            official.password

                        );


                    if (!passwordMatch) {

                        return res.status(401).json({

                            success: false,

                            message:
                                "Invalid email or password"

                        });

                    }


                    // Remove password before sending response

                    delete official.password;


                    return res.status(200).json({

                        success: true,

                        message:
                            "Login successful",

                        official: official

                    });

                }

            );

        }

        catch (error) {

            console.error(
                "Login Error:",
                error
            );


            return res.status(500).json({

                success: false,

                message:
                    "Server error"

            });

        }

    }
);


// ========================================
// RESET PASSWORD
// POST: /api/officials/reset-password
//
// ONLY REGISTERED EMAIL IS REQUIRED
// ========================================

router.post(
    "/officials/reset-password",
    async (req, res) => {

        try {

            const {

                email,
                newPassword

            } = req.body;


            if (
                !email ||
                !newPassword
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Email and new password are required"

                });

            }


            // ========================================
            // CHECK EMAIL EXISTS
            // ========================================

            const checkQuery = `

                SELECT id
                FROM officials
                WHERE email = ?

            `;


            db.query(

                checkQuery,

                [email],

                async (error, results) => {

                    if (error) {

                        console.error(
                            "Database Error:",
                            error
                        );


                        return res.status(500).json({

                            success: false,

                            message:
                                "Database error"

                        });

                    }


                    // Email not registered

                    if (
                        results.length === 0
                    ) {

                        return res.status(404).json({

                            success: false,

                            message:
                                "This email is not registered"

                        });

                    }


                    // ========================================
                    // HASH NEW PASSWORD
                    // ========================================

                    const hashedPassword =
                        await bcrypt.hash(

                            newPassword,

                            10

                        );


                    // ========================================
                    // UPDATE PASSWORD
                    // ========================================

                    const updateQuery = `

                        UPDATE officials

                        SET password = ?

                        WHERE email = ?

                    `;


                    db.query(

                        updateQuery,

                        [

                            hashedPassword,
                            email

                        ],

                        (error, result) => {

                            if (error) {

                                console.error(
                                    "Password Update Error:",
                                    error
                                );


                                return res.status(500).json({

                                    success: false,

                                    message:
                                        "Failed to update password"

                                });

                            }


                            return res.status(200).json({

                                success: true,

                                message:
                                    "Password reset successfully"

                            });

                        }

                    );

                }

            );

        }

        catch (error) {

            console.error(
                "Reset Password Error:",
                error
            );


            return res.status(500).json({

                success: false,

                message:
                    "Server error"

            });

        }

    }
);


module.exports = router;