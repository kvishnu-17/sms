const STORAGE_KEY = "sap_abap_students";

const sampleStudents = [
  { id: "STU1001", name: "Aarav Sharma", age: 21, course: "SAP ABAP" },
  { id: "STU1002", name: "Priya Patel", age: 20, course: "Computer Science" },
  { id: "STU1003", name: "Rohan Verma", age: 22, course: "Information Technology" },
  { id: "STU1004", name: "Ananya Singh", age: 19, course: "Data Science" },
  { id: "STU1005", name: "Vikram Rao", age: 23, course: "Software Engineering" }
];

let students = loadStudents();
let pendingDeleteId = null;

const form = document.getElementById("studentForm");
const studentIdInput = document.getElementById("studentId");
const studentNameInput = document.getElementById("studentName");
const studentAgeInput = document.getElementById("studentAge");
const studentCourseInput = document.getElementById("studentCourse");
const editingIdInput = document.getElementById("editingId");
const tableBody = document.getElementById("studentTableBody");
const searchInput = document.getElementById("searchInput");
const emptyState = document.getElementById("emptyState");
const deleteModal = document.getElementById("deleteModal");

function loadStudents() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) {
        return parsed.filter(student =>
          student &&
          typeof student.id === "string" &&
          typeof student.name === "string" &&
          Number.isInteger(Number(student.age)) &&
          typeof student.course === "string"
        ).map(student => ({
          id: student.id.trim(),
          name: student.name.trim(),
          age: Number(student.age),
          course: student.course.trim()
        })).filter(student =>
          student.id && student.name && student.age > 0 && student.age <= 100 && student.course
        );
      }
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sampleStudents));
  } catch (error) {
    return [...sampleStudents];
  }
  return [...sampleStudents];
}

function saveStudents() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
  } catch (error) {
    showNotification("Storage is unavailable. Changes may not persist after refresh.", "warning");
  }
}

function escapeHtml(value) {
  const div = document.createElement("div");
  div.textContent = value;
  return div.innerHTML;
}

function showNotification(message, type = "success") {
  const container = document.getElementById("notificationContainer");
  const notification = document.createElement("div");
  notification.className = `notification ${type}`;
  notification.innerHTML = `<span class="notification-dot"></span><span>${escapeHtml(message)}</span>`;
  container.appendChild(notification);
  setTimeout(() => notification.remove(), 3500);
}

function setError(inputId, errorId, message) {
  const input = document.getElementById(inputId);
  const error = document.getElementById(errorId);
  input.classList.toggle("invalid", Boolean(message));
  error.textContent = message;
}

function clearErrors() {
  [
    ["studentId", "studentIdError"],
    ["studentName", "studentNameError"],
    ["studentAge", "studentAgeError"],
    ["studentCourse", "studentCourseError"]
  ].forEach(([inputId, errorId]) => setError(inputId, errorId, ""));
}

function validateForm() {
  clearErrors();
  let isValid = true;
  const id = studentIdInput.value.trim();
  const name = studentNameInput.value.trim();
  const age = Number(studentAgeInput.value);
  const course = studentCourseInput.value;
  const originalId = editingIdInput.value;

  if (!id) {
    setError("studentId", "studentIdError", "Student ID is required.");
    isValid = false;
  } else if (!/^[A-Za-z0-9_-]+$/.test(id)) {
    setError("studentId", "studentIdError", "Use letters, numbers, hyphen or underscore.");
    isValid = false;
  } else if (students.some(student => student.id.toLowerCase() === id.toLowerCase() && student.id !== originalId)) {
    setError("studentId", "studentIdError", "This Student ID already exists.");
    isValid = false;
  }

  if (!name) {
    setError("studentName", "studentNameError", "Student name is required.");
    isValid = false;
  } else if (name.length < 2) {
    setError("studentName", "studentNameError", "Name must contain at least 2 characters.");
    isValid = false;
  }

  if (!studentAgeInput.value) {
    setError("studentAge", "studentAgeError", "Student age is required.");
    isValid = false;
  } else if (!Number.isInteger(age) || age < 1 || age > 100) {
    setError("studentAge", "studentAgeError", "Age must be a whole number from 1 to 100.");
    isValid = false;
  }

  if (!course) {
    setError("studentCourse", "studentCourseError", "Please select a course.");
    isValid = false;
  }

  return isValid;
}

function resetForm() {
  form.reset();
  editingIdInput.value = "";
  studentIdInput.disabled = false;
  document.getElementById("formTitle").textContent = "Add New Student";
  document.querySelector("#submitButton span").textContent = "Save Student";
  clearErrors();
}

