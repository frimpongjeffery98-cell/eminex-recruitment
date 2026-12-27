// ======================================
// EMINEX FIREBASE ADMIN DASHBOARD
// ======================================

import {
    db,
    auth,
    collection,
    getDocs,
    updateDoc,
    deleteDoc,
    doc,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged
} from "./firebase.js";


// ======================================
// CONFIGURATION
// ======================================

const ADMIN_UID = "GG14Wac9aCW1XnuevaMvKdGB9Z32";

const APPLICATIONS_COLLECTION = "applications";


// ======================================
// HTML ELEMENTS
// ======================================

const loginSection = document.getElementById("loginSection");
const dashboardSection = document.getElementById("dashboardSection");

const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");

const logoutButton = document.getElementById("logoutButton");

const applicationsList = document.getElementById("applicationsList");

const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const departmentFilter = document.getElementById("departmentFilter");

const recruitmentToggle = document.getElementById("recruitmentToggle");
const recruitmentStatus = document.getElementById("recruitmentStatus");

const exportButton = document.getElementById("exportButton");

let applicationChart = null;
let applications = [];


// ======================================
// SECURITY
// ======================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function(character) {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];

    });
}


// ======================================
// LOGIN
// ======================================

loginForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const email = document.getElementById("username").value.trim();

    const password = document.getElementById("password").value;

    loginMessage.textContent = "Signing in...";

    try {

        const result = await signInWithEmailAndPassword(
            auth,
            email,
            password
        );

        if (result.user.uid !== ADMIN_UID) {

            await signOut(auth);

            loginMessage.textContent =
                "This account is not authorized as an administrator.";

            return;

        }

        loginMessage.textContent = "";

    } catch (error) {

        loginMessage.textContent = "Login failed: " + error.message;

    }

});


// ======================================
// AUTHENTICATION STATE
// ======================================

onAuthStateChanged(auth, async function(user) {

    if (user && user.uid === ADMIN_UID) {

        loginSection.classList.add("hidden");

        dashboardSection.classList.remove("hidden");

        await loadApplications();

        updateRecruitmentStatus();

    } else {

        dashboardSection.classList.add("hidden");

        loginSection.classList.remove("hidden");

    }

});


// ======================================
// LOGOUT
// ======================================

logoutButton.addEventListener("click", async function() {

    try {

        await signOut(auth);

    } catch (error) {

        alert("Logout failed: " + error.message);

    }

});


// ======================================
// LOAD APPLICATIONS FROM FIRESTORE
// ======================================

async function loadApplications() {

    applicationsList.innerHTML = "<p>Loading applications...</p>";

    try {

        const snapshot = await getDocs(
            collection(db, APPLICATIONS_COLLECTION)
        );

        applications = snapshot.docs.map(function(item) {

            return {
                ...item.data(),
                id: item.id
            };

        });

        updateStatistics();

        displayApplications();

        createChart();

    } catch (error) {

        applicationsList.innerHTML =
            "<p>Unable to load applications. Check your connection and Firestore rules.</p>";

        console.error(error);

    }

}


// ======================================
// UPDATE STATISTICS
// ======================================

function updateStatistics() {

    const total = applications.length;

    const pending = applications.filter(
        app => app.status === "Pending"
    ).length;

    const approved = applications.filter(
        app => app.status === "Approved"
    ).length;

    const rejected = applications.filter(
        app => app.status === "Rejected"
    ).length;

    document.getElementById("totalApplicants").textContent = total;

    document.getElementById("pendingApplicants").textContent = pending;

    document.getElementById("approvedApplicants").textContent = approved;

    document.getElementById("rejectedApplicants").textContent = rejected;

}


// ======================================
// DISPLAY APPLICATIONS
// ======================================

function displayApplications() {

    const search = searchInput.value.toLowerCase();

    const selectedStatus = statusFilter.value;

    const selectedDepartment = departmentFilter.value;

    const filtered = applications.filter(function(app) {

        const name = String(app.fullname || "").toLowerCase();

        const email = String(app.email || "").toLowerCase();

        const phone = String(app.phone || "").toLowerCase();

        const matchesSearch =
            name.includes(search) ||
            email.includes(search) ||
            phone.includes(search);

        const matchesStatus =
            selectedStatus === "All" ||
            app.status === selectedStatus;

        const matchesDepartment =
            selectedDepartment === "All" ||
            app.department === selectedDepartment;

        return matchesSearch && matchesStatus && matchesDepartment;

    });


    if (filtered.length === 0) {

        applicationsList.innerHTML = `
            <div class="empty-state">
                <h3>No Applications Found</h3>
                <p>No matching applications are available.</p>
            </div>
        `;

        return;

    }


    applicationsList.innerHTML = filtered.map(function(app) {

        const status = ["Pending", "Approved", "Rejected"].includes(app.status)
            ? app.status
            : "Pending";

        return `

            <div class="applicant-card">

                <h3>${escapeHTML(app.fullname)}</h3>

                <p>
                    <strong>Email:</strong>
                    ${escapeHTML(app.email)}
                </p>

                <p>
                    <strong>Department:</strong>
                    ${escapeHTML(app.department)}
                </p>

                <p>
                    <strong>Status:</strong>
                    <span class="status-${status.toLowerCase()}">
                        ${status}
                    </span>
                </p>

                <div class="applicant-actions">

                    <button data-action="view" data-id="${escapeHTML(app.id)}">
                        View
                    </button>

                    <button data-action="approve" data-id="${escapeHTML(app.id)}">
                        Approve
                    </button>

                    <button data-action="reject" data-id="${escapeHTML(app.id)}">
                        Reject
                    </button>

                    <button data-action="delete" data-id="${escapeHTML(app.id)}">
                        Delete
                    </button>

                </div>

            </div>

        `;

    }).join("");

}


