/* =========================================================
   RAISE IT - COMPLAINT JAVASCRIPT
   Matches new.html + current Node.js/MariaDB backend
   ========================================================= */


/* =========================================================
   GLOBAL VARIABLES
   ========================================================= */

let cameraStream = null;
let selectedPhoto = null;
let selectedLocation = null;

let geminiAnalysis = {
    problem_type: "Other",
    description: ""
};

let aiAnalysisCompleted = false;
let aiAnalysisRunning = false;


/* =========================================================
   PAGE LOAD
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {

    console.log("RaiseIt complaint page loaded");

    const uploadInput =
        document.getElementById("uploadInput");

    const cameraInput =
        document.getElementById("cameraInput");


    /* -----------------------------------------
       UPLOAD PHOTO
       ----------------------------------------- */
if (uploadInput) {
    uploadInput.addEventListener("change", function (event) {

        event.preventDefault();
        event.stopPropagation();

        if (this.files && this.files.length > 0) {
            console.log("Photo selected:", this.files[0].name);
            handlePhoto(this.files[0]);
        }

    });
}

    /* -----------------------------------------
       CAMERA INPUT
       Mobile camera fallback
       ----------------------------------------- */

    if (cameraInput) {

        cameraInput.addEventListener(
            "change",
            function () {

                if (
                    this.files &&
                    this.files.length > 0
                ) {

                    handlePhoto(this.files[0]);

                }

            }
        );

    }

});


/* =========================================================
   OPEN CAMERA
   ========================================================= */

async function openCamera() {

    const cameraBox =
        document.getElementById("cameraBox");

    const video =
        document.getElementById("cameraVideo");


    if (!cameraBox || !video) {

        alert("Camera section is not available.");

        return;

    }


    /* Stop previous stream */

    closeCamera();


    try {

        if (
            !navigator.mediaDevices ||
            !navigator.mediaDevices.getUserMedia
        ) {

            alert(
                "Camera is not supported by this browser."
            );

            return;

        }


        cameraStream =
            await navigator.mediaDevices.getUserMedia({

                video: {
                    facingMode: {
                        ideal: "environment"
                    }
                },

                audio: false

            });


        video.srcObject =
            cameraStream;


        cameraBox.style.display =
            "block";


        await video.play();


        console.log(
            "Camera opened successfully"
        );

    }

    catch (error) {

        console.error(
            "Camera error:",
            error
        );


        if (
            error.name === "NotAllowedError"
        ) {

            alert(
                "Camera permission was denied. " +
                "Please allow camera permission."
            );

        }

        else if (
            error.name === "NotFoundError"
        ) {

            alert(
                "No camera was found."
            );

        }

        else {

            alert(
                "Unable to open camera."
            );

        }

    }

}


/* =========================================================
   CAPTURE CAMERA PHOTO
   ========================================================= */

function takeCameraPhoto() {

    const video =
        document.getElementById("cameraVideo");

    const canvas =
        document.getElementById("cameraCanvas");


    if (!video || !canvas) {

        alert(
            "Camera elements are missing."
        );

        return;

    }


    if (
        !video.videoWidth ||
        !video.videoHeight
    ) {

        alert(
            "Camera is not ready. Please wait."
        );

        return;

    }


    canvas.width =
        video.videoWidth;

    canvas.height =
        video.videoHeight;


    const context =
        canvas.getContext("2d");


    context.drawImage(
        video,
        0,
        0,
        canvas.width,
        canvas.height
    );


    canvas.toBlob(
        function (blob) {

            if (!blob) {

                alert(
                    "Unable to capture photo."
                );

                return;

            }


            const file =
                new File(
                    [blob],
                    "complaint-" +
                    Date.now() +
                    ".jpg",
                    {
                        type: "image/jpeg"
                    }
                );


            handlePhoto(file);

            closeCamera();

        },
        "image/jpeg",
        0.90
    );

}


/* =========================================================
   CLOSE CAMERA
   ========================================================= */

function closeCamera() {

    if (cameraStream) {

        cameraStream
            .getTracks()
            .forEach(function (track) {

                track.stop();

            });


        cameraStream =
            null;

    }


    const video =
        document.getElementById("cameraVideo");


    if (video) {

        video.srcObject =
            null;

    }


    const cameraBox =
        document.getElementById("cameraBox");


    if (cameraBox) {

        cameraBox.style.display =
            "none";

    }

}


/* =========================================================
   OPEN UPLOAD
   ========================================================= */

