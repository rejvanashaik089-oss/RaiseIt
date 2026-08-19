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
                        message:
                            "Database error"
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
// EXPORT
// =====================================================

module.exports = {
    registerOfficial
};
