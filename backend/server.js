
const express = require("express");
const cors = require("cors");
const path = require("path");

require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

// Serve uploaded complaint photos
app.use(
    "/uploads",
    express.static(path.join(__dirname, "uploads"))
);

const complaintRoutes =
    require("./routes/complaintRoutes");

const citizenRoutes =
    require("./routes/citizenRoutes");
const locationRoutes =
    require("./routes/locationRoutes");
const officialRoutes =
    require("./routes/officialRoutes");
const officialAuthRoutes=
    require("./routes/officialAuthRoutes");

app.use(
    "/api/complaints",
    complaintRoutes
);

app.use(
    "/api/citizens",
    citizenRoutes
);
app.use(
    "/api/location",
    locationRoutes
);


app.use(
    "/api/officials",
    officialRoutes
);


app.use(
    "/api",
    officialAuthRoutes
);
app.get("/", (req, res) => {
    res.json({
        message: "RaiseIt Backend is running"
    });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(
        `RaiseIt server running on port ${PORT}`
    );
});