function renderStudents(records = students) {
  tableBody.innerHTML = "";

  records.forEach(student => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td><strong>${escapeHtml(student.id)}</strong></td>
      <td>${escapeHtml(student.name)}</td>
      <td>${escapeHtml(String(student.age))}</td>
      <td><span class="course-tag">${escapeHtml(student.course)}</span></td>
      <td>
        <div class="action-buttons">
          <button class="icon-button edit-button" type="button" data-action="edit" data-id="${escapeHtml(student.id)}" aria-label="Edit ${escapeHtml(student.name)}" title="Edit">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25ZM20.71 7.04a1 1 0 0 0 0-1.42l-2.34-2.34a1 1 0 0 0-1.42 0l-1.83 1.83 3.75 3.75 1.84-1.82Z"/></svg>
          </button>
          <button class="icon-button delete-button" type="button" data-action="delete" data-id="${escapeHtml(student.id)}" aria-label="Delete ${escapeHtml(student.name)}" title="Delete">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12Zm3.5-9h2v7h-2v-7Zm3 0h2v7h-2v-7ZM15.5 4l-1-1h-5l-1 1H5v2h14V4h-3.5Z"/></svg>
          </button>
        </div>
      </td>`;
    tableBody.appendChild(row);
  });

  emptyState.classList.toggle("show", records.length === 0);
}

function updateCounts() {
  const count = students.length;
  document.getElementById("totalStudents").textContent = count;
  document.getElementById("recordCount").textContent = count;
  document.getElementById("countLarge").textContent = count;

  const courseOptions = document.querySelectorAll("#studentCourse option[value]:not([value=''])");
  document.querySelector("#availableCourses").textContent = courseOptions.length;
}

function refresh() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = query
    ? students.filter(student => student.id.toLowerCase().includes(query))
    : [...students];
  renderStudents(filtered);
  updateCounts();
}

form.addEventListener("submit", event => {
  event.preventDefault();

  if (!validateForm()) {
    showNotification("Please correct the highlighted fields.", "error");
    return;
  }

  const id = studentIdInput.value.trim();
  const name = studentNameInput.value.trim();
  const age = Number(studentAgeInput.value);
  const course = studentCourseInput.value;
  const originalId = editingIdInput.value;

  if (originalId) {
    const index = students.findIndex(student => student.id === originalId);
    if (index !== -1) {
      students[index] = { id: originalId, name, age, course };
      saveStudents();
      resetForm();
      refresh();
      showNotification("Student record updated successfully.", "success");
    }
  } else {
    students.push({ id, name, age, course });
    saveStudents();
    resetForm();
    refresh();
    showNotification("Student added successfully.", "success");
  }
});

function editStudent(id) {
  const student = students.find(item => item.id === id);
  if (!student) return;

  editingIdInput.value = student.id;
  studentIdInput.value = student.id;
  studentIdInput.disabled = true;
  studentNameInput.value = student.name;
  studentAgeInput.value = student.age;
  studentCourseInput.value = student.course;
  document.getElementById("formTitle").textContent = "Update Student";
  document.querySelector("#submitButton span").textContent = "Update Student";
  clearErrors();
  document.getElementById("student-form").scrollIntoView({ behavior: "smooth", block: "start" });
  showNotification(`Editing record ${student.id}.`, "warning");
}

function openDeleteModal(id) {
  const student = students.find(item => item.id === id);
  if (!student) return;
  pendingDeleteId = id;
  document.getElementById("deleteModalText").textContent = `Delete ${student.name} (${student.id})? This action cannot be undone.`;
  deleteModal.classList.add("show");
}

function closeDeleteModal() {
  pendingDeleteId = null;
  deleteModal.classList.remove("show");
}

tableBody.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  if (button.dataset.action === "edit") editStudent(button.dataset.id);
  if (button.dataset.action === "delete") openDeleteModal(button.dataset.id);
});

document.getElementById("confirmDelete").addEventListener("click", () => {
  if (!pendingDeleteId) return;
  const idToDelete = pendingDeleteId;
  const deleted = students.find(student => student.id === idToDelete);
  students = students.filter(student => student.id !== idToDelete);
  saveStudents();
  if (editingIdInput.value === idToDelete) resetForm();
  pendingDeleteId = null;
  deleteModal.classList.remove("show");
  refresh();
  showNotification(`${deleted ? deleted.name : "Student"} deleted successfully.`, "success");
});

document.getElementById("cancelDelete").addEventListener("click", closeDeleteModal);
deleteModal.addEventListener("click", event => {
  if (event.target === deleteModal) closeDeleteModal();
});

document.getElementById("resetButton").addEventListener("click", () => {
  resetForm();
  showNotification("Form cleared.", "warning");
});

searchInput.addEventListener("input", refresh);

[studentIdInput, studentNameInput, studentAgeInput, studentCourseInput].forEach(input => {
  const clearFieldError = () => {
    const errorId = `${input.id}Error`;
    if (document.getElementById(errorId)) setError(input.id, errorId, "");
  };
  input.addEventListener("input", clearFieldError);
  input.addEventListener("change", clearFieldError);
});

const sidebar = document.getElementById("sidebar");
const overlay = document.getElementById("overlay");
const menuButton = document.getElementById("menuButton");

function closeMobileMenu() {
  sidebar.classList.remove("open");
  overlay.classList.remove("show");
  menuButton.setAttribute("aria-expanded", "false");
}

menuButton.addEventListener("click", () => {
  const isOpen = sidebar.classList.toggle("open");
  overlay.classList.toggle("show", isOpen);
  menuButton.setAttribute("aria-expanded", String(isOpen));
});
overlay.addEventListener("click", closeMobileMenu);
document.querySelectorAll(".nav-link").forEach(link => link.addEventListener("click", closeMobileMenu));

document.querySelectorAll(".nav-link").forEach(link => {
  link.addEventListener("click", () => {
    document.querySelectorAll(".nav-link").forEach(item => item.classList.remove("active"));
    link.classList.add("active");
  });
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    if (deleteModal.classList.contains("show")) closeDeleteModal();
    closeMobileMenu();
  }
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 760) closeMobileMenu();
});

refresh();
