/* PORTAL DATE DISPLAY: DD/MM/YYYY (Bangladesh/UK day-first format) */
const nativeToLocaleDateString = Date.prototype.toLocaleDateString;
Date.prototype.toLocaleDateString = function(locales, options) {
    return nativeToLocaleDateString.call(
        this,
        locales === undefined ? "en-GB" : locales,
        options
    );
};

/* FIREBASE AUTHENTICATION GUARD */
const currentPage = window.location.pathname.split("/").pop();
const isLoginPage = currentPage === "index.html" || currentPage === "";
let activeProfile = null;

(async function initializePortalSession() {
  try {
    const [{ auth, db }, authSdk, firestoreSdk] = await Promise.all([
      import("./firebase-config.js"),
      import("https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js"),
      import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js")
    ]);
    const user = auth.currentUser;
    if (!user) {
      if (!isLoginPage) window.location.replace("index.html");
      return;
    }
    const profileSnap = await firestoreSdk.getDoc(firestoreSdk.doc(db, "users", user.uid));
    const profile = profileSnap.exists() ? profileSnap.data() : null;
    if (!profile || profile.active !== true || !["admin", "office_executive"].includes(profile.role)) {
      await authSdk.signOut(auth);
      if (!isLoginPage) window.location.replace("index.html?reason=unauthorized");
      return;
    }
    activeProfile = profile;
    window.milestoneUser = { uid: user.uid, email: user.email, ...profile };
    if (isLoginPage) {
      window.location.replace("dashboard.html");
      return;
    }
    // Wait until the shared navbar has been inserted before adding role-specific links.
    const addAccountNavigation = () => {
      const navList = document.querySelector(".navbar-nav");
      if (navList && profile.role === "admin" && !document.getElementById("userManagementNav")) {
        const item = document.createElement("li");
        item.className = "nav-item";
        item.id = "userManagementNav";
        item.innerHTML = '<a class="nav-link" href="user-management.html">User Management</a>';
        navList.appendChild(item);
      }
      const actions = document.querySelector(".navbar .navbar-collapse > .d-flex.align-items-center.gap-2");
      if (actions && !document.getElementById("accountSettingsNav")) {
        const account = document.createElement("a");
        account.id = "accountSettingsNav";
        account.href = "account.html";
        account.className = "btn btn-outline-light btn-sm";
        account.textContent = profile.displayName || "My Account";
        actions.prepend(account);
      }
    };
    if (document.querySelector(".navbar")) {
      addAccountNavigation();
    } else {
      document.addEventListener("DOMContentLoaded", addAccountNavigation, { once: true });
    }
  } catch (error) {
    console.error("Milestone authentication check failed:", error);
    if (!isLoginPage) window.location.replace("index.html?reason=auth-error");
  }
})();

