const express = require("express");

const router = express.Router();

const {
    registerOfficial,
    loginOfficial,
    logoutOfficial,
    checkOfficialSession,
    changeOfficialPassword
} = require("../controllers/officialController");
const requireOfficial = require("../middleware/authMiddleware");


// =====================================================
// OFFICIAL REGISTRATION
// =====================================================

router.post(
    "/register",
    registerOfficial
);


// =====================================================
// OFFICIAL LOGIN
// =====================================================

router.post(
    "/login",
    loginOfficial
);

router.post(
    "/change-password",
    requireOfficial,
    changeOfficialPassword
);
// =====================================================
// CHECK OFFICIAL SESSION
// =====================================================

router.get(
    "/session",
    checkOfficialSession
);


// =====================================================
// OFFICIAL LOGOUT
// =====================================================

router.post(
    "/logout",
    logoutOfficial
);


// =====================================================
// EXAMPLE PROTECTED ROUTE
// =====================================================

// Any route placed after requireOfficial
// will require a valid official session.

router.get(
    "/protected",
    requireOfficial,
    (req, res) => {

        res.status(200).json({
            success: true,
            message: "You are authenticated",
            officialId: req.session.officialId,
            role: req.session.role
        });

    }
);


// =====================================================
// EXPORT
// =====================================================

module.exports = router;