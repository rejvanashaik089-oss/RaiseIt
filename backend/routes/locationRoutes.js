const express = require("express");

const router = express.Router();

// ==================================================
// REVERSE GPS LOCATION
// ==================================================

router.get("/reverse", async (req, res) => {
    try {
        const { lat, lon } = req.query;

        if (
            lat === undefined ||
            lon === undefined ||
            lat === "" ||
            lon === ""
        ) {
            return res.status(400).json({
                success: false,
                message: "Latitude and longitude are required"
            });
        }

        const latitude = Number(lat);
        const longitude = Number(lon);

        if (
            !Number.isFinite(latitude) ||
            !Number.isFinite(longitude) ||
            latitude < -90 ||
            latitude > 90 ||
            longitude < -180 ||
            longitude > 180
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid GPS coordinates"
            });
        }

        const url =
            "https://nominatim.openstreetmap.org/reverse" +
            "?format=jsonv2" +
            "&lat=" + encodeURIComponent(latitude) +
            "&lon=" + encodeURIComponent(longitude) +
            "&zoom=18" +
            "&addressdetails=1" +
            "&accept-language=en";

        const response = await fetch(url, {
            headers: {
                "User-Agent":
                    "RaiseIt Village Grievance System/1.0"
            }
        });

        if (!response.ok) {
            throw new Error(
                `Nominatim request failed: ${response.status}`
            );
        }

        const data = await response.json();

        return res.json({
            success: true,
            address: data.address || {},
            display_name: data.display_name || ""
        });

    } catch (error) {
        console.error(
            "Reverse location error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Unable to find location"
        });
    }
});

module.exports = router;