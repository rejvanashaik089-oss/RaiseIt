const express = require("express");
const multer = require("multer");
const path = require("path");

const router = express.Router();


/* =========================================================
   CONTROLLERS
   ========================================================= */

const {

    submitComplaint,
    getMyComplaints,
    getAllComplaints,
    updateComplaintStatus

} = require("../controllers/complaintController");


const {
    analyzeComplaintImage
} = require("../ai/gemini");


/* =========================================================
   MULTER STORAGE
   ========================================================= */

const storage =
    multer.diskStorage({

        destination: function (
            req,
            file,
            cb
        ) {

            cb(
                null,
                path.join(
                    __dirname,
                    "../uploads"
                )
            );

        },


        filename: function (
            req,
            file,
            cb
        ) {

            const uniqueName =

                Date.now() +
                "-" +
                Math.round(
                    Math.random() * 1E9
                );


            cb(

                null,

                uniqueName +
                "-" +
                file.originalname

            );

        }

    });


/* =========================================================
   UPLOAD CONFIGURATION
   ========================================================= */

const upload =
    multer({

        storage:

            storage,

        limits: {

            fileSize:
                5 * 1024 * 1024

        },

        fileFilter:
            function (
                req,
                file,
                cb
            ) {

                if (
                    file.mimetype &&
                    file.mimetype.startsWith(
                        "image/"
                    )
                ) {

                    cb(
                        null,
                        true
                    );

                }

                else {

                    cb(
                        new Error(
                            "Only image files are allowed."
                        )
                    );

                }

            }

    });


/* =========================================================
   GET ALL COMPLAINTS
   ========================================================= */

router.get(
    "/",
    getAllComplaints
);


/* =========================================================
   GET MY COMPLAINTS
   ========================================================= */

router.get(
    "/my",
    getMyComplaints
);


/* =========================================================
   GEMINI IMAGE ANALYSIS
   ========================================================= */

router.post(
    "/analyze",

    upload.single("photo"),

    async function (
        req,
        res
    ) {

        try {

            console.log(
                "===================================="
            );

            console.log(
                "AI ANALYSIS REQUEST RECEIVED"
            );

            console.log(
                "===================================="
            );


            /* -----------------------------------------
               CHECK PHOTO
               ----------------------------------------- */

            if (!req.file) {

                return res.status(400).json({

                    success:
                        false,

                    message:
                        "Photo is required."

                });

            }


            console.log(
                "Uploaded photo:",
                req.file.filename
            );


            /* -----------------------------------------
               ANALYZE WITH GEMINI
               ----------------------------------------- */

            const result =
                await analyzeComplaintImage(
                    req.file.path
                );


            console.log(
                "AI Problem Type:",
                result.problem_type
            );


            console.log(
                "AI Description:",
                result.description
            );


            /* -----------------------------------------
               SEND RESULT TO FRONTEND
               ----------------------------------------- */

            return res.json({

                success:
                    true,

                problem_type:
                    result.problem_type,

                description:
                    result.description

            });

        }

        catch (error) {

            console.error(
                "AI endpoint error:",
                error
            );


            return res.status(500).json({

                success:
                    false,

                message:
                    "Failed to analyze image."

            });

        }

    }

);


/* =========================================================
   SUBMIT COMPLAINT
   ========================================================= */

router.post(

    "/submit",

    upload.single("photo"),

    submitComplaint

);


/* =========================================================
   UPDATE COMPLAINT STATUS
   ========================================================= */

router.put(

    "/:complaintId/status",
    upload.single("proof"),
    updateComplaintStatus

);


/* =========================================================
   EXPORT
   ========================================================= */

module.exports =
    router;
