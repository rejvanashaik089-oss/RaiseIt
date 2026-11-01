const db = require("../db");
const bcrypt = require("bcrypt");
const cloudinary = require("../config/cloudinary");

// =====================================================
// HELPERS
// =====================================================

const getOfficialById = (id) => {
    return new Promise((resolve, reject) => {
        db.query(
            `SELECT id, fullname, email, mobile, department,
                    designation, district, mandal, village,
                    email_verified, created_at, profile_photo,
                    profile_photo_public_id
             FROM officials WHERE id = ? LIMIT 1`,
            [id],
            (error, rows) => {
                if (error) return reject(error);
                resolve(rows[0] || null);
            }
        );
    });
};

const passwordIsStrong = (password) =>
    typeof password === "string" &&
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /\d/.test(password) &&
    /[^A-Za-z0-9]/.test(password);

const runQuery = (sql, values) =>
    new Promise((resolve, reject) => {
        db.query(sql, values, (error, result) => {
            if (error) return reject(error);
            resolve(result);
        });
    });

// =====================================================
// REGISTER OFFICIAL
// =====================================================

const registerOfficial = async (req, res) => {
    try {
        const {
            fullname, email, mobile, department,
            designation, district, mandal, village, password
        } = req.body;

        if (
            !fullname || !email || !mobile || !department ||
            !designation || !district || !mandal || !village || !password
        ) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({
                success: false,
                message: "Invalid email address"
            });
        }

        if (!/^[6-9]\d{9}$/.test(mobile)) {
            return res.status(400).json({
                success: false,
                message: "Invalid mobile number"
            });
        }

        if (!passwordIsStrong(password)) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters, uppercase, lowercase, number and special character"
            });
        }

        const existing = await runQuery(
            "SELECT id FROM officials WHERE email = ?",
            [email]
        );

        if (existing.length) {
            return res.status(409).json({
                success: false,
                message: "An official with this email already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const result = await runQuery(
            `INSERT INTO officials
             (fullname, email, mobile, department, designation,
              district, mandal, village, password, email_verified)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                fullname, email, mobile, department, designation,
                district, mandal, village, hashedPassword, false
            ]
        );

        return res.status(201).json({
            success: true,
            message: "Official registered successfully",
            official: {
                id: result.insertId,
                fullname, email, mobile, department, designation,
                district, mandal, village,
                email_verified: false
            }
        });

    } catch (error) {
        console.error("Registration error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error during registration"
        });
    }
};

// =====================================================
// OFFICIAL LOGIN
// =====================================================

const loginOfficial = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        const rows = await runQuery(
            "SELECT * FROM officials WHERE email = ?",
            [email]
        );

        if (!rows.length) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const official = rows[0];

        const passwordMatch = await bcrypt.compare(
            password,
            official.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        if (!official.email_verified) {
            return res.status(403).json({
                success: false,
                message: "Please verify your email before logging in"
            });
        }

        req.session.officialId = official.id;
        req.session.role = "official";

        req.session.save(async (error) => {
            if (error) {
                console.error("Session save error:", error);
                return res.status(500).json({
                    success: false,
                    message: "Failed to create login session"
                });
            }

            try {
                const profile = await getOfficialById(official.id);

                return res.status(200).json({
                    success: true,
                    message: "Official login successful",
                    official: profile
                });
            } catch (dbError) {
                console.error(dbError);
                return res.status(500).json({
                    success: false,
                    message: "Unable to load official profile"
                });
            }
        });

    } catch (error) {
        console.error("Login error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error during login"
        });
    }
};

// =====================================================
// GET OFFICIAL PROFILE
// =====================================================

const getOfficialProfile = async (req, res) => {
    try {
        const official = await getOfficialById(
            req.session.officialId
        );

        if (!official) {
            return res.status(404).json({
                success: false,
                message: "Official account not found"
            });
        }

        return res.json({
            success: true,
            official
        });

    } catch (error) {
        console.error("Get profile error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to retrieve profile"
        });
    }
};

// =====================================================
// UPDATE OFFICIAL PROFILE
// =====================================================

const updateOfficialProfile = async (req, res) => {
    try {
        const {
            fullname, mobile, department, designation,
            district, mandal, village
        } = req.body;

        if (
            !fullname || !mobile || !department || !designation ||
            !district || !mandal || !village
        ) {
            return res.status(400).json({
                success: false,
                message: "All profile fields are required"
            });
        }

        if (!/^[6-9]\d{9}$/.test(mobile)) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid 10-digit mobile number"
            });
        }

        await runQuery(
            `UPDATE officials
             SET fullname = ?, mobile = ?, department = ?,
                 designation = ?, district = ?, mandal = ?, village = ?
             WHERE id = ?`,
            [
                fullname.trim(), mobile, department, designation,
                district, mandal, village, req.session.officialId
            ]
        );

        const official = await getOfficialById(
            req.session.officialId
        );

        return res.json({
            success: true,
            message: "Profile updated successfully",
            official
        });

    } catch (error) {
        console.error("Update profile error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to update profile"
        });
    }
};

// =====================================================
// UPLOAD PROFILE PHOTO TO CLOUDINARY
// =====================================================

const uploadOfficialPhoto = async (req, res) => {
    try {
        if (!req.file || !req.file.buffer) {
            return res.status(400).json({
                success: false,
                message: "Please select a profile photo"
            });
        }

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(req.file.mimetype)) {
            return res.status(400).json({
                success: false,
                message: "Only JPG, PNG and WEBP images are allowed"
            });
        }

        const official = await getOfficialById(
            req.session.officialId
        );

        if (!official) {
            return res.status(404).json({
                success: false,
                message: "Official account not found"
            });
        }

        const uploadResult = await new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
                {
                    folder: "raiseit/official-profiles",
                    public_id: `official_${req.session.officialId}`,
                    overwrite: true,
                    resource_type: "image"
                },
                (error, result) => {
                    if (error) return reject(error);
                    resolve(result);
                }
            );

            stream.end(req.file.buffer);
        });

        await runQuery(
            `UPDATE officials
             SET profile_photo = ?, profile_photo_public_id = ?
             WHERE id = ?`,
            [
                uploadResult.secure_url,
                uploadResult.public_id,
                req.session.officialId
            ]
        );

        return res.json({
            success: true,
            message: "Profile photo uploaded successfully",
            profile_photo: uploadResult.secure_url
        });

    } catch (error) {
        console.error("Profile photo upload error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to upload profile photo"
        });
    }
};

// =====================================================
// REMOVE PROFILE PHOTO
// =====================================================

const removeOfficialPhoto = async (req, res) => {
    try {
        const official = await getOfficialById(
            req.session.officialId
        );

        if (!official) {
            return res.status(404).json({
                success: false,
                message: "Official account not found"
            });
        }

        if (official.profile_photo_public_id) {
            await cloudinary.uploader.destroy(
                official.profile_photo_public_id,
                { resource_type: "image" }
            );
        }

        await runQuery(
            `UPDATE officials
             SET profile_photo = NULL,
                 profile_photo_public_id = NULL
             WHERE id = ?`,
            [req.session.officialId]
        );

        return res.json({
            success: true,
            message: "Profile photo removed successfully"
        });

    } catch (error) {
        console.error("Remove profile photo error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to remove profile photo"
        });
    }
};

// =====================================================
// CHANGE OFFICIAL PASSWORD
// =====================================================

const changeOfficialPassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: "Current password and new password are required"
            });
        }

        if (!passwordIsStrong(newPassword)) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters, uppercase, lowercase, number and special character"
            });
        }

        const rows = await runQuery(
            "SELECT password FROM officials WHERE id = ? LIMIT 1",
            [req.session.officialId]
        );

        if (!rows.length) {
            return res.status(404).json({
                success: false,
                message: "Official account not found"
            });
        }

        const storedPassword = rows[0].password;

        if (!await bcrypt.compare(currentPassword, storedPassword)) {
            return res.status(401).json({
                success: false,
                message: "Current password is incorrect"
            });
        }

        if (await bcrypt.compare(newPassword, storedPassword)) {
            return res.status(400).json({
                success: false,
                message: "New password must be different from current password"
            });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        await runQuery(
            "UPDATE officials SET password = ? WHERE id = ?",
            [hashedPassword, req.session.officialId]
        );

        return res.json({
            success: true,
            message: "Password changed successfully"
        });

    } catch (error) {
        console.error("Change password error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while changing password"
        });
    }
};

// =====================================================
// LOGOUT OFFICIAL
// =====================================================

const logoutOfficial = (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            console.error("Logout error:", error);
            return res.status(500).json({
                success: false,
                message: "Failed to logout"
            });
        }

        res.clearCookie("connect.sid");

        return res.json({
            success: true,
            message: "Official logged out successfully"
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
        return res.json({
            success: true,
            loggedIn: true,
            officialId: req.session.officialId,
            role: req.session.role
        });
    }

    return res.status(401).json({
        success: false,
        loggedIn: false,
        message: "Not logged in"
    });
};

// =====================================================
// EXPORTS
// =====================================================

module.exports = {
    registerOfficial,
    loginOfficial,
    logoutOfficial,
    checkOfficialSession,
    changeOfficialPassword,
    getOfficialProfile,
    updateOfficialProfile,
    uploadOfficialPhoto,
    removeOfficialPhoto
};