function openUpload() {

    const uploadInput =
        document.getElementById("uploadInput");


    if (!uploadInput) {

        alert(
            "Upload input was not found."
        );

        return;

    }


    uploadInput.click();

}


/* =========================================================
   HANDLE PHOTO
   ========================================================= */

function handlePhoto(file) {

    if (!file) {

        return;

    }


    /* -----------------------------------------
       Check file type
       ----------------------------------------- */

    if (
        !file.type ||
        !file.type.startsWith("image/")
    ) {

        alert(
            "Please select an image file."
        );

        return;

    }


    /* -----------------------------------------
       Maximum 5 MB
       ----------------------------------------- */

    if (
        file.size > 5 * 1024 * 1024
    ) {

        alert(
            "Photo must be less than 5 MB."
        );

        return;

    }


    selectedPhoto =
        file;


    /* Reset old AI result */

    geminiAnalysis = {
        problem_type: "Other",
        description: ""
    };

    aiAnalysisCompleted =
        false;

    aiAnalysisRunning =
        false;


    console.log(
        "Photo selected:",
        file.name
    );


    /* Show preview */

    showSelectedPhoto(file);


    /* -----------------------------------------
       Start GPS automatically
       ----------------------------------------- */

    startAutomaticLocation();


    /* -----------------------------------------
       Start AI processing
       ----------------------------------------- */

    startAIProcessing(file);

}
function showSelectedPhoto(file) {

    const preview =
        document.getElementById("previewImage");

    const photoPreview =
        document.getElementById("photoPreview");

    const complaintDetails =
        document.getElementById("complaintDetails");

    if (preview) {

        const imageURL =
            URL.createObjectURL(file);

        preview.src = imageURL;

        preview.style.display = "block";
    }

    if (photoPreview) {

        photoPreview.style.display =
            "block";
    }

    if (complaintDetails) {

        complaintDetails.style.display =
            "flex";
    }

}


/* =========================================================
   SHOW PHOTO
   ========================================================= */

/*function showSelectedPhoto(file) {

    const preview =
        document.getElementById("previewImage");

    const photoPreview =
        document.getElementById("photoPreview");

    const complaintDetails =
        document.getElementById("complaintDetails");


    if (preview) {

        const imageURL =
            URL.createObjectURL(file);


        preview.src =
            imageURL;

    }


    if (photoPreview) {

        photoPreview.style.display =
            "block";

    }


    if (complaintDetails) {

        complaintDetails.style.display =
            "flex";

    }

}

*/
/* =========================================================
   REMOVE PHOTO
   ========================================================= */

function removePhoto() {

    selectedPhoto =
        null;

    selectedLocation =
        null;


    geminiAnalysis = {
        problem_type: "Other",
        description: ""
    };

    aiAnalysisCompleted =
        false;

    aiAnalysisRunning =
        false;


    const preview =
        document.getElementById("previewImage");

    const photoPreview =
        document.getElementById("photoPreview");

    const complaintDetails =
        document.getElementById("complaintDetails");

    const uploadInput =
        document.getElementById("uploadInput");

    const cameraInput =
        document.getElementById("cameraInput");


    if (preview) {

        preview.src =
            "";

    }


    if (photoPreview) {

        photoPreview.style.display =
            "none";

    }


    if (complaintDetails) {

        complaintDetails.style.display =
            "none";

    }


    if (uploadInput) {

        uploadInput.value =
            "";

    }


    if (cameraInput) {

        cameraInput.value =
            "";

    }


    console.log(
        "Photo removed"
    );

}


/* =========================================================
   AI PROCESSING
   ========================================================= */

