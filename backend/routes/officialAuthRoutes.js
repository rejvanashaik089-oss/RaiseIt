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
req.session.official = {
    id: official.id,
    email: official.email,
    fullname: official.fullname
};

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

// ========================================
// CHECK OFFICIAL SESSION
// GET: /api/officials/session
// ========================================

router.get("/officials/session", (req, res) => {

    if (!req.session.official) {
        return res.status(401).json({
            loggedIn: false,
            message: "Not logged in"
        });
    }

    res.json({
        loggedIn: true,
        official: req.session.official
    });
});


// ========================================
// LOGOUT OFFICIAL
// POST: /api/officials/logout
// ========================================

router.post("/officials/logout", (req, res) => {

    req.session.destroy((err) => {

        if (err) {
            console.error("Logout error:", err);

            return res.status(500).json({
                success: false,
                message: "Logout failed"
            });
        }

        res.clearCookie("connect.sid");

        res.json({
            success: true,
            message: "Logout successful"
        });
    });
});


// ========================================
// EXPORT ROUTER
// ========================================

module.exports = router;