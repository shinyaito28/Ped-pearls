// A previous estimate can stay in the input while age is being edited.
export const calculationWeight = ({ weight, ageMonths, isManualWeight }) => {
    if (isManualWeight === false && !Number.isFinite(ageMonths)) return NaN;
    const kg = Number(weight);
    return Number.isFinite(kg) && kg > 0 ? kg : NaN;
};

// A conservative display hold, not a definition of contraindication.
// The app cannot verify PMA, bilirubin or IV calcium exposure.
// https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=7bed9b33-29e3-4f04-9766-43a21c7ad47a
export const holdCeftriaxone = (days, premature) =>
    !Number.isFinite(days) || days <= 30 || premature;