async function startAIProcessing(file) {

    if (!file) {

        return;

    }


    /* Prevent duplicate AI requests */

    if (aiAnalysisRunning) {

        console.log(
            "AI analysis is already running."
        );

        return;

    }


    aiAnalysisRunning =
        true;

    aiAnalysisCompleted =
        false;


    const problemType =
        document.getElementById("aiProblemType");

    const problemStatus =
        document.getElementById("aiProblemStatus");

    const aiDescription =
        document.getElementById("aiDescription");


    if (problemType) {

        problemType.textContent =
            "Analyzing photo...";

    }


    if (problemStatus) {

        problemStatus.textContent =
            "Gemini AI is analyzing the uploaded image";

    }


    if (aiDescription) {

        aiDescription.textContent =
            "Please wait while Gemini analyzes the problem...";

    }


    try {

        const formData =
            new FormData();


        formData.append(
            "photo",
            file
        );


        const response =
            await fetch(
                "http://localhost:5000/api/ai/analyze-photo",
                {
                    method: "POST",
                    body: formData
                }
            );


        const data =
            await response.json();


        console.log(
            "FULL GEMINI BACKEND RESPONSE:",
            data
        );


        if (
            !response.ok ||
            !data.success
        ) {

            throw new Error(
                data.message ||
                "Gemini analysis failed"
            );

        }


        /*
           Backend response should be:

           {
             success: true,
             analysis: {
               problem_type: "Drainage",
               description: "..."
             }
           }
        */

        const analysis =
            data.analysis || {};


        /* -----------------------------------------
           SAVE AI RESULT
           ----------------------------------------- */

        geminiAnalysis = {

            problem_type:
                analysis.problem_type ||
                "Other",

            description:
                analysis.description ||
                ""

        };


        aiAnalysisCompleted =
            true;


        console.log(
            "Gemini analysis result:",
            geminiAnalysis
        );


        /* -----------------------------------------
           DISPLAY AI PROBLEM TYPE
           ----------------------------------------- */

        if (problemType) {

            problemType.textContent =
                geminiAnalysis.problem_type;

        }


        /* -----------------------------------------
           DISPLAY AI STATUS
           ----------------------------------------- */

        if (problemStatus) {

            problemStatus.textContent =
                "AI analysis completed";

        }


        /* -----------------------------------------
           DISPLAY AI DESCRIPTION
           ----------------------------------------- */

        if (aiDescription) {

            aiDescription.textContent =
                geminiAnalysis.description ||
                "No description was generated.";

        }

    }

    catch (error) {

        console.error(
            "Gemini photo analysis error:",
            error
        );


        /*
           Fallback result

           The complaint can still be submitted,
           but category becomes Other.
        */

        geminiAnalysis = {

            problem_type:
                "Other",

            description:
                ""

        };


        aiAnalysisCompleted =
            true;


        if (problemType) {

            problemType.textContent =
                "Other";

        }


        if (problemStatus) {

            problemStatus.textContent =
                "AI analysis unavailable";

        }


        if (aiDescription) {

            aiDescription.textContent =
                "AI analysis could not be completed. " +
                "You can continue with a manual description.";

        }

    }

    finally {

        aiAnalysisRunning =
            false;

    }

}


/* =========================================================
   GPS LOCATION
   ========================================================= */

