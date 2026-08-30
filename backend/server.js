const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

app.use(
    "/uploads",
    express.static(
        require("path").join(__dirname, "uploads")
    )
);

const complaintRoutes =
    require("./routes/complaintRoutes");

const citizenRoutes =
    require("./routes/citizenRoutes");

app.use(
    "/api/complaints",
    complaintRoutes
);

app.use(
    "/api/citizens",
    citizenRoutes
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
