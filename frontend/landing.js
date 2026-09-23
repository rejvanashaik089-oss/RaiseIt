const stories = [

    {
        image: "landing-images/problem.jpg",

        label: "STEP 01",

        title: "Problem Found",

        description:
            "See a pothole, drainage problem, garbage or another public issue."
    },

    {
        image: "landing-images/take-photo.jpg",

        label: "STEP 02",

        title: "Take a Photo",

        description:
            "Capture the problem using your phone and provide its location."
    },

    {
        image: "landing-images/raise-complaint.jpg",

        label: "STEP 03",

        title: "Raise Complaint",

        description:
            "Submit the complaint and let RaiseIt send it to the concerned official."
    },

    {
        image: "landing-images/resolved.jpg",

        label: "STEP 04",

        title: "Issue Resolved",

        description:
            "Track the complaint until the official resolves the issue and provides proof."
    }

];


let currentIndex = 0;

const storyImage =
    document.getElementById("storyImage");

const storyLabel =
    document.getElementById("storyLabel");

const storyTitle =
    document.getElementById("storyTitle");

const storyDescription =
    document.getElementById("storyDescription");

const stepNumber =
    document.querySelector(".step-number");

const progress =
    document.querySelectorAll(".progress");


function changeStory(index) {

    const story = stories[index];


    /*
       Fade out
    */

    storyImage.classList.add("fade-out");


    setTimeout(() => {

        storyImage.src = story.image;

        storyLabel.textContent =
            story.label;

        storyTitle.textContent =
            story.title;

        storyDescription.textContent =
            story.description;

        stepNumber.textContent =
            `0${index + 1}`;


        progress.forEach((item, i) => {

            item.classList.toggle(
                "active",
                i === index
            );

        });


        /*
           Fade in
        */

        storyImage.onload = () => {

            storyImage.classList.remove(
                "fade-out"
            );

        };

    }, 350);

}


/*
   Automatically move every 3.5 seconds
*/

setInterval(() => {

    currentIndex++;

    if (currentIndex >= stories.length) {

        currentIndex = 0;

    }

    changeStory(currentIndex);

}, 3500);



/*
   Allow user to click progress indicators
*/

progress.forEach((item, index) => {

    item.addEventListener("click", () => {

        currentIndex = index;

        changeStory(currentIndex);

    });

});