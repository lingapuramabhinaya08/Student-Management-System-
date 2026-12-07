
// =====================================
// ATTENDPRO - DAY 3 JAVASCRIPT
// STEP 1: STUDENT MANAGEMENT
// =====================================

// Page navigation
function showPage(pageId) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    const selectedPage = document.getElementById(pageId);

    if (selectedPage) {
        selectedPage.classList.add("active");
    }

    window.scrollTo(0, 0);
}

// Main menu navigation

document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", function(event) {

        // Allow separate HTML pages to open normally
        if (this.getAttribute("href") === "login.html" ||
            this.getAttribute("href") === "register.html") {
            return;
        }

        event.preventDefault();
        showPage(this.dataset.page);
    });
});



// =====================================
// STEP 1: STUDENT MANAGEMENT
// =====================================

let students = JSON.parse(localStorage.getItem("attendproStudents")) || [];
let editingStudentId = null;

// Generate IDs for old student records
students.forEach(student => {
    if (!student.id) {
        student.id = Date.now().toString() + Math.random().toString(36).slice(2);
    }
});

// Save updated student records
localStorage.setItem("attendproStudents", JSON.stringify(students));

function saveStudents() {
    localStorage.setItem("attendproStudents", JSON.stringify(students));
}

// Generate the next student name and roll number separately
// for every class + section. Values cycle from 01/1 to 20/20.
function generateStudentDetails(className, section, excludeId = null) {
    const sectionStudents = students.filter(student =>
        student.studentClass === className &&
        student.section === section &&
        student.id !== excludeId
    );

    const nextNumber = (sectionStudents.length % 20) + 1;

    return {
        name: "SC0123" + String(nextNumber).padStart(2, "0"),
        roll: String(nextNumber)
    };
}

function updateStudentDetails() {
    const className = document.getElementById("studentClass")?.value;
    const section = document.getElementById("studentSection")?.value;

    if (!className || !section) return;

    const details = generateStudentDetails(
        className,
        section,
        editingStudentId
    );

    document.getElementById("studentName").value = details.name;
    document.getElementById("rollNumber").value = details.roll;
}

function displayStudents(list = students) {
    const table = document.getElementById("studentTable");
    if (!table) return;

    table.innerHTML = "";

    list.forEach(student => {
        const row = document.createElement("tr");

        [student.name, student.roll, student.studentClass, student.section]
            .forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value ?? "";
                row.appendChild(cell);
            });

        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.textContent = "Edit";
        editButton.dataset.edit = student.id;

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.dataset.delete = student.id;

        actionCell.append(editButton, deleteButton);
        row.appendChild(actionCell);
        table.appendChild(row);
    });

    ;
function updateDashboard() {
    const count = document.getElementById("dashboardStudents");

    if (count) {
        count.textContent = "600";
    }
}

}

const studentForm = document.getElementById("studentForm");

