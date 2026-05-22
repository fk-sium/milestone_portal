import { db } from "./firebase-config.js";

import {
collection,
addDoc,
getDocs
}
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

async function generateStudentId(studentClass){

    const snapshot =
    await getDocs(
        collection(db,"students")
    );

    let classStudents = [];

    snapshot.forEach(doc => {

        const data = doc.data();

        if(data.studentClass === studentClass){
            classStudents.push(data);
        }

    });

    let today = new Date();

    let year =
    today.getFullYear();

    let month =
    String(today.getMonth() + 1)
    .padStart(2,"0");

    let roll =
    String(classStudents.length + 1)
    .padStart(2,"0");

    return `${year}${month}${studentClass}${roll}`;
}

document
.getElementById("studentForm")
?.addEventListener("submit", async function(e){

    e.preventDefault();

    try{

        let studentClass =
        document.getElementById("studentClass").value;

        let studentId =
        await generateStudentId(studentClass);

        let student = {

            studentId,

            studentName:
            document.getElementById("studentName").value,

            guardianName:
            document.getElementById("guardianName").value,

            guardianRelation:
            document.getElementById("guardianRelation").value,

            guardianMobile:
            document.getElementById("guardianMobile").value,

            studentClass,

            group:
            document.getElementById("group").value,

            shift:
            document.getElementById("shift").value,

            schoolName:
            document.getElementById("schoolName").value,

            schoolRoll:
            document.getElementById("schoolRoll").value,

            monthlyFee:
            document.getElementById("monthlyFee").value,

            referredBy:
            document.getElementById("referredBy").value,

            status: "Active",

            admissionDate:
            new Date().toISOString(),

            createdAt:
            new Date()

        };

        console.log(student);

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
