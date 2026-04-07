/* 
   ROLE SELECTION HANDLER
    */
let role = "student";

const studentBtn = document.getElementById("studentBtn");
const staffBtn = document.getElementById("staffBtn");
const directorBtn = document.getElementById("directorBtn");

if (studentBtn && staffBtn && directorBtn) {
  studentBtn.onclick = () => {
    role = "student";
    studentBtn.classList.add("active");
    staffBtn.classList.remove("active");
    directorBtn.classList.remove("active");
  };

  staffBtn.onclick = () => {
    role = "staff";
    staffBtn.classList.add("active");
    studentBtn.classList.remove("active");
    directorBtn.classList.remove("active");
  };

  directorBtn.onclick = () => {
    role = "director";
    directorBtn.classList.add("active");
    studentBtn.classList.remove("active");
    staffBtn.classList.remove("active");
  };
}

/* 
   STUDENT ACCOUNT REGISTRATION
   */
const registerForm = document.getElementById("registerForm");
const regName = document.getElementById("regName");
const regEmail = document.getElementById("regEmail");
const regPassword = document.getElementById("regPassword");
const regStream = document.getElementById("regStream");

if (registerForm) {
  registerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = regName.value.trim();
    const email = regEmail.value.trim();
    const password = regPassword.value.trim();
    const stream = regStream.value;

    let users = JSON.parse(localStorage.getItem("users") || "[]");
    if (users.some(u => u.email === email)) {
      alert("Account already exists!");
      return;
    }

    users.push({ name, email, password, stream });
    localStorage.setItem("users", JSON.stringify(users));
    alert("Account created successfully!");
    window.location.href = "home.html";
  });
}

/* 
   LOGIN HANDLER
   */
const loginForm = document.getElementById("loginForm");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
if (loginForm) {
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const username = usernameInput.value.trim();
    const password = passwordInput.value.trim();

    if (role === "student") {
      const users = JSON.parse(localStorage.getItem("users") || "[]");
      const user = users.find(u => u.email === username && u.password === password);
      if (!user) return alert("Invalid credentials!");
      localStorage.setItem("studentProfile", JSON.stringify(user));
      window.location.href = "stdportal.html";
    }
    else if (role === "staff" && username === "admin" && password === "admin123") {
      window.location.href = "staff.html";
    }
    else if (role === "director" && username === "director" && password === "director123") {
      window.location.href = "director.html";
    }
    else {
      alert("Invalid credentials!");
    }
  });
}

/* 
   LOGOUT
   */
const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("studentProfile"); 
    window.location.href = "home.html";
  });
}

/* 
   STUDENT PROFILE DISPLAY
   */
const studentUser = document.getElementById("studentUser");
if (studentUser) {
  const user = JSON.parse(localStorage.getItem("studentProfile") || "{}");
  if (!user.email) window.location.href = "home.html";
  studentUser.textContent = user.name;
}

/* 
   STUDENT GRIEVANCE SUBMISSION
    */
const issueInput = document.getElementById("issue");
const gcategory = document.getElementById("grievanceType");   
const grievanceForm = document.getElementById("grievanceForm");
if (grievanceForm) {
  grievanceForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const issue = issueInput.value.trim();
    const category = gcategory?.value || "Other";
    const profile = JSON.parse(localStorage.getItem("studentProfile") || "{}");

    if (!profile.email) return alert("Login again!");

    const grievances = JSON.parse(localStorage.getItem("grievances") || "[]");
    const videoFile = document.getElementById("videoUpload")?.files[0];

    grievances.push({
  id: "DPGU-" + Math.floor(Math.random() * 100000),
  name: profile.name,
  email: profile.email,
  stream: profile.stream,
  category,
  issue,
  date: new Date().toLocaleString(),
  status: "Pending",
  reply: "",
  video: videoFile ? URL.createObjectURL(videoFile) : ""
});

    localStorage.setItem("grievances", JSON.stringify(grievances));
    alert("Grievance submitted!");
    grievanceForm.reset();
    renderStudentTable();
  });
}

/* 
   STUDENT GRIEVANCE TABLE
   */
