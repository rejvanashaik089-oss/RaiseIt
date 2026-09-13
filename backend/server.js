


const express = require("express");


const cors = require("cors");
//const path = require("path");
const session = require("express-session");
const multer = require("multer");

require("dotenv").config();

const {
    analyzeComplaintImage
} = require("./ai/gemini");

const app = express();

const path = require("path");

app.use(express.static(path.join(__dirname, "../frontend")));
// =====================================================
// BASIC MIDDLEWARE
// =====================================================



app.use(express.json());


// =====================================================
// SESSION MANAGEMENT
// =====================================================
const cors = require("cors");

app.use(cors({
    origin: [
        "http://localhost:5500",
        "http://127.0.0.1:5500",
        "http://localhost:5501",
        "http://127.0.0.1:5501",
        "http://localhost:5000"
    ],
    credentials: true
}));
app.use(
    session({
        secret: process.env.SESSION_SECRET || "raiseit-secret-key",

        resave: false,

        saveUninitialized: false,

        cookie: {
            httpOnly: true,
            secure: false,
            maxAge: 1000 * 60 * 60 * 2
        }
    })
);


// =====================================================
// SERVE UPLOADED COMPLAINT PHOTOS
// =====================================================

app.use(
    "/uploads",
    express.static(
        path.join(__dirname, "uploads")
    )
);


// =====================================================
// AI IMAGE UPLOAD CONFIGURATION
// =====================================================

const aiUpload = multer({
    dest: path.join(__dirname, "uploads")
});


// =====================================================
// GEMINI AI IMAGE ANALYSIS ROUTE
// =====================================================

app.post(
    "/api/ai/analyze-photo",
    aiUpload.single("photo"),
    async (req, res) => {

        let uploadedImagePath = null;

        try {

            if (!req.file) {

                return res.status(400).json({
                    success: false,
                    message: "No image uploaded"
                });

            }

            uploadedImagePath = req.file.path;

            console.log(
                "Gemini analyzing:",
                uploadedImagePath
            );

            const result =
                await analyzeComplaintImage(
                    uploadedImagePath
                );
return res.status(200).json({

    success: true,

    analysis: {
        problem_type: result.problem_type || "Other",
        description: result.description || ""
    }

});

        } catch (error) {

            console.error(
                "AI analysis route error:",
                error.message
            );

            return res.status(500).json({

                success: false,

                message: "Unable to analyze image",

                error: error.message

            });

        } finally {

            if (
                uploadedImagePath &&
                require("fs").existsSync(uploadedImagePath)
            ) {

                require("fs").unlink(
                    uploadedImagePath,
                    (deleteError) => {

                        if (deleteError) {

                            console.error(
                                "Temporary image deletion failed:",
                                deleteError.message
                            );

                        }

                    }
                );

            }

        }

    }
);


// =====================================================
// IMPORT EXISTING ROUTES
// =====================================================

const complaintRoutes =
    require("./routes/complaintRoutes");

const citizenRoutes =
    require("./routes/citizenRoutes");

const locationRoutes =
    require("./routes/locationRoutes");

const officialRoutes =
    require("./routes/officialRoutes");

const officialAuthRoutes =
    require("./routes/officialAuthRoutes");


// =====================================================
// COMPLAINT ROUTES
// =====================================================

app.use(
    "/api/complaints",
    complaintRoutes
);


// =====================================================
// CITIZEN ROUTES
// =====================================================

app.use(
    "/api/citizens",
    citizenRoutes
);


// =====================================================
// LOCATION ROUTES
// =====================================================

app.use(
    "/api/location",
    locationRoutes
);


// =====================================================
// OFFICIAL ROUTES
// =====================================================

app.use(
    "/api/officials",
    officialRoutes
);


// =====================================================
// OFFICIAL AUTH ROUTES
// =====================================================

app.use(
    "/api",
    officialAuthRoutes
);


// =====================================================
// HOME / SERVER TEST
// =====================================================

app.get("/", (req, res) => {

    res.json({
        message: "RaiseIt Backend is running"
    });

});


// =====================================================
// SERVER
// =====================================================

const PORT =
    process.env.PORT || 5000;

app.listen(PORT, () => {

    console.log(
        `RaiseIt server running on port ${PORT}`
    );

});