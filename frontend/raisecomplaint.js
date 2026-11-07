console.log("Raise It complaint JavaScript loaded");

let selectedPhoto = null;
let cameraStream = null;
let selectedLocation = null;
let aiAnalysisRunning = false;
let invalidPhotoDetected = false;

// ==========================================
// SUBMIT BUTTON CONTROL
// ==========================================

function getSubmitButton() {
  return document.getElementById("submitComplaintBtn");
}

function setSubmitButtonEnabled(enabled) {
  const submitButton = getSubmitButton();

  if (submitButton) {
    submitButton.disabled = !enabled;
  }
}

function setSubmitButtonText(text, iconClass) {
  const submitButton = getSubmitButton();

  if (submitButton) {
    submitButton.innerHTML = `
      <i class="${iconClass}"></i>
      ${text}
    `;
  }
}

// ==========================================
// GEMINI RESULT
// ==========================================

let geminiAnalysis = {
  problem_type: "Other",
  description: ""
};

// ==========================================
// MANUAL COMPLAINT TEXT VALIDATION
// ==========================================

function validateComplaintDescription(text) {

  if (!text || !text.trim()) {
    return {
      valid: false,
      message: "Please describe the public problem."
    };
  }

  const description = text
    .trim()
    .replace(/\s+/g, " ");

  // Minimum length
  if (description.length < 20) {
    return {
      valid: false,
      message:
        "Please describe the problem in at least 20 characters."
    };
  }

  // Minimum word count
  const words = description
    .split(/\s+/)
    .filter(Boolean);

  if (words.length < 4) {
    return {
      valid: false,
      message:
        "Please provide at least 4 meaningful words about the problem."
    };
  }

  // Reject repeated characters
  if (/(.)\1{5,}/i.test(description)) {
    return {
      valid: false,
      message:
        "Your description contains repeated characters. Please enter a meaningful complaint."
    };
  }

  // Reject obvious meaningless submissions
  const meaninglessTexts = [
    "test",
    "testing",
    "hello",
    "hi",
    "nothing",
    "no problem",
    "just checking",
    "sample complaint",
    "asdf",
    "qwerty",
    "dummy complaint"
  ];

  const normalized = description
    .toLowerCase()
    .replace(/[^\w\s]/g, "")
    .trim();

  if (
    meaninglessTexts.some(function (item) {
      return normalized === item ||
        normalized.startsWith(item + " ");
    })
  ) {
    return {
      valid: false,
      message:
        "This does not appear to be a genuine public complaint. Please describe the actual issue."
    };
  }

  // Reject same word repeated
  const uniqueWords = new Set(
    words.map(function (word) {
      return word.toLowerCase();
    })
  );

  if (
    words.length >= 4 &&
    uniqueWords.size === 1
  ) {
    return {
      valid: false,
      message:
        "Please enter a meaningful description of the public problem."
    };
  }

  return {
    valid: true,
    message: ""
  };
}

// ==========================================
// OPEN UPLOAD WINDOW
// ==========================================

function openUpload() {

  console.log("Upload button clicked");

  const uploadInput =
    document.getElementById("uploadInput");

  if (!uploadInput) {
    alert("Upload input not found");
    return;
  }

  uploadInput.click();
}

// ==========================================
// OPEN CAMERA
// ==========================================

async function openCamera() {

  console.log("Camera button clicked");

  const cameraBox =
    document.getElementById("cameraBox");

  const cameraVideo =
    document.getElementById("cameraVideo");

  try {

    cameraStream =
      await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "environment"
        },
        audio: false
      });

    cameraVideo.srcObject = cameraStream;

    cameraBox.style.display = "block";

  } catch (error) {

    console.error("Camera error:", error);

    alert(
      "Camera could not be opened. You can upload a photo instead."
    );
  }
}

// ==========================================
// CLOSE CAMERA
// ==========================================

function closeCamera() {

  console.log("Close camera clicked");

  if (cameraStream) {

    cameraStream.getTracks().forEach(function (track) {
      track.stop();
    });

    cameraStream = null;
  }

  const cameraVideo =
    document.getElementById("cameraVideo");

  const cameraBox =
    document.getElementById("cameraBox");

  if (cameraVideo) {
    cameraVideo.srcObject = null;
  }

  if (cameraBox) {
    cameraBox.style.display = "none";
  }
}

// ==========================================
// TAKE CAMERA PHOTO
// ==========================================

