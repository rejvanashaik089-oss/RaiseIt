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
// GET DEPARTMENT FROM CATEGORY
// ==================================================

function getDepartment(category) {

    const normalizedCategory =
        normalize(category);

    // Exact category match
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


    // Flexible matching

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
// GET DESIGNATION KEYWORDS
//
// Designations can be different.
// We therefore use partial matching.
//
// Example:
// "Roads & Drainage Supervisor"
// can match "road".
//
// "Assistant Sanitation Officer"
// can match "sanitation".
//
// "Junior Electrical Engineer"
// can match "electrical".
// ==================================================

function getDesignationKeywords(department, category) {

    const normalizedDepartment =
        normalize(department);

    const normalizedCategory =
        normalize(category);


    // ==================================================
    // ROADS / DRAINAGE
    // ==================================================

    if (
        normalizedDepartment ===
        "roads and drainage"
    ) {

        if (
            normalizedCategory.includes("drain")
        ) {

            return [
                "drain",
                "drainage",
                "sanitation",
                "civil",
                "road"
            ];

        }

        return [
            "road",
            "roads",
            "drain",
            "drainage",
            "civil",
            "works",
            "supervisor"
        ];
    }


    // ==================================================
    // SANITATION
    // ==================================================

    if (
        normalizedDepartment ===
        "sanitation"
    ) {

        return [
            "sanitation",
            "health",
            "garbage",
            "waste",
            "cleaning",
            "hygiene",
            "supervisor"
        ];
    }


    // ==================================================
    // ELECTRICITY
    // ==================================================

    if (
        normalizedDepartment ===
        "electricity"
    ) {

        return [
            "electric",
            "electrical",
            "electricity",
            "street light",
            "streetlight",
            "power",
            "energy",
            "engineer",
            "supervisor"
        ];
    }


    // ==================================================
    // WATER
    // ==================================================

    if (
        normalizedDepartment ===
        "water supply"
    ) {

        return [
            "water",
            "water supply",
            "waterworks",
            "panchayat water",
            "pipeline",
            "engineering",
            "engineer",
            "supervisor"
        ];
    }


    // ==================================================
    // OTHER
    // ==================================================

    if (
        normalizedDepartment ===
        "other"
    ) {

        return [];
    }


    return [];
}


// ==================================================
// CHECK DESIGNATION MATCH
// ==================================================

function designationMatches(
    designation,
    keywords
) {

    const normalizedDesignation =
        normalize(designation);


    if (!normalizedDesignation) {
        return false;
    }


    if (
        !keywords ||
        keywords.length === 0
    ) {

        return false;
    }


    return keywords.some(
        keyword => {

            const normalizedKeyword =
                normalize(keyword);

            return normalizedDesignation.includes(
                normalizedKeyword
            );
        }
    );
}


// ==================================================
// FIND OFFICER
//
// PRIORITY:
//
// 1. Village + Department
// 2. Mandal + Department
// 3. District + Department
//
// Then designation partial matching.
//
// ONLY ONE officer is assigned.
//
// ONLY assigned officer receives email.
// ==================================================

function findOfficer(
    locationData,
    department,
    category,
    callback
) {

    const village =
        normalize(locationData.village);

    const mandal =
        normalize(locationData.mandal);

    const district =
        normalize(locationData.district);

    const normalizedDepartment =
        normalize(department);


    console.log(
        "========================================"
    );

    console.log(
        "SEARCHING FOR OFFICER"
    );

    console.log(
        "Category:",
        category
    );

    console.log(
        "Department:",
        normalizedDepartment
    );

    console.log(
        "Village:",
        village
    );

    console.log(
        "Mandal:",
        mandal
    );

    console.log(
        "District:",
        district
    );

    console.log(
        "========================================"
    );


    // ==================================================
    // DESIGNATION KEYWORDS
    // ==================================================

    const designationKeywords =
        getDesignationKeywords(
            department,
            category
        );


    console.log(
        "Designation keywords:",
        designationKeywords
    );


    let sql = "";
    let values = [];


    // ==================================================
    // 1. VILLAGE + DEPARTMENT
    // ==================================================

    if (village) {

        console.log(
            "Searching: VILLAGE + DEPARTMENT"
        );


        sql = `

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

            WHERE LOWER(TRIM(village)) = ?
              AND LOWER(TRIM(department)) = ?

            ORDER BY id ASC

        `;


        values = [
            village,
            normalizedDepartment
        ];

    }


    // ==================================================
    // 2. MANDAL + DEPARTMENT
    // ==================================================

    else if (mandal) {

        console.log(
            "Village unavailable."
        );

        console.log(
            "Searching: MANDAL + DEPARTMENT"
        );


        sql = `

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


        values = [
            mandal,
            normalizedDepartment
        ];

    }


    // ==================================================
    // 3. DISTRICT + DEPARTMENT
    // ==================================================

    else if (district) {

        console.log(
            "Village and mandal unavailable."
        );

        console.log(
            "Searching: DISTRICT + DEPARTMENT"
        );


        sql = `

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

            WHERE LOWER(TRIM(district)) = ?
              AND LOWER(TRIM(department)) = ?

            ORDER BY id ASC

        `;


        values = [
            district,
            normalizedDepartment
        ];

    }


    // ==================================================
    // NO LOCATION
    // ==================================================

    else {

        console.log(
            "No village, mandal or district."
        );

        console.log(
            "Officer NOT assigned."
        );

        return callback(
            null,
            null
        );
    }


    // ==================================================
    // DATABASE SEARCH
    // ==================================================

    db.query(
        sql,
        values,
        (
            error,
            rows
        ) => {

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
                    "No officer found for location + department."
                );

                return callback(
                    null,
                    null
                );
            }


            console.log(
                "Officers found:",
                rows.length
            );


            // ==================================================
            // FIRST TRY DESIGNATION MATCH
            // ==================================================

            let matchedOfficer = null;


            if (
                designationKeywords.length > 0
            ) {

                matchedOfficer =
                    rows.find(
                        officer => {

                            return designationMatches(
                                officer.designation,
                                designationKeywords
                            );
                        }
                    );
            }


            // ==================================================
            // DESIGNATION MATCH FOUND
            // ==================================================

            if (matchedOfficer) {

                console.log(
                    "========================================"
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
                    "Village:",
                    matchedOfficer.village
                );

                console.log(
                    "Mandal:",
                    matchedOfficer.mandal
                );

                console.log(
                    "District:",
                    matchedOfficer.district
                );

                console.log(
                    "========================================"
                );


                return callback(
                    null,
                    matchedOfficer
                );
            }


            // ==================================================
            // NO DESIGNATION MATCH
            // ==================================================

            console.log(
                "Officers found in correct location + department,"
            );

            console.log(
                "but no suitable designation was found."
            );

            console.log(
                "Complaint will NOT be assigned to a random officer."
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
        String(
            manual_location
        ).trim() !== "";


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
    // LOCATION PREPARATION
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
        "Final location:",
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

        (
            findError,
            citizenRows
        ) => {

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

                    detectedCategory,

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
                                "No suitable officer found."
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
                                // EMAIL DATA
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

                                    village:
                                        village || "",

                                    mandal:
                                        mandal || "",

                                    district:
                                        district || "",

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
                                            "Sending complaint email ONLY to:",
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
                                            "Complaint email failed:",
                                            emailError
                                        );


                                        emailStatus =
                                            "Failed";
                                    }
                                }


                                // ==================================================
                                // SUCCESS RESPONSE
                                // ==================================================

                                return res.status(201).json({

                                    success:
                                        true,

                                    message:

                                        officer

                                            ? "Complaint submitted and assigned to the concerned officer"

                                            : "Complaint submitted, but no suitable officer was found",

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
// GET ONLY LOGGED-IN OFFICIAL'S ASSIGNED COMPLAINTS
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
    // SESSION CHECK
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
    // ONLY SHOW ASSIGNED COMPLAINTS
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

            c.assigned_officer_id,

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
                "Assigned complaints returned:",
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
    // UPDATE COMPLAINT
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