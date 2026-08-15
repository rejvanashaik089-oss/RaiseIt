/* =====================================================
   RAISE COMPLAINT JAVASCRIPT
===================================================== */

let selectedPhoto = null;
let selectedLocation = null;


/* =====================================================
   CAMERA
===================================================== */

function openCamera() {

    const cameraInput =
        document.getElementById("cameraInput");

    if (cameraInput) {
        cameraInput.click();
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
   CAMERA PHOTO SELECTED
===================================================== */

const cameraInput =
    document.getElementById("cameraInput");

if (cameraInput) {

    cameraInput.addEventListener("change", function () {

        handlePhoto(this.files[0]);

    });

}


/* =====================================================
   UPLOAD PHOTO SELECTED
===================================================== */

const uploadInput =
    document.getElementById("uploadInput");

if (uploadInput) {

    uploadInput.addEventListener("change", function () {

        handlePhoto(this.files[0]);

    });

}


/* =====================================================
   HANDLE PHOTO
===================================================== */

function handlePhoto(file) {

    if (!file) {
        return;
    }


    selectedPhoto = file;


    const reader = new FileReader();


    reader.onload = function (event) {

        const preview =
            document.getElementById("photoPreview");

        const image =
            document.getElementById("previewImage");


        if (image) {

            image.src =
                event.target.result;

        }


        if (preview) {

            preview.classList.add("show");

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
        document.getElementById("photoPreview");

    const camera =
        document.getElementById("cameraInput");

    const upload =
        document.getElementById("uploadInput");


    if (preview) {

        preview.classList.remove("show");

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
        document.getElementById("locationName");

    const locationDetails =
        document.getElementById("locationDetails");

    const locationResult =
        document.getElementById("locationResult");


    if (!navigator.geolocation) {

        locationName.innerText =
            "Location not supported";

        locationDetails.innerText =
            "Please enter your location manually.";

        return;

    }


    locationName.innerText =
        "Finding your location...";

    locationDetails.innerText =
        "Please allow location permission";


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


            locationName.innerText =
                "Finding location name...";

            locationDetails.innerText =
                "Please wait";


            /*
             * Reverse geocoding
             * Converts GPS coordinates
             * into a readable location name.
             */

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

                        locationName.innerText =
                            data.display_name;

                        locationDetails.innerText =
                            "Current location detected";


                        selectedLocation.address =
                            data.display_name;

                    }

                    else {

                        locationName.innerText =
                            "Location detected";

                        locationDetails.innerText =
                            latitude.toFixed(6) +
                            ", " +
                            longitude.toFixed(6);

                    }


                    if (locationResult) {

                        locationResult.classList.add("success");

                    }

                })

                .catch(function () {

                    locationName.innerText =
                        "Location detected";

                    locationDetails.innerText =
                        "GPS: " +
                        latitude.toFixed(6) +
                        ", " +
                        longitude.toFixed(6);


                    if (locationResult) {

                        locationResult.classList.add("success");

                    }

                });

        },


        function (error) {

            locationName.innerText =
                "Unable to get location";


            if (error.code === 1) {

                locationDetails.innerText =
                    "Location permission was denied.";

            }

            else if (error.code === 2) {

                locationDetails.innerText =
                    "Location information is unavailable.";

            }

            else if (error.code === 3) {

                locationDetails.innerText =
                    "Location request timed out.";

            }

            else {

                locationDetails.innerText =
                    "Please enter your location manually.";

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
        document.getElementById("manualForm");


    if (form) {

        form.classList.toggle("show");

    }

}


/* =====================================================
   SAVE MANUAL LOCATION
===================================================== */

function saveManualLocation() {

    const area =
        document.getElementById("area").value.trim();

    const district =
        document.getElementById("district").value.trim();

    const state =
        document.getElementById("state").value.trim();


    if (!area || !district || !state) {

        alert(
            "Please enter Street/Area, District and State."
        );

        return;

    }


    const address =
        area + ", " +
        district + ", " +
        state;


    selectedLocation = {

        type: "manual",

        address: address

    };


    document.getElementById("locationName")
        .innerText = address;


    document.getElementById("locationDetails")
        .innerText =
        "Location entered manually";


    document.getElementById("locationResult")
        .classList.add("success");


    document.getElementById("manualForm")
        .classList.remove("show");

}


/* =====================================================
   SUBMIT COMPLAINT
===================================================== */

function submitComplaint() {

    if (!selectedPhoto) {

        alert(
            "Please take or upload a photo of the problem."
        );

        return;

    }


    if (!selectedLocation) {

        alert(
            "Please select the problem location."
        );

        return;

    }


    console.log("Photo:", selectedPhoto);

    console.log(
        "Location:",
        selectedLocation
    );


    alert(
        "Complaint submitted successfully!"
    );

}