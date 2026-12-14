// Fixed-point arithmetic keeps exact capacity boundaries independent of rounding.
// Inputs are positive decimals in the displayed unit, up to six decimal places.
const scale = 1000000n;
function decimal(text) {
    if (typeof text !== 'string' || !/^(?:\d{1,6}(?:\.\d{1,6})?|\.\d{1,6})$/.test(text)) return null;
    const [whole, fraction = ''] = text.split('.');
    return BigInt(whole || '0') * scale + BigInt(fraction.padEnd(6, '0')) || null;
}

function format(value, places = 12) {
    const s = value.toString().padStart(places + 1, '0');
    return (s.slice(0,-places) + '.' + s.slice(-places)).replace(/0+$/, '').replace(/\.$/, '');
}

export function patientReady(p) {
    // The auto weight follows age and sex in an effect. Never pair a new age
    // with the previous estimate during that transition.
    const currentWeight = p.isManualWeight === true ||
        (p.isManualWeight === false && p.weight === p.idealWeight);
    return p.session.valid && !p.session.changed && currentWeight &&
        Number.isFinite(p.age) && p.age >= 0 && ['days','months','years'].includes(p.ageUnit) &&
        Number.isFinite(p.weight) && decimal(String(p.weight)) !== null;
}

export function ageHold(drug, {age, ageUnit}) {
    // Only the order-only cisatracurium formulation review remains.
    return drug.minMonths === 1 && age < {days:31, months:1, years:1/12}[ageUnit];
}

export function bolusRange(drug, kg) {
    const weight = decimal(String(kg));
    if (!weight || !drug.range) return null;
    const [low, high] = drug.range.map(n => decimal(n) * weight);
    const cap = drug.max ? decimal(String(drug.max)) * scale : null;
    if (cap && low > cap) return { overMax: true };
    const end = cap && high > cap ? cap : high;
    return { text: low === end ? format(low) : format(low) + '–' + format(end), capped: end !== high };
}

export function bolusResult(drug, kg, rate, concentration = '') {
    const weight = decimal(String(kg));
    const dose = decimal(rate);
    if (!weight || !dose || drug.unit === 'mL') return { error:'invalid' };
    const amount = weight * dose;
    if (drug.max && amount > decimal(String(drug.max)) * scale) return { error:'max' };
    if (drug.range && (dose < decimal(drug.range[0]) || dose > decimal(drug.range[1]))) return { error:'range' };
    const result = { amount:format(amount) };
    if (!concentration) return result;
    const strength = decimal(concentration);
    if (!strength) return { error:'invalid' };
    // Compare the rational volume before formatting. No rounding to syringe marks.
    const denominator = strength * scale;
    const millionthsOfMl = amount / strength;
    const exact = amount % strength === 0n;
    result.volume = exact ? format(millionthsOfMl, 6) :
        millionthsOfMl === 0n ? '<0.000001' : '≈' + format((amount + strength / 2n) / strength, 6);
    // Capacity screen derived from PMID 34024924. It cannot establish graduation accuracy.
    if (amount * 5n < denominator) result.hold = 'small';
    else if (amount > denominator * 20n) result.hold = 'large';
    else if (!exact) result.hold = 'precision';
    else result.size = [1,3,5,10,20].find(size => amount <= BigInt(size) * denominator);
    return result;
}
