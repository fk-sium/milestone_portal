const NAVBAR_SCRIPT_URL = document.currentScript?.src || new URL("js/navbar.js", window.location.href).href;

/* PORTAL DATE DISPLAY: enforce DD/MM/YYYY across every authenticated page.
   Keep stored dates in ISO format; this changes display only. */
document.documentElement.lang = "en-GB";
const nativeToLocaleDateString = Date.prototype.toLocaleDateString;
Date.prototype.toLocaleDateString = function(_locales, options) {
    return nativeToLocaleDateString.call(this, "en-GB", options);
};
const nativeToLocaleString = Date.prototype.toLocaleString;
Date.prototype.toLocaleString = function(_locales, options) {
    return nativeToLocaleString.call(this, "en-GB", options);
};
function applyPortalDateInputLocale(root = document) {
    root.querySelectorAll?.('input[type="date"]').forEach(input => {
        input.lang = "en-GB";
        input.setAttribute("lang", "en-GB");
    });
}
applyPortalDateInputLocale();
new MutationObserver(records => {
    for (const record of records) {
        record.addedNodes.forEach(node => {
            if (node.nodeType === 1) {
                if (node.matches?.('input[type="date"]')) {
                    node.lang = "en-GB";
                    node.setAttribute("lang", "en-GB");
                }
                applyPortalDateInputLocale(node);
            }
        });
    }
}).observe(document.documentElement, { childList: true, subtree: true });

/* AUTH CHECK */

const currentPage =
window.location.pathname
.split("/")
.pop();

const SESSION_DURATION = 24 * 60 * 60 * 1000;
let sessionExpiryTimer = null;
let globalSessionUnsubscribe = null;

function expirePortalSession(){
localStorage.removeItem("loggedIn");
localStorage.removeItem("loginTimestamp");
localStorage.removeItem("sessionVersion");
if(globalSessionUnsubscribe){globalSessionUnsubscribe();globalSessionUnsubscribe=null;}
if(sessionExpiryTimer) clearTimeout(sessionExpiryTimer);
window.location.href = "index.html";
}

function validatePortalSession(){
const loginTimestamp = Number(localStorage.getItem("loginTimestamp"));
const loggedIn = localStorage.getItem("loggedIn") === "true";

if(!loggedIn || !Number.isFinite(loginTimestamp) || loginTimestamp <= 0){
localStorage.removeItem("loggedIn");
localStorage.removeItem("loginTimestamp");
if(currentPage !== "index.html" && currentPage !== ""){
window.location.href = "index.html";
}
return false;
}

const remainingTime = SESSION_DURATION - (Date.now() - loginTimestamp);
if(remainingTime <= 0){
expirePortalSession();
return false;
}

if(sessionExpiryTimer) clearTimeout(sessionExpiryTimer);
sessionExpiryTimer = setTimeout(expirePortalSession, remainingTime);
startGlobalSessionWatch();
return true;
}

async function startGlobalSessionWatch(){
if(globalSessionUnsubscribe) return;
try{
const { db } = await import(new URL("./firebase-config.js",NAVBAR_SCRIPT_URL).href);
const { doc, onSnapshot } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
const sessionRef = doc(db,"settings","sessionControl");
globalSessionUnsubscribe = onSnapshot(sessionRef,snapshot=>{
const remoteVersion = snapshot.exists() ? Number(snapshot.data().version || 0) : 0;
const localVersion = Number(localStorage.getItem("sessionVersion"));
if(!Number.isFinite(localVersion) || localVersion !== remoteVersion){
expirePortalSession();
}
},error=>{
console.error("Global session monitoring failed:",error);
});
}catch(error){
console.error("Could not start global session monitoring:",error);
}
}

if(currentPage !== "index.html" && currentPage !== ""){
validatePortalSession();
}

document.addEventListener("visibilitychange",()=>{
if(!document.hidden && currentPage !== "index.html" && currentPage !== ""){
validatePortalSession();
}
});

window.addEventListener("storage",event=>{
if((event.key === "loggedIn" || event.key === "loginTimestamp") &&
currentPage !== "index.html" && currentPage !== ""){
validatePortalSession();
}
});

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

<li class="nav-item"><a class="nav-link" href="student-evaluation.html">Student Evaluation</a></li>\n\n<!-- EXAM MANAGEMENT -->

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
class="btn btn-outline-light btn-sm"
onclick="logoutAllDevices()">

Log out all devices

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

// Shared copyright footer for every authenticated portal segment.
document.body.insertAdjacentHTML("beforeend", `
<footer class="site-footer" role="contentinfo">
  © FSB Innovation 2026 (FK Sium). All rights reserved.
</footer>
`);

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

function logout(){

if(
!confirm(
"Are you sure you want to logout?"
)
){
return;
}

localStorage.removeItem(
"loggedIn"
);
localStorage.removeItem(
"loginTimestamp"
);
localStorage.removeItem(
"sessionVersion"
);

window.location.href =
"index.html";

}



/* GLOBAL LOGOUT: REVOKE EVERY ACTIVE BROWSER SESSION */
async function logoutAllDevices(){
if(!confirm("Log out every device currently signed in to Milestone? This will also log out this device.")){
return;
}
try{
const { db } = await import(new URL("./firebase-config.js",NAVBAR_SCRIPT_URL).href);
const { doc, runTransaction } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
const sessionRef = doc(db,"settings","sessionControl");
await runTransaction(db,async transaction=>{
const snapshot = await transaction.get(sessionRef);
const currentVersion = snapshot.exists() ? Number(snapshot.data().version || 0) : 0;
transaction.set(sessionRef,{
version:currentVersion+1,
updatedAt:new Date().toISOString()
});
});
expirePortalSession();
}catch(error){
console.error("Global logout failed:",error);
alert("Could not log out other devices. Please check your connection and try again.");
}
}
