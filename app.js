// ===============================
// DATA STORAGE (using MySQL backend)
// ===============================
let students = [];
let attendanceRecords = []; // { date: 'YYYY-MM-DD', studentId: number, status: 'Present' | 'Absent' }
let studentIdCounter = 1;

// API Base URLs
const API_STUDENTS = 'api_students.php';
const API_ATTENDANCE = 'api_attendance.php';

// ===============================
// AUTH HELPERS (for index.html / dashboard)
// ===============================
function checkAuth() {
    // If user is not logged in, send to login page
    const isLoggedIn = localStorage.getItem("isLoggedIn");
    if (!sessionStorage.getItem("loggedIn")) {
         window.location.href = "login.html";
}
    }

function setupLogout() {
    const logoutBtn = document.getElementById("logout-btn");
    if (!logoutBtn) return;

    logoutBtn.addEventListener("click", () => {
        const ok = confirm("Are you sure you want to logout?");
        if (!ok) return;

        // Clear login state (but keep students & attendance data)
        localStorage.removeItem("isLoggedIn");
        window.location.href = "login.html";
    });
}

// ===============================
// FETCH HELPERS (for API calls)
// ===============================
async function fetchAPI(endpoint, options = {}) {
    try {
        const response = await fetch(endpoint, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            }
        });
        
        // Check if response is ok
        if (!response.ok) {
            console.error(`API Error: HTTP ${response.status}`, endpoint);
            return { success: false, error: `HTTP ${response.status}` };
        }
        
        const data = await response.json();
        
        // Log successful API calls for debugging
        console.log(`✅ API Call Success: ${endpoint}`, data);
        
        return data;
    } catch (error) {
        console.error('❌ API Error:', endpoint, error);
        return { success: false, error: error.message };
    }
}

// ===============================
// Load / Save data (from MySQL via API)
// ===============================
async function loadStoredData() {
    try {
        console.log('🔄 Loading data from MySQL...');
        
        // Load students
        const studentResponse = await fetchAPI(`${API_STUDENTS}?action=getAll`);
        if (studentResponse.success) {
            students = studentResponse.data || [];
            console.log(`✅ Loaded ${students.length} students`);
            if (students.length > 0) {
                studentIdCounter = Math.max(...students.map(s => s.id)) + 1;
            }
        } else {
            console.error('❌ Failed to load students:', studentResponse.error);
            // Show user-friendly error
            alert('Warning: Could not load students. Database connection may have failed.');
        }

        // Load attendance records
        const attendanceResponse = await fetchAPI(`${API_ATTENDANCE}?action=getAll`);
        if (attendanceResponse.success) {
            attendanceRecords = (attendanceResponse.data || []).map(record => ({
                studentId: record.studentId,
                date: record.date,
                status: record.status
            }));
            console.log(`✅ Loaded ${attendanceRecords.length} attendance records`);
        } else {
            console.error('❌ Failed to load attendance:', attendanceResponse.error);
            // Show user-friendly error
            alert('Warning: Could not load attendance records. Database connection may have failed.');
        }
        
        console.log('✅ Data loading complete');
    } catch (e) {
        console.error("❌ Could not load stored data:", e);
        alert('Error loading data from database. Please check your database connection.');
    }
}

async function saveData() {
    // Data is saved to MySQL directly via API calls, no need for localStorage
    // This function is kept for compatibility but data is already in MySQL
    console.log('✅ Data operations complete - MySQL database updated');
}

// ===============================
// SECTION NAVIGATION (SIDEBAR)
// ===============================
function setupSectionNavigation() {
    const navItems = document.querySelectorAll(".sidebar li[data-section]");
    const sections = document.querySelectorAll("main section");
    const sectionTitle = document.getElementById("section-title");

    function showSection(sectionId, titleText) {
        sections.forEach(sec => {
            sec.style.display = (sec.id === sectionId) ? "block" : "none";
        });
        if (sectionTitle) {
            // Just show main part of label (before any brackets)
            sectionTitle.textContent = titleText.split("(")[0].trim();
        }
    }

    // Default: show dashboard
    showSection("dashboard-section", "Dashboard");

    navItems.forEach(item => {
        item.addEventListener("click", () => {
            navItems.forEach(i => i.classList.remove("active"));
            item.classList.add("active");
            const sectionId = item.getAttribute("data-section");
            const labelEl = item.querySelector(".label") || item;
            const labelText = labelEl.textContent || "Dashboard";
            showSection(sectionId, labelText);
        });
    });
}