function startAutomaticLocation() {

    const locationName =
        document.getElementById("locationName");

    const locationDetails =
        document.getElementById("locationDetails");

    const enterLocationBtn =
        document.getElementById("enterLocationBtn");

    const latitudeInput =
        document.getElementById("latitude");

    const longitudeInput =
        document.getElementById("longitude");


    if (locationName) {

        locationName.textContent =
            "Detecting location...";

    }


    if (locationDetails) {

        locationDetails.textContent =
            "Please allow GPS/location permission.";

    }


    if (!navigator.geolocation) {

        if (locationName) {

            locationName.textContent =
                "GPS not supported";

        }


        if (locationDetails) {

            locationDetails.textContent =
                "Please enter location manually.";

        }


        if (enterLocationBtn) {

            enterLocationBtn.style.display =
                "inline-block";

        }


        return;

    }


    navigator.geolocation.getCurrentPosition(

        async function (position) {

            const latitude =
                position.coords.latitude;

            const longitude =
                position.coords.longitude;

            const accuracy =
                position.coords.accuracy;


            if (accuracy > 1000) {

                if (locationName) {

                    locationName.textContent =
                        "GPS accuracy is too low";

                }


                if (locationDetails) {

                    locationDetails.textContent =
                        "Please enter your location manually.";

                }


                if (enterLocationBtn) {

                    enterLocationBtn.style.display =
                        "inline-block";

                }


                return;

            }


            console.log(
                "GPS latitude:",
                latitude
            );

            console.log(
                "GPS longitude:",
                longitude
            );

            console.log(
                "GPS accuracy:",
                accuracy,
                "meters"
            );


            /* -----------------------------------------
               SAVE GPS LOCATION
               ----------------------------------------- */

            selectedLocation = {

                type:
                    "live",

                latitude:
                    latitude,

                longitude:
                    longitude,

                accuracy:
                    accuracy,

                address:
                    ""

            };


            /* -----------------------------------------
               Hidden inputs
               ----------------------------------------- */

            if (latitudeInput) {

                latitudeInput.value =
                    latitude;

            }


            if (longitudeInput) {

                longitudeInput.value =
                    longitude;

            }


            /* -----------------------------------------
               Display GPS
               ----------------------------------------- */

            if (locationName) {

                locationName.textContent =
                    "GPS Location Detected";

            }


            if (locationDetails) {

                locationDetails.textContent =
                    "GPS location detected automatically";

            }


            if (enterLocationBtn) {

                enterLocationBtn.style.display =
                    "none";

            }


            /* -----------------------------------------
               Reverse geocoding
               ----------------------------------------- */

            try {

                const url =
                    "http://localhost:5000/api/location/reverse" +
                    "?lat=" +
                    encodeURIComponent(latitude) +
                    "&lon=" +
                    encodeURIComponent(longitude);


                const response =
                    await fetch(url);


                if (!response.ok) {

                    throw new Error(
                        "Location lookup failed"
                    );

                }


                const data =
                    await response.json();


                console.log(
                    "Backend location response:",
                    data
                );


                if (
                    data.success &&
                    data.address
                ) {

                    const address =
                        data.address;


                    const village =
                        address.village ||
                        address.town ||
                        address.city ||
                        address.municipality ||
                        "";


                    const district =
                        address.state_district ||
                        address.district ||
                        "";


                    const state =
                        address.state ||
                        "";


                    let readableLocation =
                        "";


                    if (village) {

                        readableLocation =
                            village;

                    }


                    if (
                        district &&
                        district !== village
                    ) {

                        readableLocation +=
                            (
                                readableLocation
                                    ? ", "
                                    : ""
                            ) +
                            district;

                    }


                    if (
                        state &&
                        state !== district
                    ) {

                        readableLocation +=
                            (
                                readableLocation
                                    ? ", "
                                    : ""
                            ) +
                            state;

                    }


                    if (!readableLocation) {

                        readableLocation =
                            data.display_name ||
                            "Location detected";

                    }


                    selectedLocation.address =
                        readableLocation;


                    if (locationName) {

                        locationName.textContent =
                            readableLocation;

                    }


                    if (locationDetails) {

                        locationDetails.textContent =
                            "GPS location detected automatically";

                    }

                }


                console.log(
                    "Address:",
                    data
                );


                if (
                    data &&
                    data.display_name
                ) {

                    selectedLocation.address =
                        data.display_name;


                    if (locationName) {

                        locationName.textContent =
                            data.display_name;

                    }


                    if (locationDetails) {

                        locationDetails.textContent =
                            "GPS: " +
                            latitude.toFixed(6) +
                            ", " +
                            longitude.toFixed(6) +
                            " | Accuracy: " +
                            Math.round(accuracy) +
                            " m";

                    }

                }

            }

            catch (error) {

                console.warn(
                    "Address lookup error:",
                    error
                );

            }

        },


        function (error) {

            console.error(
                "GPS error:",
                error
            );


            selectedLocation =
                null;


            if (locationName) {

                locationName.textContent =
                    "GPS not detected";

            }


            if (locationDetails) {

                if (error.code === 1) {

                    locationDetails.textContent =
                        "Location permission denied. Please allow GPS.";

                }

                else if (error.code === 2) {

                    locationDetails.textContent =
                        "Location unavailable. Please turn on GPS.";

                }

                else if (error.code === 3) {

                    locationDetails.textContent =
                        "Location request timed out. Please try again.";

                }

                else {

                    locationDetails.textContent =
                        "Unable to detect location.";

                }

            }


            if (enterLocationBtn) {

                enterLocationBtn.style.display =
                    "inline-block";

            }

        },


        {

            enableHighAccuracy:
                true,

            timeout:
                30000,

            maximumAge:
                0

        }

    );

}


/* =========================================================
   GET LOCATION
   ========================================================= */

function getLocation() {

    startAutomaticLocation();

}


/* =========================================================
   SHOW MANUAL LOCATION
   ========================================================= */

function showManualLocation() {

    const box =
        document.getElementById("manualLocationBox");


    if (box) {

        box.style.display =
            "block";

    }

}


/* =========================================================
   SAVE MANUAL LOCATION
   ========================================================= */

