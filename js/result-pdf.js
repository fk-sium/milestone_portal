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
results,
position
} = data;

const { jsPDF } =
window.jspdf;

const classNames = {
    "06": "Class 6",
    "07": "Class 7",
    "08": "Class 8",
    "09": "Class 9",
    "10": "Class 10",
    "HSC1": "HSC 1st Year",
    "HSC2": "HSC 2nd Year"
};

const classLabel = classNames[student.studentClass] || student.studentClass || "";
const groupLabel = student.group || "N/A";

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

/* =========================
CALCULATIONS
========================= */

let totalGpa = 0;
let passed = 0;
let failed = 0;

results.forEach(result => {

totalGpa +=
Number(result.gpa || 0);

if(result.status === "Pass"){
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

/* =========================
HEADER
========================= */

    if(logo){

     doc.addImage(
    logo,
    "PNG",
    15,
5,
45,
45
    );

    }

    doc.setTextColor(15,32,80);

    doc.setFontSize(28);

    doc.setFont("times","bold");
    doc.setFontSize(26);

    doc.text(
    "M I L E S T O N E",
    110,
    16,
    {align:"center"}
    );

    doc.setFontSize(11);

    doc.setFont("helvetica","normal");
    doc.setFontSize(11);

    doc.text(
    "A DIGITAL LEARNING CENTRE",
    110,
    23,
    {align:"center"}
    );
 
    doc.setTextColor(0,0,0);
    
    doc.setDrawColor(
    15,
    32,
    80
    );

    doc.setLineWidth(0.6);

  const instituteAddress = "Milestone, 2nd & 3rd Floor, A.R Point (Opposite of Walton Plaza), Godown Quarter, Railway Gate, Feni";
const addressLines = doc.splitTextToSize(instituteAddress, 175);
doc.setFontSize(8.5);
doc.text(addressLines, 105, 33, {align:"center"});

const mobileY = 33 + addressLines.length * 4;
doc.setFontSize(9);
doc.text(
"Mobile: 01650-105437 | 01622-383714",
105,
mobileY,
{align:"center"}
);

const headerLineY = mobileY + 5;
doc.line(15, headerLineY, 195, headerLineY);

/* TITLE */

doc.setDrawColor(13,110,253);



doc.setFontSize(18);

doc.setTextColor(11,31,77);

doc.text(
"ACADEMIC RESULT REPORT",
105,
headerLineY + 13,
{align:"center"}
);

/* =========================
STUDENT INFO
========================= */

doc.setFillColor(248,249,250);

doc.roundedRect(
14,
66,
182,
46,
3,
3,
"F"
);

doc.setFontSize(11);

doc.setTextColor(0,0,0);

doc.setFont(
"helvetica",
"bold"
);

doc.text(
"Student Name :",
20,
78
);

doc.text(
"Student ID :",
20,
88
);

doc.text(
"Class :",
110,
78
);

doc.text(
"Group :",
20,
98
);

doc.text(
"Merit Position :",
110,
98
);

doc.setFont(
"helvetica",
"normal"
);

doc.text(
String(student.studentName),
55,
78
);

doc.text(
String(student.studentId),
48,
88
);

doc.text(
String(classLabel),
130,
78
);

doc.text(
String(groupLabel),
48,
98
);

doc.text(
String(examName),
130,
88
);

doc.setTextColor(220,53,69);

doc.setFont(
"helvetica",
"bold"
);

doc.text(
position
? `${position}${position==1?"st":position==2?"nd":position==3?"rd":"th"}`
: "-",
145,
98
);

/* =========================
TABLE HEADER
========================= */

let y = 115;

doc.setFillColor(13,110,253);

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
122
);

doc.text(
"Marks",
75,
122
);

doc.text(
"Full Marks",
98,
122
);

doc.text(
"Grade",
135,
122
);

doc.text(
"GPA",
158,
122
);

doc.text(
"Status",
176,
122
);

/* =========================
TABLE BODY
========================= */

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

doc.setFont(
"helvetica",
"normal"
);

doc.text(
String(result.subject),
20,
y + 7
);

doc.text(
String(result.obtainedMarks),
78,
y + 7
);

doc.text(
String(result.fullMarks),
108,
y + 7
);

doc.text(
String(result.grade),
138,
y + 7
);

doc.text(
String(result.gpa),
160,
y + 7
);

if(result.status === "Pass"){

doc.setTextColor(25,135,84);

}
else{

doc.setTextColor(220,53,69);

}

doc.text(
String(result.status),
176,
y + 7
);

y += 10;

});

/* =========================
SUMMARY SECTION
========================= */

y += 12;

doc.setFillColor(245,247,250);

doc.roundedRect(
14,
y,
182,
36,
3,
3,
"F"
);

doc.setFontSize(11);

doc.setTextColor(0,0,0);

doc.setFont(
"helvetica",
"bold"
);

doc.text(
`Average GPA : ${averageGpa}`,
20,
y + 12
);

doc.text(
`Final Grade : ${finalGrade}`,
20,
y + 24
);

doc.text(
`Subjects : ${results.length}`,
105,
y + 12
);

doc.text(
`Passed : ${passed}`,
105,
y + 24
);

doc.text(
`Failed : ${failed}`,
145,
y + 24
);

/* =========================
PERFORMANCE REMARK
========================= */

y += 52;

doc.setFontSize(13);

doc.setTextColor(13,110,253);

doc.setFont(
"helvetica",
"bold"
);

if(finalGrade === "A+"){

doc.text(
"Excellent Academic Performance",
105,
y,
{align:"center"}
);

}
else if(finalGrade === "A"){

doc.text(
"Very Good Academic Performance",
105,
y,
{align:"center"}
);

}
else if(finalGrade === "B"){

doc.text(
"Good Academic Performance",
105,
y,
{align:"center"}
);

}
else{

doc.text(
"Needs Further Improvement",
105,
y,
{align:"center"}
);

}

/* =========================
SIGNATURE SECTION
========================= */

y += 28;

doc.setDrawColor(120);

doc.line(
    15,
    y,
    65,
    y
);

doc.line(
    145,
    y,
    195,
    y
);

y += 8;

doc.setFontSize(10);

doc.text(
    "Checked By",
    40,
    y,
    { align:"center" }
);

doc.text(
    "Authorized By",
    170,
    y,
    { align:"center" }
);

y += 6;

doc.text(
    "Guardian Signature",
    40,
    y,
    { align:"center" }
);

doc.text(
    "Nurul Abshar (Sabik)",
    170,
    y,
    { align:"center" }
);

y += 5;

doc.text(
    "Founder & CEO",
    170,
    y,
    { align:"center" }
);


/* =========================
FOOTER
========================= */

doc.setFontSize(8);

doc.setTextColor(130);

doc.text(
"",
105,
287,
{align:"center"}
);

/* =========================
SAVE
========================= */

doc.save(
`${student.studentId}_${examName}_Result.pdf`
);

}
