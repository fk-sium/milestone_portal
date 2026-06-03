const loginForm =
document.getElementById("loginForm");

if(loginForm){

loginForm.addEventListener(
"submit",
function(e){

e.preventDefault();

const username =
document.getElementById("username").value;

const password =
document.getElementById("password").value;

if(
username === "admin" &&
password === "admin123"
){

localStorage.setItem(
"loggedIn",
"true"
);

window.location.href =
"dashboard.html";

}
else{

alert(
"Invalid Credentials"
);

}

});

}
else{

if(
localStorage.getItem("loggedIn")
!== "true"
){

window.location.href =
"index.html";

}

}