function saveManualLocation() {

    const area =
        document.getElementById("manualArea");

    const district =
        document.getElementById("manualDistrict");

    const state =
        document.getElementById("manualState");


    const areaValue =
        area
            ? area.value.trim()
            : "";


    const districtValue =
        district
            ? district.value.trim()
            : "";


    const stateValue =
        state
            ? state.value.trim()
            : "";


    if (
        !areaValue ||
        !districtValue ||
        !stateValue
    ) {

        alert(
            "Please enter Area/Village, District and State."
        );

        return;

    }


    const address =
        areaValue +
        ", " +
        districtValue +
        ", " +
        stateValue;


    selectedLocation = {

        type:
            "manual",

        address:
            address

    };


    /* Clear GPS values */

    const latitudeInput =
        document.getElementById("latitude");

    const longitudeInput =
        document.getElementById("longitude");


    if (latitudeInput) {

        latitudeInput.value =
            "";

    }


    if (longitudeInput) {

        longitudeInput.value =
            "";

    }


    /* Save manual location */

    const manualLocationValue =
        document.getElementById(
            "manualLocationValue"
        );


    if (manualLocationValue) {

        manualLocationValue.value =
            address;

    }


    /* Display */

    const locationName =
        document.getElementById("locationName");

    const locationDetails =
        document.getElementById("locationDetails");


    if (locationName) {

        locationName.textContent =
            address;

    }


    if (locationDetails) {

        locationDetails.textContent =
            "Location entered manually";

    }


    /* Hide manual form */

    const box =
        document.getElementById(
            "manualLocationBox"
        );


    if (box) {

        box.style.display =
            "none";

    }


    console.log(
        "Manual location:",
        selectedLocation
    );

}


/* =========================================================
   DESCRIPTION
   ========================================================= */

function getDescription() {

    const description =
        document.getElementById("description");


    if (!description) {

        return "";

    }


    return description.value.trim();

}


/* =========================================================
   CITIZEN TOKEN
   ========================================================= */

async function getCitizenTokenForComplaint() {

    let token =
        null;


    try {

        token =
            localStorage.getItem(
                "citizen_token"
            );

    }

    catch (error) {

        console.warn(
            "LocalStorage unavailable"
        );

    }


    /* Existing token */

    if (token) {

        return token;

    }


    /* Create new anonymous citizen */

    try {

        const response =
            await fetch(
                "http://localhost:5000/api/citizens/get-or-create",
                {

                    method:
                        "POST",

                    headers: {

                        "Content-Type":
                            "application/json"

                    },

                    body:
                        JSON.stringify({})

                }

            );


        const data =
            await response.json();


        console.log(
            "Citizen API response:",
            data
        );


        if (
            !response.ok ||
            !data.success
        ) {

            throw new Error(
                data.message ||
                "Unable to create citizen"
            );

        }


        if (
            !data.citizen_token
        ) {

            throw new Error(
                "Citizen token was not returned."
            );

        }


        try {

            localStorage.setItem(
                "citizen_token",
                data.citizen_token
            );

        }

        catch (error) {

            console.warn(
                "Unable to save citizen token"
            );

        }


        return data.citizen_token;

    }

    catch (error) {

        console.error(
            "Citizen token error:",
            error
        );


        return null;

    }

}


/* =========================================================
   SUBMIT COMPLAINT
   ========================================================= */

