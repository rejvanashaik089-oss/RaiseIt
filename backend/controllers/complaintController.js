
const db = require("../db");
const path = require("path");

const {
    classifyComplaintImage
} = require("../geminiService");
const CATEGORY_DEPARTMENT_MAP = {
    "Street Light Damage": "Electricity",
    "Drainage": "Sanitation",
    "Road Damage": "Roads and Drainage",
    "Garbage": "Sanitation",
    "Water Supply": "Water Supply",
    "Other": "Other"
};
function findOfficer(department, locationText, callback) {

    if (!locationText) {
        return callback(null, null);
    }

    const location = locationText.toLowerCase();

    const sql = `
        SELECT
            id,
            fullname,
            department,
            district,
            mandal,
            village
        FROM officials
        WHERE LOWER(department) = ?
        ORDER BY
            CASE
                WHEN LOWER(?) LIKE CONCAT('%', LOWER(village), '%')
                    THEN 1
                WHEN LOWER(?) LIKE CONCAT('%', LOWER(mandal), '%')
                    THEN 2
                WHEN LOWER(?) LIKE CONCAT('%', LOWER(district), '%')
                    THEN 3
                ELSE 4
            END,
            id ASC
        LIMIT 1
    `;

    db.query(
        sql,
        [
            department,
            location,
            location,
            location
        ],
        (error, rows) => {

            if (error) {
                console.error(
                    "Officer search error:",
                    error
                );

                return callback(error);
            }

            if (rows.length === 0) {
                return callback(null, null);
            }

            callback(null, rows[0]);
        }
    );
}
// ==================================================
// SUBMIT COMPLAINT
// ====================================================
const submitComplaint = async (req, res) => {

    console.log("==========================================");
    console.log("NEW COMPLAINT SUBMISSION");
    console.log("==========================================");

    const {
        citizen_token,
        latitude,
        longitude,
        manual_location
    } = req.body;

    const photo = req.file ? req.file.filename : null;


    // ==================================================
    // VALIDATION
    // ==================================================

    if (!citizen_token) {
        return res.status(400).json({
            success: false,
            message: "Citizen token is required"
        });
    }

    if (!req.file) {
        return res.status(400).json({
            success: false,
            message: "Complaint photo is required"
        });
    }


    const gpsAvailable =
        latitude !== undefined &&
        longitude !== undefined &&
        latitude !== "" &&
        longitude !== "";

    const manualLocationAvailable =
        manual_location !== undefined &&
        manual_location.trim() !== "";


    if (!gpsAvailable && !manualLocationAvailable) {
        return res.status(400).json({
            success: false,
            message: "GPS location or manual location is required"
        });
    }


    // ==================================================
    // GEMINI IMAGE CLASSIFICATION
    // ==================================================

    let detectedCategory;
    let aiDescription;

    try {

        const imagePath = path.join(
            __dirname,
            "..",
            "uploads",
            photo
        );

        console.log("Reading complaint image...");
        console.log("Sending image to Gemini...");

        const aiResult =
            await classifyComplaintImage(imagePath);

        console.log(
            "Gemini result:",
            aiResult
        );


        detectedCategory =
            aiResult.category;

        aiDescription =
            aiResult.description || null;


        if (!detectedCategory) {

            return res.status(500).json({
                success: false,
                message:
                    "Gemini could not detect the complaint category"
            });
        }


    } catch (error) {

        console.error(
            "Gemini classification error:",
            error
        );

        return res.status(500).json({
            success: false,
            message:
                "Failed to analyze complaint image"
        });
    }


    // ==================================================
    // CATEGORY → DEPARTMENT
    // ==================================================

    const department =
        CATEGORY_DEPARTMENT_MAP[
            detectedCategory
        ] || "Other";


    console.log(
        "Detected Category:",
        detectedCategory
    );

    console.log(
        "Required Department:",
        department
    );


    // ==================================================
    // CREATE LOCATION TEXT
    // ==================================================

    let locationText = "";

    if (manualLocationAvailable) {

        locationText =
            manual_location;

    } else {

        locationText =
            `${latitude}, ${longitude}`;
    }


    console.log(
        "Complaint Location:",
        locationText
    );


    // ==================================================
    // FIND CITIZEN USING TOKEN
    // ==================================================

    const findCitizenSQL = `
        SELECT id
        FROM citizens
        WHERE citizen_token = ?
    `;

    db.query(
        findCitizenSQL,
        [citizen_token],
        (findError, citizenRows) => {

            if (findError) {

                console.error(
                    "Citizen lookup error:",
                    findError
                );

                return res.status(500).json({
                    success: false,
                    message:
                        "Failed to find citizen"
                });
            }


            // ==================================================
            // CREATE CITIZEN IF NOT FOUND
            // ==================================================

            if (citizenRows.length === 0) {

                const insertCitizenSQL = `
                    INSERT INTO citizens
                    (citizen_token)
                    VALUES (?)
                `;

                db.query(
                    insertCitizenSQL,
                    [citizen_token],
                    (insertError, insertResult) => {

                        if (insertError) {

                            console.error(
                                "Citizen creation error:",
                                insertError
                            );

                            return res.status(500).json({
                                success: false,
                                message:
                                    "Failed to create citizen"
                            });
                        }

                        saveComplaint(
                            insertResult.insertId
                        );
                    }
                );

            } else {

                saveComplaint(
                    citizenRows[0].id
                );
            }


            // ==================================================
            // FIND OFFICER AND SAVE COMPLAINT
            // ==================================================

            function saveComplaint(citizenId) {

                console.log(
                    "Searching for matching officer..."
                );

                findOfficer(
                    department,
                    locationText,
                    (officerError, officer) => {

                        if (officerError) {

                            console.error(
                                "Officer search error:",
                                officerError
                            );

                            return res.status(500).json({
                                success: false,
                                message:
                                    "Failed to find officer"
                            });
                        }


                        if (officer) {

                            console.log(
                                "Officer assigned:",
                                officer.fullname
                            );

                            console.log(
                                "Officer ID:",
                                officer.id
                            );

                        } else {

                            console.log(
                                "No matching officer found"
                            );
                        }


                        // ==================================================
                        // GENERATE COMPLAINT ID
                        // ==================================================

                        const complaintId =
                            "RI-" +
                            new Date().getFullYear() +
                            "-" +
                            Date.now();


                        // ==================================================
                        // SAVE COMPLAINT
                        // ==================================================

                        const complaintSQL = `
                            INSERT INTO complaints
                            (
                                complaint_id,
                                citizen_id,
                                photo,
                                category,
                                description,
                                latitude,
                                longitude,
                                manual_location,
                                assigned_officer_id,
                                status
                            )
                            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                        `;


                        const values = [

                            complaintId,

                            citizenId,

                            photo,

                            detectedCategory,

                            aiDescription,

                            latitude || null,

                            longitude || null,

                            manual_location || null,

                            officer
                                ? officer.id
                                : null,

                            "Pending"
                        ];


                        db.query(
                            complaintSQL,
                            values,
                            (complaintError) => {

                                if (complaintError) {

                                    console.error(
                                        "Complaint save error:",
                                        complaintError
                                    );

                                    return res.status(500).json({
                                        success: false,
                                        message:
                                            "Failed to save complaint"
                                    });
                                }


                                // ==================================================
                                // SUCCESS
                                // ==================================================

                                console.log(
                                    "Complaint saved successfully"
                                );

                                console.log(
                                    "Complaint ID:",
                                    complaintId
                                );

                                console.log(
                                    "Category:",
                                    detectedCategory
                                );

                                console.log(
                                    "Department:",
                                    department
                                );

                                console.log(
                                    "Assigned Officer:",
                                    officer
                                        ? officer.fullname
                                        : "Not assigned"
                                );


                                return res.status(201).json({

                                    success: true,

                                    message:
                                        officer
                                            ? "Complaint submitted and assigned successfully"
                                            : "Complaint submitted successfully, but no matching officer was found",

                                    complaint: {

                                        complaint_id:
                                            complaintId,

                                        photo:
                                            photo,

                                        category:
                                            detectedCategory,

                                        department:
                                            department,

                                        description:
                                            aiDescription,

                                        latitude:
                                            latitude || null,

                                        longitude:
                                            longitude || null,

                                        manual_location:
                                            manual_location || null,

                                        assigned_officer_id:
                                            officer
                                                ? officer.id
                                                : null,

                                        assigned_officer:
                                            officer
                                                ? {
                                                    id:
                                                        officer.id,

                                                    fullname:
                                                        officer.fullname,

                                                    department:
                                                        officer.department,

                                                    district:
                                                        officer.district,

                                                    mandal:
                                                        officer.mandal,

                                                    village:
                                                        officer.village
                                                }
                                                : null,

                                        status:
                                            "Pending"
                                    }
                                });
                            }
                        );
                    }
                );
            }
        }
    );
};

