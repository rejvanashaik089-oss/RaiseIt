/* =====================================================
   RAISE COMPLAINT JAVASCRIPT
===================================================== */

let selectedPhoto = null;
let selectedLocation = null;


/* =====================================================
   CAMERA
===================================================== */

let cameraStream = null;

async function openCamera() {

    const cameraBox =
        document.getElementById("cameraBox");

    const video =
        document.getElementById("cameraVideo");

    if (!navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia) {

        alert("Camera is not supported by this browser.");
        return;
    }

    try {

        cameraStream =
            await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: "user"
                },
                audio: false
            });

        video.srcObject = cameraStream;

        cameraBox.style.display = "block";

    } catch (error) {

        console.error("Camera error:", error);

        alert(
            "Camera could not be opened. Please allow camera permission."
        );
    }
}
function takeCameraPhoto() {

    const video =
        document.getElementById("cameraVideo");

    const canvas =
        document.getElementById("cameraCanvas");

    const preview =
        document.getElementById("photoPreview");

    const image =
        document.getElementById("previewImage");


    if (!video.videoWidth) {

        alert("Camera is not ready.");
        return;

    }


    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;


    const context =
        canvas.getContext("2d");


    context.drawImage(
        video,
        0,
        0,
        canvas.width,
        canvas.height
    );


    canvas.toBlob(function(blob) {

        if (!blob) {

            alert("Could not capture photo.");
            return;

        }


        selectedPhoto =
            new File(
                [blob],
                "camera-photo.jpg",
                {
                    type: "image/jpeg"
                }
            );


        image.src =
            URL.createObjectURL(selectedPhoto);


        preview.classList.add("show");


        closeCamera();

    }, "image/jpeg", 0.9);
}
function closeCamera() {

    if (cameraStream) {

        cameraStream
            .getTracks()
            .forEach(function(track) {

                track.stop();

            });

        cameraStream = null;
    }


    const cameraBox =
        document.getElementById("cameraBox");


    if (cameraBox) {

        cameraBox.style.display = "none";

    }
}

/* =====================================================
   UPLOAD PHOTO
===================================================== */

function openUpload() {

    const uploadInput =
        document.getElementById("uploadInput");

    if (uploadInput) {
        uploadInput.click();
    }
}


/* =====================================================
   PHOTO INPUTS
===================================================== */

document.addEventListener("DOMContentLoaded", function () {

    const cameraInput =
        document.getElementById("cameraInput");

    const uploadInput =
        document.getElementById("uploadInput");


    if (cameraInput) {

        cameraInput.addEventListener(
            "change",
            function () {

                handlePhoto(this.files[0]);

            }
        );
    }


    if (uploadInput) {

        uploadInput.addEventListener(
            "change",
            function () {

                handlePhoto(this.files[0]);

            }
        );
    }

});


/* =====================================================
   HANDLE PHOTO
===================================================== */

function handlePhoto(file) {

    if (!file) {
        return;
    }


    if (!file.type.startsWith("image/")) {

        alert("Please select an image file.");

        return;
    }


    if (file.size > 5 * 1024 * 1024) {

        alert("Photo must be less than 5 MB.");

        return;
    }


    selectedPhoto = file;


    const reader =
        new FileReader();


    reader.onload =
        function (event) {

            const preview =
                document.getElementById(
                    "photoPreview"
                );

            const image =
                document.getElementById(
                    "previewImage"
                );


            if (image) {

                image.src =
                    event.target.result;
            }


            if (preview) {

                preview.classList.add(
                    "show"
                );
            }

        };


    reader.readAsDataURL(file);
}


/* =====================================================
   REMOVE PHOTO
===================================================== */

function removePhoto() {

    selectedPhoto = null;


    const preview =
        document.getElementById(
            "photoPreview"
        );

    const camera =
        document.getElementById(
            "cameraInput"
        );

    const upload =
        document.getElementById(
            "uploadInput"
        );


    if (preview) {

        preview.classList.remove(
            "show"
        );
    }


    if (camera) {

        camera.value = "";
    }


    if (upload) {

        upload.value = "";
    }
}


/* =====================================================
   GET CURRENT LOCATION
===================================================== */