function takeCameraPhoto() {

  console.log("Capture photo clicked");

  const cameraVideo =
    document.getElementById("cameraVideo");

  const cameraCanvas =
    document.getElementById("cameraCanvas");

  if (!cameraVideo || !cameraStream) {
    alert("Camera is not open");
    return;
  }

  cameraCanvas.width =
    cameraVideo.videoWidth;

  cameraCanvas.height =
    cameraVideo.videoHeight;

  const context =
    cameraCanvas.getContext("2d");

  context.drawImage(
    cameraVideo,
    0,
    0,
    cameraCanvas.width,
    cameraCanvas.height
  );

  cameraCanvas.toBlob(function (blob) {

    if (!blob) {
      alert("Could not capture the photo");
      return;
    }

    const file = new File(
      [blob],
      "camera-photo.jpg",
      {
        type: "image/jpeg"
      }
    );

    handlePhoto(file);

    closeCamera();

  }, "image/jpeg");
}

// ==========================================
// HANDLE PHOTO
// ==========================================

function handlePhoto(file) {

  if (!file) {
    return;
  }

  console.log("Photo selected:", file.name);

  if (!file.type.startsWith("image/")) {
    alert("Please select an image file");
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    alert("Photo must be less than 5 MB");
    return;
  }

  selectedPhoto = file;

  aiAnalysisRunning = true;
  invalidPhotoDetected = false;

  // Disable submit while AI is analyzing
  setSubmitButtonEnabled(false);

  setSubmitButtonText(
    "Analyzing Photo...",
    "fa-solid fa-spinner fa-spin"
  );

  geminiAnalysis = {
    problem_type: "Other",
    description: ""
  };

  const previewBox =
    document.getElementById("photoPreview");

  const previewImage =
    document.getElementById("previewImage");

  if (previewImage) {
    previewImage.src =
      URL.createObjectURL(file);
  }

  if (previewBox) {
    previewBox.style.display = "block";
  }

  const complaintDetails =
    document.getElementById("complaintDetails");

  if (complaintDetails) {
    complaintDetails.style.display = "block";
  }

  startAIProcessing(file);

  getGPSLocation();
}

// ==========================================
// REMOVE PHOTO
// ==========================================

function removePhoto() {

  console.log("Remove photo clicked");

  selectedPhoto = null;

  aiAnalysisRunning = false;
  invalidPhotoDetected = false;

  const previewBox =
    document.getElementById("photoPreview");

  const previewImage =
    document.getElementById("previewImage");

  const cameraInput =
    document.getElementById("cameraInput");

  const uploadInput =
    document.getElementById("uploadInput");

  if (previewImage) {
    previewImage.src = "";
  }

  if (previewBox) {
    previewBox.style.display = "none";
  }

  if (cameraInput) {
    cameraInput.value = "";
  }

  if (uploadInput) {
    uploadInput.value = "";
  }

  const complaintDetails =
    document.getElementById("complaintDetails");

  if (complaintDetails) {
    complaintDetails.style.display = "none";
  }

  // Reset button
  setSubmitButtonEnabled(false);

  setSubmitButtonText(
    "Raise Complaint",
    "fa-solid fa-paper-plane"
  );
}

// ==========================================
// GEMINI AI PROCESSING
// AI FAILURE WILL NOT BLOCK COMPLAINT
// ==========================================

