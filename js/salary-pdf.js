async function loadLogo() {

    return new Promise((resolve, reject) => {

        const img = new Image();

        img.src = "images/logo.png";

        img.onload = () => {

            const canvas =
            document.createElement("canvas");

            canvas.width = img.width;
            canvas.height = img.height;

            const ctx =
            canvas.getContext("2d");

            ctx.drawImage(img, 0, 0);

            resolve(
                canvas.toDataURL("image/png")
            );

        };

        img.onerror = reject;

    });

}

export async function generateSalaryPDF(data) {

    const { jsPDF } = window.jspdf;

    const doc = new jsPDF({

        orientation: "portrait",
        unit: "mm",
        format: "a5"

    });

    let logo = null;

    try {

        logo = await loadLogo();

    }
    catch(err){

        console.log(err);

    }

    /* HEADER */

    if(logo){

        doc.addImage(
            logo,
            "PNG",
            18,
            8,
            30,
            30
        );

    }

    doc.setTextColor(15,32,80);

    doc.setFont("times","bold");

    doc.setFontSize(24);

    doc.text(
        "M I L E S T O N E",
        80,
        15,
        { align:"center" }
    );

    doc.setTextColor(0,0,0);

    doc.setFont("helvetica","normal");

    doc.setFontSize(10);

    doc.text(
        "A DIGITAL LEARNING CENTRE",
        80,
        22,
        { align:"center" }
    );

    doc.setFontSize(11);

    doc.text(
        "SALARY PAYMENT RECEIPT",
        80,
        29,
        { align:"center" }
    );

    doc.setDrawColor(150);

    doc.line(
        10,
        36,
        138,
        36
    );

    /* RECEIPT INFO */

    let y = 46;

    doc.setFontSize(9);

    doc.text(
        `Date: ${new Date().toLocaleDateString()}`,
        10,
        y
    );

    doc.text(
        `Month: ${data.month} ${data.year}`,
        95,
        y
    );

    y += 10;

    /* TEACHER INFORMATION */

    doc.setFillColor(245,245,245);

    doc.rect(
        10,
        y,
        128,
        36,
        "F"
    );

    doc.setFontSize(11);

    doc.text(
        "Teacher Information",
        14,
        y + 7
    );

    doc.setFontSize(9);

    doc.text(
        `Teacher ID: ${data.teacherId || "-"}`,
        14,
        y + 15
    );

    doc.text(
        `Teacher Name: ${data.teacherName}`,
        14,
        y + 22
    );

    doc.text(
        `Designation: ${data.designation}`,
        14,
        y + 29
    );

    y += 48;

    /* SALARY INFORMATION */

    doc.setFillColor(248,248,248);

    doc.rect(
        10,
        y,
        128,
        58,
        "F"
    );

    doc.setFontSize(11);

    doc.text(
        "Salary Information",
        14,
        y + 7
    );

    doc.setFontSize(9);

    doc.text(
        `Fixed Salary: ${data.fixedSalary} BDT`,
        14,
        y + 17
    );

    doc.text(
        `Class Earnings: ${data.classEarnings} BDT`,
        75,
        y + 17
    );

    doc.text(
        `Bonus: ${data.bonus} BDT`,
        14,
        y + 27
    );

    doc.text(
        `Additional Payment: ${data.additionalPayment} BDT`,
        75,
        y + 27
    );

    doc.text(
        `Deduction: ${data.deduction} BDT`,
        14,
        y + 37
    );

    doc.text(
        `Net Salary: ${data.netSalary} BDT`,
        75,
        y + 37
    );

    doc.text(
        `Status: ${data.paymentStatus}`,
        14,
        y + 47
    );

    y += 70;

    /* REMARKS */

    doc.setFontSize(10);

    doc.text(
        `Remarks: ${data.remarks || "-"}`,
        10,
        y
    );

    /* SIGNATURES */

    y += 25;


    doc.line(
        90,
        y,
        130,
        y
    );

    y += 6;

    doc.setFontSize(9);


    doc.text(
        "Approved By",
        110,
        y,
        { align:"center" }
    );

    y += 5;

    doc.text(
        "Nurul Abshar (Sabik)",
        110,
        y,
        { align:"center" }
    );

    y += 5;

    doc.text(
        "Founder & CEO",
        110,
        y,
        { align:"center" }
    );

    /* FOOTER */

    doc.setFontSize(8);

    doc.text(
        "Thank you for being a part of Milestone.",
        74,
        200,
        { align:"center" }
    );

    doc.save(
        `${data.teacherName}_${data.month}_${data.year}_Salary_Receipt.pdf`
    );

}
