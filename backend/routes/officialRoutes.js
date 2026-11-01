const express = require("express");
const multer = require("multer");

const router = express.Router();

const {
    registerOfficial,
    loginOfficial,
    logoutOfficial,
    checkOfficialSession,
    changeOfficialPassword,
    getOfficialProfile,
    updateOfficialProfile,
    uploadOfficialPhoto,
    removeOfficialPhoto
} = require("../controllers/officialController");

const requireOfficial = require("../middleware/authMiddleware");

// Memory storage: image is uploaded directly to Cloudinary.
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

// Existing routes
router.post("/register", registerOfficial);
router.post("/login", loginOfficial);
router.post("/logout", logoutOfficial);
router.get("/session", checkOfficialSession);

router.post(
    "/change-password",
    requireOfficial,
    changeOfficialPassword
);

// New profile routes
router.get(
    "/profile",
    requireOfficial,
    getOfficialProfile
);

router.put(
    "/profile",
    requireOfficial,
    updateOfficialProfile
);

router.post(
    "/profile/photo",
    requireOfficial,
    upload.single("profilePhoto"),
    uploadOfficialPhoto
);

router.delete(
    "/profile/photo",
    requireOfficial,
    removeOfficialPhoto
);

router.get(
    "/protected",
    requireOfficial,
    (req, res) => {
        res.json({
            success: true,
            message: "Official access granted"
        });
    }
);

module.exports = router;