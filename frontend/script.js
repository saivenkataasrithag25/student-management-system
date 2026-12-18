// ===================================
// ADMIN AUTHENTICATION CHECK
// ===================================

const adminToken = localStorage.getItem("adminToken");

if (!adminToken) {
    window.location.replace("/");
}

// ===================================
// API CONFIGURATION
// ===================================

const API_URL = "/api";

// ===================================
// DISPLAY ADMIN USERNAME
// ===================================

const adminUser = JSON.parse(
    localStorage.getItem("adminUser") || "null"
);

const adminUsername = document.getElementById("adminUsername");

if (adminUsername && adminUser) {
    adminUsername.textContent = adminUser.username;
}

const studentTable = document.getElementById("studentTable");
const courseTable = document.getElementById("courseTable");
const courseList = document.getElementById("courseList");

const studentForm = document.getElementById("studentForm");
const courseForm = document.getElementById("courseForm");

const showFormBtn = document.getElementById("showFormBtn");
const cancelBtn = document.getElementById("cancelBtn");

const showCourseFormBtn = document.getElementById("showCourseFormBtn");
const cancelCourseBtn = document.getElementById("cancelCourseBtn");

const message = document.getElementById("message");

const studentSearch = document.getElementById("studentSearch");
const filterCourse = document.getElementById("filterCourse");
const filterStatus = document.getElementById("filterStatus");
const resetFiltersBtn = document.getElementById("resetFiltersBtn");
const recentStudentsTable = document.getElementById("recentStudentsTable");
const activityList = document.getElementById("activityList");
const toast = document.getElementById("toast");

let students = [];
let courses = [];
let filteredStudents = [];

let currentPage = 1;
let studentsPerPage = 5;
let enrollmentChart = null;
let editingStudentId = null;
let editingCourseId = null;

// ==============================
// COMMON FUNCTIONS
// ==============================

function showMessage(text, isError = false) {
    message.textContent = text;
    message.style.color = isError ? "#dc2626" : "#15803d";
    if (toast) {
        toast.textContent = text;
        toast.className = `toast show ${isError ? "error" : "success"}`;
        window.setTimeout(() => toast.classList.remove("show"), 3500);
    }
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}


async function apiRequest(url, options = {}) {
    const token = localStorage.getItem("adminToken");

    if (!token) {
        window.location.replace("/");
        throw new Error("Please log in to continue.");
    }

    const response = await fetch(url, {
        ...options,
        headers: {
            ...options.headers,
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        }
    });

    if (response.status === 401) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminUser");

        window.location.replace("/");
        throw new Error("Your session has expired. Please log in again.");
    }

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Something went wrong.");
    }

    return result;
}


function getArray(result) {
    if (Array.isArray(result)) return result;
    if (Array.isArray(result.data)) return result.data;
    return [];
}

// ==============================
// STUDENT MANAGEMENT
// ==============================

async function loadStudents() {
    try {
        const result = await apiRequest(`${API_URL}/students`);
        students = getArray(result);

        displayStudents();
        displayRecentRegistrations();
        updateDashboard();

    } catch (error) {
        studentTable.innerHTML =
            `<tr><td colspan="7">${escapeHTML(error.message)}</td></tr>`;
    }
}


function displayStudents() {
    const searchValue = studentSearch.value.toLowerCase().trim();
    const selectedCourse = filterCourse.value;
    const selectedStatus = filterStatus.value;

    filteredStudents = students.filter(student => {
        const matchesSearch =
            (student.name || "").toLowerCase().includes(searchValue) ||
            (student.email || "").toLowerCase().includes(searchValue) ||
            (student.phone || "").toLowerCase().includes(searchValue);

        const matchesCourse =
            !selectedCourse ||
            String(student.course_id || "") === selectedCourse;

        const matchesStatus =
            !selectedStatus ||
            student.status === selectedStatus;

        return matchesSearch && matchesCourse && matchesStatus;
    });

    const totalPages = Math.max(
        1,
        Math.ceil(filteredStudents.length / studentsPerPage)
    );

    currentPage = Math.min(currentPage, totalPages);

    if (!filteredStudents.length) {
        studentTable.innerHTML =
            `<tr><td colspan="7">No matching students found.</td></tr>`;

        renderPagination();
        return;
    }

    const startIndex = (currentPage - 1) * studentsPerPage;

    const paginatedStudents = filteredStudents.slice(
        startIndex,
        startIndex + studentsPerPage
    );

    studentTable.innerHTML = paginatedStudents.map(student => `
        <tr>
            <td>${student.student_id}</td>
            <td>${escapeHTML(student.name)}</td>
            <td>${escapeHTML(student.email)}</td>
            <td>${escapeHTML(student.phone || "-")}</td>
            <td>${escapeHTML(student.course_name || "Not assigned")}</td>
            <td>
                <span class="status ${String(student.status).toLowerCase()}">
                    ${escapeHTML(student.status)}
                </span>
            </td>
            <td>
                <button class="action-btn secondary-btn"
                    onclick="viewStudent(${student.student_id})">
                    View
                </button>
                <button class="action-btn"
                    onclick="editStudent(${student.student_id})">
                    Edit
                </button>

                <button class="action-btn delete-btn"
                    onclick="deleteStudent(${student.student_id})">
                    Delete
                </button>
            </td>
        </tr>
    `).join("");

    renderPagination();
}


