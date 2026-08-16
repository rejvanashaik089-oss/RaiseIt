const express = require("express");
const multer = require("multer");

const router = express.Router();

const {
    submitComplaint
} = require("../controllers/complaintController");

// Store uploaded photos in uploads/
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, "uploads/");
    },

    filename: function (req, file, cb) {
        const uniqueName =
            Date.now() + "-" + Math.round(Math.random() * 1E9);

        cb(null, uniqueName + "-" + file.originalname);
    }
});

const upload = multer({
    storage: storage
});

// Photo + complaint data
router.post(
    "/submit",
    upload.single("photo"),
    submitComplaint
);

module.exports = router;
