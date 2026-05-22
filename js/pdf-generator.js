export async function generateAdmissionPDF(student){

const { jsPDF } = window.jspdf;

const doc = new jsPDF();

let y = 20;

doc.setFontSize(20);
doc.text("MILESTONE", 105, y, { align: "center" });

y += 8;

doc.setFontSize(12);
doc.text(
"A DIGITAL LEARNING CENTRE",
105,
y,
{ align: "center" }
);

y += 15;

doc.setFontSize(16);
doc.text(
"ADMISSION RECEIPT",
105,
y,
{ align: "center" }
);

y += 15;

doc.setFontSize(11);

doc.text(
`Student ID: ${student.studentId}`,
15,
y
);

doc.text(
`Date: ${new Date().toLocaleDateString()}`,
140,
y
);

y += 12;

doc.line(15,y,195,y);

y += 10;

doc.setFontSize(13);

doc.text(
"Student Information",
15,
y
);

y += 8;

doc.setFontSize(11);

doc.text(
`Student Name: ${student.studentName}`,
15,
y
);

y += 7;

doc.text(
`Guardian Name: ${student.guardianName}`,
15,
y
);

y += 7;

doc.text(
`Relation: ${student.guardianRelation}`,
15,
y
);

y += 7;

doc.text(
`Mobile: ${student.guardianMobile}`,
15,
y
);

y += 7;

doc.text(
`Class: ${student.studentClass}`,
15,
y
);

y += 7;

doc.text(
`Group: ${student.group || "N/A"}`,
15,
y
);

y += 7;

doc.text(
`Shift: ${student.shift}`,
15,
y
);

y += 7;

doc.text(
`School: ${student.schoolName || ""}`,
15,
y
);

y += 7;

doc.text(
`School Roll: ${student.schoolRoll || ""}`,
15,
y
);

y += 12;

doc.setFontSize(13);

doc.text(
"Financial Information",
15,
y
);

y += 8;

doc.setFontSize(11);

const admissionFee =
Number(student.admissionFee || 0);

const discount =
Number(student.admissionDiscount || 0);

const netFee =
admissionFee - discount;

doc.text(
`Admission Fee: ${admissionFee} BDT`,
15,
y
);

y += 7;

doc.text(
`Discount: ${discount} BDT`,
15,
y
);

y += 7;

doc.text(
`Net Admission Fee: ${netFee} BDT`,
15,
y
);

y += 7;

doc.text(
`Monthly Fee: ${student.monthlyFee} BDT`,
15,
y
);

y += 12;

doc.setFontSize(13);

doc.text(
"Rules & Conditions",
15,
y
);

y += 8;

doc.setFontSize(10);

const rules = [

"1. Monthly fee must be paid within the first week of every month.",

"2. Students are expected to attend classes regularly.",

"3. Guardians are requested to preserve this receipt.",

"4. Milestone reserves the right to take any decision or take any action necessary for the institution.",

"5. The authority may revise schedules, policies, academic procedures or institutional policies whenever necessary."

];

rules.forEach(rule => {

doc.text(rule,15,y);

y += 6;

});

y += 15;

doc.line(20,y,70,y);

doc.line(120,y,180,y);

y += 6;

doc.text(
"Office Admin",
25,
y
);

doc.text(
"Nurul Abshar (Sabik)",
120,
y
);

y += 6;

doc.text(
"Prepared By",
28,
y
);

doc.text(
"Founder & CEO",
132,
y
);

doc.save(
`${student.studentId}_${student.studentName}_Admission_Receipt.pdf`
);

}