if (studentForm) {
    studentForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const studentClass = document.getElementById("studentClass").value;
        const section = document.getElementById("studentSection").value;

        if (!studentClass || !section) {
            alert("Please select a class and section.");
            return;
        }

        if (editingStudentId) {
            const student = students.find(item => item.id === editingStudentId);

            if (!student) {
                alert("Student record not found. Please refresh and try again.");
                editingStudentId = null;
                return;
            }

            const sectionChanged =
                student.studentClass !== studentClass ||
                student.section !== section;

            if (sectionChanged) {
                const details = generateStudentDetails(studentClass, section);
                student.name = details.name;
                student.roll = details.roll;
            }

            student.studentClass = studentClass;
            student.section = section;

            editingStudentId = null;
            document.getElementById("studentSubmit").textContent = "Add Student";
        } else {
            const details = generateStudentDetails(studentClass, section);

            students.push({
                id: (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`),
                name: details.name,
                roll: details.roll,
                studentClass,
                section
            });
        }

        saveStudents();
        displayStudents();
        studentForm.reset();

        document.getElementById("studentName").value = "";
        document.getElementById("rollNumber").value = "";
    });
}

// Update generated details when class or section changes
document.getElementById("studentClass")?.addEventListener("change", updateStudentDetails);
document.getElementById("studentSection")?.addEventListener("change", updateStudentDetails);

// EDIT AND DELETE STUDENTS

const studentTable = document.getElementById("studentTable");

if (studentTable) {
    studentTable.addEventListener("click", function(event) {

        const button = event.target.closest("button");

        if (!button) return;

        // EDIT STUDENT
        if (button.dataset.edit) {

            const student = students.find(
                item => item.id === button.dataset.edit
            );

            if (!student) {
                alert("Student not found!");
                return;
            }

            editingStudentId = student.id;

            document.getElementById("studentName").value = student.name;
            document.getElementById("rollNumber").value = student.roll;
            document.getElementById("studentClass").value = student.studentClass;
            document.getElementById("studentSection").value = student.section;

            document.getElementById("studentSubmit").textContent = "Update Student";

            studentForm.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });
        }

        // DELETE STUDENT
        if (button.dataset.delete) {

            const id = button.dataset.delete;

            const confirmDelete = confirm(
                "Are you sure you want to delete this student?"
            );

            if (confirmDelete) {

                students = students.filter(
                    student => student.id !== id
                );

                saveStudents();
                displayStudents();

                alert("Student deleted successfully!");
            }
        }

    });
}

// Search students
const searchStudent = document.getElementById("searchStudent");

if (searchStudent) {
    searchStudent.addEventListener("input", function() {
        const value = this.value.toLowerCase();

        displayStudents(students.filter(student =>
            String(student.name).toLowerCase().includes(value) ||
            String(student.studentClass).toLowerCase().includes(value) ||
            String(student.section).toLowerCase().includes(value) ||
            String(student.roll).includes(value)
        ));
    });
}

function updateDashboard() {
    const count = document.getElementById("dashboardStudents");
    if (count) count.textContent = students.length;
}

// Initial display
displayStudents();


// =====================================
// STEP 2: CLASS MANAGEMENT
// =====================================

let classes = JSON.parse(localStorage.getItem("attendproClasses")) || [];

function saveClasses() {
    localStorage.setItem("attendproClasses", JSON.stringify(classes));
}

function displayClasses(list = classes) {
    const table = document.getElementById("classTable");

    if (!table) return;

    table.innerHTML = "";

    if (list.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="3">No classes found.</td>
            </tr>
        `;
        return;
    }

    list.forEach(item => {
        const row = document.createElement("tr");

        const nameCell = document.createElement("td");
        nameCell.textContent = item.className;

        const sectionCell = document.createElement("td");
        sectionCell.textContent = item.section;

        const actionCell = document.createElement("td");

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.type = "button";
        deleteButton.dataset.deleteClass = item.id;
        deleteButton.className = "btn";

        actionCell.appendChild(deleteButton);

        row.append(nameCell, sectionCell, actionCell);
        table.appendChild(row);
    });

    updateClassDashboard();
}

// Add class
const classForm = document.getElementById("classForm");

if (classForm) {
    classForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const className = document.getElementById("className").value;
        const section = document.getElementById("classSection").value;

        const exists = classes.some(item =>
            item.className === className &&
            item.section === section
        );

        if (exists) {
            alert("This class and section already exist.");
            return;
        }

        classes.push({
            id: Date.now().toString(),
            className,
            section
        });

        saveClasses();
        displayClasses();
        classForm.reset();

        alert("Class added successfully!");
    });
}

// Delete class
const classTable = document.getElementById("classTable");

if (classTable) {
    classTable.addEventListener("click", function(event) {
        const id = event.target.dataset.deleteClass;

        if (!id) return;

        if (confirm("Are you sure you want to delete this class?")) {
            classes = classes.filter(item => item.id !== id);

            saveClasses();
            displayClasses();
        }
    });
}

// Search classes
const searchClass = document.getElementById("searchClass");

if (searchClass) {
    searchClass.addEventListener("input", function() {
        const value = this.value.toLowerCase();

        const filtered = classes.filter(item =>
            item.className.toLowerCase().includes(value) ||
            item.section.toLowerCase().includes(value)
        );

        displayClasses(filtered);
    });
}

// Update dashboard class count
function updateClassDashboard() {
    const total = document.getElementById("dashboardClasses");

    if (total) {
        total.textContent = classes.length;
    }
}

// Load saved classes
displayClasses();

// =====================================
// STEP 3: DAILY ATTENDANCE MANAGEMENT
// =====================================

let attendanceRecords = JSON.parse(
    localStorage.getItem("attendproAttendance")
) || [];

const attendanceDate = document.getElementById("attendanceDate");
const attendanceClass = document.getElementById("attendanceClass");
const loadStudentsButton = document.getElementById("loadStudents");
const saveAttendanceButton = document.getElementById("saveAttendance");

const sectionTables = {
    A: document.getElementById("sectionATable"),
    B: document.getElementById("sectionBTable"),
    C: document.getElementById("sectionCTable")
};

// Set today's date
if (attendanceDate) {
    attendanceDate.value = new Date().toISOString().split("T")[0];
}

// Save attendance records
function saveAttendanceRecords() {
    localStorage.setItem(
        "attendproAttendance",
        JSON.stringify(attendanceRecords)
    );
}

// Update attendance summary
function updateAttendanceSummary() {
    const selects = document.querySelectorAll(".attendance-status");

    let present = 0;
    let absent = 0;
    let other = 0;

    selects.forEach(select => {
        if (select.value === "Present") present++;
        else if (select.value === "Absent") absent++;
        else other++;
    });

    document.getElementById("totalCount").textContent = selects.length;
    document.getElementById("presentCount").textContent = present;
    document.getElementById("absentCount").textContent = absent;
    document.getElementById("otherCount").textContent = other;
}

// Load students for selected class
if (loadStudentsButton) {
    loadStudentsButton.addEventListener("click", function() {
        const selectedClass = attendanceClass.value;
        const selectedDate = attendanceDate.value;

        if (!selectedClass || !selectedDate) {
            alert("Please select a class and date.");
            return;
        }

        Object.values(sectionTables).forEach(table => {
            if (table) table.innerHTML = "";
        });

        const classStudents = students.filter(student =>
            student.studentClass === selectedClass
        );

        if (classStudents.length === 0) {
            alert("No students found for this class.");
            updateAttendanceSummary();
            return;
        }

        classStudents.forEach(student => {
            const section = student.section;
            const table = sectionTables[section];

            if (!table) return;

            const savedRecord = attendanceRecords.find(record =>
                record.studentId === student.id &&
                record.date === selectedDate &&
                record.studentClass === selectedClass
            );

            const row = document.createElement("tr");

            const nameCell = document.createElement("td");
            nameCell.textContent = student.name;

            const rollCell = document.createElement("td");
            rollCell.textContent = student.roll;

            const statusCell = document.createElement("td");

            const statusSelect = document.createElement("select");
            statusSelect.className = "attendance-status";
            statusSelect.dataset.studentId = student.id;

            ["Present", "Absent", "Late", "Leave"].forEach(status => {
                const option = document.createElement("option");
                option.value = status;
                option.textContent = status;
                statusSelect.appendChild(option);
            });

            statusSelect.value = savedRecord
                ? savedRecord.status
                : "Present";

            statusSelect.addEventListener(
                "change",
                updateAttendanceSummary
            );

            statusCell.appendChild(statusSelect);
            row.append(nameCell, rollCell, statusCell);
            table.appendChild(row);
        });

        updateAttendanceSummary();
    });
}

// Save attendance
if (saveAttendanceButton) {
    saveAttendanceButton.addEventListener("click", function() {
        const selectedDate = attendanceDate.value;
        const selectedClass = attendanceClass.value;

        if (!selectedDate || !selectedClass) {
            alert("Please select a class and date.");
            return;
        }

        const selects = document.querySelectorAll(".attendance-status");

        if (selects.length === 0) {
            alert("Please load students first.");
            return;
        }

        selects.forEach(select => {
            const studentId = select.dataset.studentId;

            const student = students.find(item =>
                item.id === studentId
            );

            if (!student) return;

            attendanceRecords = attendanceRecords.filter(record =>
                !(
                    record.studentId === studentId &&
                    record.date === selectedDate &&
                    record.studentClass === selectedClass
                )
            );

            attendanceRecords.push({
                studentId: student.id,
                roll: student.roll,
                name: student.name,
                studentClass: selectedClass,
                section: student.section,
                date: selectedDate,
                status: select.value
            });
        });

        saveAttendanceRecords();

        const message = document.getElementById("attendanceMessage");

        if (message) {
            message.textContent = "Attendance saved successfully!";
        }

        updateAttendanceSummary();
    });
}

// =====================================
// STEP 4: ATTENDANCE REPORT
// =====================================

const reportClass = document.getElementById("reportClass");
const generateReport = document.getElementById("generateReport");
const reportTable = document.getElementById("attendanceReportTable");
const reportSummary = document.getElementById("reportSummary");

if (generateReport) {
    generateReport.addEventListener("click", function() {

        const selectedClass = reportClass.value;

        if (!selectedClass) {
            alert("Please select a class.");
            return;
        }

        reportTable.innerHTML = "";

        const classStudents = students.filter(student =>
            student.studentClass === selectedClass
        );

        if (classStudents.length === 0) {
            reportTable.innerHTML =
                `<tr><td colspan="10">No students found.</td></tr>`;
            reportSummary.textContent = "No student records available.";
            return;
        }

        // Match both new and older attendance records
        function getStudentRecords(student) {
            return attendanceRecords.filter(record =>
                record.studentClass === selectedClass &&
                (
                    record.studentId === student.id ||
                    (
                        !record.studentId &&
                        String(record.roll) === String(student.roll) &&
                        record.section === student.section
                    )
                )
            );
        }

        let totalPresent = 0;
        let totalAbsent = 0;
        let totalLate = 0;
        let totalLeave = 0;

        classStudents.forEach(student => {

            const records = getStudentRecords(student);

            const present = records.filter(r => r.status === "Present").length;
            const absent = records.filter(r => r.status === "Absent").length;
            const late = records.filter(r => r.status === "Late").length;
            const leave = records.filter(r => r.status === "Leave").length;

            const total = records.length;

            const percentage = total > 0
                ? ((present + late) / total * 100).toFixed(2)
                : "0.00";

            const status = total === 0
                ? "No Records"
                : Number(percentage) < 75
                    ? "Low Attendance"
                    : "Good Attendance";

            totalPresent += present;
            totalAbsent += absent;
            totalLate += late;
            totalLeave += leave;

            const row = document.createElement("tr");

            [
                student.name,
                student.roll,
                student.section,
                total,
                present,
                absent,
                late,
                leave,
                percentage + "%",
                status
            ].forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            reportTable.appendChild(row);
        });

        // Class capacity: 20 students × 3 sections
        const totalCapacity = 20 * 3;

        // Count unique dates having saved attendance
        const workingDays = new Set(
            attendanceRecords
                .filter(record =>
                    record.studentClass === selectedClass
                )
                .map(record => record.date)
        ).size;

        // Expected attendance for the entire class capacity
        const totalExpectedAttendance = totalCapacity * workingDays;

        const attendedCount = totalPresent + totalLate;

        const overallPercentage = totalExpectedAttendance > 0
            ? (attendedCount / totalExpectedAttendance * 100).toFixed(2)
            : "0.00";

        reportSummary.innerHTML = `
            <div class="report-summary">
                <h3>Class Attendance Summary</h3>
                <p>Class Capacity: ${totalCapacity}</p>
                <p>Registered Students: ${classStudents.length}</p>
                <p>Working Days: ${workingDays}</p>
                <p>Present: ${totalPresent}</p>
                <p>Absent: ${totalAbsent}</p>
                <p>Late: ${totalLate}</p>
                <p>Leave: ${totalLeave}</p>
                <h3>Overall Attendance: ${overallPercentage}%</h3>
            </div>
        `;
    });
}

// =====================================
// STEP 5: STUDENT ATTENDANCE HISTORY
// =====================================

const historyClass = document.getElementById("historyClass");
const historySection = document.getElementById("historySection");
const historyRoll = document.getElementById("historyRoll");
const historySearch = document.getElementById("historySearch");
const historyTable = document.getElementById("historyTable");

if (historySearch) {

    historySearch.addEventListener("click", function() {

        const selectedClass = historyClass.value;
        const selectedSection = historySection.value;
        const selectedRoll = historyRoll.value.trim();

        historyTable.innerHTML = "";

        if (!selectedClass || !selectedSection || !selectedRoll) {
            alert("Please select class, section and roll number.");
            return;
        }

        const student = students.find(item =>
            item.studentClass === selectedClass &&
            item.section === selectedSection &&
            String(item.roll) === selectedRoll
        );

        if (!student) {
            historyTable.innerHTML = `
                <tr>
                    <td colspan="6">Student not found.</td>
                </tr>
            `;
            return;
        }

        const records = attendanceRecords
            .filter(record =>
                record.studentId === student.id &&
                record.studentClass === selectedClass
            )
            .sort((a, b) => b.date.localeCompare(a.date));

        if (records.length === 0) {
            historyTable.innerHTML = `
                <tr>
                    <td colspan="6">No attendance records found.</td>
                </tr>
            `;
            return;
        }

        records.forEach(record => {

            const row = document.createElement("tr");

            const values = [
                record.date,
                student.name,
                student.roll,
                student.studentClass,
                student.section,
                record.status
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            historyTable.appendChild(row);

        });

    });

}

// =====================================
// STEP 5: LEAVE MANAGEMENT
// =====================================

let leaveApplications = JSON.parse(
    localStorage.getItem("attendproLeaves")
) || [];

// Save leave applications
function saveLeaves() {
    localStorage.setItem(
        "attendproLeaves",
        JSON.stringify(leaveApplications)
    );
}

// Load students into dropdown

// Load students into Leave Management dropdown
function loadLeaveStudents() {
    const dropdown = document.getElementById("leaveStudent");

    if (!dropdown) return;

    // Get the latest student records
    const savedStudents = JSON.parse(
        localStorage.getItem("attendproStudents") || "[]"
    );

    // Refresh the global student array
    students = savedStudents;

    dropdown.innerHTML = '<option value="">Select Student</option>';

    students.forEach(student => {
        const option = document.createElement("option");

        option.value = student.id;
        option.textContent =
            `${student.name} - Roll ${student.roll} - ${student.studentClass} ${student.section}`;

        dropdown.appendChild(option);
    });

    console.log("Students loaded:", students.length);
}



// Display leave applications
function displayLeaves() {
    const table = document.getElementById("leaveTable");

    if (!table) return;

    table.innerHTML = "";

    if (leaveApplications.length === 0) {
        table.innerHTML =
            '<tr><td colspan="9">No leave applications found.</td></tr>';
        return;
    }

    leaveApplications.forEach(leave => {
        const row = document.createElement("tr");

        [
            leave.studentName,
            leave.roll,
            leave.studentClass,
            leave.section,
            leave.fromDate,
            leave.toDate,
            leave.reason,
            leave.status
        ].forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");

        if (leave.status === "Pending") {
            const approveButton = document.createElement("button");
            approveButton.textContent = "Approve";
            approveButton.type = "button";
            approveButton.dataset.approve = leave.id;

            const rejectButton = document.createElement("button");
            rejectButton.textContent = "Reject";
            rejectButton.type = "button";
            rejectButton.dataset.reject = leave.id;

            actionCell.append(approveButton, rejectButton);
        } else {
            actionCell.textContent = "Completed";
        }

        row.appendChild(actionCell);
        table.appendChild(row);
    });
}

// Submit leave application
const leaveForm = document.getElementById("leaveForm");

if (leaveForm) {
    leaveForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const studentId =
            document.getElementById("leaveStudent").value;

        const fromDate =
            document.getElementById("leaveFrom").value;

        const toDate =
            document.getElementById("leaveTo").value;

        const reason =
            document.getElementById("leaveReason").value.trim();

        const student = students.find(
            item => item.id === studentId
        );

        if (!student) {
            alert("Please select a valid student.");
            return;
        }

        if (toDate < fromDate) {
            alert("End date cannot be before start date.");
            return;
        }

        leaveApplications.push({
            id: crypto.randomUUID(),
            studentId: student.id,
            studentName: student.name,
            roll: student.roll,
            studentClass: student.studentClass,
            section: student.section,
            fromDate,
            toDate,
            reason,
            status: "Pending"
        });

        saveLeaves();
        displayLeaves();
        leaveForm.reset();

        document.getElementById("leaveMessage").textContent =
            "Leave application submitted successfully!";
    });
}

