/* =========================================================
   RAISE IT - COMPLAINT JAVASCRIPT
   Camera + Upload + GPS + Gemini AI + Complaint Submit
   ========================================================= */


/* =========================================================
   BACKEND
========================================================= */

const RAISE_IT_API_URL = "http://localhost:5000";


/* =========================================================
   GLOBAL VARIABLES
========================================================= */

let cameraStream = null;
let selectedPhoto = null;
let selectedLocation = null;

let aiProblemType = null;
let aiDescription = null;
let aiProcessing = false;


/* =========================================================
   PAGE LOAD
========================================================= */

document.addEventListener("DOMContentLoaded", function () {

    console.log("====================================");
    console.log("RaiseIt complaint page loaded");
    console.log("====================================");


    /* =====================================================
       GET ELEMENTS
    ===================================================== */

    const cameraButton =
        document.getElementById("cameraButton");

    const uploadButton =
        document.getElementById("uploadButton");

    const captureButton =
        document.getElementById("captureButton");

    const cancelCameraButton =
        document.getElementById("cancelCameraButton");

    const removePhotoButton =
        document.getElementById("removePhotoButton");

    const enterLocationButton =
        document.getElementById("enterLocationBtn");

    const saveManualLocationButton =
        document.getElementById("saveManualLocationBtn");

    const cancelManualLocationButton =
        document.getElementById("cancelManualLocationBtn");

    const submitComplaintButton =
        document.getElementById("submitComplaintBtn");

    const uploadInput =
        document.getElementById("uploadInput");

    const cameraInput =
        document.getElementById("cameraInput");


    /* =====================================================
       CAMERA BUTTON
    ===================================================== */

    if (cameraButton) {

        cameraButton.addEventListener("click", function (event) {

            event.preventDefault();
            event.stopImmediatePropagation();

            console.log("Camera button clicked.");

            openCamera();

        }, false);

    }


    /* =====================================================
       UPLOAD BUTTON
    ===================================================== */

    if (uploadButton) {

        uploadButton.addEventListener("click", function (event) {

            event.preventDefault();
            event.stopImmediatePropagation();

            console.log("Upload button clicked.");

            openUpload();

        }, false);

    }


    /* =====================================================
       CAMERA CAPTURE
    ===================================================== */

    if (captureButton) {

        captureButton.addEventListener("click", function (event) {

            event.preventDefault();
            event.stopImmediatePropagation();

            takeCameraPhoto();

        }, false);

    }


    /* =====================================================
       CAMERA CANCEL
    ===================================================== */

    if (cancelCameraButton) {

        cancelCameraButton.addEventListener("click", function (event) {

            event.preventDefault();
            event.stopImmediatePropagation();

            closeCamera();

        }, false);

    }


    /* =====================================================
       REMOVE PHOTO
    ===================================================== */

    if (removePhotoButton) {

        removePhotoButton.addEventListener("click", function (event) {

            event.preventDefault();
            event.stopImmediatePropagation();

            removePhoto();

        }, false);

    }


    /* =====================================================
       MANUAL LOCATION
    ===================================================== */

    if (enterLocationButton) {

        enterLocationButton.addEventListener("click", function (event) {

            event.preventDefault();
            event.stopImmediatePropagation();

            showManualLocation();

        }, false);

    }


    /* =====================================================
       SAVE MANUAL LOCATION
    ===================================================== */

    if (saveManualLocationButton) {

        saveManualLocationButton.addEventListener("click", function (event) {

            event.preventDefault();
            event.stopImmediatePropagation();

            saveManualLocation();

        }, false);

    }


    /* =====================================================
       CANCEL MANUAL LOCATION
    ===================================================== */

    if (cancelManualLocationButton) {

        cancelManualLocationButton.addEventListener("click", function (event) {

            event.preventDefault();
            event.stopImmediatePropagation();

            closeManualLocation();

        }, false);

    }


    /* =====================================================
       SUBMIT
    ===================================================== */

    if (submitComplaintButton) {

        submitComplaintButton.addEventListener("click", function (event) {

            event.preventDefault();
            event.stopImmediatePropagation();

            submitComplaint();

        }, false);

    }


    /* =====================================================
       UPLOAD INPUT
    ===================================================== */

    if (uploadInput) {

        uploadInput.addEventListener("change", function (event) {

            console.log("====================================");
            console.log("UPLOAD CHANGE EVENT");
            console.log("====================================");

            event.preventDefault();
            event.stopImmediatePropagation();

            const input = event.target;

            if (
                !input.files ||
                input.files.length === 0
            ) {

                console.log("No file selected.");

                return;

            }


            const file =
                input.files[0];


            console.log(
                "Selected file:",
                file.name
            );

            console.log(
                "File size:",
                file.size
            );

            console.log(
                "File type:",
                file.type
            );


            handlePhoto(file);

        }, false);

    }


    /* =====================================================
       CAMERA INPUT
       Fallback for devices where native camera is needed
    ===================================================== */

    if (cameraInput) {

        cameraInput.addEventListener("change", function (event) {

            console.log("Camera input changed.");

            event.preventDefault();
            event.stopImmediatePropagation();

            const input = event.target;

            if (
                !input.files ||
                input.files.length === 0
            ) {

                return;

            }


            const file =
                input.files[0];


            console.log(
                "Camera input file:",
                file.name
            );


            handlePhoto(file);

        }, false);

    }


    console.log(
        "RaiseIt complaint JavaScript initialized."
    );

});