function renderStudentTable() {
  const table = document.getElementById("studentTable");
  if (!table) return;

  const grievances = JSON.parse(localStorage.getItem("grievances") || "[]");
  const profile = JSON.parse(localStorage.getItem("studentProfile") || "{}");
  const tbody = table.querySelector("tbody");
  tbody.innerHTML = "";

  grievances.filter(g => g.email === profile.email).forEach(g => {
    tbody.innerHTML += `
      <tr>
        <td>${g.id}</td>
        <td>${g.category}</td>
        <td>${g.issue}</td>
        <td>${g.date || "-"}</td>
        <td>${g.status}</td>
        <td>${g.reply || "—"}</td>
       <td>
            ${g.video ? `<video width="120" controls src="${g.video}"></video>` : "-"}
</td>
      </tr>`;
      
  });
}
renderStudentTable();

/* 
   ADMIN GRIEVANCE TABLE
   */
function renderAdminTable() {
  const table = document.getElementById("adminTable");
  if (!table) return;

  const grievances = JSON.parse(localStorage.getItem("grievances") || "[]");
  const tbody = table.querySelector("tbody");
  tbody.innerHTML = "";

  grievances.forEach((g, i) => {
    tbody.innerHTML += `
<tr>
  <td>${g.id}</td>
  <td>${g.name}</td>
  <td>${g.category}</td>
  <td>${g.issue}</td>
  <td>${g.date || "-"}</td>
  <td>${g.status}</td>
  <td>${g.reply || "—"}</td>
  <td>
    <button onclick="resolve(${i})">Reply</button>
    <button onclick="forwardToDirector(${i})">Forward</button>
  </td>
  // <td>
  //        ${g.video ? `<video width="120" controls src="${g.video}"></video>` : "No Video"}
  //    </td>
</tr>`;;
  });
}
renderAdminTable();

/* 
   ADMIN RESOLVE
   */
function resolve(index) {
  const grievances = JSON.parse(localStorage.getItem("grievances") || "[]");
  const reply = prompt("Enter reply:");
  if (!reply) return;

  grievances[index].status = "Resolved";
  grievances[index].reply = reply;

  localStorage.setItem("grievances", JSON.stringify(grievances));
  alert("Resolved!");
  renderAdminTable();
}

function forwardToDirector(index) {
  const grievances = JSON.parse(localStorage.getItem("grievances") || "[]");

  grievances[index].status = "Forwarded";

  localStorage.setItem("grievances", JSON.stringify(grievances));

  alert("Forwarded to Director!");
  renderAdminTable();
}


/*
   CATEGORY DROPDOWN (SAFE)
    */
document.addEventListener("DOMContentLoaded", () => {
  const sel = document.getElementById("grievanceType");
  if (!sel) return;

  const cats = [
    "Academic", "Examination", "Attendance",
    "Infrastructure", "Library", "Administration",
    "Fees", "Hostel", "Transport", "Discipline", "Other"
  ];

  sel.innerHTML = `<option value="">Select Category</option>`;
  cats.forEach(c => sel.innerHTML += `<option value="${c}">${c}</option>`);
});
// function logout() {
//   localStorage.clear();
//   window.location.href = "home.html";
// }

function renderDirectorTable() {
  const table = document.getElementById("directorTable");
  if (!table) return;

  const grievances = JSON.parse(localStorage.getItem("grievances") || "[]");
  const tbody = table.querySelector("tbody");
  tbody.innerHTML = "";

  grievances
    .filter(g => g.status === "Forwarded")
    .forEach((g) => {
  const index = grievances.indexOf(g);

  tbody.innerHTML += `
    <tr>
      <td>${g.id}</td>
      <td>${g.name}</td>
      <td>${g.category}</td>
      <td>${g.issue}</td>
      <td>${g.date || "-"}</td>
      <td>${g.status}</td>
      <td>
        <button onclick="approve(${index})">Approve</button>
        <button onclick="reject(${index})">Reject</button>
      </td>
    // <td>
    //       ${g.video ? `<video width="120" controls src="${g.video}"></video>` : "No Video"}
    //  </td>
    </tr>`;
});
}

renderDirectorTable();
function approve(index) {
  const grievances = JSON.parse(localStorage.getItem("grievances") || "[]");

  const reply = prompt("Enter reply for student:");
  if (!reply) return;

  grievances[index].status = "Resolved";
  grievances[index].reply = reply;

  localStorage.setItem("grievances", JSON.stringify(grievances));

  alert("Resolved with reply!");
  renderDirectorTable();
}

function reject(index) {
  const grievances = JSON.parse(localStorage.getItem("grievances") || "[]");

  const reply = prompt("Enter reason for rejection:");
  if (!reply) return;

  grievances[index].status = "Rejected";
  grievances[index].reply = reply;

  localStorage.setItem("grievances", JSON.stringify(grievances));

  alert("Rejected with reply!");
  renderDirectorTable();
}



