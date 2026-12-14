import React, { useState } from 'react';
import { Calculator, ChevronDown } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { usePatient } from '../context/PatientContext';
import { induction, rescue, strengths } from '../data/liverBolus';
import { ageHold, bolusRange, bolusResult, patientReady } from '../utils/liverBolus';

const accent = 'text-teal-800 dark:text-teal-200';
const warning = 'text-amber-900 bg-amber-50 dark:text-amber-100 dark:bg-amber-950 rounded-lg p-2 text-xs leading-relaxed';
const field = 'w-full min-w-0 mt-1 rounded-lg border border-line p-2 text-base font-bold bg-surface text-fg focus:ring-2 focus:ring-teal-500';
function Estimated() {
    const { t } = useLanguage();
    return <span className="inline-block rounded bg-amber-100 text-amber-900 dark:text-amber-200 px-1.5 py-0.5 text-xs font-bold align-middle">{t('Estimated','推定')}</span>;
}
const errors = {
    invalid:['Enter positive decimals, up to 6 places. Check the displayed units.', '単位を確認し、正の数を小数点以下6桁以内で入力してください。'],
    max:['Over the app maximum. Check the order.', 'アプリの上限を超えています。指示を照合してください。'],
    range:['Outside the displayed range. Check the dose, units and indication.', '表示範囲外です。指示量・単位・適応を再確認してください。'],
    small:['Below 0.2 mL. Verify dilution and measurement with pharmacy.', '0.2 mL未満です。希釈と計量方法を薬剤部に確認してください。'],
    large:['Over 20 mL. Review concentration and delivery method.', '20 mLを超えます。濃度と投与方法を確認してください。'],
    precision:['Approximation only. Verify a measurable volume and concentration.', '概算値です。計量できる液量と濃度を確認してください。'],
};