/* =========================================================
   OPEN CAMERA
========================================================= */

async function openCamera() {

    console.log("====================================");
    console.log("OPENING CAMERA");
    console.log("====================================");


    const cameraBox =
        document.getElementById("cameraBox");

    const cameraVideo =
        document.getElementById("cameraVideo");


    if (!cameraBox || !cameraVideo) {

        console.error(
            "Camera elements are missing."
        );

        alert(
            "Camera section is not available."
        );

        return;

    }


    /* =====================================================
       CLOSE OLD CAMERA
    ===================================================== */

    closeCamera();


    /* =====================================================
       CHECK CAMERA API
    ===================================================== */

    if (
        !navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia
    ) {

        console.error(
            "getUserMedia is not supported."
        );

        alert(
            "Camera is not supported by this browser."
        );

        return;

    }


    try {

        /* =================================================
           CHECK AVAILABLE DEVICES
        ================================================= */

        console.log(
            "Checking camera devices..."
        );


        const devices =
            await navigator.mediaDevices.enumerateDevices();


        const cameras =
            devices.filter(function (device) {

                return device.kind === "videoinput";

            });


        console.log(
            "Camera devices found:",
            cameras.length
        );


        console.log(
            "Camera devices:",
            cameras
        );


        /* =================================================
           NO CAMERA
        ================================================= */

        if (cameras.length === 0) {

            console.error(
                "Browser reports ZERO camera devices."
            );


            alert(
                "No camera is currently detected by the browser.\n\n" +
                "Please check your camera and browser permissions."
            );


            return;

        }


        /* =================================================
           REQUEST CAMERA
        ================================================= */

        console.log(
            "Requesting camera permission..."
        );


        cameraStream =
            await navigator.mediaDevices.getUserMedia({

                video: {
                    deviceId: {
                        exact:
                            cameras[0].deviceId
                    }
                },

                audio: false

            });


        console.log(
            "Camera permission granted."
        );


        /* =================================================
           CONNECT STREAM TO VIDEO
        ================================================= */

        cameraVideo.srcObject =
            cameraStream;


        cameraVideo.autoplay =
            true;

        cameraVideo.playsInline =
            true;


        /* =================================================
           SHOW CAMERA
        ================================================= */

        cameraBox.style.display =
            "block";


        /* =================================================
           PLAY VIDEO
        ================================================= */

        try {

            await cameraVideo.play();

        }

        catch (playError) {

            console.warn(
                "Video play warning:",
                playError
            );

        }


        console.log(
            "Camera opened successfully."
        );

    }

    catch (error) {

        console.error(
            "===================================="
        );

        console.error(
            "CAMERA ERROR"
        );

        console.error(
            "Error name:",
            error.name
        );

        console.error(
            "Error message:",
            error.message
        );

        console.error(
            error
        );

        console.error(
            "===================================="
        );


        /* =================================================
           STOP PARTIAL STREAM
        ================================================= */

        if (cameraStream) {

            cameraStream
                .getTracks()
                .forEach(function (track) {

                    track.stop();

                });

            cameraStream =
                null;

        }


        cameraVideo.srcObject =
            null;


        cameraBox.style.display =
            "none";


        /* =================================================
           CAMERA NOT FOUND
        ================================================= */

        if (
            error.name === "NotFoundError" ||
            error.name === "DevicesNotFoundError"
        ) {

            alert(
                "The browser cannot find a usable camera.\n\n" +
                "Please check your camera connection and browser permissions."
            );

            return;

        }


        /* =================================================
           PERMISSION DENIED
        ================================================= */

        if (
            error.name === "NotAllowedError" ||
            error.name === "PermissionDeniedError"
        ) {

            alert(
                "Camera permission was denied.\n\n" +
                "Please allow camera permission in the browser."
            );

            return;

        }


        /* =================================================
           CAMERA BUSY
        ================================================= */

        if (
            error.name === "NotReadableError"
        ) {

            alert(
                "The camera is already being used by another application.\n\n" +
                "Close other applications using the camera and try again."
            );

            return;

        }


        /* =================================================
           SECURITY ERROR
        ================================================= */

        if (
            error.name === "SecurityError"
        ) {

            alert(
                "The browser blocked camera access.\n\n" +
                "Please use localhost or HTTPS and allow camera permission."
            );

            return;

        }


        /* =================================================
           OTHER ERROR
        ================================================= */

        alert(
            "Unable to open the camera.\n\n" +
            error.message
        );

    }

}


