const db = require("../db");

const getOrCreateCitizen = (req, res) => {

    const { citizen_token } = req.body;

    // If citizen already has a token
    if (citizen_token) {

        const sql = `
            SELECT id, citizen_token
            FROM citizens
            WHERE citizen_token = ?
        `;

        db.query(sql, [citizen_token], (err, rows) => {

            if (err) {
                console.error("Database error:", err);

                return res.status(500).json({
                    success: false,
                    message: "Database error"
                });
            }

            // Token exists
            if (rows.length > 0) {

                return res.json({
                    success: true,
                    citizen_token: rows[0].citizen_token,
                    existing: true
                });
            }

            // Token doesn't exist
            createNewCitizen();
        });

    } else {

        // No token → create new citizen
        createNewCitizen();
    }


    function createNewCitizen() {

        const newToken =
            "CIT-" +
            Date.now() +
            "-" +
            Math.floor(Math.random() * 100000);

        const insertSQL = `
            INSERT INTO citizens (citizen_token)
            VALUES (?)
        `;

        db.query(
            insertSQL,
            [newToken],
            (err) => {

                if (err) {

                    console.error(
                        "Citizen creation error:",
                        err
                    );

                    return res.status(500).json({
                        success: false,
                        message: "Failed to create citizen"
                    });
                }

                return res.status(201).json({
                    success: true,
                    citizen_token: newToken,
                    existing: false
                });
            }
        );
    }
};

module.exports = {
    getOrCreateCitizen
};
