/* =========================================
POSITION ENGINE
Milestone A Digital Learning Centre
========================================= */

export function generatePositions(results){

/* ================================
GROUP RESULTS BY STUDENT
================================ */

let grouped = {};

results.forEach(result => {

const studentId =
result.studentId;

if(!grouped[studentId]){

grouped[studentId] = {

studentId:
result.studentId,

studentName:
result.studentName,

studentClass:
result.studentClass,

examName:
result.examName,

subjects:0,

totalMarks:0,

totalGpa:0,

averageGpa:0,

failedSubjects:0,

status:"Pass",

position:0,

results:[]

};

}

/* PUSH SUBJECT */

grouped[studentId]
.results
.push(result);

/* SUBJECT COUNT */

grouped[studentId]
.subjects++;

/* TOTAL MARKS */

grouped[studentId]
.totalMarks +=
Number(
result.obtainedMarks || 0
);

/* TOTAL GPA */

grouped[studentId]
.totalGpa +=
Number(
result.gpa || 0
);

/* FAIL DETECTION */

if(
result.status === "Fail"
){

grouped[studentId]
.failedSubjects++;

grouped[studentId]
.status = "Fail";

}

});

/* ================================
CONVERT TO ARRAY
================================ */

let meritList =
Object.values(grouped);

/* ================================
AVERAGE GPA
================================ */

meritList.forEach(student => {

student.averageGpa =
(
student.totalGpa /
student.subjects
).toFixed(2);

});

/* ================================
SORTING LOGIC
================================

Priority:

1. Higher GPA
2. Higher Marks
3. Less Failed Subjects

================================ */

meritList.sort((a,b) => {

/* GPA */

if(
Number(b.averageGpa)
!==

Number(a.averageGpa)
){

return (
Number(b.averageGpa)
-
Number(a.averageGpa)
);

}

/* TOTAL MARKS */

if(
b.totalMarks
!==

a.totalMarks
){

return (
b.totalMarks
-
a.totalMarks
);

}

/* FAILED SUBJECTS */

return (
a.failedSubjects
-
b.failedSubjects
);

});

/* ================================
POSITION ASSIGNMENT
================================ */

meritList.forEach((student,index) => {

student.position =
index + 1;

/* POSITION LABEL */

if(index === 0){

student.positionLabel =
"1st";

}
else if(index === 1){

student.positionLabel =
"2nd";

}
else if(index === 2){

student.positionLabel =
"3rd";

}
else{

student.positionLabel =
`${index + 1}th`;

}

});

/* ================================
TOPPER
================================ */

let topper = null;

if(meritList.length > 0){

topper = meritList[0];

}

/* ================================
SUBJECT TOPPERS
================================ */

let subjectToppers = {};

/* SUBJECT GROUPING */

results.forEach(result => {

const subject =
result.subject;

if(
!subjectToppers[subject]
){

subjectToppers[subject] = {

subject,

studentName:
result.studentName,

studentId:
result.studentId,

marks:
Number(
result.obtainedMarks || 0
),

grade:
result.grade

};

}
else{

const existingMarks =
Number(
subjectToppers[subject]
.marks
);

const newMarks =
Number(
result.obtainedMarks || 0
);

if(
newMarks >
existingMarks
){

subjectToppers[subject] = {

subject,

studentName:
result.studentName,

studentId:
result.studentId,

marks:newMarks,

grade:
result.grade

};

}

}

});

/* CONVERT SUBJECT TOPPERS */

const topperList =
Object.values(
subjectToppers
);

/* ================================
FINAL RETURN
================================ */

return {

meritList,

topper,

subjectToppers:
topperList

};

}
