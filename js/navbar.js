document.addEventListener("DOMContentLoaded", () => {

const navbar = `

<nav class="navbar navbar-expand-lg navbar-dark bg-primary">

<div class="container-fluid">

<a class="navbar-brand"
href="dashboard.html">

Milestone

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

<li class="nav-item">
<a class="nav-link"
href="dashboard.html">
Dashboard
</a>
</li>

<li class="nav-item">
<a class="nav-link"
href="add-student.html">
Add Student
</a>
</li>

<li class="nav-item">
<a class="nav-link"
href="students.html">
Students
</a>
</li>

<li class="nav-item">
<a class="nav-link"
href="fees.html">
Fee Collection
</a>
</li>

<li class="nav-item">
<a class="nav-link"
href="fee-history.html">
Fee History
</a>
</li>

<li class="nav-item">
<a class="nav-link"
href="due-report.html">
Due Report
</a>
</li>

<li class="nav-item">
<a class="nav-link"
href="due-list.html">
Global Due List
</a>
</li>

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

<li class="nav-item">
<a class="nav-link"
href="collection-summary.html">
Collection Summary
</a>
</li>

</ul>

<div class="d-flex gap-2">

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

});

function hardReload(){

if(
!confirm(
"Reload latest portal files?"
)
){
return;
}

localStorage.clear();

sessionStorage.clear();

window.location.href =
window.location.pathname +
"?v=" +
Date.now();

}

function logout(){

if(
!confirm(
"Are you sure you want to logout?"
)
){
return;
}

window.location.href =
"index.html";

}