async function startAIProcessing(file) {

  console.log("AI processing started");

  const problemType =
    document.getElementById("aiProblemType");

  const problemStatus =
    document.getElementById("aiProblemStatus");

  const aiDescription =
    document.getElementById("aiDescription");

  if (problemType) {
    problemType.textContent = "Analyzing...";
  }

  if (problemStatus) {
    problemStatus.textContent =
      "AI is analyzing the photo";
  }

  if (aiDescription) {
    aiDescription.textContent =
      "Please wait...";
  }

  const formData = new FormData();

  formData.append("photo", file);

  try {

    const response = await fetch(
      "https://raiseit-1.onrender.com/api/ai/analyze-photo",
      {
        method: "POST",
        body: formData
      }
    );

    console.log(
      "AI response status:",
      response.status
    );

    const result = await response.json();

    console.log("AI result:", result);

    if (!response.ok || !result.success) {
      throw new Error(
        result.message ||
        "AI analysis failed"
      );
    }

    const analysis =
      result.analysis || {};

    geminiAnalysis.problem_type =
      analysis.problem_type ||
      analysis.category ||
      "Other";

    geminiAnalysis.description =
      analysis.description ||
      "No description available";

    invalidPhotoDetected =
      geminiAnalysis.problem_type
        .trim()
        .toLowerCase() === "other";

    if (invalidPhotoDetected) {

      alert(
        "AI could not identify a valid public problem in this photo. Please upload another photo."
      );

      setSubmitButtonEnabled(false);

    } else {

      setSubmitButtonEnabled(true);
    }

    setSubmitButtonText(
      "Raise Complaint",
      "fa-solid fa-paper-plane"
    );

    if (problemType) {
      problemType.textContent =
        geminiAnalysis.problem_type;
    }

    if (problemStatus) {
      problemStatus.textContent =
        "AI analysis completed";
    }

    if (aiDescription) {
      aiDescription.textContent =
        geminiAnalysis.description;
    }

    aiAnalysisRunning = false;

    console.log(
      "Detected problem:",
      geminiAnalysis.problem_type
    );

  } catch (error) {

    console.error(
      "AI analysis failed. Manual submission allowed:",
      error.message
    );

    // AI failure does not mean the photo is invalid
    aiAnalysisRunning = false;
    invalidPhotoDetected = false;

    // Use manual category when AI is unavailable
    geminiAnalysis.problem_type = "Other";

    geminiAnalysis.description = "";

    // Allow manual complaint submission
    setSubmitButtonEnabled(true);

    setSubmitButtonText(
      "Raise Complaint",
      "fa-solid fa-paper-plane"
    );

    if (problemType) {
      problemType.textContent =
        "Manual Category";
    }

    if (problemStatus) {
      problemStatus.textContent =
        "AI unavailable - manual submission";
    }

    if (aiDescription) {
      aiDescription.textContent =
        "AI is temporarily unavailable. Please describe the actual public problem below.";
    }
  }
}

// ==========================================
// GPS LOCATION
// ==========================================

function getGPSLocation() {

  console.log("Getting GPS location");

  const locationName =
    document.getElementById("locationName");

  const locationDetails =
    document.getElementById("locationDetails");

  if (locationName) {
    locationName.textContent =
      "Detecting exact location...";
  }

  if (locationDetails) {
    locationDetails.textContent =
      "Waiting for accurate GPS coordinates...";
  }

  if (!navigator.geolocation) {

    console.warn(
      "Geolocation is not supported"
    );

    showManualLocation();

    return;
  }

  navigator.geolocation.getCurrentPosition(

    function (position) {

      const latitude =
        position.coords.latitude;

      const longitude =
        position.coords.longitude;

      const accuracy =
        position.coords.accuracy;

      console.log("GPS latitude:", latitude);

      console.log("GPS longitude:", longitude);

      console.log(
        "GPS accuracy:",
        accuracy,
        "meters"
      );

      // Reject inaccurate location
      if (
        !Number.isFinite(accuracy) ||
        accuracy > 1000
      ) {

        console.warn(
          "GPS location is too inaccurate:",
          accuracy,
          "meters"
        );

        if (locationName) {
          locationName.textContent =
            "Exact location unavailable";
        }

        if (locationDetails) {
          locationDetails.textContent =
            "GPS accuracy is low. Please enter your location manually.";
        }

        showManualLocation();

        return;
      }

      const latitudeInput =
        document.getElementById("latitude");

      const longitudeInput =
        document.getElementById("longitude");

      if (latitudeInput) {
        latitudeInput.value = latitude;
      }

      if (longitudeInput) {
        longitudeInput.value = longitude;
      }

      console.log("Accurate GPS accepted");

      reverseLocation(
        latitude,
        longitude
      );
    },

    function (error) {

      console.error(
        "GPS error:",
        error.code,
        error.message
      );

      if (locationName) {
        locationName.textContent =
          "Location unavailable";
      }

      if (locationDetails) {
        locationDetails.textContent =
          "Please enter your location manually.";
      }

      showManualLocation();
    },

    {
      enableHighAccuracy: true,
      timeout: 30000,
      maximumAge: 0
    }
  );
}

// ==========================================
// REVERSE LOCATION
// ==========================================

