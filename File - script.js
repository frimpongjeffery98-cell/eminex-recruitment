/* ==============================
   EMINEX RECRUITMENT PORTAL
   JAVASCRIPT
================================ */


/* NAVIGATION MENU */

function toggleMenu() {

    const navigation = document.getElementById("navigation");

    navigation.classList.toggle("active");

}


/* CLOSE MENU AFTER CLICKING A LINK */

document.querySelectorAll("nav a").forEach(link => {

    link.addEventListener("click", function() {

        document.getElementById("navigation")
            .classList.remove("active");

    });

});


/* APPLICATION FORM */

const applicationForm = document.getElementById("applicationForm");

const message = document.getElementById("message");


applicationForm.addEventListener("submit", function(event) {

    event.preventDefault();


    /* GET FORM INFORMATION */

    const applicant = {

        id: Date.now(),

        fullname: document.getElementById("fullname").value.trim(),

        age: document.getElementById("age").value,

        email: document.getElementById("email").value.trim(),

        phone: document.getElementById("phone").value.trim(),

        country: document.getElementById("country").value.trim(),

        department: document.getElementById("department").value,

        skills: document.getElementById("skills").value.trim(),

        reason: document.getElementById("reason").value.trim(),

        status: "Pending",

        date: new Date().toLocaleString()

    };


    /* CHECK AGE */

    if (
        Number(applicant.age) < 13 ||
        Number(applicant.age) > 100
    ) {

        message.style.color = "#ff5555";

        message.textContent = "Please enter a valid age.";

        return;

    }


    /* GET EXISTING APPLICATIONS */

    let applications = [];

    try {

        applications = JSON.parse(
            localStorage.getItem("eminexApplications")
        ) || [];

        if (!Array.isArray(applications)) {
            applications = [];
        }

    } catch (error) {

        message.textContent =
            "Unable to access saved applications.";

        return;

    }


    /* SAVE NEW APPLICATION */

    applications.push(applicant);


    try {

        localStorage.setItem(
            "eminexApplications",
            JSON.stringify(applications)
        );

    } catch (error) {

        message.style.color = "#ff5555";

        message.textContent =
            "Storage is full or unavailable. Please try again.";

        return;

    }


    /* SUCCESS MESSAGE */

    message.style.color = "#20d6a1";

    message.innerHTML = `
        <strong>✓ APPLICATION SUBMITTED!</strong>
        <br><br>
        Thank you, ${applicant.fullname}.
        <br>
        Your application has been saved.
        <br>
        Status: PENDING REVIEW
    `;


    /* RESET FORM */

    applicationForm.reset();


    /* SCROLL TO MESSAGE */

    message.scrollIntoView({

        behavior: "smooth",

        block: "center"

    });

});


/* CHECK APPLICATION STORAGE */

function getApplications() {

    try {

        return JSON.parse(
            localStorage.getItem("eminexApplications")
        ) || [];

    } catch (error) {

        return [];

    }

}


console.log("EMINEX Recruitment Portal Loaded Successfully.");

console.log(
    "Saved Applications:",
    getApplications().length
);