function getLocation() {

    const locationName =
        document.getElementById(
            "locationName"
        );

    const locationDetails =
        document.getElementById(
            "locationDetails"
        );

    const locationResult =
        document.getElementById(
            "locationResult"
        );


    if (!navigator.geolocation) {

        if (locationName) {

            locationName.innerText =
                "Location not supported";
        }

        if (locationDetails) {

            locationDetails.innerText =
                "Please enter your location manually.";
        }

        return;
    }


    if (locationName) {

        locationName.innerText =
            "Finding your location...";
    }


    if (locationDetails) {

        locationDetails.innerText =
            "Please allow location permission";
    }


    navigator.geolocation.getCurrentPosition(

        function (position) {

            const latitude =
                position.coords.latitude;

            const longitude =
                position.coords.longitude;


            selectedLocation = {

                type: "live",

                latitude: latitude,

                longitude: longitude

            };


            if (locationName) {

                locationName.innerText =
                    "Finding location name...";
            }


            if (locationDetails) {

                locationDetails.innerText =
                    "Please wait";
            }


            const url =
                "https://nominatim.openstreetmap.org/reverse" +
                "?format=jsonv2" +
                "&lat=" + latitude +
                "&lon=" + longitude +
                "&zoom=18" +
                "&addressdetails=1" +
                "&accept-language=en";


            fetch(url)

                .then(function (response) {

                    return response.json();

                })

                .then(function (data) {

                    if (data.display_name) {

                        if (locationName) {

                            locationName.innerText =
                                data.display_name;
                        }


                        if (locationDetails) {

                            locationDetails.innerText =
                                "Current location detected";
                        }


                        selectedLocation.address =
                            data.display_name;

                    }

                    else {

                        if (locationName) {

                            locationName.innerText =
                                "Location detected";
                        }


                        if (locationDetails) {

                            locationDetails.innerText =
                                latitude.toFixed(6) +
                                ", " +
                                longitude.toFixed(6);
                        }

                    }


                    if (locationResult) {

                        locationResult.classList.add(
                            "success"
                        );
                    }

                })

                .catch(function () {

                    if (locationName) {

                        locationName.innerText =
                            "Location detected";
                    }


                    if (locationDetails) {

                        locationDetails.innerText =
                            "GPS: " +
                            latitude.toFixed(6) +
                            ", " +
                            longitude.toFixed(6);
                    }


                    if (locationResult) {

                        locationResult.classList.add(
                            "success"
                        );
                    }

                });

        },


        function (error) {

            if (locationName) {

                locationName.innerText =
                    "Unable to get location";
            }


            if (locationDetails) {

                if (error.code === 1) {

                    locationDetails.innerText =
                        "Location permission was denied. Use manual location.";

                }

                else if (error.code === 2) {

                    locationDetails.innerText =
                        "Location information is unavailable. Use manual location.";

                }

                else if (error.code === 3) {

                    locationDetails.innerText =
                        "Location request timed out. Use manual location.";

                }

                else {

                    locationDetails.innerText =
                        "Please enter your location manually.";
                }

            }

        },


        {

            enableHighAccuracy: true,

            timeout: 20000,

            maximumAge: 0

        }

    );
}


/* =====================================================
   SHOW / HIDE MANUAL LOCATION
===================================================== */

function toggleManual() {

    const form =
        document.getElementById(
            "manualForm"
        );


    if (form) {

        form.classList.toggle(
            "show"
        );
    }
}


/* =====================================================
   SAVE MANUAL LOCATION
===================================================== */

function saveManualLocation() {

    const areaElement =
        document.getElementById(
            "area"
        );

    const districtElement =
        document.getElementById(
            "district"
        );

    const stateElement =
        document.getElementById(
            "state"
        );


    const area =
        areaElement
            ? areaElement.value.trim()
            : "";


    const district =
        districtElement
            ? districtElement.value.trim()
            : "";


    const state =
        stateElement
            ? stateElement.value.trim()
            : "";


    if (!area || !district || !state) {

        alert(
            "Please enter Street/Area, District and State."
        );

        return;
    }


    const address =
        area +
        ", " +
        district +
        ", " +
        state;


    selectedLocation = {

        type: "manual",

        address: address

    };


    const locationName =
        document.getElementById(
            "locationName"
        );

    const locationDetails =
        document.getElementById(
            "locationDetails"
        );

    const locationResult =
        document.getElementById(
            "locationResult"
        );

    const manualForm =
        document.getElementById(
            "manualForm"
        );


    if (locationName) {

        locationName.innerText =
            address;
    }


    if (locationDetails) {

        locationDetails.innerText =
            "Location entered manually";
    }


    if (locationResult) {

        locationResult.classList.add(
            "success"
        );
    }


    if (manualForm) {

        manualForm.classList.remove(
            "show"
        );
    }
}


/* =====================================================
   GET CATEGORY
===================================================== */

function getCategory() {

    const categoryElement =
        document.getElementById(
            "category"
        );


    if (categoryElement) {

        return categoryElement.value.trim();
    }


    return "";
}


