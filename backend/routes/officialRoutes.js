const express = require("express");

const router = express.Router();

const {
    registerOfficial
} = require("../controllers/officialController");


// =====================================================
// OFFICIAL REGISTRATION
// =====================================================

router.post(
    "/register",
    registerOfficial
);


module.exports = router;
