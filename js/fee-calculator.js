// Shared fee balance calculator for Milestone Portal.
// Friday is the only weekly holiday. Bangladesh public holidays count as working days.
export const FEE_MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
];

export function getFeePeriodIndex(month, year) {
    const monthIndex = FEE_MONTHS.indexOf(String(month || ""));
    const numericYear = Number(year);
    if (monthIndex < 0 || !Number.isFinite(numericYear)) return -1;
    return numericYear * 12 + monthIndex;
}

function periodParts(index) {
    const year = Math.floor(index / 12);
    const monthIndex = index % 12;
    return { year, monthIndex, month: FEE_MONTHS[monthIndex] };
}

function parseAdmissionPeriod(student, transactions) {
    const savedPeriod = String(student.admissionMonth || "");
    if (/^\d{4}-\d{2}$/.test(savedPeriod)) {
        const [year, month] = savedPeriod.split("-").map(Number);
        if (month >= 1 && month <= 12) return year * 12 + month - 1;
    }

    if (student.admissionDate) {
        const date = new Date(student.admissionDate);
        if (!Number.isNaN(date.getTime())) return date.getFullYear() * 12 + date.getMonth();
    }

    const firstTransaction = transactions
        .map(fee => getFeePeriodIndex(fee.month, fee.year))
        .filter(index => index >= 0)
        .sort((a, b) => a - b)[0];

    return Number.isFinite(firstTransaction) ? firstTransaction : -1;
}

function fifthWorkingDay(year, monthIndex) {
    let count = 0;
    const date = new Date(year, monthIndex, 1);
    while (date.getMonth() === monthIndex) {
        if (date.getDay() !== 5) count += 1; // Friday only is excluded.
        if (count === 5) return new Date(year, monthIndex, date.getDate());
        date.setDate(date.getDate() + 1);
    }
    return null;
}

function isPeriodDue(index, asOf) {
    const { year, monthIndex } = periodParts(index);
    const currentIndex = asOf.getFullYear() * 12 + asOf.getMonth();
    if (index < currentIndex) return true;
    if (index > currentIndex) return false;

    const fifthDay = fifthWorkingDay(year, monthIndex);
    if (!fifthDay) return false;
    // Fees become due on the next working day after the fifth working day.
    // If that falls on Friday, move the due date to Saturday.
    const dueStart = new Date(year, monthIndex, fifthDay.getDate() + 1);
    while (dueStart.getDay() === 5) dueStart.setDate(dueStart.getDate() + 1);
    return asOf >= dueStart;
}

export function getApplicableMonthlyFee(student, periodIndex) {
    const regularFee = Number(student.monthlyFee || 0);
    const admissionPeriod = parseAdmissionPeriod(student, []);
    if (admissionPeriod === periodIndex) {
        const specialFee = Number(student.admissionMonthFee);
        return Number.isFinite(specialFee) && specialFee >= 0 ? specialFee : regularFee;
    }
    return regularFee;
}

export function calculateStudentBalance(student, transactions = [], asOf = new Date()) {
    const admissionPeriod = parseAdmissionPeriod(student, transactions);
    const currentPeriod = asOf.getFullYear() * 12 + asOf.getMonth();
    if (admissionPeriod < 0 || admissionPeriod > currentPeriod) {
        return { previousDue: 0, monthlyFee: Number(student.monthlyFee || 0), totalCharged: 0, totalPaid: 0, currentDue: 0, periodsDue: 0 };
    }

    const paymentsByPeriod = new Map();
    transactions.forEach(fee => {
        if (fee.feeType === "Admission Fee") return;
        const period = getFeePeriodIndex(fee.month, fee.year);
        if (period < admissionPeriod || period > currentPeriod) return;
        const paid = Number(fee.paidAmount ?? fee.amount ?? 0);
        if (!Number.isFinite(paid) || paid <= 0) return;
        paymentsByPeriod.set(period, (paymentsByPeriod.get(period) || 0) + paid);
    });

    let totalCharged = 0;
    let totalPaid = 0;
    let periodsDue = 0;
    let previousDue = 0;

    for (let period = admissionPeriod; period <= currentPeriod; period += 1) {
        const paidInPeriod = paymentsByPeriod.get(period) || 0;
        // An advance payment is a credit; it must not make the period due early.
        const chargeThisPeriod = isPeriodDue(period, asOf);

        if (chargeThisPeriod) {
            totalCharged += getApplicableMonthlyFee(student, period);
            periodsDue += 1;
        }
        totalPaid += paidInPeriod;
    }

    const currentDue = Math.max(totalCharged - totalPaid, 0);
    const currentPeriodPaid = paymentsByPeriod.get(currentPeriod) || 0;
    const currentMonthCharge = isPeriodDue(currentPeriod, asOf)
        ? getApplicableMonthlyFee(student, currentPeriod)
        : 0;
    const priorPeriodPaid = totalPaid - currentPeriodPaid;
    previousDue = Math.max(totalCharged - currentMonthCharge - priorPeriodPaid, 0);

    return {
        previousDue,
        monthlyFee: getApplicableMonthlyFee(student, currentPeriod),
        totalCharged,
        totalPaid,
        currentDue,
        periodsDue
    };
}