function renderPagination() {
    let pagination = document.getElementById("pagination");

    if (!pagination) return;

    const totalPages = Math.ceil(
        filteredStudents.length / studentsPerPage
    );

    pagination.innerHTML = `
        <button id="previousPage" ${currentPage === 1 ? "disabled" : ""}>
            Previous
        </button>

        <span>Page ${filteredStudents.length ? currentPage : 0}
            of ${totalPages}</span>

        <button id="nextPage"
            ${currentPage >= totalPages ? "disabled" : ""}>
            Next
        </button>
    `;

    document.getElementById("previousPage").addEventListener("click", () => {
        if (currentPage > 1) {
            currentPage--;
            displayStudents();
        }
    });

    document.getElementById("nextPage").addEventListener("click", () => {
        if (currentPage < totalPages) {
            currentPage++;
            displayStudents();
        }
    });
}

studentSearch.addEventListener("input", () => {
    currentPage = 1;
    displayStudents();
});

filterCourse.addEventListener("change", () => {
    currentPage = 1;
    displayStudents();
});

filterStatus.addEventListener("change", () => {
    currentPage = 1;
    displayStudents();
});

resetFiltersBtn.addEventListener("click", () => {
    studentSearch.value = "";
    filterCourse.value = "";
    filterStatus.value = "";
    currentPage = 1;
    displayStudents();
});

showFormBtn.addEventListener("click", () => {
    editingStudentId = null;
    studentForm.reset();
    studentForm.classList.remove("hidden");
});

cancelBtn.addEventListener("click", () => {
    studentForm.reset();
    studentForm.classList.add("hidden");
    editingStudentId = null;
});

studentForm.addEventListener("submit", async event => {
    event.preventDefault();

    const studentData = {
        name: document.getElementById("name").value.trim(),
        email: document.getElementById("email").value.trim(),
        phone: document.getElementById("phone").value.trim(),
        date_of_birth: document.getElementById("dateOfBirth").value || null,
        gender: document.getElementById("gender").value || null,
        course_id: document.getElementById("course").value || null,
        status: document.getElementById("status").value
    };

    try {
        const url = editingStudentId
            ? `${API_URL}/students/${editingStudentId}`
            : `${API_URL}/students`;

        await apiRequest(url, {
            method: editingStudentId ? "PUT" : "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(studentData)
        });

        showMessage(
            editingStudentId
                ? "Student updated successfully!"
                : "Student added successfully!"
        );

        studentForm.reset();
        studentForm.classList.add("hidden");
        editingStudentId = null;

        await Promise.all([loadStudents(), loadCourses(), loadActivity()]);

    } catch (error) {
        showMessage(error.message, true);
    }
});

window.editStudent = function(id) {
    const student = students.find(
        item => Number(item.student_id) === Number(id)
    );

    if (!student) return;

    editingStudentId = id;

    document.getElementById("name").value = student.name || "";
    document.getElementById("email").value = student.email || "";
    document.getElementById("phone").value = student.phone || "";
    document.getElementById("dateOfBirth").value = student.date_of_birth ? String(student.date_of_birth).slice(0, 10) : "";
    document.getElementById("gender").value = student.gender || "";
    document.getElementById("course").value = student.course_id || "";
    document.getElementById("status").value = student.status || "Active";

    studentForm.classList.remove("hidden");
    studentForm.scrollIntoView({ behavior: "smooth" });
};

window.deleteStudent = async function(id) {
    if (!confirm("Are you sure you want to delete this student?")) return;

    try {
        await apiRequest(`${API_URL}/students/${id}`, {
            method: "DELETE"
        });

        showMessage("Student deleted successfully!");

        await Promise.all([loadStudents(), loadCourses(), loadActivity()]);

    } catch (error) {
        showMessage(error.message, true);
    }
};

