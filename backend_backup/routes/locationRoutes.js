const express = require("express");

const router = express.Router();

router.get("/reverse", async (req, res) => {

    try {

        const { lat, lon } = req.query;

        if (!lat || !lon) {

            return res.status(400).json({
                success: false,
                message: "Latitude and longitude are required"
            });
        }

        const url =
            "https://nominatim.openstreetmap.org/reverse" +
            "?format=jsonv2" +
            "&lat=" + encodeURIComponent(lat) +
            "&lon=" + encodeURIComponent(lon) +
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
                "Nominatim request failed"
            );

        }

        const data = await response.json();

        res.json({
            success: true,
            address: data.address || {},
            display_name: data.display_name || ""
        });

    }

    catch (error) {

        console.error(
            "Reverse location error:",
            error
        );

        res.status(500).json({
            success: false,
            message: "Unable to find location"
        });

    }

});

module.exports = router;
