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

export async function generateAdmissionPDF(student) {

    const { jsPDF } = window.jspdf;

    const doc = new jsPDF();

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
    20,
    5,
    40,
    40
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

    doc.setFontSize(12);

    doc.text(
    "ADMISSION FORM & MONEY RECEIPT",
    110,
    30,
    {align:"center"}
    );

    doc.setTextColor(0,0,0);
    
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
"Email: milestone.adigitalcentre@gmail.com",
15,
y
);
y += 10;

    /* RECEIPT BOX */

    y += 5;

    doc.setDrawColor(120);

    doc.setFontSize(10);

doc.text(
    `Receipt No: MS-${student.studentId}`,
    15,
    y
);

doc.text(
    `Admission Date: ${new Date().toLocaleDateString()}`,
    120,
    y
);

y += 8;

    /* LEFT BOX */

    doc.setFillColor(242,245,255);

    doc.rect(
        15,
        y,
        85,
        48,
        "F"
    );

    doc.setFontSize(12);

    doc.text(
        "Student Information",
        20,
        y + 8
    );

    doc.setFontSize(10);

    doc.text(
        `Name: ${student.studentName}`,
        20,
        y + 18
    );

    doc.text(
        `Guardian: ${student.guardianName}`,
        20,
        y + 26
    );

    doc.text(
        `Relation: ${student.guardianRelation}`,
        20,
        y + 34
    );

    doc.text(
        `Mobile: ${student.guardianMobile}`,
        20,
        y + 42
    );

    /* RIGHT BOX */

    doc.setFillColor(250,250,250);

    doc.rect(
        110,
        y,
        85,
        55,
        "F"
    );

    doc.setFontSize(12);

    doc.text(
        "Academic Information",
        115,
        y + 8
    );

    doc.setFontSize(10);

    doc.text(
        `Class: ${student.studentClass}`,
        115,
        y + 18
    );

    doc.text(
        `Group: ${student.group || "N/A"}`,
        115,
        y + 26
    );

    doc.text(
        `Shift: ${student.shift}`,
        115,
        y + 34
    );

    doc.text(
        `School: ${student.schoolName || "-"}`,
        115,
        y + 42
    );

    doc.text(
        `Roll: ${student.schoolRoll || "-"}`,
        115,
        y + 50
    );

    y += 58;

    /* FINANCIAL BOX */

    const admissionFee =
    Number(student.admissionFee || 0);

    const discount =
    Number(student.admissionDiscount || 0);

    const netFee =
    admissionFee - discount;

    doc.setFillColor(236,248,236);

    doc.rect(
        15,
        y,
        180,
        35,
        "F"
    );

    doc.setFontSize(12);

    doc.text(
        "Financial Information",
        20,
        y + 8
    );

    doc.setFontSize(10);

    doc.text(
        `Admission Fee: ${admissionFee} BDT`,
        20,
        y + 18
    );

    doc.text(
        `Discount: ${discount} BDT`,
        20,
        y + 26
    );

    doc.text(
        `Net Admission Fee: ${netFee} BDT`,
        110,
        y + 18
    );

    doc.text(
        `Monthly Fee: ${student.monthlyFee} BDT`,
        110,
        y + 26
    );

    y += 48;

    /* REMARKS */

    if(student.remarks){

        doc.rect(
            15,
            y,
            180,
            20
        );

        doc.setFontSize(11);

        doc.text(
            "Remarks",
            20,
            y + 7
        );

        doc.setFontSize(9);

        doc.text(
            student.remarks,
            20,
            y + 15
        );

        y += 20;

    }

    /* RULES */

    doc.setFillColor(248,248,248);

    doc.rect(
        15,
        y,
        180,
        42,
        "F"
    );

    doc.setFontSize(11);

    doc.text(
        "Rules & Conditions",
        20,
        y + 8
    );

    doc.setFontSize(9);

    doc.text(
        "1. Monthly fee must be paid within the first week of every month.",
        20,
        y + 16
    );

    doc.text(
        "2. Students are expected to attend classes regularly.",
        20,
        y + 21
    );

    doc.text(
        "3. Guardians should preserve this receipt.",
        20,
        y + 26
    );

    doc.text(
        "4. Milestone reserves the right to take any necessary action.",
        20,
        y + 31
    );

    doc.text(
        "5. The authority may revise schedules, policies, academic procedures or institutional policies whenever necessary.",
        20,
        y + 36
    );

    y += 70;

    /* SIGNATURES */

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
    "Prepared By",
    40,
    y,
    { align:"center" }
);

doc.text(
    "Approved By",
    170,
    y,
    { align:"center" }
);

y += 6;

doc.text(
    "Office Admin",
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
    /* FOOTER */

    doc.setFontSize(8);

    doc.text(
        "Computer Generated Admission Receipt",
        105,
        287,
        {align:"center"}
    );

    doc.save(
        `${student.studentId}_${student.studentName}_Admission_Receipt.pdf`
    );

}