// ===============================
// DASHBOARD COUNTS + CHART
// ===============================
function updateDashboardCounts() {
    const totalClassesEl = document.getElementById("total-classes");
    const totalStudentsEl = document.getElementById("total-students");
    const todayPresentEl = document.getElementById("today-present");
    const todayAbsentEl = document.getElementById("today-absent");

    if (totalStudentsEl) totalStudentsEl.textContent = students.length.toString();

    // Count distinct course+semester as classes
    const classSet = new Set(students.map(s => `${s.course}|${s.semester}`));
    if (totalClassesEl) totalClassesEl.textContent = classSet.size.toString();

    const today = new Date().toISOString().slice(0, 10);
    const todaysRecords = attendanceRecords.filter(r => r.date === today);

    const presentCount = todaysRecords.filter(r => r.status === "Present").length;
    const absentCount = todaysRecords.filter(r => r.status === "Absent").length;

    if (todayPresentEl) todayPresentEl.textContent = presentCount.toString();
    if (todayAbsentEl) todayAbsentEl.textContent = absentCount.toString();

    drawAttendanceOverviewChart(today);
}

// ===============================
// ADD STUDENT
// ===============================
function renderStudentTable() {
    const tbody = document.querySelector("#student-table tbody");
    if (!tbody) return;

    tbody.innerHTML = "";
    students.forEach((s, index) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${index + 1}</td>
            <td>${s.name}</td>
            <td>${s.fatherName}</td>
            <td>${s.phone}</td>
            <td>${s.course}</td>
            <td>${s.semester}</td>
        `;
        tbody.appendChild(tr);
    });
}

function setupAddStudentForm() {
    const form = document.getElementById("add-student-form");
    if (!form) return;

    form.addEventListener("submit", async function (e) {
        e.preventDefault();

        const name = document.getElementById("student-name").value.trim();
        const fatherName = document.getElementById("father-name").value.trim();
        const phone = document.getElementById("phone-number").value.trim();
        const course = document.getElementById("course-name").value.trim();
        const semester = document.getElementById("semester").value;

        if (!name || !fatherName || !phone || !course || !semester) {
            alert("Please fill all student details.");
            return;
        }

        // Send to MySQL via API
        const response = await fetchAPI(`${API_STUDENTS}?action=add`, {
            method: 'POST',
            body: JSON.stringify({
                name,
                fatherName,
                phone,
                course,
                semester
            })
        });

        if (response.success) {
            // Reload students from database
            await loadStoredData();
            renderStudentTable();
            updateDashboardCounts();
            form.reset();
            alert("Student added successfully!");
        } else {
            alert("Error adding student: " + (response.error || "Unknown error"));
        }
    });
}

// ===============================
// MARK ATTENDANCE
// ===============================
function setupAttendanceSection() {
    const loadBtn = document.getElementById("load-students-for-attendance");
    const attendanceTbody = document.querySelector("#attendance-table tbody");
    const attendanceForm = document.getElementById("mark-attendance-form");

    if (!loadBtn || !attendanceTbody || !attendanceForm) return;

    // Load students into table based on filter
    loadBtn.addEventListener("click", function () {
        const courseFilter = document.getElementById("attendance-course").value.trim().toLowerCase();
        const semesterFilter = document.getElementById("attendance-semester").value;

        const filtered = students.filter(s => {
            const okCourse = !courseFilter || s.course.toLowerCase().includes(courseFilter);
            const okSemester = !semesterFilter || s.semester === semesterFilter;
            return okCourse && okSemester;
        });

        attendanceTbody.innerHTML = "";
        if (filtered.length === 0) {
            attendanceTbody.innerHTML = `<tr><td colspan="6">No students found for this filter.</td></tr>`;
            return;
        }

        filtered.forEach((s, index) => {
            const tr = document.createElement("tr");
            tr.dataset.studentId = s.id.toString();
            tr.innerHTML = `
                <td>${index + 1}</td>
                <td>${s.name}</td>
                <td>${s.course}</td>
                <td>${s.semester}</td>
                <td>
                    <input type="radio" name="status-${s.id}" value="Present" checked>
                </td>
                <td>
                    <input type="radio" name="status-${s.id}" value="Absent">
                </td>
            `;
            attendanceTbody.appendChild(tr);
        });
    });

    // Save attendance
    attendanceForm.addEventListener("submit", async function (e) {
        e.preventDefault();
        const date = document.getElementById("attendance-date").value;
        if (!date) {
            alert("Please select a date for attendance.");
            return;
        }

        const rows = attendanceTbody.querySelectorAll("tr");
        if (rows.length === 0) {
            alert("No students loaded for attendance.");
            return;
        }

        const records = [];
        rows.forEach(row => {
            const studentId = Number(row.dataset.studentId);
            const selected = row.querySelector("input[type='radio']:checked");
            if (!selected) return;

            const status = selected.value;
            records.push({
                studentId,
                date,
                status
            });
        });

        if (records.length === 0) {
            alert("No attendance records to save.");
            return;
        }

        // Send to MySQL via API
        const response = await fetchAPI(`${API_ATTENDANCE}?action=save`, {
            method: 'POST',
            body: JSON.stringify({ records })
        });

        if (response.success) {
            // Reload attendance from database
            await loadStoredData();
            updateDashboardCounts();
            drawAttendanceOverviewChart(date);
            alert("Attendance saved!");
        } else {
            alert("Error saving attendance: " + (response.error || "Unknown error"));
        }
    });
}

// ===============================
// REPORTS
// ===============================
function setupReportsSection() {
    const dailyBtn = document.getElementById("generate-daily-report");
    const dailyTableBody = document.querySelector("#daily-report-table tbody");

    const monthlyBtn = document.getElementById("generate-monthly-report");
    const monthlyTableBody = document.querySelector("#monthly-report-table tbody");

    // DAILY REPORT
    if (dailyBtn && dailyTableBody) {
        dailyBtn.addEventListener("click", function () {
            const date = document.getElementById("report-date").value;
            if (!date) {
                alert("Please select a date.");
                return;
            }

            const rows = attendanceRecords.filter(r => r.date === date);
            dailyTableBody.innerHTML = "";

            if (rows.length === 0) {
                dailyTableBody.innerHTML = `<tr><td colspan="5">No attendance data for this date.</td></tr>`;
                return;
            }

            rows.forEach((rec, index) => {
                const student = students.find(s => s.id === rec.studentId);
                if (!student) return;

                const tr = document.createElement("tr");
                tr.innerHTML = `
                    <td>${index + 1}</td>
                    <td>${student.name}</td>
                    <td>${student.course}</td>
                    <td>${student.semester}</td>
                    <td>${rec.status}</td>
                `;
                dailyTableBody.appendChild(tr);
            });

            // Also update daily chart based on that date
            drawAttendanceOverviewChart(date);
        });
    }

    // MONTHLY REPORT
    if (monthlyBtn && monthlyTableBody) {
        monthlyBtn.addEventListener("click", function () {
            const month = document.getElementById("report-month").value; // format YYYY-MM
            const studentNameFilter = document
                .getElementById("report-student")
                .value.trim()
                .toLowerCase();

            if (!month) {
                alert("Please select a month.");
                return;
            }

            const monthRecords = attendanceRecords.filter(r => r.date.startsWith(month));
            monthlyTableBody.innerHTML = "";

            if (monthRecords.length === 0) {
                monthlyTableBody.innerHTML = `<tr><td colspan="7">No attendance data for this month.</td></tr>`;
                drawMonthlyAttendanceChart(0, 0);
                return;
            }

            // Aggregate per student
            const statsByStudent = {};
            monthRecords.forEach(rec => {
                const stu = students.find(s => s.id === rec.studentId);
                if (!stu) return;

                // Optional name filter
                if (studentNameFilter && !stu.name.toLowerCase().includes(studentNameFilter)) {
                    return;
                }

                if (!statsByStudent[rec.studentId]) {
                    statsByStudent[rec.studentId] = {
                        student: stu,
                        present: 0,
                        absent: 0
                    };
                }
                if (rec.status === "Present") statsByStudent[rec.studentId].present++;
                if (rec.status === "Absent") statsByStudent[rec.studentId].absent++;
            });

            const statsArray = Object.values(statsByStudent);
            if (statsArray.length === 0) {
                monthlyTableBody.innerHTML = `<tr><td colspan="7">No data for this student/month combination.</td></tr>`;
                drawMonthlyAttendanceChart(0, 0);
                return;
            }

            let totalPresent = 0;
            let totalAbsent = 0;

            statsArray.forEach((entry, index) => {
                const total = entry.present + entry.absent;
                const percent = total === 0 ? 0 : Math.round((entry.present / total) * 100);

                totalPresent += entry.present;
                totalAbsent += entry.absent;

                const tr = document.createElement("tr");
                tr.innerHTML = `
                    <td>${index + 1}</td>
                    <td>${entry.student.name}</td>
                    <td>${entry.student.course}</td>
                    <td>${entry.student.semester}</td>
                    <td>${entry.present}</td>
                    <td>${entry.absent}</td>
                    <td>${percent}%</td>
                `;
                monthlyTableBody.appendChild(tr);
            });

            drawMonthlyAttendanceChart(totalPresent, totalAbsent);
        });
    }
}

// ===============================
// SIMPLE CANVAS BAR CHARTS (VANILLA JS)
// ===============================
function drawBarChart(canvasId, labels, values, colors) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const width = canvas.offsetWidth || 600;
    const height = 280;

    // Set real size
    canvas.width = width;
    canvas.height = height;

    ctx.clearRect(0, 0, width, height);

    const maxVal = Math.max(...values, 1);
    const padding = 40;
    const barAreaWidth = width - padding * 2;
    const barWidth = barAreaWidth / values.length * 0.6;
    const gap = barAreaWidth / values.length * 0.4;

    // Axis
    ctx.strokeStyle = "#d1d5db";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padding, padding / 2);
    ctx.lineTo(padding, height - padding);
    ctx.lineTo(width - padding, height - padding);
    ctx.stroke();

    // Bars
    values.forEach((val, i) => {
        const x = padding + i * (barWidth + gap) + gap / 2;
        const barHeight = (val / maxVal) * (height - padding * 2);
        const y = height - padding - barHeight;

        ctx.fillStyle = colors[i] || "#2563eb";
        if (ctx.roundRect) {
            ctx.beginPath();
            ctx.roundRect(x, y, barWidth, barHeight, 6);
            ctx.fill();
        } else {
            ctx.fillRect(x, y, barWidth, barHeight);
        }

        // Value above bar
        ctx.fillStyle = "#374151";
        ctx.font = "12px Arial";
        ctx.textAlign = "center";
        ctx.fillText(val.toString(), x + barWidth / 2, y - 5);

        // Label under bar
        ctx.fillStyle = "#6b7280";
        ctx.font = "12px Arial";
        ctx.fillText(labels[i], x + barWidth / 2, height - padding + 16);
    });
}

// Overview chart = Present vs Absent for selected date
function drawAttendanceOverviewChart(dateStr) {
    const canvasId = "attendanceChart";
    const records = attendanceRecords.filter(r => r.date === dateStr);
    const present = records.filter(r => r.status === "Present").length;
    const absent = records.filter(r => r.status === "Absent").length;

    drawBarChart(canvasId, ["Present", "Absent"], [present, absent], ["#22c55e", "#ef4444"]);
}

// Monthly chart = total Present vs Absent in a month
function drawMonthlyAttendanceChart(totalPresent, totalAbsent) {
    drawBarChart(
        "monthlyAttendanceChart",
        ["Present", "Absent"],
        [totalPresent, totalAbsent],
        ["#22c55e", "#ef4444"]
    );
}

// ===============================
// OPTIONAL: DARK THEME TOGGLE (if you added button #theme-toggle)
// ===============================
function setupThemeToggle() {
    const themeToggleBtn = document.getElementById("theme-toggle");
    if (!themeToggleBtn) return;

    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") {
        document.body.classList.add("dark");
        themeToggleBtn.textContent = "Light Mode";
    }

    themeToggleBtn.addEventListener("click", function () {
        document.body.classList.toggle("dark");
        const isDark = document.body.classList.contains("dark");
        themeToggleBtn.textContent = isDark ? "Light Mode" : "Dark Mode";
        localStorage.setItem("theme", isDark ? "dark" : "light");
    });
}

// ===============================
// INIT
// ===============================
document.addEventListener("DOMContentLoaded", async function () {
    console.log('🚀 Initializing application...');
    
    // Auth check first
    checkAuth();
    console.log('✅ Auth check passed');

    // Load data from database
    console.log('📊 Loading data from MySQL database...');
    await loadStoredData();
    
    // Setup UI
    console.log('🎨 Setting up UI...');
    setupSectionNavigation();
    setupAddStudentForm();
    setupAttendanceSection();
    setupReportsSection();
    setupThemeToggle();
    setupLogout();
    
    // Render initial data
    console.log('📋 Rendering data on page...');
    renderStudentTable();
    updateDashboardCounts();
    
    console.log('✅ Application initialized successfully!');
    console.log(`📊 Students: ${students.length}, Attendance Records: ${attendanceRecords.length}`);
});