async function submitComplaint(event) {

    /*
       Prevent page refresh when the button
       is inside a form.
    */

    if (event) {

        event.preventDefault();

    }


    console.log(
        "Starting complaint submission..."
    );


    /* -----------------------------------------
       PHOTO CHECK
       ----------------------------------------- */

    if (!selectedPhoto) {

        alert(
            "Please take or upload a photo first."
        );

        return;

    }


    /* -----------------------------------------
       LOCATION CHECK
       ----------------------------------------- */

    if (!selectedLocation) {

        alert(
            "Please wait for GPS detection or enter your location manually."
        );

        return;

    }


    /* -----------------------------------------
       AI CHECK
       ----------------------------------------- */

    if (aiAnalysisRunning) {

        alert(
            "Please wait until Gemini finishes analyzing the photo."
        );

        return;

    }


    /* -----------------------------------------
       CITIZEN TOKEN
       ----------------------------------------- */

    const citizenToken =
        await getCitizenTokenForComplaint();


    if (!citizenToken) {

        alert(
            "Unable to create citizen session. Please try again."
        );

        return;

    }


    /* -----------------------------------------
       DESCRIPTION
       ----------------------------------------- */

    const manualDescription =
        getDescription();


    /*
       Use AI-generated description.

       If the citizen also entered a description,
       append it below the AI description.
    */

    let finalDescription =
        "";


    if (
        geminiAnalysis.description &&
        geminiAnalysis.description.trim()
    ) {

        finalDescription =
            geminiAnalysis.description.trim();

    }


    if (
        manualDescription &&
        manualDescription.trim()
    ) {

        if (finalDescription) {

            finalDescription +=
                "\n\n";

        }


        finalDescription +=
            "Citizen description: " +
            manualDescription.trim();

    }


    if (!finalDescription) {

        finalDescription =
            "No description provided.";

    }


    /* -----------------------------------------
       FORM DATA
       ----------------------------------------- */

    const formData =
        new FormData();


    formData.append(
        "photo",
        selectedPhoto
    );


    formData.append(
        "citizen_token",
        citizenToken
    );


    /*
       IMPORTANT:

       Send Gemini's detected problem type
       instead of AI_PENDING.
    */

    formData.append(
        "category",
        geminiAnalysis.problem_type ||
        "Other"
    );


    formData.append(
        "description",
        finalDescription
    );


    /* -----------------------------------------
       LIVE GPS
       ----------------------------------------- */

    if (
        selectedLocation.type === "live"
    ) {

        formData.append(
            "latitude",
            String(
                selectedLocation.latitude
            )
        );


        formData.append(
            "longitude",
            String(
                selectedLocation.longitude
            )
        );


        if (
            selectedLocation.address
        ) {

            formData.append(
                "location_address",
                selectedLocation.address
            );

        }

    }


    /* -----------------------------------------
       MANUAL LOCATION
       ----------------------------------------- */

    if (
        selectedLocation.type === "manual"
    ) {

        formData.append(
            "manual_location",
            selectedLocation.address
        );

    }


    /* -----------------------------------------
       SUBMIT BUTTON
       ----------------------------------------- */

    const submitButton =
        document.getElementById(
            "submitComplaintBtn"
        );


    if (submitButton) {

        submitButton.disabled =
            true;

        submitButton.innerHTML =
            '<i class="fa-solid fa-spinner fa-spin"></i> Submitting...';

    }


    /* -----------------------------------------
       SEND TO BACKEND
       ----------------------------------------- */

    try {

        const response =
            await fetch(
                "http://localhost:5000/api/complaints/submit",
                {

                    method:
                        "POST",

                    body:
                        formData

                }

            );


        let data =
            {};


        try {

            data =
                await response.json();

        }

        catch (error) {

            console.warn(
                "Backend did not return JSON"
            );

        }


        console.log(
            "Complaint response:",
            data
        );


        /* -----------------------------------------
           SUCCESS
           ----------------------------------------- */

        if (
            response.ok &&
            data.success
        ) {

            let complaintId =
                null;


            if (
                data.complaint &&
                data.complaint.complaint_id
            ) {

                complaintId =
                    data.complaint.complaint_id;

            }


            if (
                data.complaint_id
            ) {

                complaintId =
                    data.complaint_id;

            }


            if (complaintId) {

                localStorage.setItem(
                    "last_complaint_id",
                    complaintId
                );

            }


            alert(
                "Complaint submitted successfully!"
            );


            window.location.href =
                "citcomplaint.html";


            return;

        }


        /* -----------------------------------------
           BACKEND ERROR
           ----------------------------------------- */

        alert(
            data.message ||
            "Failed to submit complaint."
        );

    }

    catch (error) {

        console.error(
            "Submission error:",
            error
        );


        alert(
            "Unable to connect to RaiseIt server.\n\n" +
            "Please make sure your Node.js backend is running on port 5000."
        );

    }

    finally {

        if (submitButton) {

            submitButton.disabled =
                false;

            submitButton.innerHTML =
                '<i class="fa-solid fa-paper-plane"></i> Raise Complaint';

        }

    }

}


/* =========================================================
   MAKE FUNCTIONS AVAILABLE TO HTML onclick=""
   ========================================================= */

window.openCamera =
    openCamera;

window.takeCameraPhoto =
    takeCameraPhoto;

window.closeCamera =
    closeCamera;

window.openUpload =
    openUpload;

/*window.handlePhoto =
    handlePhoto;

window.showSelectedPhoto =
    showSelectedPhoto;
*/
window.removePhoto =
    removePhoto;

window.startAutomaticLocation =
    startAutomaticLocation;

window.getLocation =
    getLocation;

window.showManualLocation =
    showManualLocation;

window.saveManualLocation =
    saveManualLocation;

window.submitComplaint =
    submitComplaint;