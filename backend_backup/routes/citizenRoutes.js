const express = require("express");

const router = express.Router();

const {
    getOrCreateCitizen
} = require("../controllers/citizenController");

router.post(
    "/get-or-create",
    getOrCreateCitizen
);

module.exports = router;