/* =========================================================
   TAKE CAMERA PHOTO
========================================================= */

function takeCameraPhoto() {

    console.log(
        "Capturing camera photo..."
    );


    const video =
        document.getElementById(
            "cameraVideo"
        );

    const canvas =
        document.getElementById(
            "cameraCanvas"
        );


    if (!video || !canvas) {

        alert(
            "Camera elements are missing."
        );

        return;

    }


    /* =====================================================
       CAMERA READY CHECK
    ===================================================== */

    if (
        !video.videoWidth ||
        !video.videoHeight
    ) {

        alert(
            "Camera is not ready yet.\n\n" +
            "Please wait a moment and try again."
        );

        return;

    }


    /* =====================================================
       CANVAS SIZE
    ===================================================== */

    canvas.width =
        video.videoWidth;

    canvas.height =
        video.videoHeight;


    const context =
        canvas.getContext("2d");


    if (!context) {

        alert(
            "Unable to capture photo."
        );

        return;

    }


    /* =====================================================
       DRAW VIDEO FRAME
    ===================================================== */

    context.drawImage(
        video,
        0,
        0,
        canvas.width,
        canvas.height
    );


    /* =====================================================
       CONVERT TO IMAGE
    ===================================================== */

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
                        type:
                            "image/jpeg"
                    }
                );


            console.log(
                "Camera photo created:",
                file.name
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

    console.log(
        "Closing camera..."
    );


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
        document.getElementById(
            "cameraVideo"
        );


    if (video) {

        video.pause();

        video.srcObject =
            null;

    }


    const cameraBox =
        document.getElementById(
            "cameraBox"
        );


    if (cameraBox) {

        cameraBox.style.display =
            "none";

    }

}


/* =========================================================
   OPEN UPLOAD
========================================================= */

function openUpload() {

    console.log("====================================");
    console.log("Opening photo upload...");
    console.log("====================================");


    const uploadInput =
        document.getElementById(
            "uploadInput"
        );


    if (!uploadInput) {

        console.error(
            "uploadInput was not found."
        );

        alert(
            "Upload input was not found."
        );

        return;

    }


    /*
     * Clear previous selection.
     *
     * This allows the same image to be selected again.
     */

    uploadInput.value =
        "";


    /*
     * IMPORTANT:
     *
     * Do NOT submit a form.
     * Do NOT use cameraInput.
     */

    try {

        uploadInput.click();

    }

    catch (error) {

        console.error(
            "Unable to open file picker:",
            error
        );

        alert(
            "Unable to open photo picker."
        );

    }

}