// ==============================
// COURSE MANAGEMENT
// ==============================

async function loadCourses() {
    try {
        const result = await apiRequest(`${API_URL}/courses`);
        courses = getArray(result);

        displayCourses();
        displayCourseCards();
        populateStudentCourseOptions();
        updateDashboard();

    } catch (error) {
        courseTable.innerHTML =
            `<tr><td colspan="6">${escapeHTML(error.message)}</td></tr>`;

        courseList.textContent = error.message;
    }
}

// DISPLAY COURSE TABLE

function displayCourses() {
    if (!courses.length) {
        courseTable.innerHTML =
            `<tr><td colspan="6">No courses found.</td></tr>`;
        return;
    }

    courseTable.innerHTML = courses.map(course => `
        <tr>
            <td>${course.course_id}</td>
            <td>${escapeHTML(course.course_name)}</td>
            <td>${escapeHTML(course.course_code)}</td>
            <td>${escapeHTML(course.duration || "-")}</td>
            <td>${Number(course.student_count) || 0}</td>
            <td>
                <button class="action-btn"
                    onclick="editCourse(${course.course_id})">
                    Edit
                </button>

                <button class="action-btn delete-btn"
                    onclick="deleteCourse(${course.course_id})">
                    Delete
                </button>
            </td>
        </tr>
    `).join("");
}

// DISPLAY COURSE CARDS

function displayCourseCards() {
    if (!courses.length) {
        courseList.textContent = "No courses available.";
        return;
    }

    courseList.innerHTML = courses.map(course => `
        <div class="course-card">
            <h3>${escapeHTML(course.course_name)}</h3>
            <p>Code: ${escapeHTML(course.course_code)}</p>
            <p>Duration: ${escapeHTML(course.duration || "Not specified")}</p>
            <p>Students: ${Number(course.student_count) || 0}</p>
        </div>
    `).join("");
}

// POPULATE COURSE OPTIONS IN STUDENT FORM

function populateStudentCourseOptions() {
    const courseSelect = document.getElementById("course");
    const previousValue = courseSelect.value;
    const previousFilterValue = filterCourse.value;

    courseSelect.innerHTML = `
        <option value="">Select Course</option>
        ${courses.map(course => `
            <option value="${course.course_id}">
                ${escapeHTML(course.course_name)}
            </option>
        `).join("")}
    `;
    filterCourse.innerHTML = `
    <option value="">All Courses</option>
    ${courses.map(course => `
        <option value="${course.course_id}">
            ${escapeHTML(course.course_name)}
        </option>
    `).join("")}
    `;

    if (courses.some(course => String(course.course_id) === previousValue)) {
        courseSelect.value = previousValue;
    }
    if (courses.some(course => String(course.course_id) === previousFilterValue)) {
        filterCourse.value = previousFilterValue;
    }
}

// SHOW COURSE FORM

showCourseFormBtn.addEventListener("click", () => {
    editingCourseId = null;
    courseForm.reset();
    courseForm.classList.remove("hidden");
});

// CANCEL COURSE FORM

cancelCourseBtn.addEventListener("click", () => {
    courseForm.reset();
    courseForm.classList.add("hidden");
    editingCourseId = null;
});

// ADD OR UPDATE COURSE

courseForm.addEventListener("submit", async event => {
    event.preventDefault();

    const courseData = {
        course_name: document.getElementById("courseName").value.trim(),
        course_code: document.getElementById("courseCode").value.trim(),
        duration: document.getElementById("courseDuration").value.trim(),
        description: document.getElementById("courseDescription").value.trim()
    };

    try {
        const url = editingCourseId
            ? `${API_URL}/courses/${editingCourseId}`
            : `${API_URL}/courses`;

        await apiRequest(url, {
            method: editingCourseId ? "PUT" : "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(courseData)
        });

        showMessage(
            editingCourseId
                ? "Course updated successfully!"
                : "Course added successfully!"
        );

        courseForm.reset();
        courseForm.classList.add("hidden");
        editingCourseId = null;

        await Promise.all([loadCourses(), loadStudents(), loadActivity()]);

    } catch (error) {
        showMessage(error.message, true);
    }
});

// EDIT COURSE

window.editCourse = function(id) {
    const course = courses.find(
        item => Number(item.course_id) === Number(id)
    );

    if (!course) return;

    editingCourseId = id;

    document.getElementById("courseName").value = course.course_name || "";
    document.getElementById("courseCode").value = course.course_code || "";
    document.getElementById("courseDuration").value = course.duration || "";
    document.getElementById("courseDescription").value = course.description || "";

    courseForm.classList.remove("hidden");
    courseForm.scrollIntoView({ behavior: "smooth" });
};

