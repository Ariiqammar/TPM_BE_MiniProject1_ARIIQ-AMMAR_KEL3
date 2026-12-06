
let stations = [
    { id: "VP-01", name: "Charger 01", power: 22 },
    { id: "VP-02", name: "Charger 02", power: 22 },
    { id: "VP-03", name: "Charger 03", power: 50 },
    { id: "VP-04", name: "Charger 04", power: 50 },
    { id: "VP-05", name: "Charger 05", power: 22 }
];

let sessions = [];
let nextId = 1;
let editId = 0;

let form = document.getElementById("session-form");

function showMessage(text, color) {
    document.getElementById("message").innerHTML = text;
    document.getElementById("message").style.color = color;
}

function safeText(text) {
    return String(text).replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function showStationOptions() {
    let select = document.getElementById("station");

    select.innerHTML = '<option value="">Choose station</option>';

    for (let i = 0; i < stations.length; i++) {
        let boleh = true;

        for (let j = 0; j < sessions.length; j++) {
            if (sessions[j].stationId === stations[i].id &&
                sessions[j].status === "Charging" &&
                sessions[j].id !== editId) {
                boleh = false;
            }
        }

        if (boleh === true) {
            select.innerHTML += '<option value="' + stations[i].id + '">' +
                stations[i].id + ' - ' + stations[i].name + '</option>';
        }
    }
}

function showStations() {
    let output = "";

    for (let i = 0; i < stations.length; i++) {
        let status = "Available";

        for (let j = 0; j < sessions.length; j++) {
            if (sessions[j].stationId === stations[i].id &&
                sessions[j].status === "Charging") {
                status = "Charging";
            }
        }

        let color = "available";

        if (status === "Charging") {
            color = "busy";
        }

        output += '<div class="station-card">';
        output += '<h3>' + stations[i].name + '</h3>';
        output += '<p>ID: ' + stations[i].id + '</p>';
        output += '<p>Power: ' + stations[i].power + ' kW</p>';
        output += '<p class="' + color + '">' + status + '</p>';
        output += '</div>';
    }

    document.getElementById("station-list").innerHTML = output;
}

function showSummary() {
    let charging = 0;
    let completed = 0;

    for (let i = 0; i < sessions.length; i++) {
        if (sessions[i].status === "Charging") {
            charging++;
        }

        if (sessions[i].status === "Completed") {
            completed++;
        }
    }

    document.getElementById("total-stations").innerHTML = stations.length;
    document.getElementById("total-charging").innerHTML = charging;
    document.getElementById("total-available").innerHTML = stations.length - charging;
    document.getElementById("total-completed").innerHTML = completed;
}

function showSessions() {
    let output = "";
    let search = document.getElementById("search").value.toLowerCase();
    let filter = document.getElementById("filter").value;
    let found = 0;

    for (let i = 0; i < sessions.length; i++) {
        let name = sessions[i].owner.toLowerCase();
        let plate = sessions[i].plate.toLowerCase();

        let searchMatch = name.includes(search) || plate.includes(search);
        let filterMatch = filter === "All" || filter === sessions[i].status;

        if (searchMatch && filterMatch) {
            let power = 0;

            for (let j = 0; j < stations.length; j++) {
                if (stations[j].id === sessions[i].stationId) {
                    power = stations[j].power;
                }
            }

            output += '<div class="session-card">';
            output += '<h3>Session #' + sessions[i].id + '</h3>';
            output += '<p>Station: ' + sessions[i].stationId + '</p>';
            output += '<p>Customer: ' + safeText(sessions[i].owner) + '</p>';
            output += '<p>Vehicle: ' + safeText(sessions[i].plate) + '</p>';
            output += '<p>Battery: ' + sessions[i].start + '% to ' + sessions[i].target + '%</p>';
            output += '<p>Power: ' + power + ' kW</p>';
            output += '<p>Status: ' + sessions[i].status + '</p>';

            output += '<div class="session-buttons">';
            output += '<button class="edit-button" onclick="editSession(' + sessions[i].id + ')">Edit</button>';
            output += '<button class="delete-button" onclick="deleteSession(' + sessions[i].id + ')">Delete</button>';
            output += '</div>';

            output += '</div>';

            found++;
        }
    }

    if (found === 0) {
        output = '<p class="empty-message">No charging sessions found.</p>';
    }

    document.getElementById("session-list").innerHTML = output;
}

function showAll() {
    showStations();
    showSummary();
    showSessions();
    showStationOptions();
}

function resetForm() {
    form.reset();
    editId = 0;

    document.getElementById("form-title").innerHTML = "Add Charging Session";
    document.getElementById("save-button").innerHTML = "Add Session";

    showStationOptions();
}

form.addEventListener("submit", function(event) {
    event.preventDefault();

    let station = document.getElementById("station").value;
    let owner = document.getElementById("owner").value.trim();
    let plate = document.getElementById("plate").value.trim().toUpperCase();
    let start = document.getElementById("battery-start").value;
    let target = document.getElementById("battery-target").value;
    let status = document.getElementById("status").value;

    start = Number(start);
    target = Number(target);

    if (station === "" || owner === "" || plate === "") {
        showMessage("Please fill in all fields.", "red");
        return;
    }

    if (document.getElementById("battery-start").value === "" ||
        document.getElementById("battery-target").value === "") {
        showMessage("Please fill in battery values.", "red");
        return;
    }

    if (start < 0 || start > 99 || target < 1 || target > 100) {
        showMessage("Battery must be between 0 and 100.", "red");
        return;
    }

    if (target <= start) {
        showMessage("Target must be higher than starting battery.", "red");
        return;
    }

    let occupied = false;

    if (status === "Charging") {
        for (let i = 0; i < sessions.length; i++) {
            if (sessions[i].stationId === station &&
                sessions[i].status === "Charging" &&
                sessions[i].id !== editId) {
                occupied = true;
            }
        }
    }

    if (occupied === true) {
        showMessage("This station is already being used.", "red");
        return;
    }

    if (editId === 0) {
        let newSession = {
            id: nextId,
            stationId: station,
            owner: owner,
            plate: plate,
            start: start,
            target: target,
            status: status
        };

        sessions.push(newSession);
        nextId++;

        showMessage("Session added successfully.", "green");
    } else {
        for (let i = 0; i < sessions.length; i++) {
            if (sessions[i].id === editId) {
                sessions[i].stationId = station;
                sessions[i].owner = owner;
                sessions[i].plate = plate;
                sessions[i].start = start;
                sessions[i].target = target;
                sessions[i].status = status;
            }
        }

        showMessage("Session updated successfully.", "green");
    }

    resetForm();
    showAll();
});

function editSession(id) {
    for (let i = 0; i < sessions.length; i++) {
        if (sessions[i].id === id) {
            editId = id;

            showStationOptions();

            document.getElementById("station").value = sessions[i].stationId;
            document.getElementById("owner").value = sessions[i].owner;
            document.getElementById("plate").value = sessions[i].plate;
            document.getElementById("battery-start").value = sessions[i].start;
            document.getElementById("battery-target").value = sessions[i].target;
            document.getElementById("status").value = sessions[i].status;

            document.getElementById("form-title").innerHTML = "Edit Charging Session";
            document.getElementById("save-button").innerHTML = "Update Session";

            showMessage("Editing session #" + id, "#d97706");

            form.scrollIntoView({ behavior: "smooth" });
        }
    }
}

function deleteSession(id) {
    let answer = confirm("Are you sure you want to delete this session?");

    if (answer === true) {
        for (let i = 0; i < sessions.length; i++) {
            if (sessions[i].id === id) {
                sessions.splice(i, 1);
                break;
            }
        }

        if (editId === id) {
            resetForm();
        }

        showMessage("Session deleted successfully.", "green");
        showAll();
    }
}

document.getElementById("cancel-button").addEventListener("click", function() {
    resetForm();
    showMessage("", "black");
});

document.getElementById("search").addEventListener("input", function() {
    showSessions();
});

document.getElementById("filter").addEventListener("change", function() {
    showSessions();
});

showAll();
