const express = require("express");
const cors = require("cors");
const path = require("path");
const session = require("express-session");

require("dotenv").config();

const app = express();


// =====================================================
// BASIC MIDDLEWARE
// =====================================================

app.use(cors({
    origin: "http://127.0.0.1:5501",
    credentials: true
}));

app.use(express.json());


// =====================================================
// SESSION MANAGEMENT
// =====================================================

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
