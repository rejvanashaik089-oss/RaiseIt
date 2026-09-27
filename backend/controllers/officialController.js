const db = require("../db");
const bcrypt = require("bcrypt");

// =====================================================
// REGISTER GOVERNMENT OFFICIAL
// =====================================================

const registerOfficial = async (req, res) => {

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


        // =================================================
        // VALIDATION
        // =================================================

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
                message: "All fields are required"
            });

        }


        // =================================================
        // EMAIL FORMAT
        // =================================================

        const emailPattern =
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


        if (!emailPattern.test(email)) {

            return res.status(400).json({
                success: false,
                message: "Invalid email address"
            });

        }


        // =================================================
        // MOBILE VALIDATION
        // =================================================

        if (!/^[6-9]\d{9}$/.test(mobile)) {

            return res.status(400).json({
                success: false,
                message: "Invalid mobile number"
            });

        }


        // =================================================
        // PASSWORD VALIDATION
        // =================================================

        if (password.length < 8) {

            return res.status(400).json({
                success: false,
                message:
                    "Password must contain at least 8 characters"
            });

        }


        // =================================================
        // CHECK EMAIL ALREADY EXISTS
        // =================================================

        const checkEmailSQL = `
            SELECT id
            FROM officials
            WHERE email = ?
        `;


        db.query(
            checkEmailSQL,
            [email],
            async (error, rows) => {

                if (error) {

                    console.error(
                        "Database error:",
                        error
                    );

                    return res.status(500).json({
                        success: false,
                        message: "Database error"
                    });

                }


                if (rows.length > 0) {

                    return res.status(409).json({
                        success: false,
                        message:
                            "An official with this email already exists"
                    });

                }


                // =========================================
                // HASH PASSWORD
                // =========================================

                const hashedPassword =
                    await bcrypt.hash(
                        password,
                        10
                    );


                // =========================================
                // INSERT OFFICIAL
                // =========================================

                const insertSQL = `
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


                const values = [

                    fullname,
                    email,
                    mobile,
                    department,
                    designation,
                    district,
                    mandal,
                    village,
                    hashedPassword,
                    false

                ];


                db.query(
                    insertSQL,
                    values,
                    (insertError, result) => {

                        if (insertError) {

                            console.error(
                                "Insert error:",
                                insertError
                            );

                            return res.status(500).json({
                                success: false,
                                message:
                                    "Failed to register official"
                            });

                        }


                        // =================================
                        // SUCCESS
                        // =================================

                        return res.status(201).json({

                            success: true,

                            message:
                                "Official registered successfully",

                            official: {

                                id:
                                    result.insertId,

                                fullname:
                                    fullname,

                                email:
                                    email,

                                mobile:
                                    mobile,

                                department:
                                    department,

                                designation:
                                    designation,

                                district:
                                    district,

                                mandal:
                                    mandal,

                                village:
                                    village,

                                email_verified:
                                    false

                            }

                        });

                    }
                );

            }
        );

    }

    catch (error) {

        console.error(
            "Registration error:",
            error
        );

        return res.status(500).json({

            success: false,

            message:
                "Server error during registration"

        });

    }

};


// =====================================================
// OFFICIAL LOGIN
// =====================================================

const loginOfficial = async (req, res) => {

    try {

        const {
            email,
            password
        } = req.body;


        // =================================================
        // VALIDATION
        // =================================================

        if (!email || !password) {

            return res.status(400).json({

                success: false,

                message:
                    "Email and password are required"

            });

        }


        // =================================================
        // FIND OFFICIAL
        // =================================================

        const loginSQL = `
            SELECT *
            FROM officials
            WHERE email = ?
        `;


        db.query(
            loginSQL,
            [email],
            async (error, rows) => {

                if (error) {

                    console.error(
                        "Login database error:",
                        error
                    );

                    return res.status(500).json({

                        success: false,

                        message:
                            "Database error"

                    });

                }


                // =========================================
                // OFFICIAL NOT FOUND
                // =========================================

                if (rows.length === 0) {

                    return res.status(401).json({

                        success: false,

                        message:
                            "Invalid email or password"

                    });

                }


                const official = rows[0];


                // =========================================
                // CHECK PASSWORD
                // =========================================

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


                // =========================================
                // CHECK EMAIL VERIFICATION
                // =========================================

                if (!official.email_verified) {

                    return res.status(403).json({

                        success: false,

                        message:
                            "Please verify your email before logging in"

                    });

                }


                // =========================================
                // LOGIN SUCCESS
                // =========================================

                req.session.officialId =
                    official.id;

                req.session.role =
                    "official";


                // Make sure session is saved before response
                req.session.save((sessionError) => {

                    if (sessionError) {

                        console.error(
                            "Session save error:",
                            sessionError
                        );

                        return res.status(500).json({

                            success: false,

                            message:
                                "Failed to create login session"

                        });

                    }


                    // =====================================
                    // RETURN SUCCESS
                    // =====================================

                    return res.status(200).json({

                        success: true,

                        message:
                            "Official login successful",

                        official: {

                            id:
                                official.id,

                            fullname:
                                official.fullname,

                            email:
                                official.email,

                            mobile:
                                official.mobile,

                            department:
                                official.department,

                            designation:
                                official.designation,

                            district:
                                official.district,

                            mandal:
                                official.mandal,

                            village:
                                official.village,

                            email_verified:
                                official.email_verified

                        }

                    });

                });

            }
        );

    }

    catch (error) {

        console.error(
            "Login error:",
            error
        );

        return res.status(500).json({

            success: false,

            message:
                "Server error during login"

        });

    }

};


// =====================================================
// CHANGE OFFICIAL PASSWORD
// =====================================================

const changeOfficialPassword = async (req, res) => {

    try {

        console.log(
            "========== CHANGE PASSWORD =========="
        );

        console.log(
            "Session:",
            req.session
        );


        // ---------------------------------------------
        // CHECK SESSION
        // ---------------------------------------------

        if (
            !req.session ||
            !req.session.officialId ||
            req.session.role !== "official"
        ) {

            console.log(
                "Change password rejected: no official session"
            );

            return res.status(401).json({

                success: false,

                message:
                    "Official login required"

            });

        }


        const officialId =
            req.session.officialId;


        console.log(
            "Official ID:",
            officialId
        );


        const {
            currentPassword,
            newPassword
        } = req.body;


        // ---------------------------------------------
        // VALIDATION
        // ---------------------------------------------

        if (
            typeof currentPassword !== "string" ||
            typeof newPassword !== "string" ||
            !currentPassword ||
            !newPassword
        ) {

            return res.status(400).json({

                success: false,

                message:
                    "Current password and new password are required"

            });

        }


        if (newPassword.length < 8) {

            return res.status(400).json({

                success: false,

                message:
                    "New password must contain at least 8 characters"

            });

        }


        // ---------------------------------------------
        // GET CURRENT PASSWORD
        // ---------------------------------------------

        const selectSQL = `
            SELECT id, email, password
            FROM officials
            WHERE id = ?
            LIMIT 1
        `;


        db.query(
            selectSQL,
            [officialId],
            async (error, rows) => {

                if (error) {

                    console.error(
                        "Change password database error:",
                        error
                    );

                    return res.status(500).json({

                        success: false,

                        message:
                            "Database error"

                    });

                }


                // -----------------------------------------
                // OFFICIAL NOT FOUND
                // -----------------------------------------

                if (!rows || rows.length === 0) {

                    console.log(
                        "Official account not found:",
                        officialId
                    );

                    return res.status(404).json({

                        success: false,

                        message:
                            "Official account not found"

                    });

                }


                const official =
                    rows[0];


                const storedPassword =
                    official.password;


                console.log(
                    "Password found for official:",
                    official.email
                );


                // -----------------------------------------
                // CHECK STORED PASSWORD
                // -----------------------------------------

                if (
                    !storedPassword ||
                    typeof storedPassword !== "string"
                ) {

                    console.error(
                        "Stored password is empty or invalid"
                    );

                    return res.status(500).json({

                        success: false,

                        message:
                            "Stored password is invalid"

                    });

                }


                // -----------------------------------------
                // VERIFY CURRENT PASSWORD
                // -----------------------------------------

                let passwordMatch = false;


                try {

                    passwordMatch =
                        await bcrypt.compare(
                            currentPassword,
                            storedPassword
                        );

                }

                catch (bcryptError) {

                    console.error(
                        "Bcrypt comparison error:",
                        bcryptError
                    );

                    return res.status(500).json({

                        success: false,

                        message:
                            "Unable to verify current password"

                    });

                }


                console.log(
                    "Current password matched:",
                    passwordMatch
                );


                if (!passwordMatch) {

                    return res.status(401).json({

                        success: false,

                        message:
                            "Current password is incorrect"

                    });

                }


                // -----------------------------------------
                // MAKE SURE NEW PASSWORD IS DIFFERENT
                // -----------------------------------------

                const samePassword =
                    await bcrypt.compare(
                        newPassword,
                        storedPassword
                    );


                if (samePassword) {

                    return res.status(400).json({

                        success: false,

                        message:
                            "New password must be different from current password"

                    });

                }


                // -----------------------------------------
                // HASH NEW PASSWORD
                // -----------------------------------------

                let hashedPassword;


                try {

                    hashedPassword =
                        await bcrypt.hash(
                            newPassword,
                            10
                        );

                }

                catch (hashError) {

                    console.error(
                        "Password hashing error:",
                        hashError
                    );

                    return res.status(500).json({

                        success: false,

                        message:
                            "Unable to secure new password"

                    });

                }


                // -----------------------------------------
                // UPDATE PASSWORD
                // -----------------------------------------

                const updateSQL = `
                    UPDATE officials
                    SET password = ?
                    WHERE id = ?
                `;


                db.query(
                    updateSQL,
                    [
                        hashedPassword,
                        officialId
                    ],
                    (updateError, result) => {

                        if (updateError) {

                            console.error(
                                "Password update error:",
                                updateError
                            );

                            return res.status(500).json({

                                success: false,

                                message:
                                    "Failed to update password"

                            });

                        }


                        console.log(
                            "Password updated successfully."
                        );

                        console.log(
                            "Official ID:",
                            officialId
                        );

                        console.log(
                            "Rows changed:",
                            result.affectedRows
                        );


                        return res.status(200).json({

                            success: true,

                            message:
                                "Password changed successfully"

                        });

                    }
                );

            }
        );

    }

    catch (error) {

        console.error(
            "Change password error:",
            error
        );

        return res.status(500).json({

            success: false,

            message:
                "Server error while changing password"

        });

    }

};


// =====================================================
// LOGOUT OFFICIAL
// =====================================================

const logoutOfficial = (req, res) => {

    req.session.destroy((error) => {

        if (error) {

            console.error(
                "Logout error:",
                error
            );

            return res.status(500).json({

                success: false,

                message:
                    "Failed to logout"

            });

        }


        res.clearCookie(
            "connect.sid"
        );


        return res.status(200).json({

            success: true,

            message:
                "Official logged out successfully"

        });

    });

};


// =====================================================
// CHECK SESSION
// =====================================================

const checkOfficialSession = (req, res) => {

    if (
        req.session &&
        req.session.officialId &&
        req.session.role === "official"
    ) {

        return res.status(200).json({

            success: true,

            loggedIn: true,

            officialId:
                req.session.officialId,

            role:
                req.session.role

        });

    }


    return res.status(401).json({

        success: false,

        loggedIn: false,

        message:
            "Not logged in"

    });

};


// =====================================================
// EXPORT
// =====================================================

module.exports = {

    registerOfficial,

    loginOfficial,

    logoutOfficial,

    checkOfficialSession,

    changeOfficialPassword

};