/* =====================================================
   GET DESCRIPTION
===================================================== */

function getDescription() {

    const descriptionElement =
        document.getElementById(
            "description"
        );


    if (descriptionElement) {

        return descriptionElement.value.trim();
    }


    return "";
}


/* =====================================================
   GET / CREATE CITIZEN TOKEN
===================================================== */

async function getCitizenTokenForComplaint() {

    /*
       IMPORTANT:
       Do not declare API_URL here.
       Another project JS file already has it.
    */


    let token = null;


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

        return token;
    }


    try {

        const response =
            await fetch(
                "http://localhost:5000/api/citizens/get-or-create",
                {

                    method: "POST",

                    headers: {

                        "Content-Type":
                            "application/json"

                    },

                    body: JSON.stringify({})

                }
            );


        const data =
            await response.json();


        if (!data.success) {

            throw new Error(
                data.message ||
                "Failed to create citizen"
            );
        }


        if (data.citizen_token) {

            try {

                localStorage.setItem(
                    "citizen_token",
                    data.citizen_token
                );

            }

            catch (error) {

                console.warn(
                    "Could not save citizen token."
                );

            }


            return data.citizen_token;
        }


        throw new Error(
            "Citizen token was not returned."
        );

    }

    catch (error) {

        console.error(
            "Citizen token error:",
            error
        );


        return null;
    }
}


/* =====================================================
   SUBMIT COMPLAINT
===================================================== */

async function submitComplaint() {

    /* ---------------------------------------------
       PHOTO
    --------------------------------------------- */

    if (!selectedPhoto) {

        alert(
            "Please take or upload a photo of the problem."
        );

        return;
    }


    /* ---------------------------------------------
       LOCATION
    --------------------------------------------- */

    if (!selectedLocation) {

        alert(
            "Please select the problem location."
        );

        return;
    }


    /* ---------------------------------------------
       CATEGORY
    --------------------------------------------- */

    const category =
        getCategory();


    if (!category) {

        alert(
            "Please select the complaint category."
        );

        return;
    }


    /* ---------------------------------------------
       DESCRIPTION
       OPTIONAL
    --------------------------------------------- */

    const description =
        getDescription();


    /* ---------------------------------------------
       CITIZEN TOKEN
    --------------------------------------------- */

    const citizenToken =
        await getCitizenTokenForComplaint();


    if (!citizenToken) {

        alert(
            "Unable to create citizen session. Please try again."
        );

        return;
    }


    /* ---------------------------------------------
       FORM DATA
    --------------------------------------------- */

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
        category
    );


    if (description) {

        formData.append(
            "description",
            description
        );
    }


    /* ---------------------------------------------
       LOCATION
    --------------------------------------------- */

    if (
    selectedLocation.type === "live"
) {

    formData.append(
        "latitude",
        selectedLocation.latitude
    );

    formData.append(
        "longitude",
        selectedLocation.longitude
    );

    if (selectedLocation.address) {

        formData.append(
            "manual_location",
            selectedLocation.address
        );

    }
}

    else if (
        selectedLocation.type === "manual"
    ) {

        formData.append(
            "manual_location",
            selectedLocation.address
        );

    }


    /* ---------------------------------------------
       SEND TO BACKEND
    --------------------------------------------- */

    try {

        console.log(
            "Submitting complaint..."
        );


        const response =
            await fetch(
                "http://localhost:5000/api/complaints/submit",
                {

                    method: "POST",

                    body: formData

                }
            );


        const data =
            await response.json();


        console.log(
            "Backend response:",
            data
        );


        /* -----------------------------------------
           SUCCESS
        ----------------------------------------- */

        if (
            response.ok &&
            data.success
        ) {

            /*
               Save complaint ID if backend returns it.
            */

            if (
                data.complaint &&
                data.complaint.complaint_id
            ) {

                try {

                    localStorage.setItem(
                        "last_complaint_id",
                        data.complaint.complaint_id
                    );

                }

                catch (error) {

                    console.warn(
                        "Could not save complaint ID."
                    );

                }

            }


            alert(
                "Complaint submitted successfully!"
            );


            /*
               My Complaints page
            */

            window.location.href =
                "citcomplaint.html";


            return;
        }


        /* -----------------------------------------
           BACKEND FAILURE
        ----------------------------------------- */

        alert(
            data.message ||
            "Failed to submit complaint."
        );

    }


    catch (error) {

        console.error(
            "Complaint submission error:",
            error
        );


        alert(
            "Unable to connect to RaiseIt server. " +
            "Please make sure the backend is running."
        );
    }
}