// DELETE COURSE

window.deleteCourse = async function(id) {
    const course = courses.find(
        item => Number(item.course_id) === Number(id)
    );

    if (!course) return;

    const enrolledCount = Number(course.student_count) || 0;

    if (enrolledCount > 0) {
        showMessage(
            "This course has enrolled students. Reassign or remove those students before deleting it.",
            true
        );
        return;
    }

    if (!confirm("Are you sure you want to delete this course?")) return;

    try {
        await apiRequest(`${API_URL}/courses/${id}`, {
            method: "DELETE"
        });

        showMessage("Course deleted successfully!");

        await Promise.all([loadCourses(), loadStudents(), loadActivity()]);

    } catch (error) {
        showMessage(error.message, true);
    }
};

// ==============================
// DASHBOARD STATISTICS
// ==============================


function updateDashboard() {
    // Total students
    document.getElementById("totalStudents").textContent =
        students.length;

    // Total courses
    document.getElementById("totalCourses").textContent =
        courses.length;

    // Active students
    document.getElementById("activeStudents").textContent =
        students.filter(
            student => student.status === "Active"
        ).length;

    // Inactive students
    document.getElementById("inactiveStudents").textContent =
        students.filter(
            student => student.status === "Inactive"
        ).length;

    // Update enrollment chart
    updateEnrollmentChart();
}


function updateEnrollmentChart() {
    const chartCanvas = document.getElementById("enrollmentChart");

    if (!chartCanvas || typeof Chart === "undefined") {
        return;
    }

    const labels = courses.map(course => course.course_name);

    const enrollmentData = courses.map(
        course => Number(course.student_count) || 0
    );

    if (enrollmentChart) {
        enrollmentChart.data.labels = labels;
        enrollmentChart.data.datasets[0].data = enrollmentData;
        enrollmentChart.update();
        return;
    }

    enrollmentChart = new Chart(chartCanvas, {
        type: "bar",

        data: {
            labels: labels,

            datasets: [{
                label: "Students Enrolled",
                data: enrollmentData,
                backgroundColor: [
                    "#635bff",
                    "#8b5cf6",
                    "#16a879",
                    "#f59e0b",
                    "#ef476f",
                    "#0ea5e9"
                ],
                borderRadius: 8,
                barThickness: 40
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    display: false
                },

                title: {
                    display: true,
                    text: "Number of Students in Each Course",
                    font: {
                        size: 16
                    }
                }
            },

            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        precision: 0
                    },
                    title: {
                        display: true,
                        text: "Number of Students"
                    }
                },

                x: {
                    title: {
                        display: true,
                        text: "Courses"
                    }
                }
            }
        }
    });
}



// ==============================
// RECENT REGISTRATIONS & ACTIVITY
// ==============================
function displayRecentRegistrations() {
    if (!recentStudentsTable) return;
    const recent = [...students].sort((a, b) => Number(b.student_id) - Number(a.student_id)).slice(0, 5);
    if (!recent.length) {
        recentStudentsTable.innerHTML = '<tr><td colspan="5">No registrations yet.</td></tr>';
        return;
    }
    recentStudentsTable.innerHTML = recent.map(student => `
        <tr>
            <td>${escapeHTML(student.name)}</td>
            <td>${escapeHTML(student.email)}</td>
            <td>${escapeHTML(student.course_name || 'Not assigned')}</td>
            <td>${escapeHTML(formatDate(student.enrollment_date || student.created_at))}</td>
            <td><span class="status ${String(student.status).toLowerCase()}">${escapeHTML(student.status)}</span></td>
        </tr>
    `).join('');
}

function formatDate(value) {
    if (!value) return '—';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? String(value).slice(0, 10) : date.toLocaleDateString();
}

async function loadActivity() {
    if (!activityList) return;
    try {
        const result = await apiRequest(`${API_URL}/admin/activity`);
        const items = getArray(result);
        if (!items.length) {
            activityList.innerHTML = '<p class="empty-state">No activity recorded yet. New changes will appear here.</p>';
            return;
        }
        activityList.innerHTML = items.map(item => `
            <article class="activity-item">
                <span class="activity-dot ${String(item.action).toLowerCase()}"></span>
                <div><strong>${escapeHTML(item.description)}</strong>
                    <p>${escapeHTML(item.admin_username || 'Admin')} · ${escapeHTML(item.action)} · ${escapeHTML(formatDate(item.created_at))}</p>
                </div>
            </article>
        `).join('');
    } catch (error) {
        activityList.textContent = error.message;
    }
}