function DrugRow({ drug, patient, value, update }) {
    const { t } = useLanguage();
    const [open, setOpen] = useState(false);
    const { id, name, range, max, note } = drug;
    const title = t(...name);
    const unit = drug.unit === 'units' ? t('units','単位') : drug.unit;
    const { rate = '', concentration = '', applied = false } = value || {};
    const ready = patientReady(patient);
    const young = ready && ageHold(drug, patient);
    const kg = patient.weight;
    const ref = ready && !young && bolusRange(drug, kg);
    const options = ready ? strengths(id,kg) : [];
    const caGap = id === 'ca' && kg === 10;
    const result = ready && !young && applied && bolusResult(drug,kg,rate,concentration);
    const editable = ready && !young && !ref?.overMax && id !== 'albumin';
    const source = drug.source === 'pearls' ? t('Drugs · general IV', 'Drugs・一般静注') : t('NCH · liver','NCH・肝移植');
    const set = patch => update({ rate, concentration, applied:false, ...patch });
    return <article className="min-w-0 border-b border-line last:border-b-0 p-3" aria-label={title}>
        <button type="button" disabled={!editable} aria-expanded={editable && open}
            className="w-full text-left flex gap-2 items-center justify-between flex-wrap" onClick={() => setOpen(!open)}>
            <span className="min-w-0">
                <b className="block text-sm">{title}</b>
                <span className="block text-xs text-fg-soft">{range ? source : t('Order required','個別指示を確認')}</span>
                {range && <span className="block text-sm font-medium">{range.join('–')} {unit}/kg</span>}
            </span>
            <span className="ml-auto flex gap-1 items-center text-right">
                <span>
                    {ref?.text && !patient.isManualWeight && <Estimated/>}
                    {ref?.text && <b className={'block text-lg tabular-nums '+accent}>{ref.text} {unit}</b>}
                    {editable && <span className="text-xs text-fg-soft">{t('One dose & mL','1回量・mLを計算')}</span>}
                </span>
                {editable && <ChevronDown size={16} className={open ? 'rotate-180' : ''}/>}
            </span>
        </button>
        {max && <p className="text-xs text-fg-soft">{t('App maximum','アプリ上限')} {max} {unit}{ref?.capped && t(' · applied','・上限適用済み')}</p>}
        {ref?.overMax && <p className={warning}>{t(...errors.max)}</p>}
        {note && <p className="mt-1 text-xs leading-relaxed text-fg-soft">{t(...note)}</p>}
        {young && <p className={warning}>{t(...drug.ageNote)}</p>}
        {editable && open && <form className="bg-surface-2 p-3 mt-2 rounded-xl space-y-3" onSubmit={e => {e.preventDefault(); set({applied:true});}}>
            {drug.drugName && <p className="text-xs font-semibold text-fg-soft">Drugs → {drug.drugName}</p>}
            <div className="grid grid-cols-1 min-[365px]:grid-cols-2 gap-2 text-xs font-semibold">
                <label>{t('Ordered dose','指示量')} · {unit}/kg
                    <input className={field} aria-label={title+' '+unit+'/kg'} inputMode="decimal" autoComplete="off"
                        value={rate} onChange={e => set({rate:e.target.value})}/>
                </label>
                <label>{t('Final strength','最終濃度')} · {unit}/mL
                    <input className={field} aria-label={title+' '+unit+'/mL'} inputMode="decimal" autoComplete="off"
                        placeholder={t('For mL','液量の計算用')} value={concentration} onChange={e => set({concentration:e.target.value})}/>
                </label>
            </div>
            {caGap && <p className={warning}>{t('At exactly 10 kg the protocol gives no concentration. Verify the order.', '10 kgちょうどの濃度は手順書に記載がありません。現行指示で確認してください。')}</p>}
            {options.length > 0 && <div>
                <p className="text-xs text-fg-soft">{drug.source === 'pearls' ? 'Pearls · Standard cart' : t('NCH · liver','NCH・肝移植')} · {t('Match the label','ラベルと一致する濃度を選択')}</p>
                <div className="flex flex-wrap gap-2 mt-1">{options.map(n => <button key={n} type="button"
                    className={'rounded-lg px-2 min-h-10 text-xs font-bold border border-line '+(concentration===n ? 'bg-teal-700 text-white':'bg-surface')}
                    aria-pressed={concentration===n} onClick={() => set({concentration:n})}>{n} {unit}/mL</button>)}</div>
            </div>}
            <div className="flex gap-2">
                <button className="bg-teal-700 text-white text-sm font-bold min-h-11 rounded-lg flex-1 px-2" type="submit">{t('Check & calculate','照合して計算')}</button>
                <button type="button" className="text-xs px-2" onClick={() => update({})}>{t('Clear','消去')}</button>
            </div>
        </form>}
        {result && <div role="status" className="mt-2">
            {result.error ? <p className={warning}>{t(...errors[result.error])}</p> :
                <div className="p-3 bg-teal-50 dark:bg-teal-950 rounded-xl text-teal-950 dark:text-teal-100 space-y-1 break-words tabular-nums">
                    <p className="text-xs">{!patient.isManualWeight && <Estimated/>} {rate} {unit}/kg × {kg} kg{concentration && ' ÷ '+concentration+' '+unit+'/mL'}</p>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 items-end font-bold">
                        <span><span className="block text-xs">{t('One dose','1回量')}</span>{result.amount} {unit}</span>
                        {result.volume && <span className="text-xl">{result.volume} mL</span>}
                        {result.size && <span><span className="block text-xs">{t('Syringe candidate','シリンジ候補')}</span>
                            {result.size === 1 ? t('1 mL tuberculin','1 mL ツベルクリン') : result.size+' mL'}</span>}
                    </div>
                    {!result.volume && <p className="text-xs">{t('Enter final concentration for mL and syringe size.', '最終濃度を入力すると液量とシリンジ候補が出ます。')}</p>}
                    {result.hold && <p className={warning}>{t(...errors[result.hold])}</p>}
                    {result.size && <p className="text-xs">{t('Capacity only. Check graduations and dead space.', '容量による候補です。目盛りと死腔を確認してください。')}</p>}
                    {options.length > 0 && concentration && !options.some(n => Number(n)===Number(concentration)) &&
                        <p className={warning}>{t('Concentration differs from the reference. Recheck the label.', '資料と異なる濃度です。ラベルを再確認してください。')}</p>}
                </div>}
        </div>}
    </article>;
}