document.addEventListener("DOMContentLoaded", () => {

const navbar = `

<nav class="navbar navbar-expand-lg navbar-dark bg-primary">

<div class="container-fluid">

<a class="navbar-brand d-flex align-items-center gap-2"
href="dashboard.html">

<span>Milestone</span>
<span class="badge bg-light text-primary fw-semibold d-flex flex-column align-items-center" style="font-size:.78rem; line-height:1.25; padding:.35rem .55rem;" title="Bangladesh date and time"><span id="liveTime">--:--:-- --</span><span id="liveDate">--/--/----</span></span>

</a>

<button
class="navbar-toggler"
type="button"
data-bs-toggle="collapse"
data-bs-target="#navbarNav">

<span class="navbar-toggler-icon"></span>

</button>

<div
class="collapse navbar-collapse"
id="navbarNav">

<ul class="navbar-nav me-auto">

<!-- DASHBOARD -->

<li class="nav-item">

<a
class="nav-link"
href="dashboard.html">

Dashboard

</a>

</li>

<!-- STUDENT MANAGEMENT -->

<li class="nav-item dropdown">

<a
class="nav-link dropdown-toggle"
href="#"
role="button"
data-bs-toggle="dropdown">

Student Management

</a>

<ul class="dropdown-menu">

<li>
<a
class="dropdown-item"
href="add-student.html">

Add Student

</a>
</li>

<li>
<a
class="dropdown-item"
href="students.html">

Student List

</a>
</li>

<li>
<a
class="dropdown-item"
href="promote-students.html">

Student Promotion

</a>
</li>

<li>
<hr class="dropdown-divider">
</li>

<li>
<a
class="dropdown-item"
href="attendance.html">

Take Attendance

</a>
</li>

<li>
<a
class="dropdown-item"
href="attendance-report.html">

Attendance Report

</a>
</li>

<li>
<a
class="dropdown-item"
href="attendance-edit.html">

Edit / Correct Attendance

</a>
</li>

</ul>

</li>

<!-- FEE MANAGEMENT -->

<li class="nav-item dropdown">

<a
class="nav-link dropdown-toggle"
href="#"
role="button"
data-bs-toggle="dropdown">

Fee Management

</a>

<ul class="dropdown-menu">

<li>

<a
class="dropdown-item"
href="fees.html">

Fee Collection

</a>

</li>

<li>

<a
class="dropdown-item"
href="fee-history.html">

Fee History

</a>

</li>

</ul>

</li>

<!-- DUE MANAGEMENT -->

<li class="nav-item dropdown">

<a
class="nav-link dropdown-toggle"
href="#"
role="button"
data-bs-toggle="dropdown">

Due Management

</a>

<ul class="dropdown-menu">

<li>

<a
class="dropdown-item"
href="due-list.html">

Global Due List

</a>

</li>

<li>

<a
class="dropdown-item"
href="due-report.html">

Due Report

</a>

</li>

</ul>

</li>

<!-- EXAM MANAGEMENT -->

<li class="nav-item dropdown">

<a
class="nav-link dropdown-toggle"
href="#"
role="button"
data-bs-toggle="dropdown">

Exam Management

</a>

<ul class="dropdown-menu">

<li>

<a
class="dropdown-item"
href="add-exam.html">

Add Exam

</a>

</li>

<li>

<a
class="dropdown-item"
href="mark-entry.html">

Mark Entry

</a>

</li>

<li>

<a
class="dropdown-item"
href="generate-result.html">

Generate Result

</a>

</li>

<li>

<a
class="dropdown-item"
href="result-history.html">

Result History

</a>

</li>

<li>

<a
class="dropdown-item"
href="merit-list.html">

Merit List

</a>

</li>

</ul>

</li>

<li class="nav-item dropdown">

<a
class="nav-link dropdown-toggle"
href="#"
role="button"
data-bs-toggle="dropdown">

Teachers & Employees

</a>

<ul class="dropdown-menu">

<li>

<a
class="dropdown-item"
href="add-teacher.html">

Add Employee

</a>

</li>

<li>

<a
class="dropdown-item"
href="salary-payment.html">

Salary Payment

</a>

</li>

<li>

<a
class="dropdown-item"
href="salary-history.html">

Payment History

</a>

</li>

<li>

<a
class="dropdown-item"
href="teacher-class-attendance.html">

Teacher Class Attendance

</a>

</li>

</ul>

</li>

<!-- REPORTS -->

<li class="nav-item">

<a
class="nav-link"
href="collection-summary.html">

Collection Summary

</a>

</li>

</ul>

<div class="d-flex align-items-center gap-2 flex-wrap">

<button
id="themeToggle"
class="btn btn-outline-light btn-sm">

🌙 Dark

</button>

<button
class="btn btn-warning btn-sm"
onclick="hardReload()">

🔄 Reload

</button>

<button
class="btn btn-danger btn-sm"
onclick="logout()">

Logout

</button>

</div>

</div>

</div>

</nav>

`;

document.body.insertAdjacentHTML(
"afterbegin",
navbar
);

// Live Bangladesh clock; updates every second and is independent of device timezone.
const timeElement = document.getElementById("liveTime");
const dateElement = document.getElementById("liveDate");
function updateBangladeshDateTime() {
    if (!timeElement || !dateElement) return;
    const now = new Date();
    dateElement.textContent = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Dhaka",
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
    }).format(now);
    timeElement.textContent = new Intl.DateTimeFormat("en-BD", {
        timeZone: "Asia/Dhaka",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true
    }).format(now) + " BD";
}
updateBangladeshDateTime();
setInterval(updateBangladeshDateTime, 1000);

});

/* RELOAD PORTAL */

function hardReload(){

if(
!confirm(
"Reload latest portal files?"
)
){
return;
}


sessionStorage.clear();

window.location.href =
window.location.pathname +
"?v=" +
Date.now();

}

/* LOGOUT */
async function logout() {
  if (!confirm("Are you sure you want to logout?")) return;
  try {
    const { auth } = await import("./firebase-config.js");
    const { signOut } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js");
    await signOut(auth);
    window.location.replace("index.html");
  } catch (error) {
    console.error(error);
    alert("Unable to log out. Please try again.");
  }
}