// Approve or reject applications
const leaveTable = document.getElementById("leaveTable");

if (leaveTable) {
    leaveTable.addEventListener("click", function(event) {
        const button = event.target.closest("button");

        if (!button) return;

        const id = button.dataset.approve || button.dataset.reject;

        if (!id) return;

        const leave = leaveApplications.find(
            item => item.id === id
        );

        if (!leave) return;

        if (button.dataset.approve) {
            leave.status = "Approved";
        } else {
            leave.status = "Rejected";
        }

        saveLeaves();
        displayLeaves();
    });
}

// Initial display
loadLeaveStudents();
displayLeaves();

// =====================================
// STEP 6: ANALYTICS & INSIGHTS
// =====================================

const analyticsClass = document.getElementById("analyticsClass");
const generateAnalytics = document.getElementById("generateAnalytics");

function generateAttendanceAnalytics() {

    if (!analyticsClass) return;

    const selectedClass = analyticsClass.value;

    if (!selectedClass) {
        alert("Please select a class.");
        return;
    }

    // Get attendance records for selected class
    const records = attendanceRecords.filter(record =>
        record.studentClass === selectedClass
    );

    // Calculate attendance totals
    const total = records.length;

    const present = records.filter(r =>
        r.status === "Present"
    ).length;

    const absent = records.filter(r =>
        r.status === "Absent"
    ).length;

    const late = records.filter(r =>
        r.status === "Late"
    ).length;

    const leave = records.filter(r =>
        r.status === "Leave"
    ).length;

    // Calculate attendance percentage
    const percentage = total > 0
        ? ((present + late) / total * 100).toFixed(2)
        : "0.00";

    // Update overview cards
    document.getElementById("analyticsTotal").textContent = total;
    document.getElementById("analyticsPresent").textContent = present;
    document.getElementById("analyticsAbsent").textContent = absent;
    document.getElementById("analyticsLate").textContent = late;
    document.getElementById("analyticsLeave").textContent = leave;

    document.getElementById("analyticsPercentage").textContent =
        percentage + "%";

    // Section-wise analysis
    const sectionTable =
        document.getElementById("analyticsSectionTable");

    sectionTable.innerHTML = "";

    ["A", "B", "C"].forEach(section => {

        const sectionRecords = records.filter(r =>
            r.section === section
        );

        const sectionTotal = sectionRecords.length;

        const sectionPresent = sectionRecords.filter(r =>
            r.status === "Present"
        ).length;

        const sectionAbsent = sectionRecords.filter(r =>
            r.status === "Absent"
        ).length;

        const sectionLate = sectionRecords.filter(r =>
            r.status === "Late"
        ).length;

        const sectionLeave = sectionRecords.filter(r =>
            r.status === "Leave"
        ).length;

        const sectionPercentage = sectionTotal > 0
            ? ((sectionPresent + sectionLate) /
                sectionTotal * 100).toFixed(2)
            : "0.00";

        const row = document.createElement("tr");

        [
            section,
            sectionTotal,
            sectionPresent,
            sectionAbsent,
            sectionLate,
            sectionLeave,
            sectionPercentage + "%"
        ].forEach(value => {

            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);

        });

        sectionTable.appendChild(row);
    });

    // Attendance performance bars
    const bars = document.getElementById("analyticsBars");

    bars.innerHTML = "";

    const performanceData = [
        { name: "Present", value: present },
        { name: "Absent", value: absent },
        { name: "Late", value: late },
        { name: "Leave", value: leave }
    ];

    performanceData.forEach(item => {

        const percentageValue = total > 0
            ? (item.value / total * 100)
            : 0;

        const wrapper = document.createElement("div");
        wrapper.style.marginBottom = "18px";

        const label = document.createElement("p");
        label.textContent =
            `${item.name}: ${item.value} (${percentageValue.toFixed(2)}%)`;

        const track = document.createElement("div");
        track.style.width = "100%";
        track.style.height = "16px";
        track.style.background = "#e5e7eb";
        track.style.borderRadius = "10px";
        track.style.overflow = "hidden";

        const bar = document.createElement("div");
        bar.style.width = percentageValue + "%";
        bar.style.height = "100%";
        bar.style.background = "#2563eb";
        bar.style.borderRadius = "10px";

        track.appendChild(bar);
        wrapper.append(label, track);
        bars.appendChild(wrapper);
    });

    // Analytics summary
    const summary = document.getElementById("analyticsSummary");

    const workingDays = new Set(
        records.map(record => record.date)
    ).size;

    if (total === 0) {
        summary.textContent =
            "No attendance records are available for this class.";
    } else {
        summary.textContent =
            `${selectedClass} has ${total} attendance records ` +
            `across ${workingDays} recorded dates. ` +
            `${present} students were marked Present, ` +
            `${absent} Absent, ${late} Late and ${leave} on Leave. ` +
            `The overall attendance rate is ${percentage}%.`;
    }
}

