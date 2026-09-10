const db = require("../db");

// ==================================================
// SUBMIT COMPLAINT
// ==================================================

const submitComplaint = (req, res) => {

    const {
        citizen_token,
        category,
        description,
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

    if (!category) {
        return res.status(400).json({
            success: false,
            message: "Category is required"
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

                console.error(findError);

                return res.status(500).json({
                    success: false,
                    message: "Failed to find citizen"
                });
            }


            // ==================================================
            // IF CITIZEN DOES NOT EXIST → CREATE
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

                            console.error(insertError);

                            return res.status(500).json({
                                success: false,
                                message: "Failed to create citizen"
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
            // SAVE COMPLAINT FUNCTION
            // ==================================================

            function saveComplaint(citizenId) {

                // Generate Complaint ID
                const complaintId =
                    "RI-" +
                    new Date().getFullYear() +
                    "-" +
                    Date.now();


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
                        status
                    )
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                `;


                const values = [

                    complaintId,

                    citizenId,

                    photo,

                    category,

                    description || null,

                    latitude || null,

                    longitude || null,

                    manual_location || null,

                    "Pending"
                ];


                db.query(
                    complaintSQL,
                    values,
                    (complaintError) => {

                        if (complaintError) {

                            console.error(complaintError);

                            return res.status(500).json({
                                success: false,
                                message: "Failed to save complaint"
                            });
                        }


                        // ==================================================
                        // SUCCESS
                        // ==================================================

                        return res.status(201).json({

                            success: true,

                            message:
                                "Complaint submitted successfully",

                            complaint: {

                                complaint_id:
                                    complaintId,

                                photo:
                                    photo,

                                category:
                                    category,

                                description:
                                    description || null,

                                latitude:
                                    latitude || null,

                                longitude:
                                    longitude || null,

                                manual_location:
                                    manual_location || null,

                                status:
                                    "Pending"
                            }
                        });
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