async function reverseLocation(
  latitude,
  longitude
) {

  try {

    const response = await fetch(
      "https://raiseit-1.onrender.com/api/location/reverse" +
      "?lat=" +
      latitude +
      "&lon=" +
      longitude
    );

    const data =
      await response.json();

    console.log(
      "Location response:",
      data
    );

    if (
      !response.ok ||
      !data.success
    ) {
      throw new Error(
        "Location lookup failed"
      );
    }

    const address =
      data.address || {};

    const village =
      address.village ||
      address.town ||
      address.city ||
      address.suburb ||
      "";

    const mandal =
      address.mandal ||
      address.county ||
      "";

    const district =
      address.state_district ||
      address.district ||
      "";

    const state =
      address.state ||
      "";

    selectedLocation = {
      latitude: latitude,
      longitude: longitude,
      address: data.display_name || "",
      village: village,
      mandal: mandal,
      district: district,
      state: state
    };

    const locationName =
      document.getElementById("locationName");

    const locationDetails =
      document.getElementById("locationDetails");

    if (locationName) {
      locationName.textContent =
        village ||
        "Location detected";
    }

    if (locationDetails) {
      locationDetails.textContent =
        [
          mandal,
          district,
          state
        ]
          .filter(Boolean)
          .join(", ");
    }

    const manualLocationValue =
      document.getElementById(
        "manualLocationValue"
      );

    if (manualLocationValue) {
      manualLocationValue.value =
        data.display_name || "";
    }

  } catch (error) {

    console.error(
      "Reverse location error:",
      error
    );

    showManualLocation();
  }
}

// ==========================================
// SHOW MANUAL LOCATION
// ==========================================

function showManualLocation() {

  console.log("Show manual location clicked");

  const manualBox =
    document.getElementById("manualLocationBox");

  if (manualBox) {
    manualBox.style.display = "block";
  }
}

// ==========================================
// SAVE MANUAL LOCATION
// ==========================================

function saveManualLocation() {

  console.log("Save manual location clicked");

  const areaInput =
    document.getElementById("manualArea");

  const districtInput =
    document.getElementById("manualDistrict");

  const stateInput =
    document.getElementById("manualState");

  const area =
    areaInput ? areaInput.value.trim() : "";

  const district =
    districtInput ? districtInput.value.trim() : "";

  const state =
    stateInput ? stateInput.value.trim() : "";

  if (
    !area ||
    !district ||
    !state
  ) {

    alert(
      "Please enter area, district and state"
    );

    return;
  }

  const readableLocation =
    area +
    ", " +
    district +
    ", " +
    state;

  selectedLocation = {
    latitude: null,
    longitude: null,
    address: readableLocation,
    village: area,
    mandal: "",
    district: district,
    state: state
  };

  const manualLocationValue =
    document.getElementById(
      "manualLocationValue"
    );

  if (manualLocationValue) {
    manualLocationValue.value =
      readableLocation;
  }

  const locationName =
    document.getElementById("locationName");

  const locationDetails =
    document.getElementById("locationDetails");

  if (locationName) {
    locationName.textContent = area;
  }

  if (locationDetails) {
    locationDetails.textContent =
      district +
      ", " +
      state;
  }

  const manualLocationBox =
    document.getElementById("manualLocationBox");

  if (manualLocationBox) {
    manualLocationBox.style.display = "none";
  }

  alert("Location saved successfully");
}

// ==========================================
// SUBMIT COMPLAINT
// ==========================================

