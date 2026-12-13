import React, { useState } from 'react';
import { holdCeftriaxone } from '../utils/eligibility';
import { ShieldCheck, Heart, AlertTriangle } from 'lucide-react';
import {
    ieHighRiskConditions, ieHighRiskConditionsJa,
    ieIndicatedProcedures, ieIndicatedProceduresJa,
    ieNotIndicated, ieNotIndicatedJa,
    ieRegimens,
} from '../data/ie_prophylaxis';
import { usePatient } from '../context/PatientContext';
import { useLanguage } from '../context/LanguageContext';
import { fmt } from '../utils/calc';

// Compute mg dose, capped if max provided. Max strings like "2 g" / "600 mg" / "1 g (IE max)" are parsed.
const parseMaxMg = (maxStr) => {
    if (!maxStr) return null;
    const m = String(maxStr).match(/(\d+(\.\d+)?)\s*(g|mg)?/i);
    if (!m) return null;
    let v = parseFloat(m[1]);
    if (m[3] && m[3].toLowerCase() === 'g') v *= 1000;
    return v;
};

const calc = (w, doseStr, maxStr, capLabel) => {
    const m = doseStr.match(/(\d+(\.\d+)?)/);
    if (!m) return '-';
    const perKg = parseFloat(m[1]);
    let v = perKg * w;
    const cap = parseMaxMg(maxStr);
    if (cap && v > cap) return `${fmt(cap)} mg (${capLabel} ${maxStr})`;
    return `${fmt(v)} mg`;
};

const IEProphylaxisCard = () => {
    const { weight, ageDays, isPreemie, gender } = usePatient();
    const patientKey = JSON.stringify([weight, ageDays, isPreemie, gender]);
    return <DentalRegimens key={patientKey} weight={weight} ageDays={ageDays} isPreemie={isPreemie} />;
};

