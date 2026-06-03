export function generateSalaryPDF(data){

const {
teacherName,
designation,
month,
year,
fixedSalary,
classEarnings,
bonus,
additionalPayment,
deduction,
netSalary,
paymentStatus,
remarks
} = data;

const { jsPDF } = window.jspdf;

const doc = new jsPDF();

doc.setFontSize(24);
doc.text("MILESTONE",105,20,{align:"center"});

doc.setFontSize(12);
doc.text("Salary Payment Receipt",105,30,{align:"center"});

doc.line(15,40,195,40);

let y = 55;

doc.text(`Teacher Name: ${teacherName}`,20,y);
y += 10;

doc.text(`Designation: ${designation}`,20,y);
y += 10;

doc.text(`Month: ${month}`,20,y);
doc.text(`Year: ${year}`,120,y);

y += 15;

doc.text(`Fixed Salary: ${fixedSalary}`,20,y);
y += 10;

doc.text(`Class Earnings: ${classEarnings}`,20,y);
y += 10;

doc.text(`Bonus: ${bonus}`,20,y);
y += 10;

doc.text(`Additional Payment: ${additionalPayment}`,20,y);
y += 10;

doc.text(`Deduction: ${deduction}`,20,y);
y += 15;

doc.line(15,y,195,y);

y += 15;

doc.setFontSize(14);
doc.text(`Net Salary: ${netSalary}`,20,y);

y += 20;

doc.setFontSize(11);

doc.text(`Status: ${paymentStatus}`,20,y);

y += 10;

doc.text(`Remarks: ${remarks || "-"}`,20,y);

y += 40;

doc.line(130,y,190,y);

y += 8;

doc.text("Nurul Abshar (Sabik)",135,y);

y += 8;

doc.text("Founder & CEO",145,y);

doc.save(
`${teacherName}_${month}_${year}_Salary_Receipt.pdf`
);

}