// ======================================
// APPLICATION ACTIONS
// ======================================

applicationsList.addEventListener("click", async function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) {
        return;
    }

    const id = button.dataset.id;

    const action = button.dataset.action;

    const app = applications.find(item => item.id === id);

    if (!app) {
        return;
    }

    if (action === "view") {

        alert(
            "Name: " + (app.fullname || "") +
            "\nAge: " + (app.age || "") +
            "\nEmail: " + (app.email || "") +
            "\nPhone: " + (app.phone || "") +
            "\nCountry: " + (app.country || "") +
            "\nDepartment: " + (app.department || "") +
            "\nSkills: " + (app.skills || "") +
            "\nReason: " + (app.reason || "") +
            "\nStatus: " + (app.status || "Pending")
        );

    }

    if (action === "approve") {
        await changeStatus(id, "Approved");
    }

    if (action === "reject") {
        await changeStatus(id, "Rejected");
    }

    if (action === "delete") {

        if (confirm("Delete this application permanently?")) {

            await removeApplication(id);

        }

    }

});


// ======================================
// CHANGE APPLICATION STATUS
// ======================================

async function changeStatus(id, status) {

    try {

        await updateDoc(
            doc(db, APPLICATIONS_COLLECTION, id),
            {
                status: status
            }
        );

        await loadApplications();

    } catch (error) {

        alert("Unable to update application.");

        console.error(error);

    }

}


// ======================================
// DELETE APPLICATION
// ======================================

async function removeApplication(id) {

    try {

        await deleteDoc(
            doc(db, APPLICATIONS_COLLECTION, id)
        );

        await loadApplications();

    } catch (error) {

        alert("Unable to delete application.");

        console.error(error);

    }

}


// ======================================
// SEARCH AND FILTERS
// ======================================

searchInput.addEventListener("input", displayApplications);

statusFilter.addEventListener("change", displayApplications);

departmentFilter.addEventListener("change", displayApplications);


// ======================================
// ANALYTICS CHART
// ======================================

function createChart() {

    const canvas = document.getElementById("applicationChart");

    if (!canvas || typeof Chart === "undefined") {
        return;
    }

    const pending = applications.filter(
        app => app.status === "Pending"
    ).length;

    const approved = applications.filter(
        app => app.status === "Approved"
    ).length;

    const rejected = applications.filter(
        app => app.status === "Rejected"
    ).length;

    if (applicationChart) {
        applicationChart.destroy();
    }

    applicationChart = new Chart(canvas, {

        type: "doughnut",

        data: {

            labels: [
                "Pending",
                "Approved",
                "Rejected"
            ],

            datasets: [{

                data: [
                    pending,
                    approved,
                    rejected
                ],

                backgroundColor: [
                    "#00bfff",
                    "#00cc88",
                    "#ff5555"
                ]

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: {
                    position: "bottom",
                    labels: {
                        color: "#ffffff"
                    }
                }

            }

        }

    });

}


// ======================================
// EXPORT CSV
// ======================================

exportButton.addEventListener("click", function() {

    if (applications.length === 0) {

        alert("No applications available.");

        return;

    }

    const headers = [
        "Name",
        "Age",
        "Email",
        "Phone",
        "Country",
        "Department",
        "Skills",
        "Reason",
        "Status"
    ];

    const rows = applications.map(function(app) {

        return [
            app.fullname,
            app.age,
            app.email,
            app.phone,
            app.country,
            app.department,
            app.skills,
            app.reason,
            app.status
        ];

    });

    function csvValue(value) {

        return '"' + String(value ?? "").replace(/"/g, '""') + '"';

    }

    const csv = [
        headers,
        ...rows
    ].map(row => row.map(csvValue).join(",")).join("\n");

    const blob = new Blob(
        ["\uFEFF" + csv],
        {
            type: "text/csv;charset=utf-8;"
        }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = "EMINEX_Applications.csv";

    link.click();

    URL.revokeObjectURL(url);

});


// ======================================
// RECRUITMENT SETTINGS
// ======================================

function updateRecruitmentStatus() {

    const isOpen =
        localStorage.getItem("eminexRecruitmentOpen") !== "false";

    recruitmentToggle.checked = isOpen;

    recruitmentStatus.textContent = isOpen
        ? "Recruitment is OPEN."
        : "Recruitment is CLOSED.";

}

recruitmentToggle.addEventListener("change", function() {

    localStorage.setItem(
        "eminexRecruitmentOpen",
        recruitmentToggle.checked
    );

    updateRecruitmentStatus();

});