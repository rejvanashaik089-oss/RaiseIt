const axios = require("axios");

// ==================================================
// REVERSE GPS LOCATION
// ==================================================

const reverseLocation = async (req, res) => {
    try {
        const { lat, lon } = req.query;

        if (!lat || !lon) {
            return res.status(400).json({
                success: false,
                message: "Latitude and longitude are required"
            });
        }

        console.log("Reverse location request:", lat, lon);

        const response = await axios.get(
            "https://nominatim.openstreetmap.org/reverse",
            {
                params: {
                    lat: lat,
                    lon: lon,
                    format: "json",
                    addressdetails: 1
                },
                headers: {
                    "User-Agent":
                        "RaiseIt-Village-Grievance-Portal/1.0"
                },
                timeout: 10000
            }
        );

        return res.json({
            success: true,
            address: response.data.address || {},
            display_name: response.data.display_name || ""
        });

    } catch (error) {
        console.error(
            "Reverse location error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Unable to get readable location"
        });
    }
};

module.exports = {
    reverseLocation
};