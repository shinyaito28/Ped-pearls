import React, { useState, useMemo, useEffect } from 'react';
import { Clock, ArrowRightLeft, Copy, Check, Pill } from 'lucide-react';
import { calculationWeight } from '../utils/eligibility';
import { usePatient } from '../context/PatientContext';
import { useLanguage } from '../context/LanguageContext';
import { infusionPresets, calcInfusionMlPerHr, calcDoseFromMlPerHr } from '../data/infusion_presets';
import { formatRate } from '../utils/calc';

const InfusionCalcCard = () => {
    const w = calculationWeight(usePatient());
    const { lang, t } = useLanguage();

    const [drugIdx, setDrugIdx] = useState(0);
    const drug = infusionPresets[drugIdx];

    const [mode, setMode] = useState('dose-to-rate'); // 'dose-to-rate' | 'rate-to-dose'
    const [dose, setDose] = useState(drug.defaultDose);
    const [mlPerHr, setMlPerHr] = useState('');
    const [concentration, setConcentration] = useState(drug.concentration);
    const [copied, setCopied] = useState(false);

    // Update the preset atomically so a previous pump rate never crosses drugs.
    const selectDrug = idx => {
        setDrugIdx(idx);
        setDose(infusionPresets[idx].defaultDose);
        setConcentration(infusionPresets[idx].concentration);
        setMlPerHr('');
        setCopied(false);
    };
    useEffect(() => { setMlPerHr(''); setCopied(false); }, [w]);

    const computed = useMemo(() => {
        if (mode === 'dose-to-rate') {
            const ml = calcInfusionMlPerHr(parseFloat(dose), w, parseFloat(concentration), drug.unit, drug.concUnit);
            return { ml, dose: parseFloat(dose) };
        } else {
            const d = calcDoseFromMlPerHr(parseFloat(mlPerHr), w, parseFloat(concentration), drug.unit, drug.concUnit);
            return { ml: parseFloat(mlPerHr), dose: d };
        }
    }, [mode, dose, mlPerHr, w, concentration, drug.unit, drug.concUnit]);

    const validCalculation = Number.isFinite(computed.ml) && Number.isFinite(computed.dose);
    const inRange = validCalculation && computed.dose >= drug.doseRange[0] && computed.dose <= drug.doseRange[1];
    const drugNote = lang === 'ja' && drug.noteJa ? drug.noteJa : drug.note;

    const copyResult = () => {
        if (!validCalculation) return;
        const text = `${drug.drug}: ${formatRate(computed.dose)} ${drug.unit} = ${formatRate(computed.ml)} mL/hr (${concentration} ${drug.concUnit}, ${w} kg)`;
        navigator.clipboard?.writeText(text).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };

    // Group presets by category for the picker.
    const grouped = useMemo(() => {
        const map = {};
        infusionPresets.forEach((p, i) => {
            if (!map[p.cat]) map[p.cat] = [];
            map[p.cat].push({ ...p, idx: i });
        });
        return map;
    }, []);

    return (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-4 space-y-4">
            <h3 className="font-bold text-teal-700 flex items-center gap-2 border-b border-slate-200 pb-2">
                <Clock size={18} /> {t('Infusion Pump Calculator', '持続投与ポンプ計算機')}
            </h3>

            {/* Drug picker — grouped by category */}
            <div>
                <label className="text-[10px] text-slate-500 uppercase font-bold mb-1 block">{t('Drug', '薬剤')}</label>
                <select
                    value={drugIdx}
                    onChange={e => selectDrug(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-sm font-bold text-slate-800"
                >
                    {Object.entries(grouped).map(([cat, list]) => (
                        <optgroup key={cat} label={cat}>
                            {list.map(p => <option key={p.idx} value={p.idx}>{p.drug}</option>)}
                        </optgroup>
                    ))}
                </select>
                <div className="text-[11px] text-slate-500 italic mt-1">{drugNote}</div>
            </div>

            {/* Direction toggle */}
            <div className="flex bg-slate-100 rounded-lg p-0.5">
                <button
                    onClick={() => setMode('dose-to-rate')}
                    className={`flex-1 text-xs font-bold py-1.5 rounded transition-colors ${mode === 'dose-to-rate' ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-500'}`}
                >
                    {t('Dose → mL/hr', '用量 → mL/hr')}
                </button>
                <button
                    onClick={() => setMode('rate-to-dose')}
                    className={`flex-1 text-xs font-bold py-1.5 rounded transition-colors ${mode === 'rate-to-dose' ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-500'}`}
                >
                    {t('mL/hr → Dose', 'mL/hr → 用量')}
                </button>
            </div>

            {/* Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {mode === 'dose-to-rate' ? (
                    <div>
                        <label className="text-[10px] text-slate-500 uppercase font-bold mb-1 block">
                            {t('Target dose', '目標用量')} ({drug.unit})
                        </label>
                        <input
                            type="number"
                            step="any"
                            value={dose}
                            onChange={e => setDose(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-bold text-lg text-slate-800"
                        />
                        <div className="text-[10px] text-slate-500 mt-1">
                            {t('Range:', '範囲:')} {drug.doseRange[0]} – {drug.doseRange[1]} {drug.unit}
                        </div>
                    </div>
                ) : (
                    <div>
                        <label className="text-[10px] text-slate-500 uppercase font-bold mb-1 block">{t('Pump rate (mL/hr)', 'ポンプレート (mL/hr)')}</label>
                        <input
                            type="number"
                            step="any"
                            value={mlPerHr}
                            onChange={e => setMlPerHr(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-bold text-lg text-slate-800"
                        />
                    </div>
                )}
                <div>
                    <label className="text-[10px] text-slate-500 uppercase font-bold mb-1 block">
                        {t('Concentration', '濃度')} ({drug.concUnit})
                    </label>
                    <input
                        type="number"
                        step="any"
                        value={concentration}
                        onChange={e => setConcentration(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 font-bold text-lg text-slate-800"
                    />
                    <button
                        onClick={() => setConcentration(drug.concentration)}
                        className="text-[10px] text-teal-600 hover:underline mt-0.5"
                    >
                        {t('Reset to standard', '標準値にリセット')} ({drug.concentration} {drug.concUnit})
                    </button>
                </div>
            </div>

            <p className="text-xs text-fg-soft">{t('Calculated values only. Verify pump resolution. Enter the actual setting in reverse mode to check the delivered dose.', '計算上の値です。ポンプの設定単位を確認し、逆算モードで実際の流量に対する投与量を確認してください。')}</p>
            {/* Result */}
            <div className={`rounded-2xl p-4 border-2 transition-colors ${inRange ? 'bg-teal-50 border-teal-200' : 'bg-amber-50 border-amber-300'}`}>
                <div className="flex justify-between items-start gap-2 mb-2">
                    <div className="text-[10px] uppercase font-bold text-slate-500 tracking-wide">
                        {t('For', '対象:')} {formatRate(w)} kg {t('patient', '患者')}
                    </div>
                    <button
                        onClick={copyResult}
                        className="flex items-center gap-1 text-xs bg-white border border-slate-200 rounded-md px-2 py-1 hover:border-teal-400"
                        aria-label="copy"
                        disabled={!validCalculation}
                    >
                        {copied ? <Check size={12} /> : <Copy size={12} />}
                        {copied ? t('Copied', 'コピー済み') : t('Copy', 'コピー')}
                    </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <div className="text-[10px] uppercase text-slate-500 font-bold">{t('Pump rate', 'ポンプレート')}</div>
                        <div className="break-all text-2xl font-black text-teal-800">{formatRate(computed.ml)} <span className="text-base">mL/hr</span></div>
                    </div>
                    <div className="border-l border-slate-300 pl-3">
                        <div className="text-[10px] uppercase text-slate-500 font-bold">{t('Delivers', '投与量')}</div>
                        <div className="break-all text-2xl font-bold text-slate-800">{formatRate(computed.dose)} <span className="text-xs">{drug.unit}</span></div>
                    </div>
                </div>

                {!validCalculation && (
                    <div className="text-xs text-amber-800 mt-2">
                        {t('Enter a valid weight, dose/rate and concentration.', '体重・用量または流量・濃度に有効な値を入力してください。')}
                    </div>
                )}
                {validCalculation && !inRange && computed.dose > 0 && (
                    <div className="text-xs text-amber-800 mt-2 flex items-start gap-1">
                        <ArrowRightLeft size={12} className="mt-0.5 flex-shrink-0" />
                        {t('Dose is outside the typical range', '用量が通常範囲外')} ({drug.doseRange[0]}–{drug.doseRange[1]} {drug.unit}){t('. Verify carefully.', '。慎重に確認すること。')}
                    </div>
                )}
                {!w && (
                    <div className="text-xs text-rose-700 mt-2">{t('Enter a weight in the header to compute mL/hr.', 'mL/hr 計算にはヘッダで体重を入力。')}</div>
                )}
            </div>

            {/* Quick reference table — common rates for this drug at this weight */}
            <div className="bg-slate-50 border border-slate-200 rounded-lg overflow-hidden">
                <div className="px-3 py-2 text-[10px] uppercase font-bold text-slate-500 tracking-wide flex items-center gap-2">
                    <Pill size={12} /> {t('Quick reference table —', 'クイックリファレンス —')} {drug.drug} @ {formatRate(w)} kg
                </div>
                <table className="w-full text-xs">
                    <thead className="bg-slate-100">
                        <tr>
                            <th className="text-left py-1 pl-3">{t('Dose', '用量')} ({drug.unit})</th>
                            <th className="text-right py-1 pr-3">{t('Pump rate (mL/hr)', 'ポンプレート (mL/hr)')}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {[
                            drug.doseRange[0],
                            (drug.doseRange[0] + drug.doseRange[1]) / 2,
                            drug.doseRange[1]
                        ].map((d, i) => (
                            <tr key={i} className="border-t border-slate-200">
                                <td className="py-1.5 pl-3 font-mono">{formatRate(d)}</td>
                                <td className="py-1.5 pr-3 text-right font-bold text-teal-700">
                                    {formatRate(calcInfusionMlPerHr(d, w, parseFloat(concentration), drug.unit, drug.concUnit))}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default InfusionCalcCard;