// ==============================
// STUDENT PROFILE DETAILS
// ==============================
window.viewStudent = function(id) {
    const student = students.find(item => Number(item.student_id) === Number(id));
    if (!student) return;
    const content = document.getElementById('studentDetailsContent');
    const fields = [
        ['Student ID', student.student_id], ['Name', student.name], ['Email', student.email],
        ['Phone', student.phone], ['Date of Birth', formatDate(student.date_of_birth)],
        ['Gender', student.gender], ['Course', student.course_name || 'Not assigned'],
        ['Course Code', student.course_code], ['Enrollment Date', formatDate(student.enrollment_date)],
        ['Status', student.status]
    ];
    content.innerHTML = `<div class="profile-grid">${fields.map(([label, value]) => `
        <div class="profile-field"><small>${escapeHTML(label)}</small><strong>${escapeHTML(value ?? '—')}</strong></div>
    `).join('')}</div>`;
    document.getElementById('studentDetailsModal').classList.remove('hidden');
};

// ==============================
// ADMIN PROFILE & PASSWORD
// ==============================
const adminProfileModal = document.getElementById('adminProfileModal');
document.getElementById('adminProfileBtn').addEventListener('click', async () => {
    try {
        const result = await apiRequest(`${API_URL}/admin/profile`);
        const profile = result.data;
        document.getElementById('profileUsername').value = profile.username || '';
        document.getElementById('profileEmail').value = profile.email || '';
        adminProfileModal.classList.remove('hidden');
    } catch (error) { showMessage(error.message, true); }
});

document.getElementById('adminProfileForm').addEventListener('submit', async event => {
    event.preventDefault();
    try {
        const result = await apiRequest(`${API_URL}/admin/profile`, {
            method: 'PUT',
            body: JSON.stringify({
                username: document.getElementById('profileUsername').value.trim(),
                email: document.getElementById('profileEmail').value.trim()
            })
        });
        localStorage.setItem('adminUser', JSON.stringify(result.admin));
        adminUsername.textContent = result.admin.username;
        showMessage(result.message);
        await loadActivity();
    } catch (error) { showMessage(error.message, true); }
});

document.getElementById('changePasswordForm').addEventListener('submit', async event => {
    event.preventDefault();
    try {
        const result = await apiRequest(`${API_URL}/admin/password`, {
            method: 'PUT',
            body: JSON.stringify({
                currentPassword: document.getElementById('currentPassword').value,
                newPassword: document.getElementById('newPassword').value
            })
        });
        showMessage(result.message);
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminUser');
        window.location.replace('/');
    } catch (error) { showMessage(error.message, true); }
});

// ==============================
// CSV EXPORT
// ==============================
async function downloadCSV(type) {
    try {
        const token = localStorage.getItem('adminToken');
        const response = await fetch(`${API_URL}/admin/export/${type}`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        if (response.status === 401) {
            localStorage.removeItem('adminToken');
            localStorage.removeItem('adminUser');
            window.location.replace('/');
            return;
        }
        if (!response.ok) throw new Error('Unable to export data.');
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${type}.csv`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
        showMessage(`${type === 'students' ? 'Student' : 'Course'} CSV downloaded.`);
    } catch (error) { showMessage(error.message, true); }
}

document.getElementById('exportStudentsBtn').addEventListener('click', () => downloadCSV('students'));
document.getElementById('exportCoursesBtn').addEventListener('click', () => downloadCSV('courses'));
document.getElementById('refreshActivityBtn').addEventListener('click', loadActivity);

// ==============================
// NAVIGATION, MODALS & LOGOUT
// ==============================
document.getElementById('logoutBtn').addEventListener('click', () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    window.location.replace('/');
});

document.getElementById('mobileMenuBtn').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
});

document.querySelectorAll('[data-close]').forEach(button => {
    button.addEventListener('click', () => document.getElementById(button.dataset.close).classList.add('hidden'));
});
document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', event => { if (event.target === modal) modal.classList.add('hidden'); });
});
document.querySelectorAll('.sidebar nav a').forEach(link => {
    link.addEventListener('click', () => {
        document.querySelectorAll('.sidebar nav a').forEach(item => item.classList.remove('active'));
        link.classList.add('active');
        document.getElementById('sidebar').classList.remove('open');
    });
});

// ==============================
// INITIALIZE DASHBOARD
// ==============================

async function initializeDashboard() {
    await Promise.all([
        loadStudents(),
        loadCourses(),
        loadActivity()
    ]);
}

initializeDashboard();
