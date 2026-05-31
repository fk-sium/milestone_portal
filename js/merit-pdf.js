export async function generateMeritPDF(data){

const {
examName,
studentClass,
meritList
} = data;

const { jsPDF } =
window.jspdf;

const doc =
new jsPDF();

/* LOGO */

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
"CLASS MERIT LIST",
110,
30,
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
38,
195,
38
);

/* INSTITUTE INFO */

let y = 44;

doc.setFontSize(9);

doc.text(
"2nd Floor, A.R Point (Opposite of Walton Plaza), Godown Quarter, Academy Road, Feni",
15,
y
);

y += 5;

doc.text(
"Phone: 01650-105437 | 01622-383714",
15,
y
);

y += 5;

doc.text(
"Email: [milestone.adigitalcentre@gmail.com](mailto:milestone.adigitalcentre@gmail.com)",
15,
y
);

y += 12;

/* EXAM BOX */

doc.setFillColor(
242,
245,
255
);

doc.rect(
15,
y,
180,
25,
"F"
);

doc.setFontSize(11);

doc.text(
`Exam Name: ${examName}`,
20,
y + 8
);

doc.text(
`Class: ${studentClass || "All Classes"}`,
20,
y + 16
);

doc.text(
`Total Students: ${meritList.length}`,
110,
y + 8
);

doc.text(
`Generated: ${new Date().toLocaleDateString()}`,
110,
y + 16
);

y += 35;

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

/* TABLE BODY */

meritList.forEach((student,index)=>{

if(y > 255){

doc.addPage();

y = 20;

}

doc.rect(
15,
y,
180,
10
);

let pos = index + 1;

let suffix = "th";

if(pos === 1) suffix = "st";
else if(pos === 2) suffix = "nd";
else if(pos === 3) suffix = "rd";

doc.text(
`${pos}${suffix}`,
20,
y+7
);

doc.text(
String(student.studentId),
50,
y+7
);

doc.text(
String(student.studentName),
85,
y+7
);

doc.text(
String(student.totalMarks),
150,
y+7
);

doc.text(
String(student.averageGpa),
178,
y+7
);

y += 10;

});

/* SIGNATURE SECTION */

y += 25;


doc.line(
145,
y,
195,
y
);

y += 8;

doc.setFontSize(10);


doc.text(
"Approved By",
170,
y,
{align:"center"}
);

y += 6;


doc.text(
"Nurul Abshar (Sabik)",
170,
y,
{align:"center"}
);

y += 5;

doc.text(
"Founder & CEO",
170,
y,
{align:"center"}
);

/* FOOTER */

doc.setFontSize(8);

doc.text(
"",
105,
287,
{align:"center"}
);

doc.save(
`${examName}_Class_${studentClass}_Merit_List.pdf`
);

}