export default function LiverBolus({ values, setValues }) {
    const { t } = useLanguage();
    const patient = usePatient();
    const { age, ageUnit, weight, isPreemie, isNeonate } = patient;
    const ready = patientReady(patient);
    return <section className="rounded-2xl bg-surface border border-line overflow-hidden">
        <div className="px-3 py-3 bg-teal-800 text-white">
            <h3 className="flex gap-2 items-center font-bold"><Calculator size={18}/>{t('Induction · single doses','導入薬の1回量')}</h3>
            {ready && <p className="text-lg font-bold mt-1">{age} {t(age === 1 ? ageUnit.slice(0,-1) : ageUnit,{days:'日',months:'か月',years:'歳'}[ageUnit])} · {weight} kg {!patient.isManualWeight && <Estimated/>}</p>}
        </div>
        <div className="p-3 space-y-2 text-xs leading-relaxed">
            {!ready && <p className={warning}>{t('Check the age and weight in the patient bar.', '患者欄の年齢と体重を確認してください。')}</p>}
            {ready && !patient.isManualWeight && <p className="font-semibold">{t('Calculated with estimated weight. Verify weight before administration.', '推定体重で計算中です。投与前に体重を照合してください。')}</p>}
            {ready && (isNeonate || isPreemie) && <p className={warning}>{t('Neonate or preterm · general weight conversion only. No gestational adjustment. Verify maturity, formulation and patient-specific orders.', '新生児・早産児では一般用量の体重換算のみです。在胎週数による補正はありません。成熟度・製剤・個別指示を確認してください。')}</p>}
            <p>{t('NCH liver protocol first. For induction drugs listed without doses, matching IV ranges come from Anesthesia Pearls → Drugs. Check indication, age, liver function and limits.', 'NCH肝移植手順書を優先し、導入量の記載がない薬にはAnesthesia PearlsのDrugs欄から該当する静注量を表示します。適応・年齢・肝機能・上限を確認してください。')}</p>
            <p>{t('Select a drug. Enter the ordered dose and final concentration after dilution. Entries clear on patient change or leaving Liver.', '薬剤名を開き、指示量と希釈後の最終濃度を入力します。患者情報の変更時と肝移植タブを離れたときに入力は消えます。')}</p>
            <details><summary className="cursor-pointer font-semibold">{t('How syringe sizes are selected','シリンジ候補の選び方')}</summary>
                <p>{t('Smallest capacity that fits, filled to at least 20%. Check actual graduations. No automatic rounding.', '1・3・5・10・20 mLのうち、1回分が入り、容量の20%以上を使う最小のものです。目盛りへの丸めは行いません。')} <a className="underline" href="https://pubmed.ncbi.nlm.nih.gov/34024924/" target="_blank" rel="noreferrer">PMID 34024924 ↗</a></p>
            </details>
        </div>
        {[[t('Induction · IV','導入用・静注'),induction],[t('Rescue & preparation · NCH 2021','緊急用・準備量（NCH 2021）'),rescue]].map(([heading, drugs]) =>
            <div key={drugs[0].id}>
                <h4 className="bg-surface-2 text-sm px-3 py-2 font-bold">{heading}</h4>
                {drugs.map(drug => <DrugRow key={drug.id} drug={drug} patient={patient} value={values[drug.id]}
                    update={value => setValues(prev => ({...prev, [drug.id]:value}))}/>)}
            </div>)}
    </section>;
}
