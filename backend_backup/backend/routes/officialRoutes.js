const express = require("express");

const router = express.Router();

const {
    registerOfficial,
    loginOfficial
} = require("../controllers/officialController");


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


// =====================================================
// EXPORT
// =====================================================

module.exports = router;