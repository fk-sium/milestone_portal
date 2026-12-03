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

function getClassName(classCode){

    const classNames = {
        "06": "Class 6",
        "07": "Class 7",
        "08": "Class 8",
        "09": "Class 9",
        "10": "Class 10",
        "HSC1": "HSC 1st Year",
        "HSC2": "HSC 2nd Year"
    };

    return classNames[classCode] || classCode || "";

}

export async function generateFeeReceipt(data) {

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
        data.feeType === "Admission Fee" ? "ADMISSION FEE RECEIPT" : "MONTHLY FEE RECEIPT",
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
        `Receipt No: ${data.receiptNo}`,
        10,
        y
    );

    doc.text(
        `Date: ${new Date().toLocaleDateString()}`,
        95,
        y
    );

    y += 10;

    /* STUDENT INFO */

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
        "Student Information",
        14,
        y + 7
    );

    doc.setFontSize(9);

    doc.text(
        `Student ID: ${data.studentId}`,
        14,
        y + 15
    );

    doc.text(
        `Student Name: ${data.studentName}`,
        14,
        y + 22
    );

    doc.text(
        `Class: ${getClassName(data.studentClass)}`,
        14,
        y + 29
    );

    doc.text(
        `Guardian Mobile: ${data.guardianMobile}`,
        75,
        y + 15
    );

    y += 48;

    /* PAYMENT INFO */

    doc.setFillColor(248,248,248);

    doc.rect(
        10,
        y,
        128,
        48,
        "F"
    );

    doc.setFontSize(11);

    doc.text(
        "Payment Information",
        14,
        y + 7
    );

    doc.setFontSize(10);

    if (data.feeType === "Admission Fee") {
        doc.text("Fee Type: Admission Fee", 14, y + 16);
        doc.text(`Net Admission Fee: ${data.totalPayable} BDT`, 14, y + 24);
        doc.text(`Paid Amount: ${data.paidAmount} BDT`, 75, y + 24);
        doc.text(`Remaining Due: ${data.currentDue} BDT`, 75, y + 32);
    } else {
        doc.text(`Month: ${data.month} ${data.year}`, 14, y + 16);
        doc.text(`Monthly Fee: ${data.monthlyFee} BDT`, 14, y + 24);
        doc.text(`Previous Due: ${data.previousDue} BDT`, 14, y + 32);
        doc.text(`Paid Amount: ${data.paidAmount} BDT`, 75, y + 24);
        doc.text(`Current Due: ${data.currentDue} BDT`, 75, y + 32);
    }

    /* STATUS */

    y += 60;

    doc.setFontSize(11);

    doc.text(
        `Payment Status: ${
            Number(data.currentDue) <= 0
            ? "PAID"
            : "PARTIAL"
        }`,
        10,
        y
    );

    /* SIGNATURES */

    y += 25;

    doc.line(
        10,
        y,
        50,
        y
    );

    doc.line(
        90,
        y,
        130,
        y
    );

    y += 6;

    doc.setFontSize(9);

    doc.text(
        "Prepared By",
        30,
        y,
        { align:"center" }
    );

    doc.text(
        "Approved By",
        110,
        y,
        { align:"center" }
    );

    y += 5;

    doc.text(
        "Office Admin",
        30,
        y,
        { align:"center" }
    );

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
        "  .",
        74,
        200,
        { align:"center" }
    );

    doc.save(
        `${data.receiptNo}.pdf`
    );

}
