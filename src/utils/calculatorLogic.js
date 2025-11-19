/**
 * Minimum Pension Payment Calculator Logic
 */

// Drawdown rates based on age at 1 July
export const DRAWDOWN_RATES = [
    { minAge: 0, maxAge: 64, rate: 0.04 },
    { minAge: 65, maxAge: 74, rate: 0.05 },
    { minAge: 75, maxAge: 79, rate: 0.06 },
    { minAge: 80, maxAge: 84, rate: 0.07 },
    { minAge: 85, maxAge: 89, rate: 0.09 },
    { minAge: 90, maxAge: 94, rate: 0.11 },
    { minAge: 95, maxAge: 200, rate: 0.14 }, // Cap at reasonable max age
];

export const PAYMENT_FREQUENCIES = {
    ANNUAL: { label: 'Annual', divisor: 1 },
    HALF_YEARLY: { label: 'Half-yearly', divisor: 2 },
    QUARTERLY: { label: 'Quarterly', divisor: 4 },
    MONTHLY: { label: 'Monthly', divisor: 12 },
    FORTNIGHTLY: { label: 'Fortnightly', divisor: 26 },
};

/**
 * Get the drawdown rate for a given age.
 * @param {number} age - Age at 1 July
 * @returns {number} - The drawdown rate (e.g., 0.04 for 4%)
 */
export const getDrawdownRate = (age) => {
    const bracket = DRAWDOWN_RATES.find((r) => age >= r.minAge && age <= r.maxAge);
    return bracket ? bracket.rate : 0.04; // Default to 4% if something goes wrong, though validation should catch it
};

/**
 * Calculate the pro-rata factor for a pension starting partway through the year.
 * @param {Date} startDate - The start date of the pension
 * @param {number} financialYearEndYear - The year the financial year ends (e.g., 2026 for FY25/26)
 * @returns {number} - The pro-rata factor (0 to 1)
 */
export const calculateProRataFactor = (startDate, financialYearEndYear) => {
    // Financial year is from July 1 (previous year) to June 30 (financialYearEndYear)
    const fyStart = new Date(financialYearEndYear - 1, 6, 1); // July 1
    const fyEnd = new Date(financialYearEndYear, 5, 30); // June 30

    // If start date is before FY start (shouldn't happen for "new" pension logic usually, but handled), clamp it
    // If start date is after FY end, factor is 0 (or invalid)

    if (startDate > fyEnd) return 0;
    if (startDate < fyStart) return 1; // Started before this FY, so full year applies

    // Calculate total days in the financial year
    const oneDay = 24 * 60 * 60 * 1000;
    const daysInYear = Math.round((fyEnd - fyStart) / oneDay) + 1; // 365 or 366

    // Calculate days remaining from start date to June 30 (inclusive)
    const daysRemaining = Math.round((fyEnd - startDate) / oneDay) + 1;

    return daysRemaining / daysInYear;
};

/**
 * Calculate the minimum annual pension payment.
 * @param {number} balance - Account balance at 1 July (or start date)
 * @param {number} age - Age at 1 July
 * @param {Date} startDate - Pension start date
 * @param {number} financialYearEndYear - The year the financial year ends
 * @returns {number} - The minimum annual payment amount (rounded to nearest dollar)
 */
export const calculateMinimumPension = (balance, age, startDate, financialYearEndYear) => {
    const rate = getDrawdownRate(age);
    const proRataFactor = calculateProRataFactor(startDate, financialYearEndYear);

    // "Minimum annual pension = opening balance at 1 July × relevant age-based percentage"
    // "If the pension starts after 1 July, pro-rate the minimum..."

    let rawMinimum = balance * rate * proRataFactor;

    // "Round the final minimum to the nearest whole dollar"
    return Math.round(rawMinimum);
};

/**
 * Calculate the installment amount for a given frequency.
 * @param {number} annualAmount - The minimum annual amount
 * @param {string} frequencyKey - Key from PAYMENT_FREQUENCIES
 * @returns {number} - The installment amount (rounded to nearest dollar)
 */
export const calculateInstallment = (annualAmount, frequencyKey) => {
    const frequency = PAYMENT_FREQUENCIES[frequencyKey];
    if (!frequency) return annualAmount;

    // "divide the minimum by... and round each instalment to the nearest dollar"
    return Math.round(annualAmount / frequency.divisor);
};