// ==================================================
// EXPORT
// ==================================================




//module.exports = {
  //  submitComplaint
//};
// ==================================================
// GET MY COMPLAINTS
// ==================================================

const getMyComplaints = (req, res) => {

    const { citizen_token } = req.query;

    if (!citizen_token) {
        return res.status(400).json({
            success: false,
            message: "Citizen token is required"
        });
    }

    const findCitizenSQL = `
        SELECT id
        FROM citizens
        WHERE citizen_token = ?
    `;

    db.query(
        findCitizenSQL,
        [citizen_token],
        (citizenError, citizenRows) => {

            if (citizenError) {
                console.error(citizenError);

                return res.status(500).json({
                    success: false,
                    message: "Failed to find citizen"
                });
            }

            if (citizenRows.length === 0) {
                return res.json({
                    success: true,
                    complaints: []
                });
            }

            const citizenId = citizenRows[0].id;

            const complaintsSQL = `
                SELECT
                    complaint_id,
                    photo,
                    category,
                    description,
                    latitude,
                    longitude,
                    manual_location,
                    status,
                    created_at
                FROM complaints
                WHERE citizen_id = ?
                ORDER BY created_at DESC
            `;

            db.query(
                complaintsSQL,
                [citizenId],
                (complaintError, complaintRows) => {

                    if (complaintError) {
                        console.error(complaintError);

                        return res.status(500).json({
                            success: false,
                            message: "Failed to fetch complaints"
                        });
                    }

                    return res.json({
                        success: true,
                        complaints: complaintRows
                    });
                }
            );
        }
    );
};

