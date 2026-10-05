const express = require("express");
const cors = require("cors");
const session = require("express-session");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

require("dotenv").config();

// =====================================================
// IMPORT AI FUNCTION
// =====================================================

const {
    analyzeComplaintImage
} = require("./ai/gemini");

// =====================================================
// CREATE APP
// =====================================================

const app = express();

// =====================================================
// BASIC MIDDLEWARE
// =====================================================

app.use(
    cors({
        origin: [
            "http://localhost:5500",
            "http://127.0.0.1:5500",
            "http://localhost:5501",
            "http://127.0.0.1:5501",
            "http://localhost:5000",
            "http://127.0.0.1:5000",
            "https://raiseit-frontend.onrender.com",
        ],
        credentials: true
    })
);

app.use(express.json());

app.use(
    express.urlencoded({
        extended: true
    })
);

// =====================================================
// SESSION MANAGEMENT
// =====================================================

// Required when running behind Render's proxy
app.set("trust proxy", 1);

app.use(
    session({
        secret:
            process.env.SESSION_SECRET ||
            "raiseit-secret-key",

        resave: false,

        saveUninitialized: false,

        cookie: {
            httpOnly: true,
            secure: true,
            sameSite: "none",
            maxAge: 1000 * 60 * 60 * 2
        }
    })
);

// =====================================================
// FRONTEND STATIC FILES
// =====================================================

app.use(
    express.static(
        path.join(__dirname, "../frontend")
    )
);

// =====================================================
// UPLOADS FOLDER
// =====================================================

const uploadsFolder = path.join(
    __dirname,
    "uploads"
);
console.log("UPLOADS FOLDER:", uploadsFolder);
console.log("UPLOADS EXISTS:", fs.existsSync(uploadsFolder));

if (fs.existsSync(uploadsFolder)) {
    console.log(
        "UPLOAD FILES:",
        fs.readdirSync(uploadsFolder)
    );
}
if (!fs.existsSync(uploadsFolder)) {
    fs.mkdirSync(uploadsFolder, {
        recursive: true
    });
}

// =====================================================
// SERVE UPLOADED PHOTOS
// =====================================================

app.use(
    "/uploads",
    express.static(uploadsFolder)
);

// =====================================================
// AI IMAGE UPLOAD CONFIGURATION
// =====================================================

const aiUpload = multer({
    dest: uploadsFolder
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
                "===================================="
            );

            console.log(
                "AI IMAGE ANALYSIS REQUEST"
            );

            console.log(
                "Uploaded image:",
                uploadedImagePath
            );

            console.log(
                "===================================="
            );

            const result =
                await analyzeComplaintImage(
                    uploadedImagePath
                );

            const problemType =
                result.problem_type ||
                result.category ||
                "Other";

            const description =
                result.description || "";

            console.log(
                "Detected problem:",
                problemType
            );

            console.log(
                "AI description:",
                description
            );

            return res.status(200).json({
                success: true,

                analysis: {
                    problem_type: problemType,
                    category: problemType,
                    description: description
                }
            });

        } catch (error) {
            console.error(
                "AI analysis route error:",
                error.message
            );

            return res.status(500).json({
                success: false,
                message: "Unable to analyze image"
            });

        } finally {
            // Delete temporary AI image
            if (
                uploadedImagePath &&
                fs.existsSync(uploadedImagePath)
            ) {
                fs.unlink(
                    uploadedImagePath,
                    (deleteError) => {
                        if (deleteError) {
                            console.error(
                                "Temporary image deletion failed:",
                                deleteError.message
                            );
                        } else {
                            console.log(
                                "Temporary AI image deleted"
                            );
                        }
                    }
                );
            }
        }
    }
);

// =====================================================
// IMPORT ROUTES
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
// HOME TEST ROUTE
// =====================================================

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "RaiseIt Backend is running"
    });
});

// =====================================================
// 404 ROUTE
// =====================================================

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found"
    });
});

// =====================================================
// ERROR HANDLER
// =====================================================

app.use((error, req, res, next) => {
    console.error(
        "Global server error:",
        error
    );

    res.status(500).json({
        success: false,
        message: "Internal server error"
    });
});

// =====================================================
// START SERVER
// =====================================================

const PORT =
    process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(
        `RaiseIt server running on port ${PORT}`
    );

    console.log(
        `Frontend/API available at http://localhost:${PORT}`
    );
});