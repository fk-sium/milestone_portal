import { db }
from "./firebase-config.js";

import {
doc,
getDoc
}
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

document
.getElementById("loginForm")
.addEventListener(
"submit",
async function(e){

e.preventDefault();

const username =
document
.getElementById("username")
.value;

const password =
document
.getElementById("password")
.value;

try{

const loginDoc =
await getDoc(
doc(db,"settings","login")
);

if(!loginDoc.exists()){

alert(
"Login settings not found"
);

return;

}

const data =
loginDoc.data();

if(
username === data.username &&
password === data.password
){

const sessionControl = await getDoc(doc(db,"settings","sessionControl"));
const sessionVersion = sessionControl.exists()
    ? Number(sessionControl.data().version || 0)
    : 0;

localStorage.setItem(
"sessionVersion",
String(sessionVersion)
);

localStorage.setItem(
"loggedIn",
"true"
);

localStorage.setItem(
"loginTimestamp",
String(Date.now())
);

window.location.href =
"dashboard.html";

}
else{

alert(
"Invalid Credentials"
);

}

}
catch(error){

console.error(error);

alert(
"Login Error"
);

}

});
