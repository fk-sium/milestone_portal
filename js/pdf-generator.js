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

            ctx.drawImage(
                img,
                0,
                0
            );

            resolve(
                canvas.toDataURL(
                    "image/png"
                )
            );

        };

        img.onerror =
        reject;

    });

}

export async function generateAdmissionPDF(student){

    const { jsPDF } =
    window.jspdf;

    const doc =
    new jsPDF();

    const logo =
    await loadLogo();

    let y = 20;

    /* WATERMARK */

    try{

        doc.addImage(
            logo,
            "PNG",
            45,
            80,
            120,
            120
        );

    }
    catch(err){

        console.log(err);

    }

    /* HEADER LOGO */

    doc.addImage(
        logo,
        "PNG",
        15,
        10,
        25,
        25
    );

    doc.setFillColor(
        15,
        32,
        80
    );

    doc.rect(
        0,
        0,
        210,
        40,
        "F"
    );

    doc.addImage(
        logo,
        "PNG",
        10,
        5,
        30,
        30
    );

    doc.setTextColor(
        255,
        255,
        255
    );

    doc.setFontSize(22);

    doc.text(
        "MILESTONE",
        105,
        15,
        { align:"center" }
    );

    doc.setFontSize(10);

    doc.text(
        "A DIGITAL LEARNING CENTRE",
        105,
        23,
        { align:"center" }
    );

    doc.text(
        "ADMISSION FORM & MONEY RECEIPT",
        105,
        31,
        { align:"center" }
    );

    doc.setTextColor(
        0,
        0,
        0
    );

    y = 50;

    /* INSTITUTION INFO */

    doc.setFontSize(9);

    doc.text(
        "Academy Road, Feni",
        15,
        y
    );

    y += 5;

    doc.text(
        "Mobile: 01650-105437, 01622-383714",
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

    doc.setDrawColor(
        15,
        32,
        80
    );

    doc.line(
        15,
        y,
        195,
        y
    );

    y += 8;

    /* RECEIPT INFO */

    doc.setFontSize(11);

    doc.text(
        `Receipt No: MS-${student.studentId}`,
        15,
        y
    );

    doc.text(
        `Date: ${new Date().toLocaleDateString()}`,
        140,
        y
    );

    y += 12;

    /* STUDENT BOX */

    doc.setFillColor(
        230,
        235,
        250
    );

    doc.rect(
        15,
        y,
        180,
        45,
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
        `Student Name: ${student.studentName}`,
        20,
        y + 18
    );

    doc.text(
        `Guardian Name: ${student.guardianName}`,
        20,
        y + 25
    );

    doc.text(
        `Relation: ${student.guardianRelation}`,
        20,
        y + 32
    );

    doc.text(
        `Mobile: ${student.guardianMobile}`,
        20,
        y + 39
    );

    y += 55;

    /* ACADEMIC BOX */

    doc.rect(
        15,
        y,
        180,
        40
    );

    doc.setFontSize(12);

    doc.text(
        "Academic Information",
        20,
        y + 8
    );

    doc.setFontSize(10);

    doc.text(
        `Class: ${student.studentClass}`,
        20,
        y + 18
    );

    doc.text(
        `Group: ${student.group || "N/A"}`,
        20,
        y + 25
    );

    doc.text(
        `Shift: ${student.shift}`,
        20,
        y + 32
    );

    doc.text(
        `School: ${student.schoolName || ""}`,
        100,
        y + 18
    );

    doc.text(
        `School Roll: ${student.schoolRoll || ""}`,
        100,
        y + 25
    );

    y += 50;

    /* FINANCIAL BOX */

    const admissionFee =
    Number(
        student.admissionFee || 0
    );

    const discount =
    Number(
        student.admissionDiscount || 0
    );

    const netFee =
    admissionFee - discount;

    doc.setFillColor(
        240,
        255,
        240
    );

    doc.rect(
        15,
        y,
        180,
        40,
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
        y + 25
    );

    doc.text(
        `Net Admission Fee: ${netFee} BDT`,
        20,
        y + 32
    );

    doc.text(
        `Monthly Fee: ${student.monthlyFee} BDT`,
        110,
        y + 18
    );

    y += 50;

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

        y += 30;

    }

    /* RULES */

    doc.setFontSize(11);

    doc.text(
        "Rules & Conditions",
        15,
        y
    );

    y += 8;

    const rules = [

        "1. Monthly fee must be paid within the first week of every month.",

        "2. Students are expected to attend classes regularly.",

        "3. Guardians are requested to preserve this receipt.",

        "4. Milestone reserves the right to take any decision or take any action necessary for the institution.",

        "5. The authority may revise schedules, policies, academic procedures or institutional policies whenever necessary."

    ];

    doc.setFontSize(8);

    rules.forEach(rule => {

        doc.text(
            rule,
            20,
            y
        );

        y += 5;

    });

    y += 15;

    /* SIGNATURES */

    doc.line(
        20,
        y,
        70,
        y
    );

    doc.line(
        120,
        y,
        180,
        y
    );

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

    y += 5;

    doc.text(
        "Prepared By",
        27,
        y
    );

    doc.text(
        "Founder & CEO",
        128,
        y
    );

    /* FOOTER */

    doc.setFontSize(8);

    doc.text(
        "Computer Generated Document",
        105,
        285,
        { align:"center" }
    );

    doc.save(
        `${student.studentId}_${student.studentName}_Admission_Receipt.pdf`
    );

}
