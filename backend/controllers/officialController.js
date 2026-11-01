const db = require("../db");
const bcrypt = require("bcrypt");
const cloudinary = require("../config/cloudinary");

// =====================================================
// DATABASE HELPER
// =====================================================

const query = (sql, values = []) => {
    return new Promise((resolve, reject) => {
        db.query(sql, values, (error, results) => {
            if (error) return reject(error);
            resolve(results);
        });
    });
};

// =====================================================
// PASSWORD VALIDATION
// =====================================================

const isStrongPassword = (password) => {
    return (
        password.length >= 8 &&
        /[A-Z]/.test(password) &&
        /[a-z]/.test(password) &&
        /[0-9]/.test(password) &&
        /[^A-Za-z0-9]/.test(password)
    );
};

// =====================================================
// GET LOGGED-IN OFFICIAL
// =====================================================

const getOfficialId = (req) => {
    if (
        !req.session ||
        !req.session.officialId ||
        req.session.role !== "official"
    ) {
        return null;
    }

    return req.session.officialId;
};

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

        if (
            !fullname || !email || !mobile ||
            !department || !designation ||
            !district || !mandal || !village || !password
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

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters"
            });
        }

        const existing = await query(
            "SELECT id FROM officials WHERE email = ?",
            [email]
        );

        if (existing.length > 0) {
            return res.status(409).json({
                success: false,
                message: "An official with this email already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const result = await query(
            `INSERT INTO officials
            (
                fullname, email, mobile, department,
                designation, district, mandal, village,
                password, email_verified
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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
                false
            ]
        );

        return res.status(201).json({
            success: true,
            message: "Official registered successfully",
            official: {
                id: result.insertId,
                fullname,
                email,
                mobile,
                department,
                designation,
                district,
                mandal,
                village,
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

        const rows = await query(
            "SELECT * FROM officials WHERE email = ?",
            [email]
        );

        if (rows.length === 0) {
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

        req.session.save((error) => {
            if (error) {
                console.error("Session save error:", error);

                return res.status(500).json({
                    success: false,
                    message: "Failed to create login session"
                });
            }

            return res.status(200).json({
                success: true,
                message: "Official login successful",
                official: {
                    id: official.id,
                    fullname: official.fullname,
                    email: official.email,
                    mobile: official.mobile,
                    department: official.department,
                    designation: official.designation,
                    district: official.district,
                    mandal: official.mandal,
                    village: official.village,
                    email_verified: official.email_verified
                }
            });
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
// GET OFFICIAL PROFILE FROM AIVEN
// =====================================================

const getOfficialProfile = async (req, res) => {
    try {
        const officialId = getOfficialId(req);

        if (!officialId) {
            return res.status(401).json({
                success: false,
                message: "Official login required"
            });
        }

        const rows = await query(
            `SELECT
                id,
                fullname,
                email,
                mobile,
                department,
                designation,
                district,
                mandal,
                village,
                email_verified,
                created_at,
                profile_photo,
                profile_photo_public_id
             FROM officials
             WHERE id = ?
             LIMIT 1`,
            [officialId]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Official profile not found"
            });
        }

        return res.status(200).json({
            success: true,
            official: rows[0]
        });

    } catch (error) {
        console.error("Get profile error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to load official profile"
        });
    }
};

// =====================================================
// UPDATE OFFICIAL PROFILE IN AIVEN
// =====================================================

const updateOfficialProfile = async (req, res) => {
    try {
        const officialId = getOfficialId(req);

        if (!officialId) {
            return res.status(401).json({
                success: false,
                message: "Official login required"
            });
        }

        const {
            fullname,
            mobile,
            department,
            designation,
            district,
            mandal,
            village
        } = req.body;

        const fields = [
            fullname,
            mobile,
            department,
            designation,
            district,
            mandal,
            village
        ];

        if (fields.some(value =>
            typeof value !== "string" || !value.trim()
        )) {
            return res.status(400).json({
                success: false,
                message: "All profile fields are required"
            });
        }

        if (!/^[6-9]\d{9}$/.test(mobile.trim())) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid 10-digit mobile number"
            });
        }

        await query(
            `UPDATE officials
             SET fullname = ?,
                 mobile = ?,
                 department = ?,
                 designation = ?,
                 district = ?,
                 mandal = ?,
                 village = ?
             WHERE id = ?`,
            [
                fullname.trim(),
                mobile.trim(),
                department.trim(),
                designation.trim(),
                district.trim(),
                mandal.trim(),
                village.trim(),
                officialId
            ]
        );

        const rows = await query(
            `SELECT id, fullname, email, mobile,
                    department, designation, district,
                    mandal, village, created_at, profile_photo
             FROM officials
             WHERE id = ?`,
            [officialId]
        );

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            official: rows[0]
        });

    } catch (error) {
        console.error("Update profile error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update profile"
        });
    }
};

// =====================================================
// CLOUDINARY UPLOAD HELPER
// =====================================================

const uploadToCloudinary = (buffer) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder: "raiseit/official-profiles",
                resource_type: "image"
            },
            (error, result) => {
                if (error) return reject(error);
                resolve(result);
            }
        );

        stream.end(buffer);
    });
};

// =====================================================
// UPLOAD OFFICIAL PROFILE PHOTO
// =====================================================

const uploadOfficialPhoto = async (req, res) => {
    let uploadedPublicId = null;

    try {
        const officialId = getOfficialId(req);

        if (!officialId) {
            return res.status(401).json({
                success: false,
                message: "Official login required"
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please select a profile photo"
            });
        }

        if (!req.file.mimetype.startsWith("image/")) {
            return res.status(400).json({
                success: false,
                message: "Only image files are allowed"
            });
        }

        const oldRows = await query(
            `SELECT profile_photo_public_id
             FROM officials WHERE id = ?`,
            [officialId]
        );

        const result = await uploadToCloudinary(req.file.buffer);
        uploadedPublicId = result.public_id;

        await query(
            `UPDATE officials
             SET profile_photo = ?,
                 profile_photo_public_id = ?
             WHERE id = ?`,
            [
                result.secure_url,
                result.public_id,
                officialId
            ]
        );

        // Delete the previous image after the new image is saved.
        const oldPublicId = oldRows[0]?.profile_photo_public_id;

        if (oldPublicId && oldPublicId !== result.public_id) {
            try {
                await cloudinary.uploader.destroy(oldPublicId);
            } catch (deleteError) {
                console.error(
                    "Old profile photo cleanup error:",
                    deleteError
                );
            }
        }

        return res.status(200).json({
            success: true,
            message: "Profile photo uploaded successfully",
            profile_photo: result.secure_url,
            profile_photo_public_id: result.public_id
        });

    } catch (error) {
        console.error("Profile photo upload error:", error);

        // Clean up a newly uploaded image if saving to Aiven failed.
        if (uploadedPublicId) {
            try {
                await cloudinary.uploader.destroy(uploadedPublicId);
            } catch (cleanupError) {
                console.error("Cloudinary cleanup error:", cleanupError);
            }
        }

        return res.status(500).json({
            success: false,
            message: "Failed to upload profile photo"
        });
    }
};

// =====================================================
// REMOVE OFFICIAL PROFILE PHOTO
// =====================================================

const removeOfficialPhoto = async (req, res) => {
    try {
        const officialId = getOfficialId(req);

        if (!officialId) {
            return res.status(401).json({
                success: false,
                message: "Official login required"
            });
        }

        const rows = await query(
            `SELECT profile_photo_public_id
             FROM officials WHERE id = ?`,
            [officialId]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Official account not found"
            });
        }

        const publicId = rows[0].profile_photo_public_id;

        if (publicId) {
            await cloudinary.uploader.destroy(publicId);
        }

        await query(
            `UPDATE officials
             SET profile_photo = NULL,
                 profile_photo_public_id = NULL
             WHERE id = ?`,
            [officialId]
        );

        return res.status(200).json({
            success: true,
            message: "Profile photo removed successfully"
        });

    } catch (error) {
        console.error("Remove profile photo error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to remove profile photo"
        });
    }
};

// =====================================================
// CHANGE OFFICIAL PASSWORD IN AIVEN
// =====================================================

const changeOfficialPassword = async (req, res) => {
    try {
        const officialId = getOfficialId(req);

        if (!officialId) {
            return res.status(401).json({
                success: false,
                message: "Official login required"
            });
        }

        const { currentPassword, newPassword } = req.body;

        if (
            typeof currentPassword !== "string" ||
            typeof newPassword !== "string" ||
            !currentPassword ||
            !newPassword
        ) {
            return res.status(400).json({
                success: false,
                message: "Current password and new password are required"
            });
        }

        if (!isStrongPassword(newPassword)) {
            return res.status(400).json({
                success: false,
                message:
                    "Password must have at least 8 characters, uppercase, lowercase, number and special character"
            });
        }

        const rows = await query(
            `SELECT id, password
             FROM officials
             WHERE id = ?
             LIMIT 1`,
            [officialId]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Official account not found"
            });
        }

        const official = rows[0];

        const currentMatches = await bcrypt.compare(
            currentPassword,
            official.password
        );

        if (!currentMatches) {
            return res.status(401).json({
                success: false,
                message: "Current password is incorrect"
            });
        }

        const samePassword = await bcrypt.compare(
            newPassword,
            official.password
        );

        if (samePassword) {
            return res.status(400).json({
                success: false,
                message: "New password must be different from current password"
            });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        await query(
            `UPDATE officials
             SET password = ?
             WHERE id = ?`,
            [hashedPassword, officialId]
        );

        return res.status(200).json({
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
    if (!req.session) {
        return res.status(200).json({
            success: true,
            message: "Official logged out successfully"
        });
    }

    req.session.destroy((error) => {
        if (error) {
            console.error("Logout error:", error);

            return res.status(500).json({
                success: false,
                message: "Failed to logout"
            });
        }

        res.clearCookie("connect.sid");

        return res.status(200).json({
            success: true,
            message: "Official logged out successfully"
        });
    });
};

// =====================================================
// CHECK OFFICIAL SESSION
// =====================================================

const checkOfficialSession = (req, res) => {
    const officialId = getOfficialId(req);

    if (officialId) {
        return res.status(200).json({
            success: true,
            loggedIn: true,
            officialId,
            role: "official"
        });
    }

    return res.status(401).json({
        success: false,
        loggedIn: false,
        message: "Not logged in"
    });
};

// =====================================================
// EXPORT CONTROLLERS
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