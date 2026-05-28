async function loadLogo() {

return new Promise((resolve, reject) => {

const img = new Image();

img.src = "images/logo.png";

img.onload = () => {

const canvas =
document.createElement("canvas");

canvas.width =
img.width;

canvas.height =
img.height;

const ctx =
canvas.getContext("2d");

ctx.drawImage(img,0,0);

resolve(
canvas.toDataURL("image/png")
);

};

img.onerror = reject;

});

}

export async function generateResultPDF(data){

const {
student,
examName,
results
} = data;

const { jsPDF } =
window.jspdf;

const doc =
new jsPDF();

let logo = null;

try{

logo =
await loadLogo();

}
catch(err){

console.log(err);

}

/* CALCULATIONS */

let totalGpa = 0;
let passed = 0;
let failed = 0;

results.forEach(result => {

totalGpa +=
Number(
result.gpa || 0
);

if(
result.status === "Pass"
){
passed++;
}
else{
failed++;
}

});

const averageGpa =
(
totalGpa /
results.length
).toFixed(2);

/* FINAL GRADE */

let finalGrade = "F";

if(averageGpa >= 5){

finalGrade = "A+";

}
else if(averageGpa >= 4){

finalGrade = "A";

}
else if(averageGpa >= 3.5){

finalGrade = "A-";

}
else if(averageGpa >= 3){

finalGrade = "B";

}
else if(averageGpa >= 2){

finalGrade = "C";

}
else if(averageGpa >= 1){

finalGrade = "D";

}

/* HEADER */

if(logo){

doc.addImage(
logo,
"PNG",
14,
10,
24,
24
);

}

doc.setFont(
"helvetica",
"bold"
);

doc.setFontSize(24);

doc.text(
"MILESTONE",
45,
18
);

doc.setFontSize(11);

doc.setTextColor(0,0,0);

doc.text(
"A DIGITAL LEARNING CENTRE",
45,
25
);

doc.setFontSize(10);

doc.text(
"Academy Road, Feni",
45,
31
);

doc.text(
"Mobile: 01650-105437 | 01622-383714",
45,
36
);

/* TITLE */

doc.setFontSize(18);

doc.setTextColor(11,31,77);

doc.text(
"ACADEMIC RESULT SHEET",
105,
52,
{align:"center"}
);

/* STUDENT INFO */

doc.setDrawColor(200);

doc.roundedRect(
14,
60,
182,
34,
3,
3
);

doc.setFontSize(11);

doc.setTextColor(0,0,0);

doc.text(
`Student Name : ${student.studentName}`,
20,
72
);

doc.text(
`Student ID : ${student.studentId}`,
20,
80
);

doc.text(
`Class : ${student.studentClass}`,
110,
72
);

doc.text(
`Exam : ${examName}`,
110,
80
);

/* TABLE HEADER */

let y = 105;

doc.setFillColor(11,31,77);

doc.rect(
14,
y,
182,
10,
"F"
);

doc.setTextColor(255,255,255);

doc.setFontSize(10);

doc.text(
"Subject",
20,
112
);

doc.text(
"Marks",
78,
112
);

doc.text(
"Full Marks",
102,
112
);

doc.text(
"Grade",
138,
112
);

doc.text(
"GPA",
160,
112
);

doc.text(
"Status",
178,
112
);

/* TABLE BODY */

y += 10;

results.forEach(result => {

doc.setDrawColor(220);

doc.rect(
14,
y,
182,
10
);

doc.setTextColor(0,0,0);

doc.text(
String(result.subject),
20,
y + 7
);

doc.text(
String(result.obtainedMarks),
80,
y + 7
);

doc.text(
String(result.fullMarks),
108,
y + 7
);

doc.text(
String(result.grade),
140,
y + 7
);

doc.text(
String(result.gpa),
160,
y + 7
);

doc.text(
String(result.status),
176,
y + 7
);

y += 10;

});

/* SUMMARY */

y += 10;

doc.setFillColor(245,245,245);

doc.roundedRect(
14,
y,
182,
32,
3,
3,
"F"
);

doc.setFontSize(11);

doc.text(
`Average GPA : ${averageGpa}`,
20,
y + 10
);

doc.text(
`Final Grade : ${finalGrade}`,
20,
y + 20
);

doc.text(
`Total Subjects : ${results.length}`,
110,
y + 10
);

doc.text(
`Passed : ${passed}`,
110,
y + 20
);

doc.text(
`Failed : ${failed}`,
155,
y + 20
);

/* REMARK */

y += 45;

doc.setFont(
"helvetica",
"bold"
);

doc.setFontSize(12);

if(finalGrade === "A+"){

doc.text(
"Excellent Performance",
105,
y,
{align:"center"}
);

}
else if(finalGrade === "A"){

doc.text(
"Very Good Performance",
105,
y,
{align:"center"}
);

}
else if(finalGrade === "B"){

doc.text(
"Good Performance",
105,
y,
{align:"center"}
);

}
else{

doc.text(
"Needs Improvement",
105,
y,
{align:"center"}
);

}

/* SIGNATURES */

y += 28;

doc.line(
25,
y,
75,
y
);

doc.line(
125,
y,
185,
y
);

y += 7;

doc.setFontSize(10);

doc.line(25, y, 75, y);

doc.text(
"Checked By",
35,
y + 6
);

doc.text(
"Guardian Signature",
25,
y + 12
);

doc.line(130, y, 180, y);

doc.text(
"Authorized By",
142,
y + 6
);

doc.text(
"Nurul Abshar (Sabik)",
132,
y + 12
);

doc.text(
"Founder & CEO",
142,
y + 18
);

doc.text(
"Milestone A Digital Learning Centre",
118,
y + 24
);

/* FOOTER */

doc.setFontSize(8);

doc.setTextColor(120);

doc.text(
"Computer Generated Academic Result Sheet",
105,
287,
{align:"center"}
);

/* SAVE */

doc.save(
`${student.studentId}_${examName}_Result.pdf`
);

}
