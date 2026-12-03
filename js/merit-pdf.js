export async function generateMeritPDF(data){

const {
examName,
studentClass,
group,
meritList
} = data;

const classNames = {"06":"Class 6","07":"Class 7","08":"Class 8","09":"Class 9","10":"Class 10","HSC1":"HSC 1st Year","HSC2":"HSC 2nd Year"};
const classLabel = classNames[studentClass] || (studentClass || "All Classes");
const groupLabel = group || "All Groups";
const examLabel = examName === "__ALL_EXAMS__" ? "All Exams" : (examName || "—");
const meritListTitle = studentClass
  ? (group ? "GROUP MERIT LIST" : "CLASS MERIT LIST")
  : (group ? "GROUP MERIT LIST" : "OVERALL MERIT LIST");
const rankingScope = studentClass
  ? (group ? `${classLabel} — ${groupLabel}` : `${classLabel} — All Groups`)
  : (group ? groupLabel : "All Classes and Groups");

const { jsPDF } =
window.jspdf;

const doc =
new jsPDF();

/* LOAD LOGO */

async function loadLogo(){

return new Promise((resolve,reject)=>{

const img = new Image();

img.src = "images/logo.png";

img.onload = ()=>{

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

let logo = null;

try{

logo =
await loadLogo();

}
catch(err){

console.log(err);

}

/* HEADER */

if(logo){

doc.addImage(
logo,
"PNG",
30,
5,
40,
40
);

}

doc.setTextColor(
15,
32,
80
);

doc.setFont(
"times",
"bold"
);

doc.setFontSize(26);

doc.text(
"M I L E S T O N E",
110,
16,
{align:"center"}
);

doc.setFont(
"helvetica",
"normal"
);

doc.setFontSize(11);

doc.text(
"A DIGITAL LEARNING CENTRE",
110,
23,
{align:"center"}
);

doc.setFontSize(12);

doc.text(
meritListTitle,
110,
30,
{align:"center"}
);

doc.setTextColor(
0,
0,
0
);

doc.setFontSize(10);

doc.text(
`Exam: ${examLabel}`,
110,
37,
{align:"center"}
);

doc.text(
`Class: ${classLabel}`,
110,
43,
{align:"center"}
);

doc.text(
`Group: ${groupLabel}`,
110,
47,
{align:"center"}
);

doc.setDrawColor(
15,
32,
80
);

doc.setLineWidth(0.6);

doc.line(
15,
52,
195,
52
);

/* RANKING SCOPE */

doc.setFontSize(9);
doc.text(`Ranking Scope: ${rankingScope}`,105,57,{align:"center"});

/* SUMMARY BOX */

let y = 62;

doc.setFillColor(
242,
245,
255
);

doc.rect(
15,
y,
180,
15,
"F"
);

doc.setFontSize(10);

doc.text(
`Total Students: ${meritList.length}`,
20,
y + 10
);

doc.text(
`Generated: ${new Date().toLocaleDateString()}`,
120,
y + 10
);

y += 25;

/* TABLE HEADER */

doc.setFillColor(
15,
32,
80
);

doc.rect(
15,
y,
180,
10,
"F"
);

doc.setTextColor(
255,
255,
255
);

doc.setFontSize(10);

doc.text(
"Position",
20,
y + 7
);

doc.text(
"Student ID",
50,
y + 7
);

doc.text(
"Student Name",
85,
y + 7
);

doc.text(
"Marks",
150,
y + 7
);

doc.text(
"GPA",
178,
y + 7
);

y += 10;

doc.setTextColor(
0,
0,
0
);

/* TABLE BODY */

meritList.forEach((student,index)=>{

if(y > 255){

doc.addPage();

y = 20;

/* TABLE HEADER AGAIN */

doc.setFillColor(
15,
32,
80
);

doc.rect(
15,
y,
180,
10,
"F"
);

doc.setTextColor(
255,
255,
255
);

doc.text("Position",20,y+7);
doc.text("Student ID",50,y+7);
doc.text("Student Name",85,y+7);
doc.text("Marks",150,y+7);
doc.text("GPA",178,y+7);

y += 10;

doc.setTextColor(
0,
0,
0
);

}

doc.rect(
15,
y,
180,
10
);

let pos =
index + 1;

let suffix =
"th";

if(pos === 1){

suffix = "st";

}
else if(pos === 2){

suffix = "nd";

}
else if(pos === 3){

suffix = "rd";

}

doc.text(
`${pos}${suffix}`,
20,
y + 7
);

doc.text(
String(student.studentId),
50,
y + 7
);

doc.text(
String(student.studentName),
85,
y + 7
);

doc.text(
String(student.totalMarks),
150,
y + 7
);

doc.text(
String(student.averageGpa),
178,
y + 7
);

y += 10;

});

/* SIGNATURE */

y += 25;

if(y > 250){

doc.addPage();

y = 230;

}

doc.line(
130,
y,
185,
y
);

y += 8;

doc.setFontSize(10);

doc.text(
"Approved By",
157,
y,
{align:"center"}
);

y += 6;

doc.text(
"Nurul Abshar (Sabik)",
157,
y,
{align:"center"}
);

y += 5;

doc.text(
"Founder & CEO",
157,
y,
{align:"center"}
);

y += 5;

doc.text(
"Milestone - A Digital Learning Centre",
157,
y,
{align:"center"}
);

/* FOOTER */

doc.setFontSize(8);

doc.setTextColor(
120
);

doc.text(
"Computer Generated Merit Sheet",
105,
287,
{align:"center"}
);

/* SAVE */

doc.save(
`${examLabel.replace(/[^a-z0-9]+/gi, "_")}_Class_${studentClass || "All"}_${group || "All_Groups"}_Merit_List.pdf`
);

}