// Generate analytics button
if (generateAnalytics) {
    generateAnalytics.addEventListener(
        "click",
        generateAttendanceAnalytics
    );
}

// =====================================
// END OF STEP 6
// =====================================

// ================================
// NOTIFICATIONS
// ================================

let notifications = JSON.parse(
    localStorage.getItem("attendproNotifications")
) || [];

function saveNotifications() {
    localStorage.setItem(
        "attendproNotifications",
        JSON.stringify(notifications)
    );
}

function addNotification(message, type = "General") {
    notifications.unshift({
        id: Date.now() + Math.random(),
        date: new Date().toLocaleString(),
        message: message,
        type: type,
        read: false
    });

    saveNotifications();
    displayNotifications();
}

function displayNotifications() {
    const table = document.getElementById("notificationTable");
    const total = document.getElementById("totalNotifications");
    const unread = document.getElementById("unreadNotifications");

    if (!table || !total || !unread) return;

    total.textContent = notifications.length;
    unread.textContent = notifications.filter(n => !n.read).length;

    table.innerHTML = "";

    if (notifications.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="5">No notifications available.</td>
            </tr>
        `;
        return;
    }

    notifications.forEach(notification => {
        const row = document.createElement("tr");

        const dateCell = document.createElement("td");
        dateCell.textContent = notification.date;

        const messageCell = document.createElement("td");
        messageCell.textContent = notification.message;

        const typeCell = document.createElement("td");
        typeCell.textContent = notification.type;

        const statusCell = document.createElement("td");
        statusCell.textContent = notification.read ? "Read" : "Unread";

        const actionCell = document.createElement("td");

        const readButton = document.createElement("button");
        readButton.textContent = notification.read
            ? "Mark Unread"
            : "Mark Read";
        readButton.type = "button";
        readButton.dataset.read = notification.id;

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.type = "button";
        deleteButton.dataset.delete = notification.id;

        actionCell.append(readButton, deleteButton);
        row.append(dateCell, messageCell, typeCell, statusCell, actionCell);
        table.appendChild(row);
    });
}

// Mark read/unread or delete a notification
document.getElementById("notificationTable")?.addEventListener("click", function(event) {
    const readId = event.target.dataset.read;
    const deleteId = event.target.dataset.delete;

    if (readId) {
        const notification = notifications.find(
            n => String(n.id) === readId
        );

        if (notification) {
            notification.read = !notification.read;
        }
    }

    if (deleteId) {
        notifications = notifications.filter(
            n => String(n.id) !== deleteId
        );
    }

    saveNotifications();
    displayNotifications();
});

// Clear all notifications
document.getElementById("clearNotifications")?.addEventListener("click", function() {
    if (confirm("Are you sure you want to clear all notifications?")) {
        notifications = [];
        saveNotifications();
        displayNotifications();
    }
});

// Display saved notifications when the page loads
displayNotifications();

// CONNECT LEAVE MANAGEMENT WITH NOTIFICATIONS

leaveApplications.forEach(leave => {

    const notificationKey = `leave-${leave.id}-${leave.status}`;

    const alreadyExists = notifications.some(
        n => n.notificationKey === notificationKey
    );

    if (!alreadyExists) {

        const message = `Student ${leave.studentName}'s leave request for ${leave.reason} has been ${leave.status.toLowerCase()}.`;

        notifications.unshift({
            id: Date.now() + Math.random(),
            notificationKey: notificationKey,
            date: new Date().toLocaleString(),
            message: message,
            type: "Leave Update",
            read: false
        });
    }

});

saveNotifications();
displayNotifications();
