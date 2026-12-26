
const form = document.getElementById("reportForm");

const category = document.getElementById("category");
const locationInput = document.getElementById("location");
const description = document.getElementById("description");
const photoInput = document.getElementById("photo");

const photoPreview = document.getElementById("photoPreview");
const formMessage = document.getElementById("formMessage");

// LOAD SAVED REPORTS
let reports = JSON.parse(
    localStorage.getItem("barangayReports") || "[]"
);

// SAVE REPORTS
function saveReports() {
    localStorage.setItem(
        "barangayReports",
        JSON.stringify(reports)
    );
}

// PHOTO PREVIEW
photoInput.addEventListener("change", function() {

    const file = this.files[0];

    if (!file) {
        photoPreview.style.display = "none";
        return;
    }

    if (!file.type.startsWith("image/")) {
        alert("Please select an image file.");
        this.value = "";
        photoPreview.style.display = "none";
        return;
    }

    const reader = new FileReader();

    reader.onload = function(event) {
        photoPreview.src = event.target.result;
        photoPreview.style.display = "block";
    };

    reader.readAsDataURL(file);
});

// SUBMIT REPORT
form.addEventListener("submit", function(event) {

    event.preventDefault();

    const file = photoInput.files[0];

    if (file && file.size > 1024 * 1024) {
        alert("Please choose an image smaller than 1 MB.");
        return;
    }

    function createReport(photoData = "") {

        const newReport = {
            id: "BF-" + Date.now(),
            category: category.value,
            location: locationInput.value,
            description: description.value,
            photo: photoData,
            date: new Date().toLocaleDateString(),
            status: "Pending"
        };

        reports.unshift(newReport);

        saveReports();
        renderReports();

        form.reset();

        photoPreview.src = "";
        photoPreview.style.display = "none";

        formMessage.textContent =
            "✓ Your report has been submitted successfully!";

        formMessage.style.color = "#1d8a5a";

        setTimeout(() => {
            formMessage.textContent = "";
        }, 4000);
    }

    if (file) {

        const reader = new FileReader();

        reader.onload = function(event) {
            createReport(event.target.result);
        };

        reader.onerror = function() {
            alert("Unable to read the selected photo.");
        };

        reader.readAsDataURL(file);

    } else {
        createReport();
    }

});

// UPDATE REPORT STATUS
function updateStatus(id) {

    const report = reports.find(item => item.id === id);

    if (!report) return;

    if (report.status === "Pending") {
        report.status = "In Progress";
    }

    else if (report.status === "In Progress") {
        report.status = "Resolved";
    }

    else {
        report.status = "Pending";
    }

    saveReports();
    renderReports();
}

// STATUS CLASS
function getStatusClass(status) {

    if (status === "Pending") {
        return "status-pending";
    }

    if (status === "In Progress") {
        return "status-progress";
    }

    return "status-resolved";
}

// MAP MARKER COLOR
function getMarkerClass(status) {

    if (status === "Pending") {
        return "marker-red";
    }

    if (status === "In Progress") {
        return "marker-yellow";
    }

    return "marker-green";
}

// DISPLAY REPORTS
function renderReports() {

    const reportList = document.getElementById("reportList");
    const emptyMessage = document.getElementById("emptyMessage");
    const mapMarkers = document.getElementById("mapMarkers");

    reportList.innerHTML = "";
    mapMarkers.innerHTML = "";

    // UPDATE DASHBOARD COUNTS

    document.getElementById("totalCount").textContent =
        reports.length;

    document.getElementById("pendingCount").textContent =
        reports.filter(r => r.status === "Pending").length;

    document.getElementById("progressCount").textContent =
        reports.filter(r => r.status === "In Progress").length;

    document.getElementById("resolvedCount").textContent =
        reports.filter(r => r.status === "Resolved").length;

    // EMPTY STATE

    emptyMessage.style.display =
        reports.length === 0 ? "block" : "none";

    // DISPLAY EACH REPORT

    reports.forEach((report, index) => {

        const row = document.createElement("tr");

        const values = [
            report.id,
            report.category,
            report.location,
            report.date
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        // STATUS COLUMN

        const statusCell = document.createElement("td");

        const statusBadge = document.createElement("span");

        statusBadge.className =
            "status " + getStatusClass(report.status);

        statusBadge.textContent = report.status;

        statusCell.appendChild(statusBadge);
        row.appendChild(statusCell);

        // ACTION COLUMN

        const actionCell = document.createElement("td");

        const actionButton = document.createElement("button");

        actionButton.className = "action-btn";
        actionButton.textContent = "Update";

        actionButton.addEventListener("click", function() {
            updateStatus(report.id);
        });

        actionCell.appendChild(actionButton);
        row.appendChild(actionCell);

        reportList.appendChild(row);

        // ADD MAP MARKER

        const marker = document.createElement("div");

        marker.className =
            "map-marker " + getMarkerClass(report.status);

        // Demo coordinates for the visual map
        const positions = [
            [20, 25],
            [75, 30],
            [28, 72],
            [70, 75],
            [50, 18],
            [85, 50],
            [15, 55],
            [55, 85]
        ];

        const position = positions[index % positions.length];

        marker.style.left = position[0] + "%";
        marker.style.top = position[1] + "%";

        marker.title =
            report.category + " - " + report.location +
            " (" + report.status + ")";

        mapMarkers.appendChild(marker);

    });

}

// INITIAL LOAD
renderReports();