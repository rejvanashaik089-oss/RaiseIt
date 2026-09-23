const db = require("../db");
const path = require("path");

const {
    classifyComplaintImage
} = require("../geminiService");

const {
    sendComplaintEmail
} = require("../utils/emailService");

// ==================================================
// CATEGORY → DEPARTMENT MAP
// ==================================================

const CATEGORY_DEPARTMENT_MAP = {

    "Street Light Damage": "Electricity",
    "Street Light": "Electricity",
    "Streetlight Damage": "Electricity",

    "Drainage": "Sanitation",
    "Drainage Problem": "Sanitation",

    "Garbage": "Sanitation",
    "Garbage Problem": "Sanitation",

    "Road Damage": "Roads and Drainage",
    "Road Problem": "Roads and Drainage",

    "Water Supply": "Water Supply",
    "Water Problem": "Water Supply",

    "Electricity": "Electricity",
    "Power Problem": "Electricity",

    "Other": "Other"
};


// ==================================================
// NORMALIZE TEXT
// ==================================================

function normalize(value) {

    if (!value) {
        return "";
    }

    return String(value)
        .trim()
        .toLowerCase()
        .replace(/\s+/g, " ");
}


// ==================================================
// GET DEPARTMENT
// ==================================================

function getDepartment(category) {

    const normalizedCategory =
        normalize(category);

    for (
        const key of Object.keys(
            CATEGORY_DEPARTMENT_MAP
        )
    ) {

        if (
            normalize(key) ===
            normalizedCategory
        ) {

            return CATEGORY_DEPARTMENT_MAP[key];
        }
    }


    if (
        normalizedCategory.includes("street") ||
        normalizedCategory.includes("light") ||
        normalizedCategory.includes("electric")
    ) {

        return "Electricity";
    }


    if (
        normalizedCategory.includes("drain") ||
        normalizedCategory.includes("garbage") ||
        normalizedCategory.includes("sanitation")
    ) {

        return "Sanitation";
    }


    if (
        normalizedCategory.includes("road")
    ) {

        return "Roads and Drainage";
    }


    if (
        normalizedCategory.includes("water")
    ) {

        return "Water Supply";
    }


    return "Other";
}


// ==================================================
// FIND OFFICER
//
// MATCHING:
// 1. MANDAL
// 2. DEPARTMENT
// 3. DESIGNATION
//
// Only the matching officer receives email.
// ==================================================

function findOfficer(
    locationData,
    department,
    callback
) {

    const mandal =
        normalize(locationData.mandal);

    const district =
        normalize(locationData.district);

    const normalizedDepartment =
        normalize(department);


    console.log("================================");
    console.log("SEARCHING FOR OFFICER");
    console.log("Department:", normalizedDepartment);
    console.log("Mandal:", mandal);
    console.log("District:", district);
    console.log("================================");


    // ==================================================
    // MANDAL IS REQUIRED
    // ==================================================

    if (!mandal) {

        console.log(
            "No mandal available."
        );

        return callback(null, null);
    }


    // ==================================================
    // FIRST FIND ALL OFFICERS IN SAME
    // MANDAL + DEPARTMENT
    // ==================================================

    const sql = `

        SELECT
            id,
            fullname,
            email,
            department,
            designation,
            district,
            mandal,
            village

        FROM officials

        WHERE LOWER(TRIM(mandal)) = ?
          AND LOWER(TRIM(department)) = ?

        ORDER BY id ASC

    `;


    db.query(
        sql,
        [
            mandal,
            normalizedDepartment
        ],
        (error, rows) => {

            if (error) {

                console.error(
                    "Officer search error:",
                    error
                );

                return callback(
                    error
                );
            }


            if (
                !rows ||
                rows.length === 0
            ) {

                console.log(
                    "No officer found for:",
                    normalizedDepartment,
                    mandal
                );

                return callback(
                    null,
                    null
                );
            }


            // ==================================================
            // DETERMINE REQUIRED DESIGNATION
            // FROM DEPARTMENT
            // ==================================================

            let designationKeywords = [];


            switch (
                normalizedDepartment
            ) {

                case "roads and drainage":

                    designationKeywords = [
                        "road",
                        "drainage",
                        "roads",
                        "supervisor"
                    ];

                    break;


                case "sanitation":

                    designationKeywords = [
                        "sanitation",
                        "health",
                        "garbage",
                        "supervisor"
                    ];

                    break;


                case "electricity":

                    designationKeywords = [
                        "electricity",
                        "electrical",
                        "street light",
                        "streetlight",
                        "supervisor"
                    ];

                    break;


                case "water supply":

                    designationKeywords = [
                        "water",
                        "water supply",
                        "supervisor"
                    ];

                    break;


                default:

                    designationKeywords = [];

                    break;
            }


            // ==================================================
            // MATCH DESIGNATION
            // ==================================================

            let matchedOfficer = null;


            if (
                designationKeywords.length > 0
            ) {

                matchedOfficer =
                    rows.find(
                        officer => {

                            const designation =
                                normalize(
                                    officer.designation
                                );


                            return designationKeywords.some(
                                keyword =>
                                    designation.includes(
                                        normalize(keyword)
                                    )
                            );
                        }
                    );
            }


            // ==================================================
            // IF DESIGNATION MATCHES
            // ==================================================

            if (matchedOfficer) {

                console.log(
                    "================================"
                );

                console.log(
                    "MATCHED OFFICER"
                );

                console.log(
                    "ID:",
                    matchedOfficer.id
                );

                console.log(
                    "Name:",
                    matchedOfficer.fullname
                );

                console.log(
                    "Email:",
                    matchedOfficer.email
                );

                console.log(
                    "Department:",
                    matchedOfficer.department
                );

                console.log(
                    "Designation:",
                    matchedOfficer.designation
                );

                console.log(
                    "Mandal:",
                    matchedOfficer.mandal
                );

                console.log(
                    "================================"
                );


                return callback(
                    null,
                    matchedOfficer
                );
            }


            // ==================================================
            // NO DESIGNATION MATCH
            //
            // IMPORTANT:
            // DON'T SEND TO WRONG OFFICER
            // ==================================================

            console.log(
                "Officers found in mandal + department,",
                "but no matching designation."
            );


            return callback(
                null,
                null
            );
        }
    );
}


