import { db } from "./firebase-config.js";

import { generateAdmissionPDF }
from "./pdf-generator.js";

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

    let highestRoll = 0;

    snapshot.forEach(doc => {

        const data = doc.data();

        if(data.studentClass === studentClass){

            const studentId =
            data.studentId || "";

            const rollPart =
            studentId.slice(-2);

            const roll =
            parseInt(rollPart);

            if(
                !isNaN(roll) &&
                roll > highestRoll
            ){
                highestRoll = roll;
            }

        }

    });

    let today = new Date();

    let year =
    today.getFullYear();

    let month =
    String(
        today.getMonth() + 1
    ).padStart(2,"0");

    let nextRoll =
    String(
        highestRoll + 1
    ).padStart(2,"0");

    return `${year}${month}${studentClass}${nextRoll}`;

}

document
.getElementById("studentForm")
?.addEventListener(
"submit",
async function(e){

    e.preventDefault();

    try{

        let studentClass =
        document
        .getElementById(
            "studentClass"
        )
        .value;

        const subjectInputs = Array.from(
            document.querySelectorAll(".student-subject")
        );

        const subjects = subjectInputs
            .map(input => input.value.trim())
            .filter(Boolean);

        const uniqueSubjects = subjects.filter((subject, index, allSubjects) =>
            allSubjects.findIndex(
                item => item.toLowerCase() === subject.toLowerCase()
            ) === index
        );

        if (!uniqueSubjects.length) {
            alert("Please add at least one subject.");
            return;
        }

        let studentId =
        await generateStudentId(
            studentClass
        );

        let student = {

            studentId,

            studentName:
            document
            .getElementById(
                "studentName"
            )
            .value,

            guardianName:
            document
            .getElementById(
                "guardianName"
            )
            .value,

            guardianRelation:
            document
            .getElementById(
                "guardianRelation"
            )
            .value,

            guardianMobile:
            document
            .getElementById(
                "guardianMobile"
            )
            .value,

            studentClass,

            group:
            document
            .getElementById(
                "group"
            )
            .value,

            subjects: uniqueSubjects,

            shift:
            document
            .getElementById(
                "shift"
            )
            .value,

            schoolName:
            document
            .getElementById(
                "schoolName"
            )
            .value,

            schoolRoll:
            document
            .getElementById(
                "schoolRoll"
            )
            .value,

            monthlyFee:
            document
            .getElementById(
                "monthlyFee"
            )
            .value,

            admissionFee:
            document
            .getElementById(
                "admissionFee"
            )
            .value,

            admissionDiscount:
            document
            .getElementById(
                "admissionDiscount"
            )
            .value,

            remarks:
            document
            .getElementById(
                "remarks"
            )
            .value,

            referredBy:
            document
            .getElementById(
                "referredBy"
            )
            .value,

            status:
            "Active",

            admissionDate:
            new Date()
            .toISOString(),

            createdAt:
            new Date()

        };

        await addDoc(
            collection(
                db,
                "students"
            ),
            student
        );

        await generateAdmissionPDF(
            student
        );

        alert(
            "Student Saved Successfully\n\nStudent ID: " +
            studentId
        );

        document
        .getElementById(
            "studentForm"
        )
        .reset();

    }
    catch(error){

        console.error(
            error
        );

        alert(
            "Error Saving Student"
        );

    }

});