async function submitComplaint() {

  console.log("Submit complaint clicked");

  const submitButton =
    document.getElementById("submitComplaintBtn");

  // ------------------------------------------
  // PREVENT DOUBLE SUBMISSION
  // ------------------------------------------

  if (
    submitButton &&
    submitButton.disabled
  ) {

    console.log(
      "Complaint submission already in progress"
    );

    return;
  }

  // ------------------------------------------
  // PHOTO VALIDATION
  // ------------------------------------------

  if (!selectedPhoto) {

    alert(
      "Please take or upload a photo"
    );

    return;
  }

  // ------------------------------------------
  // AI PROCESSING VALIDATION
  // ------------------------------------------

  if (aiAnalysisRunning) {

    alert(
      "Please wait until AI analysis is completed"
    );

    return;
  }

  // ------------------------------------------
  // INVALID PHOTO VALIDATION
  // ------------------------------------------

  if (invalidPhotoDetected) {

    alert(
      "AI could not identify a valid public problem in this photo. Please upload another photo."
    );

    return;
  }

  // ------------------------------------------
  // MANUAL DESCRIPTION VALIDATION
  // ------------------------------------------

  const descriptionInput =
    document.getElementById("description");

  const additionalDescription =
    descriptionInput
      ? descriptionInput.value.trim()
      : "";

  const descriptionValidation =
    validateComplaintDescription(
      additionalDescription
    );

  if (!descriptionValidation.valid) {

    alert(descriptionValidation.message);

    if (descriptionInput) {
      descriptionInput.focus();
    }

    return;
  }

  // ------------------------------------------
  // LOCATION VALIDATION
  // ------------------------------------------

  if (!selectedLocation) {

    alert(
      "Please select or enter a location"
    );

    return;
  }

  // ------------------------------------------
  // LOCK BUTTON IMMEDIATELY
  // ------------------------------------------

  if (submitButton) {

    submitButton.disabled = true;

    submitButton.innerHTML = `
      <i class="fa-solid fa-spinner fa-spin"></i>
      Raising Complaint...
    `;

    submitButton.style.cursor =
      "not-allowed";
  }

  let citizenToken =
    localStorage.getItem("citizen_token");

  if (!citizenToken) {

    citizenToken =
      "CIT-" + Date.now();

    localStorage.setItem(
      "citizen_token",
      citizenToken
    );
  }

  // ------------------------------------------
  // BUILD FORM DATA
  // ------------------------------------------

  const formData =
    new FormData();

  formData.append(
    "citizen_token",
    citizenToken
  );

  formData.append(
    "photo",
    selectedPhoto
  );

  formData.append(
    "category",
    geminiAnalysis.problem_type || "Other"
  );

  const finalDescription = [
    geminiAnalysis.description || "",
    additionalDescription
  ]
    .filter(Boolean)
    .join("\n\n");

  formData.append(
    "description",
    finalDescription
  );

  formData.append(
    "manual_location",
    selectedLocation.address
  );

  formData.append(
    "location_address",
    selectedLocation.address
  );

  formData.append(
    "village",
    selectedLocation.village
  );

  formData.append(
    "mandal",
    selectedLocation.mandal
  );

  formData.append(
    "district",
    selectedLocation.district
  );

  formData.append(
    "state",
    selectedLocation.state
  );

  if (
    selectedLocation.latitude !== null
  ) {

    formData.append(
      "latitude",
      selectedLocation.latitude
    );
  }

  if (
    selectedLocation.longitude !== null
  ) {

    formData.append(
      "longitude",
      selectedLocation.longitude
    );
  }

  // ------------------------------------------
  // SEND COMPLAINT TO BACKEND
  // ------------------------------------------

  try {

    console.log(
      "Sending complaint to backend..."
    );

    const response =
      await fetch(
        "https://raiseit-1.onrender.com/api/complaints/submit",
        {
          method: "POST",
          body: formData
        }
      );

    console.log(
      "Complaint response status:",
      response.status
    );

    const result =
      await response.json();

    console.log(
      "Complaint result:",
      result
    );

    if (
      !response.ok ||
      !result.success
    ) {

      throw new Error(
        result.message ||
        "Complaint submission failed"
      );
    }

    // ------------------------------------------
    // SUCCESS
    // ------------------------------------------

    if (submitButton) {

      submitButton.innerHTML = `
        <i class="fa-solid fa-check"></i>
        Complaint Submitted
      `;

      submitButton.style.cursor =
        "default";
    }

    alert(
      "Complaint submitted successfully!\nComplaint ID: " +
      result.complaint.complaint_id
    );

    window.location.href =
      "citcomplaint.html";

  } catch (error) {

    console.error(
      "Submit error:",
      error
    );

    // ------------------------------------------
    // RESTORE BUTTON AFTER FAILURE
    // ------------------------------------------

    if (submitButton) {

      submitButton.disabled = false;

      submitButton.innerHTML = `
        <i class="fa-solid fa-paper-plane"></i>
        Raise Complaint
      `;

      submitButton.style.cursor =
        "pointer";
    }

    alert(
      "Complaint submission failed: " +
      error.message
    );
  }
}

// ==========================================
// CONNECT INPUT BUTTONS
// ==========================================

document.addEventListener(
  "DOMContentLoaded",
  function () {

    console.log("Complaint page ready");

    const cameraInput =
      document.getElementById("cameraInput");

    const uploadInput =
      document.getElementById("uploadInput");

    if (cameraInput) {

      cameraInput.addEventListener(
        "change",
        function () {

          if (this.files.length > 0) {

            handlePhoto(
              this.files[0]
            );
          }
        }
      );
    }

    if (uploadInput) {

      uploadInput.addEventListener(
        "change",
        function () {

          if (this.files.length > 0) {

            handlePhoto(
              this.files[0]
            );
          }
        }
      );
    }
  }
);

// ==========================================
// MAKE FUNCTIONS AVAILABLE TO HTML
// ==========================================

window.openUpload =
  openUpload;

window.openCamera =
  openCamera;

window.closeCamera =
  closeCamera;

window.takeCameraPhoto =
  takeCameraPhoto;

window.handlePhoto =
  handlePhoto;

window.removePhoto =
  removePhoto;

window.showManualLocation =
  showManualLocation;

window.saveManualLocation =
  saveManualLocation;

window.submitComplaint =
  submitComplaint;