// ==================================================
// SUBMIT COMPLAINT
// ==================================================

const submitComplaint = async (
    req,
    res
) => {

    console.log(
        "=========================================="
    );

    console.log(
        "NEW COMPLAINT SUBMISSION"
    );

    console.log(
        "=========================================="
    );


    const {

        citizen_token,

        latitude,
        longitude,

        manual_location,

        location_address,

        village,
        mandal,
        district,
        state,

        category,
        description

    } = req.body;


    const photo =
        req.file
            ? req.file.filename
            : null;


    // ==================================================
    // VALIDATION
    // ==================================================

    if (!citizen_token) {

        return res.status(400).json({

            success: false,

            message:
                "Citizen token is required"

        });
    }


    if (!req.file) {

        return res.status(400).json({

            success: false,

            message:
                "Complaint photo is required"

        });
    }


    const gpsAvailable =

        latitude !== undefined &&
        longitude !== undefined &&
        latitude !== "" &&
        longitude !== "";


    const manualLocationAvailable =

        manual_location &&
        String(manual_location).trim() !== "";


    if (
        !gpsAvailable &&
        !manualLocationAvailable
    ) {

        return res.status(400).json({

            success: false,

            message:
                "GPS location or manual location is required"

        });
    }


    // ==================================================
    // AI CLASSIFICATION
    // ==================================================

    let detectedCategory =
        category || "";

    let aiDescription =
        description || "";


    if (
        !detectedCategory ||
        !aiDescription
    ) {

        try {

            const imagePath =
                path.join(
                    __dirname,
                    "..",
                    "uploads",
                    photo
                );


            console.log(
                "Running backend Gemini classification..."
            );


            const aiResult =
                await classifyComplaintImage(
                    imagePath
                );


            detectedCategory =
                detectedCategory ||
                aiResult.category ||
                aiResult.problem_type ||
                "Other";


            aiDescription =
                aiDescription ||
                aiResult.description ||
                "";

        }

        catch (error) {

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
    }


    if (!detectedCategory) {

        detectedCategory =
            "Other";
    }


    const department =
        getDepartment(
            detectedCategory
        );


    // ==================================================
    // LOCATION
    // ==================================================

    let finalLocation = "";


    if (manualLocationAvailable) {

        finalLocation =
            String(
                manual_location
            ).trim();

    }

    else if (location_address) {

        finalLocation =
            String(
                location_address
            ).trim();

    }

    else {

        finalLocation =
            [
                village,
                mandal,
                district,
                state
            ]
            .filter(Boolean)
            .join(", ");
    }


    const locationData = {

        village:
            village || "",

        mandal:
            mandal || "",

        district:
            district || "",

        state:
            state || "",

        locationText:
            finalLocation

    };


    console.log(
        "Final readable location:",
        finalLocation
    );


    console.log(
        "Detected category:",
        detectedCategory
    );


    console.log(
        "Department:",
        department
    );


    console.log(
        "Mandal:",
        mandal
    );


    // ==================================================
    // FIND / CREATE CITIZEN
    // ==================================================

    const findCitizenSQL = `

        SELECT id

        FROM citizens

        WHERE citizen_token = ?

        LIMIT 1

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


            if (
                citizenRows.length === 0
            ) {

                const insertCitizenSQL = `

                    INSERT INTO citizens
                    (citizen_token)

                    VALUES (?)

                `;


                db.query(

                    insertCitizenSQL,

                    [citizen_token],

                    (
                        insertError,
                        insertResult
                    ) => {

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

            }

            else {

                saveComplaint(
                    citizenRows[0].id
                );
            }


            // ==================================================
            // SAVE COMPLAINT
            // ==================================================

            function saveComplaint(
                citizenId
            ) {

                findOfficer(

                    locationData,

                    department,

                    (
                        officerError,
                        officer
                    ) => {

                        if (officerError) {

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

                        }

                        else {

                            console.log(
                                "No matching officer found."
                            );
                        }


                        // ==================================================
                        // CREATE COMPLAINT ID
                        // ==================================================

                        const complaintId =

                            "RI-" +
                            new Date().getFullYear() +
                            "-" +
                            Date.now();


                        // ==================================================
                        // INSERT COMPLAINT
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

                            VALUES
                            (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)

                        `;


                        const values = [

                            complaintId,

                            citizenId,

                            photo,

                            detectedCategory,

                            aiDescription ||
                                null,

                            gpsAvailable
                                ? latitude
                                : null,

                            gpsAvailable
                                ? longitude
                                : null,

                            manualLocationAvailable
                                ? manual_location
                                : null,

                            officer
                                ? officer.id
                                : null,

                            "Pending"

                        ];


                        db.query(

                            complaintSQL,

                            values,

                            async (
                                complaintError
                            ) => {

                                if (complaintError) {

                                    console.error(
                                        "Complaint save error:",
                                        complaintError
                                    );


                                    return res.status(500).json({

                                        success: false,

                                        message:
                                            "Failed to save complaint",

                                        error:
                                            complaintError.message

                                    });
                                }


                                // ==================================================
                                // COMPLAINT DATA FOR EMAIL
                                // ==================================================

                                const complaintData = {

                                    complaint_id:
                                        complaintId,

                                    category:
                                        detectedCategory,

                                    department:
                                        department,

                                    description:
                                        aiDescription,

                                    location:
                                        finalLocation,

                                    mandal:
                                        mandal ||
                                        "",

                                    district:
                                        district ||
                                        "",

                                    status:
                                        "Pending"

                                };


                                // ==================================================
                                // SEND EMAIL ONLY TO ASSIGNED OFFICER
                                // ==================================================

                                let emailStatus =
                                    "Not sent";


                                if (
                                    officer &&
                                    officer.email
                                ) {

                                    try {

                                        console.log(
                                            "Sending complaint email ONLY to assigned officer:",
                                            officer.email
                                        );


                                        await sendComplaintEmail(

                                            officer,

                                            complaintData

                                        );


                                        emailStatus =
                                            "Sent";

                                    }

                                    catch (
                                        emailError
                                    ) {

                                        console.error(

                                            "Officer email error:",

                                            emailError

                                        );


                                        emailStatus =
                                            "Failed";
                                    }

                                }


                                // ==================================================
                                // RESPONSE
                                // ==================================================

                                return res.status(201).json({

                                    success:
                                        true,

                                    message:
                                        officer

                                            ? "Complaint submitted, assigned to concerned officer and email sent"

                                            : "Complaint submitted, but no matching officer found",

                                    email_status:
                                        emailStatus,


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
                                            gpsAvailable
                                                ? latitude
                                                : null,

                                        longitude:
                                            gpsAvailable
                                                ? longitude
                                                : null,

                                        location:
                                            finalLocation,

                                        village:
                                            village ||
                                            null,

                                        mandal:
                                            mandal ||
                                            null,

                                        district:
                                            district ||
                                            null,

                                        state:
                                            state ||
                                            null,

                                        manual_location:
                                            manualLocationAvailable
                                                ? manual_location
                                                : null,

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

                                                    email:
                                                        officer.email,

                                                    department:
                                                        officer.department,

                                                    designation:
                                                        officer.designation,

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
// GET MY COMPLAINTS
// ==================================================

const getMyComplaints = (
    req,
    res
) => {

    const {
        citizen_token
    } = req.query;


    if (!citizen_token) {

        return res.status(400).json({

            success: false,

            message:
                "Citizen token is required"

        });
    }


    const findCitizenSQL = `

        SELECT id

        FROM citizens

        WHERE citizen_token = ?

        LIMIT 1

    `;


    db.query(

        findCitizenSQL,

        [citizen_token],

        (
            citizenError,
            citizenRows
        ) => {

            if (citizenError) {

                console.error(
                    citizenError
                );


                return res.status(500).json({

                    success: false,

                    message:
                        "Failed to find citizen"

                });
            }


            if (
                citizenRows.length === 0
            ) {

                return res.json({

                    success: true,

                    complaints: []

                });
            }


            const citizenId =
                citizenRows[0].id;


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
                    official_proof_photo,
                    created_at

                FROM complaints

                WHERE citizen_id = ?

                ORDER BY created_at DESC

            `;


            db.query(

                complaintsSQL,

                [citizenId],

                (
                    complaintError,
                    complaintRows
                ) => {

                    if (complaintError) {

                        console.error(
                            complaintError
                        );


                        return res.status(500).json({

                            success: false,

                            message:
                                "Failed to fetch complaints"

                        });
                    }


                    return res.json({

                        success: true,

                        complaints:
                            complaintRows

                    });
                }
            );
        }
    );
};


// ==================================================
// GET ONLY LOGGED-IN OFFICIAL'S COMPLAINTS
// ==================================================

const getAllComplaints = (
    req,
    res
) => {

    console.log(
        "========== OFFICIAL COMPLAINT SESSION =========="
    );

    console.log(
        "Session ID:",
        req.sessionID
    );

    console.log(
        "Official ID:",
        req.session?.officialId
    );

    console.log(
        "Role:",
        req.session?.role
    );


    // ==================================================
    // CHECK SESSION
    // ==================================================

    if (
        !req.session ||
        !req.session.officialId ||
        req.session.role !== "official"
    ) {

        return res.status(401).json({

            success: false,

            message:
                "Official login required"

        });
    }


    const officialId =
        req.session.officialId;


    // ==================================================
    // ONLY ASSIGNED COMPLAINTS
    // ==================================================

    const sql = `

        SELECT

            c.complaint_id,
            c.photo,
            c.category,
            c.description,
            c.latitude,
            c.longitude,
            c.manual_location,
            c.status,
            c.official_proof_photo,
            c.created_at,

            o.id AS officer_id,
            o.fullname AS officer_name,
            o.email AS officer_email,
            o.department AS officer_department,
            o.designation AS officer_designation,
            o.village AS officer_village,
            o.mandal AS officer_mandal,
            o.district AS officer_district

        FROM complaints c

        LEFT JOIN officials o
            ON c.assigned_officer_id = o.id

        WHERE c.assigned_officer_id = ?

        ORDER BY c.created_at DESC

    `;


    db.query(

        sql,

        [officialId],

        (
            err,
            complaintRows
        ) => {

            if (err) {

                console.error(
                    "Failed to fetch official complaints:",
                    err
                );


                return res.status(500).json({

                    success: false,

                    message:
                        "Failed to fetch complaints"

                });
            }


            console.log(
                "Complaints returned:",
                complaintRows.length
            );


            return res.json({

                success: true,

                complaints:
                    complaintRows

            });
        }
    );
};


// ==================================================
// UPDATE COMPLAINT STATUS
// ==================================================

const updateComplaintStatus = (
    req,
    res
) => {

    const {
        complaint_id,
        status
    } = req.body;


    if (
        !complaint_id ||
        !status
    ) {

        return res.status(400).json({

            success: false,

            message:
                "Complaint ID and status are required"

        });
    }


    const allowedStatuses = [

        "In Progress",
        "Resolved"

    ];


    if (
        !allowedStatuses.includes(
            status
        )
    ) {

        return res.status(400).json({

            success: false,

            message:
                "Status must be In Progress or Resolved"

        });
    }


    // ==================================================
    // PROOF PHOTO REQUIRED
    // ==================================================

    if (!req.file) {

        return res.status(400).json({

            success: false,

            message:
                "Proof photo is required before updating status"

        });
    }


    const proofPhoto =
        req.file.filename;


    // ==================================================
    // UPDATE ONLY THE COMPLAINT
    // ==================================================

    const sql = `

        UPDATE complaints

        SET

            status = ?,

            official_proof_photo = ?

        WHERE complaint_id = ?

    `;


    db.query(

        sql,

        [
            status,
            proofPhoto,
            complaint_id
        ],

        (
            err,
            result
        ) => {

            if (err) {

                console.error(
                    "Status update error:",
                    err
                );


                return res.status(500).json({

                    success: false,

                    message:
                        "Failed to update complaint status"

                });
            }


            if (
                result.affectedRows === 0
            ) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Complaint not found"

                });
            }


            return res.json({

                success: true,

                message:
                    "Complaint status updated successfully",

                complaint_id,

                status,

                official_proof_photo:
                    proofPhoto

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