// ==================================================
// UPDATE COMPLAINT STATUS
// ==================================================

const updateComplaintStatus = (req, res) => {

    const {
        complaint_id,
        status
    } = req.body;

    // Validate input
    if (!complaint_id || !status) {

        return res.status(400).json({
            success: false,
            message: "Complaint ID and status are required"
        });
    }

    // Allow only valid statuses
    const allowedStatuses = [
        "Pending",
        "In Progress",
        "Resolved"
    ];

    if (!allowedStatuses.includes(status)) {

        return res.status(400).json({
            success: false,
            message: "Invalid complaint status"
        });
    }

    const sql = `
        UPDATE complaints
        SET status = ?
        WHERE complaint_id = ?
    `;

    db.query(
        sql,
        [status, complaint_id],
        (err, result) => {

            if (err) {

                console.error(
                    "Status update error:",
                    err
                );

                return res.status(500).json({
                    success: false,
                    message: "Failed to update complaint status"
                });
            }

            if (result.affectedRows === 0) {

                return res.status(404).json({
                    success: false,
                    message: "Complaint not found"
                });
            }

            return res.json({
                success: true,
                message: "Complaint status updated successfully",
                complaint_id: complaint_id,
                status: status
            });
        }
    );
};

// ==================================================
// GET ALL COMPLAINTS - OFFICIAL
// ==================================================

const getAllComplaints = (req, res) => {

    const sql = `
        SELECT
            complaint_id,
            photo,
            category,
            description,
            latitude,
            longitude,
            manual_location,
            status,
            created_at
        FROM complaints
        ORDER BY created_at DESC
    `;

    db.query(
        sql,
        (err, complaintRows) => {

            if (err) {

                console.error(
                    "Failed to fetch complaints:",
                    err
                );

                return res.status(500).json({
                    success: false,
                    message: "Failed to fetch complaints"
                });
            }

            return res.json({
                success: true,
                complaints: complaintRows
            });
        }
    );
};
// ==================================================
// EXPORT
// ==================================================

module.exports = {
    submitComplaint,
    getMyComplaints,
    getAllComplaints,
    updateComplaintStatus
    

};
