/* ==========================================================================
   RAISE IT - GOVERNMENT DASHBOARD JAVASCRIPT
   ========================================================================== */


// Dashboard Data

const dashboardData = {

    total: 248,
    pending: 56,
    progress: 72,
    resolved: 120

};




// Animated Counter Function

function animateCounter(id, target) {

    let value = 0;

    const element = document.getElementById(id);


    const timer = setInterval(() => {


        value += Math.ceil(target / 40);


        if(value >= target){

            value = target;

            clearInterval(timer);

        }


        element.innerText = value;


    },30);


}





// Load Dashboard

window.addEventListener("DOMContentLoaded",()=>{


    animateCounter(
        "total",
        dashboardData.total
    );


    animateCounter(
        "pending",
        dashboardData.pending
    );


    animateCounter(
        "progress",
        dashboardData.progress
    );


    animateCounter(
        "resolved",
        dashboardData.resolved
    );


});







// Open Complaint Page With Filter

function openComplaints(type){


    if(type==="all"){

        window.location.href="all-complaints.html";

    }


    else{


        window.location.href =
        "all-complaints.html?status="+type;


    }


}







// Complaint Details

function viewComplaint(id){


    alert(
        "Opening Complaint ID : RI" + id
    );


}