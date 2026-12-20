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
<style>
/* Milestone navigation — compact, calm and responsive */
.milestone-navbar {
  position: relative;
  z-index: 1030;
  padding: .7rem 0;
  background: linear-gradient(115deg,#102b50 0%,#173f70 58%,#20558b 100%);
  box-shadow: 0 5px 22px rgba(15,35,65,.16);
}
.milestone-navbar .container-fluid { gap: 1rem; }
.milestone-navbar .navbar-brand { color:#fff; font-weight:800; letter-spacing:-.035em; font-size:1.25rem; }
.milestone-brand-mark {
  display:inline-grid; place-items:center; width:36px; height:36px; border-radius:11px;
  background:rgba(255,255,255,.14); border:1px solid rgba(255,255,255,.2);
  font-size:.95rem; letter-spacing:0;
}
.milestone-clock {
  display:flex; flex-direction:column; gap:1px; padding:.34rem .65rem;
  border:1px solid rgba(255,255,255,.2); border-radius:10px;
  background:rgba(255,255,255,.10); color:#fff; line-height:1.2;
}
.milestone-clock #liveTime { font-size:.76rem; font-weight:700; }
.milestone-clock #liveDate { font-size:.67rem; color:rgba(255,255,255,.72); }
.milestone-navbar .navbar-nav { gap:.18rem; align-items:center; }
.milestone-navbar .nav-link {
  color:rgba(255,255,255,.82)!important; padding:.58rem .72rem!important;
  border-radius:9px; font-size:.86rem; font-weight:600; white-space:nowrap;
  transition:background .18s ease,color .18s ease;
}
.milestone-navbar .nav-link:hover,
.milestone-navbar .nav-link:focus,
.milestone-navbar .nav-link.active,
.milestone-navbar .show>.nav-link {
  color:#fff!important; background:rgba(255,255,255,.14);
}
.milestone-navbar .dropdown-menu {
  min-width:220px; margin-top:.55rem; padding:.5rem;
  border:1px solid #e5eaf1; border-radius:13px;
  box-shadow:0 16px 38px rgba(15,35,65,.18);
}
.milestone-navbar .dropdown-item {
  padding:.58rem .72rem; border-radius:8px; color:#26364a;
  font-size:.88rem; font-weight:500;
}
.milestone-navbar .dropdown-item:hover,
.milestone-navbar .dropdown-item:focus { background:#edf4fc; color:#173f70; }
.milestone-navbar .dropdown-divider { margin:.35rem .2rem; }
.milestone-nav-actions { display:flex; align-items:center; gap:.45rem; flex-wrap:wrap; }
.milestone-nav-actions .btn {
  border-radius:9px; padding:.48rem .68rem; font-size:.78rem; font-weight:650;
  white-space:nowrap;
}
.milestone-navbar .navbar-toggler {
  border:1px solid rgba(255,255,255,.3); border-radius:9px; padding:.4rem .58rem;
}
.milestone-navbar .navbar-toggler:focus { box-shadow:0 0 0 .18rem rgba(255,255,255,.18); }
@media (max-width:1199.98px) {
  .milestone-navbar .navbar-collapse { padding-top:.8rem; }
  .milestone-navbar .navbar-nav { align-items:stretch; gap:.15rem; }
  .milestone-navbar .nav-link { padding:.62rem .75rem!important; }
  .milestone-navbar .dropdown-menu { margin:.2rem 0 .5rem; }
  .milestone-nav-actions { padding-top:.65rem; border-top:1px solid rgba(255,255,255,.15); }
}
@media (min-width:1200px) and (max-width:1450px) {
  .milestone-navbar .nav-link { padding-left:.5rem!important; padding-right:.5rem!important; font-size:.8rem; }
  .milestone-nav-actions .btn { padding:.42rem .52rem; font-size:.73rem; }
}
</style>

<nav class="navbar navbar-expand-xl navbar-dark milestone-navbar">
  <div class="container-fluid px-3 px-xl-4">
    <a class="navbar-brand d-flex align-items-center gap-2" href="dashboard.html" aria-label="Milestone dashboard">
      <span class="milestone-brand-mark">M</span>
      <span>Milestone</span>
      <span class="milestone-clock" title="Bangladesh date and time">
        <span id="liveTime">--:--:-- --</span>
        <span id="liveDate">--/--/----</span>
      </span>
    </a>

    <button class="navbar-toggler" type="button" data-bs-toggle="collapse"
      data-bs-target="#navbarNav" aria-controls="navbarNav" aria-expanded="false"
      aria-label="Toggle navigation">
      <span class="navbar-toggler-icon"></span>
    </button>

    <div class="collapse navbar-collapse" id="navbarNav">
      <ul class="navbar-nav me-auto">
        <li class="nav-item">
          <a class="nav-link" href="dashboard.html">Dashboard</a>
        </li>

        <li class="nav-item dropdown">
          <a class="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">Students</a>
          <ul class="dropdown-menu">
            <li><a class="dropdown-item" href="add-student.html">Add Student</a></li>
            <li><a class="dropdown-item" href="students.html">Student List</a></li>
            <li><a class="dropdown-item" href="promote-students.html">Student Promotion</a></li>
            <li><hr class="dropdown-divider"></li>
            <li><a class="dropdown-item" href="attendance.html">Take Attendance</a></li>
            <li><a class="dropdown-item" href="attendance-report.html">Attendance Report</a></li>
            <li><a class="dropdown-item" href="attendance-edit.html">Edit / Correct Attendance</a></li>
            <li><hr class="dropdown-divider"></li>
            <li><a class="dropdown-item" href="student-evaluation.html">Student Evaluation</a></li>
          </ul>
        </li>

        <li class="nav-item dropdown">
          <a class="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">Finance</a>
          <ul class="dropdown-menu">
            <li><a class="dropdown-item" href="fees.html">Fee Collection</a></li>
            <li><a class="dropdown-item" href="fee-history.html">Fee History</a></li>
            <li><hr class="dropdown-divider"></li>
            <li><a class="dropdown-item" href="due-list.html">Global Due List</a></li>
            <li><a class="dropdown-item" href="due-report.html">Due Report</a></li>
            <li><hr class="dropdown-divider"></li>
            <li><a class="dropdown-item" href="collection-summary.html">Collection Summary</a></li>
          </ul>
        </li>

        <li class="nav-item dropdown">
          <a class="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">Exams</a>
          <ul class="dropdown-menu">
            <li><a class="dropdown-item" href="add-exam.html">Add Exam</a></li>
            <li><a class="dropdown-item" href="mark-entry.html">Mark Entry</a></li>
            <li><a class="dropdown-item" href="generate-result.html">Generate Result</a></li>
            <li><a class="dropdown-item" href="result-history.html">Result History</a></li>
            <li><a class="dropdown-item" href="merit-list.html">Merit List</a></li>
          </ul>
        </li>

        <li class="nav-item dropdown">
          <a class="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">Team</a>
          <ul class="dropdown-menu">
            <li><a class="dropdown-item" href="add-teacher.html">Add Employee</a></li>
            <li><a class="dropdown-item" href="salary-payment.html">Salary Payment</a></li>
            <li><a class="dropdown-item" href="salary-history.html">Payment History</a></li>
            <li><a class="dropdown-item" href="teacher-class-attendance.html">Teacher Class Attendance</a></li>
          </ul>
        </li>
      </ul>

      <div class="milestone-nav-actions">
        <button id="themeToggle" class="btn btn-outline-light btn-sm">🌙 Dark</button>
        <button class="btn btn-outline-light btn-sm" onclick="hardReload()">↻ Reload</button>
        <button class="btn btn-outline-light btn-sm" onclick="logoutAllDevices()">Log out all devices</button>
        <button class="btn btn-warning btn-sm" onclick="logout()">Logout</button>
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
  © FSB Innovation 2026 (<a href="https://www.facebook.com/fk.sium.1/" target="_blank" rel="noopener noreferrer">FK Sium</a>). All rights reserved.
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