const DentalRegimens = ({ weight, ageDays, isPreemie }) => {
    const [allergy, setAllergy] = useState('');
    const hold = holdCeftriaxone(ageDays, isPreemie);
    const { lang, t } = useLanguage();
    const w = parseFloat(weight) || 0;

    const highRisk = lang === 'ja' ? ieHighRiskConditionsJa : ieHighRiskConditions;
    const indicated = lang === 'ja' ? ieIndicatedProceduresJa : ieIndicatedProcedures;
    const notIndicated = lang === 'ja' ? ieNotIndicatedJa : ieNotIndicated;
    const capLabel = t('cap', '上限');

    return (
        <div className="space-y-4">
            <div className="bg-sky-600 text-white p-4 rounded-lg shadow-lg flex items-center gap-3">
                <ShieldCheck size={28} />
                <div className="flex-1">
                    <h2 className="text-xl font-black">{t('Infective Endocarditis Prophylaxis', '感染性心内膜炎予防')}</h2>
                    <p className="text-sky-100 text-xs">{t('AHA 2026 · Selected dental regimens · 30–60 min before procedure', 'AHA 2026・歯科処置の予防例・処置30〜60分前')}</p>
                </div>
            </div>

            <a className="block text-sm text-teal-700 underline" href="https://www.heart.org/-/media/files/health-topics/infective%20endocarditis/infective-endocarditis-wallet-card.pdf" target="_blank" rel="noreferrer">{t('AHA dental prophylaxis reference', 'AHA 歯科処置の予防投与資料')}</a>
            {hold && (
                <p className="bg-amber-50 text-amber-900 p-3 rounded-lg text-sm">
                    <AlertTriangle className="inline" size={16} /> {t('Ceftriaxone calculation withheld for unknown age, age ≤30 days or prematurity. Review PMA, bilirubin and IV calcium.', '年齢不明、日齢30以下、早産児ではセフトリアキソン計算を保留。修正在胎週数、ビリルビン、静注カルシウムを確認してください。')}
                </p>
            )}

            {/* High-risk conditions */}
            <div className="bg-white border border-slate-200 rounded-lg p-4">
                <h3 className="font-bold text-sky-800 flex items-center gap-2 border-b border-sky-100 pb-2 mb-2">
                    <Heart size={18} /> {t('High-risk cardiac conditions (prophylaxis is reasonable)', '高リスク心疾患(予防投与が妥当)')}
                </h3>
                <ul className="text-sm text-slate-700 list-disc pl-5 space-y-1">
                    {highRisk.map((c, i) => <li key={i}>{c}</li>)}
                </ul>
            </div>

            {/* Indicated procedures */}
            <div className="bg-white border border-slate-200 rounded-lg p-4">
                <h3 className="font-bold text-sky-800 border-b border-sky-100 pb-2 mb-2">{t('Procedures that warrant prophylaxis', '予防投与が必要な手技')}</h3>
                <ul className="text-sm text-slate-700 list-disc pl-5 space-y-1">
                    {indicated.map((c, i) => <li key={i}>{c}</li>)}
                </ul>
                <div className="mt-2 text-xs text-rose-700 border-t pt-2">
                    {notIndicated.map((s, i) => <div key={i}>⚠ {s}</div>)}
                </div>
            </div>

            <label className="block text-sm font-semibold">
                {t('Penicillin / ampicillin reaction history', 'ペニシリン・アンピシリンのアレルギー歴')}
                <select className="block w-full bg-surface text-fg border rounded-lg p-2" value={allergy} onChange={e => setAllergy(e.target.value)}>
                    <option value="">{t('Confirm history before calculating', '計算前に既往歴を確認')}</option>
                    <option value="none">{t('No allergy', 'アレルギーなし')}</option>
                    <option value="other">{t('Other allergy, cephalosporin eligibility verified', 'その他のアレルギー・セフェム系の使用可否を確認済み（使用可）')}</option>
                    <option value="severe">{t('Anaphylaxis, angioedema or urticaria', 'アナフィラキシー・血管浮腫・蕁麻疹')}</option>
                </select>
            </label>
            {allergy === 'severe' && <p role="alert">{t('Avoid cephalosporins. Consult the full guideline.', 'セフェム系は使用せず、指針の全文を確認してください。')}</p>}
            {/* Regimens */}
            <div className="space-y-3">
                {ieRegimens.map((r, i) => (
                    <div key={i} className="bg-white border border-slate-200 rounded-lg overflow-x-auto shadow-sm">
                        <div className="bg-sky-50 px-3 py-2 border-b border-sky-100">
                            <h4 className="font-bold text-sky-800">{lang === 'ja' && r.scenarioJa ? r.scenarioJa : r.scenario}</h4>
                        </div>
                        <table className="w-full text-sm">
                            <thead className="bg-slate-50 text-[10px] uppercase text-slate-500 font-bold">
                                <tr>
                                    <th className="text-left py-1 pl-3">{t('Drug', '薬剤')}</th>
                                    <th className="text-left py-1">{t('Dose', '用量')}</th>
                                    <th className="text-left py-1">{t('Max', '最大')}</th>
                                    <th className="text-right py-1 pr-3">{t('Calc', '計算')} ({fmt(w)} kg)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {r.rows.map((row, j) => (
                                    <tr key={j} className="border-t border-slate-100">
                                        <td className="py-1.5 pl-3 font-bold text-slate-800">{row.drug}</td>
                                        <td className="py-1.5 text-slate-600">{row.dose}</td>
                                        <td className="py-1.5 text-slate-500 text-xs">{row.max}</td>
                                        <td className="py-1.5 pr-3 text-right font-bold text-sky-700">{Number.isFinite(ageDays) && ageDays >= 0 && Number.isFinite(w) && w > 0 && allergy &&
                                            (r.penicillinAllergy ? allergy !== 'none' : allergy === 'none') &&
                                            !(allergy === 'severe' && row.cephalosporin) &&
                                            !(row.drug === 'Ceftriaxone' && hold)
                                            ? calc(w, row.dose, row.max, capLabel) : '—'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default IEProphylaxisCard;
