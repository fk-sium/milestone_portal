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

doc.setFontSize(22);

doc.setTextColor(11,31,77);

doc.text(
"MILESTONE",
105,
18,
{align:"center"}
);

doc.setFontSize(12);

doc.setTextColor(0,0,0);

doc.text(
"A Digital Learning Centre",
105,
26,
{align:"center"}
);

doc.text(
"Academy Road, Feni",
105,
32,
{align:"center"}
);

doc.line(
15,
38,
195,
38
);

doc.setFontSize(18);

doc.text(
"MERIT LIST",
105,
50,
{align:"center"}
);

doc.setFontSize(11);

doc.text(
`Exam: ${examName}`,
15,
62
);

doc.text(
`Class: ${studentClass || "All Classes"}`,
15,
70
);

doc.text(
`Total Students: ${meritList.length}`,
15,
78
);

let y = 90;

doc.setFillColor(11,31,77);

doc.rect(
15,
y,
180,
10,
"F"
);

doc.setTextColor(255,255,255);

doc.text("Pos",20,y+7);
doc.text("ID",35,y+7);
doc.text("Student Name",65,y+7);
doc.text("Marks",135,y+7);
doc.text("GPA",170,y+7);

y += 10;

doc.setTextColor(0,0,0);

meritList.forEach((student,index)=>{

if(y > 270){

doc.addPage();

y = 20;

}

doc.rect(
15,
y,
180,
10
);

doc.text(
String(index+1),
20,
y+7
);

doc.text(
String(student.studentId),
35,
y+7
);

doc.text(
String(student.studentName),
65,
y+7
);

doc.text(
String(student.totalMarks),
135,
y+7
);

doc.text(
String(student.averageGpa),
170,
y+7
);

y += 10;

});

y += 25;

doc.line(
125,
y,
185,
y
);

doc.text(
"Authorized By",
145,
y+8
);

doc.text(
"Nurul Abshar (Sabik)",
128,
y+15
);

doc.text(
"Founder & CEO",
140,
y+22
);

doc.save(
`${examName}_Merit_List.pdf`
);

}