/* =========================================================
   HANDLE PHOTO
========================================================= */

function handlePhoto(file) {

    if (!file) {

        return;

    }


    console.log("====================================");

    console.log(
        "Photo selected:",
        file.name
    );

    console.log(
        "Photo size:",
        file.size
    );

    console.log(
        "Photo type:",
        file.type
    );

    console.log("====================================");


    /* =====================================================
       IMAGE CHECK
    ===================================================== */

    if (
        !file.type ||
        !file.type.startsWith("image/")
    ) {

        alert(
            "Please select an image file."
        );

        return;

    }


    /* =====================================================
       SIZE CHECK
    ===================================================== */

    if (
        file.size >
        5 * 1024 * 1024
    ) {

        alert(
            "Photo must be less than 5 MB."
        );

        return;

    }


    /* =====================================================
       SAVE PHOTO
    ===================================================== */

    selectedPhoto =
        file;


    /* =====================================================
       RESET AI
    ===================================================== */

    aiProblemType =
        null;

    aiDescription =
        null;

    aiProcessing =
        true;


    /* =====================================================
       SHOW PHOTO
    ===================================================== */

    showSelectedPhoto(file);


    /* =====================================================
       START GPS
    ===================================================== */

    startAutomaticLocation();


    /* =====================================================
       START GEMINI
    ===================================================== */

    startAIProcessing(file);

}


/* =========================================================
   SHOW SELECTED PHOTO
========================================================= */

