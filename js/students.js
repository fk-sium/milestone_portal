import { db } from "./firebase-config.js";

import {
collection,
addDoc,
getDocs
}
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

function generateStudentId(studentClass, count){

let today = new Date();

let year = today.getFullYear();

let month =
String(today.getMonth() + 1)
.padStart(2,"0");

let roll =
String(count + 1)
.padStart(2,"0");

return `${year}${month}${studentClass}${roll}`;
}

document
.getElementById("studentForm")
?.addEventListener("submit", async function(e){

e.preventDefault();

try{

const snapshot =
await getDocs(collection(db,"students"));

const count = snapshot.size;

let studentClass =
document.getElementById("studentClass").value;

let studentId =
generateStudentId(studentClass,count);

let student = {

studentId,

studentName:
document.getElementById("studentName").value,

guardianMobile:
document.getElementById("guardianMobile").value,

studentClass,

group:
document.getElementById("group").value,

shift:
document.getElementById("shift").value,

monthlyFee:
document.getElementById("monthlyFee").value,

createdAt:
new Date()

};

await addDoc(
collection(db,"students"),
student
);

alert(
"Student Saved Successfully\nID: " +
studentId
);

document
.getElementById("studentForm")
.reset();

}
catch(error){

console.error(error);

alert(
"Error Saving Student"
);

}

});