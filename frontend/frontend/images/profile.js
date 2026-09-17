const cameraInput = document.getElementById("cameraInput");
const profileImage = document.getElementById("profileImage");

cameraInput.addEventListener("change", function () {

    const file = this.files[0];

    if (file) {
        const imageURL = URL.createObjectURL(file);
        profileImage.src = imageURL;
    }

});