function showSelectedPhoto(file) {

    const preview =
        document.getElementById(
            "previewImage"
        );

    const photoPreview =
        document.getElementById(
            "photoPreview"
        );

    const complaintDetails =
        document.getElementById(
            "complaintDetails"
        );


    if (preview) {

        if (
            preview.dataset.objectUrl
        ) {

            URL.revokeObjectURL(
                preview.dataset.objectUrl
            );

        }


        const imageURL =
            URL.createObjectURL(file);


        preview.src =
            imageURL;


        preview.dataset.objectUrl =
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


/* =========================================================
   REMOVE PHOTO
========================================================= */

function removePhoto() {

    console.log(
        "Removing photo..."
    );


    selectedPhoto =
        null;

    selectedLocation =
        null;

    aiProblemType =
        null;

    aiDescription =
        null;

    aiProcessing =
        false;


    const preview =
        document.getElementById(
            "previewImage"
        );

    const photoPreview =
        document.getElementById(
            "photoPreview"
        );

    const complaintDetails =
        document.getElementById(
            "complaintDetails"
        );

    const uploadInput =
        document.getElementById(
            "uploadInput"
        );

    const cameraInput =
        document.getElementById(
            "cameraInput"
        );


    if (preview) {

        if (
            preview.dataset.objectUrl
        ) {

            URL.revokeObjectURL(
                preview.dataset.objectUrl
            );

            preview.dataset.objectUrl =
                "";

        }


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


    closeCamera();

}


/* =========================================================
   GEMINI AI
========================================================= */

async function startAIProcessing(file) {

    console.log("====================================");
    console.log("Sending photo to Gemini...");
    console.log("File:", file.name);
    console.log("====================================");


    const problemType =
        document.getElementById(
            "aiProblemType"
        );

    const problemStatus =
        document.getElementById(
            "aiProblemStatus"
        );

    const descriptionElement =
        document.getElementById(
            "aiDescription"
        );


    if (problemType) {

        problemType.textContent =
            "Analyzing...";

    }


    if (problemStatus) {

        problemStatus.textContent =
            "Gemini AI is analyzing the photo";

    }


    if (descriptionElement) {

        descriptionElement.textContent =
            "Please wait while AI identifies the problem.";

    }


    const formData =
        new FormData();


    formData.append(
        "photo",
        file
    );


    try {

        const response =
            await fetch(
                RAISE_IT_API_URL +
                "/api/complaints/analyze",
                {
                    method:
                        "POST",

                    body:
                        formData
                }
            );


        console.log(
            "Gemini endpoint status:",
            response.status
        );


        const text =
            await response.text();


        console.log(
            "Gemini raw response:",
            text
        );


        let data;


        try {

            data =
                JSON.parse(text);

        }

        catch (error) {

            throw new Error(
                "Backend returned invalid JSON."
            );

        }


        if (
            !response.ok ||
            !data.success
        ) {

            throw new Error(
                data.message ||
                data.error ||
                "Gemini analysis failed."
            );

        }


        aiProblemType =
            data.problem_type ||
            "Other";


        aiDescription =
            data.description ||
            "Problem detected from uploaded photo.";


        console.log(
            "AI Problem Type:",
            aiProblemType
        );


        console.log(
            "AI Description:",
            aiDescription
        );


        if (problemType) {

            problemType.textContent =
                aiProblemType;

        }


        if (problemStatus) {

            problemStatus.textContent =
                "AI detection completed";

        }


        if (descriptionElement) {

            descriptionElement.textContent =
                aiDescription;

        }


        aiProcessing =
            false;


        console.log(
            "Gemini AI analysis completed successfully."
        );

    }

    catch (error) {

        console.error(
            "===================================="
        );

        console.error(
            "AI PROCESSING ERROR"
        );

        console.error(
            error
        );

        console.error(
            "===================================="
        );


        aiProblemType =
            null;

        aiDescription =
            null;

        aiProcessing =
            false;


        if (problemType) {

            problemType.textContent =
                "Unable to detect";

        }


        if (problemStatus) {

            problemStatus.textContent =
                "AI detection failed";

        }


        if (descriptionElement) {

            descriptionElement.textContent =
                "Unable to analyze this photo.";

        }


        alert(
            "AI could not analyze this photo.\n\n" +
            error.message
        );

    }

}


/* =========================================================
   GPS
========================================================= */

function startAutomaticLocation() {

    console.log(
        "Starting GPS..."
    );


    const locationName =
        document.getElementById(
            "locationName"
        );

    const locationDetails =
        document.getElementById(
            "locationDetails"
        );

    const enterLocationButton =
        document.getElementById(
            "enterLocationBtn"
        );

    const latitudeInput =
        document.getElementById(
            "latitude"
        );

    const longitudeInput =
        document.getElementById(
            "longitude"
        );


    if (locationName) {

        locationName.textContent =
            "Detecting location...";

    }


    if (locationDetails) {

        locationDetails.textContent =
            "Please allow GPS/location permission.";

    }


    if (!navigator.geolocation) {

        console.warn(
            "Geolocation is not supported."
        );


        showManualLocationButton();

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


            if (accuracy > 1000) {

                console.warn(
                    "GPS accuracy too low:",
                    accuracy
                );


                selectedLocation =
                    null;


                if (locationName) {

                    locationName.textContent =
                        "GPS accuracy is too low";

                }


                if (locationDetails) {

                    locationDetails.textContent =
                        "Please enter your location manually.";

                }


                showManualLocationButton();

                return;

            }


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


            if (latitudeInput) {

                latitudeInput.value =
                    latitude;

            }


            if (longitudeInput) {

                longitudeInput.value =
                    longitude;

            }


            if (locationName) {

                locationName.textContent =
                    "GPS Location Detected";

            }


            if (locationDetails) {

                locationDetails.textContent =
                    "GPS location detected automatically";

            }


            if (enterLocationButton) {

                enterLocationButton.style.display =
                    "none";

            }


            /* =================================================
               REVERSE LOCATION
            ================================================= */

            try {

                const url =
                    RAISE_IT_API_URL +
                    "/api/location/reverse" +
                    "?lat=" +
                    encodeURIComponent(latitude) +
                    "&lon=" +
                    encodeURIComponent(longitude);


                const response =
                    await fetch(url);


                if (!response.ok) {

                    throw new Error(
                        "Location lookup failed."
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


                    if (
                        !readableLocation
                    ) {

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
                        "Location permission denied.";

                }

                else if (error.code === 2) {

                    locationDetails.textContent =
                        "Location unavailable.";

                }

                else if (error.code === 3) {

                    locationDetails.textContent =
                        "Location request timed out.";

                }

                else {

                    locationDetails.textContent =
                        "Unable to detect location.";

                }

            }


            showManualLocationButton();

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
   SHOW MANUAL LOCATION BUTTON
========================================================= */

function showManualLocationButton() {

    const button =
        document.getElementById(
            "enterLocationBtn"
        );


    if (button) {

        button.style.display =
            "inline-block";

    }

}


/* =========================================================
   SHOW MANUAL LOCATION
========================================================= */

function showManualLocation() {

    const box =
        document.getElementById(
            "manualLocationBox"
        );


    if (box) {

        box.style.display =
            "block";

    }

}


/* =========================================================
   CLOSE MANUAL LOCATION
========================================================= */

function closeManualLocation() {

    const box =
        document.getElementById(
            "manualLocationBox"
        );


    if (box) {

        box.style.display =
            "none";

    }

}


/* =========================================================
   SAVE MANUAL LOCATION
========================================================= */

function saveManualLocation() {

    const area =
        document.getElementById(
            "manualArea"
        );

    const district =
        document.getElementById(
            "manualDistrict"
        );

    const state =
        document.getElementById(
            "manualState"
        );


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


    const latitudeInput =
        document.getElementById(
            "latitude"
        );

    const longitudeInput =
        document.getElementById(
            "longitude"
        );


    if (latitudeInput) {

        latitudeInput.value =
            "";

    }


    if (longitudeInput) {

        longitudeInput.value =
            "";

    }


    const manualLocationInput =
        document.getElementById(
            "manualLocation"
        );


    if (manualLocationInput) {

        manualLocationInput.value =
            address;

    }


    const locationName =
        document.getElementById(
            "locationName"
        );

    const locationDetails =
        document.getElementById(
            "locationDetails"
        );


    if (locationName) {

        locationName.textContent =
            address;

    }


    if (locationDetails) {

        locationDetails.textContent =
            "Location entered manually";

    }


    const enterLocationButton =
        document.getElementById(
            "enterLocationBtn"
        );


    if (enterLocationButton) {

        enterLocationButton.style.display =
            "none";

    }


    closeManualLocation();


    console.log(
        "Manual location saved:",
        selectedLocation
    );

}


/* =========================================================
   DESCRIPTION
========================================================= */

function getDescription() {

    const description =
        document.getElementById(
            "optionalDescription"
        );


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
            "LocalStorage unavailable."
        );

    }


    if (token) {

        console.log(
            "Existing citizen token found."
        );

        return token;

    }


    try {

        console.log(
            "Creating anonymous citizen..."
        );


        const response =
            await fetch(
                RAISE_IT_API_URL +
                "/api/citizens/get-or-create",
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


        const text =
            await response.text();


        console.log(
            "Citizen raw response:",
            text
        );


        let data;


        try {

            data =
                JSON.parse(text);

        }

        catch (error) {

            throw new Error(
                "Citizen API returned invalid JSON."
            );

        }


        if (
            !response.ok ||
            !data.success
        ) {

            throw new Error(
                data.message ||
                data.error ||
                "Unable to create citizen."
            );

        }


        if (!data.citizen_token) {

            throw new Error(
                "Citizen token was not returned by backend."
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
                "Unable to save citizen token."
            );

        }


        console.log(
            "Citizen token created successfully."
        );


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

async function submitComplaint() {

    console.log(
        "===================================="
    );

    console.log(
        "Starting complaint submission..."
    );

    console.log(
        "===================================="
    );


    if (!selectedPhoto) {

        alert(
            "Please take or upload a photo first."
        );

        return;

    }


    if (aiProcessing) {

        alert(
            "Please wait for Gemini AI to finish analyzing the photo."
        );

        return;

    }


    if (!aiProblemType) {

        alert(
            "Gemini could not detect the problem.\n\n" +
            "Please upload the photo again."
        );

        return;

    }


    if (!selectedLocation) {

        alert(
            "Please allow GPS or enter your location manually."
        );

        showManualLocationButton();

        return;

    }


    const citizenToken =
        await getCitizenTokenForComplaint();


    if (!citizenToken) {

        alert(
            "Unable to create citizen session.\n\n" +
            "Please try again."
        );

        return;

    }


    const extraDescription =
        getDescription();


    let finalDescription =
        aiDescription ||
        "Problem detected from uploaded photo.";


    if (extraDescription) {

        finalDescription +=
            " " +
            extraDescription;

    }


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


    formData.append(
        "category",
        aiProblemType
    );


    formData.append(
        "description",
        finalDescription
    );


    if (
        selectedLocation.type ===
        "live"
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


    if (
        selectedLocation.type ===
        "manual"
    ) {

        formData.append(
            "manual_location",
            selectedLocation.address
        );

    }


    console.log(
        "Submitting category:",
        aiProblemType
    );


    console.log(
        "Submitting description:",
        finalDescription
    );


    console.log(
        "Submitting location:",
        selectedLocation
    );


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


    try {

        const response =
            await fetch(
                RAISE_IT_API_URL +
                "/api/complaints/submit",
                {

                    method:
                        "POST",

                    body:
                        formData
                }
            );


        console.log(
            "Submit endpoint status:",
            response.status
        );


        const text =
            await response.text();


        console.log(
            "Submit raw response:",
            text
        );


        let data;


        try {

            data =
                JSON.parse(text);

        }

        catch (error) {

            throw new Error(
                "Backend returned invalid JSON."
            );

        }


        console.log(
            "Complaint response:",
            data
        );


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

                try {

                    localStorage.setItem(
                        "last_complaint_id",
                        complaintId
                    );

                }

                catch (error) {

                    console.warn(
                        "Unable to save complaint ID."
                    );

                }

            }


            showComplaintMessage(
                "Complaint submitted successfully!",
                true
            );


            alert(
                "Complaint submitted successfully!"
            );


            window.location.href =
                "citcomplaint.html";


            return;

        }


        const errorMessage =
            data.message ||
            data.error ||
            "Failed to submit complaint.";


        showComplaintMessage(
            errorMessage,
            false
        );


        alert(
            errorMessage
        );

    }

    catch (error) {

        console.error(
            "===================================="
        );

        console.error(
            "SUBMISSION ERROR"
        );

        console.error(
            error
        );

        console.error(
            "===================================="
        );


        showComplaintMessage(
            "Unable to connect to RaiseIt server.",
            false
        );


        alert(
            "Unable to connect to RaiseIt server.\n\n" +
            error.message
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
   SHOW COMPLAINT MESSAGE
========================================================= */

function showComplaintMessage(
    message,
    success
) {

    const element =
        document.getElementById(
            "complaintMessage"
        );


    if (!element) {

        return;

    }


    element.textContent =
        message;


    element.style.display =
        "block";


    if (success) {

        element.classList.add(
            "success"
        );

        element.classList.remove(
            "error"
        );

    }

    else {

        element.classList.add(
            "error"
        );

        element.classList.remove(
            "success"
        );

    }

}


/* =========================================================
   GLOBAL FUNCTIONS
========================================================= */

window.openCamera =
    openCamera;

window.takeCameraPhoto =
    takeCameraPhoto;

window.closeCamera =
    closeCamera;

window.openUpload =
    openUpload;

window.handlePhoto =
    handlePhoto;

window.showSelectedPhoto =
    showSelectedPhoto;

window.removePhoto =
    removePhoto;

window.startAutomaticLocation =
    startAutomaticLocation;

window.getLocation =
    startAutomaticLocation;

window.showManualLocation =
    showManualLocation;

window.saveManualLocation =
    saveManualLocation;

window.submitComplaint =
    submitComplaint;


/* =========================================================
   FINAL LOG
========================================================= */

console.log(
    "RaiseIt complaint JavaScript loaded successfully."
);