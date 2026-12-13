import React from 'react';
import { Brain } from 'lucide-react';
import { useDrugList, useSedationMix } from '../hooks/useDrugList';
import { usePatient } from '../context/PatientContext';
import { useLanguage } from '../context/LanguageContext';
import DoseBadge from './DoseBadge';

const SedationCard = () => {
    const list = useDrugList('sedation');
    const mix = useSedationMix();
    const { weight } = usePatient();
    const { lang, t } = useLanguage();

    return (
        <div className="space-y-4">
            <div className="bg-indigo-50 border border-indigo-100 p-3 rounded">
                <h3 className="font-bold text-indigo-900 flex items-center gap-2"><Brain size={18} /> {t('Sedation & Adjuncts', '鎮静 + 補助薬')}</h3>
                <p className="text-xs text-indigo-600">{t('Route-specific dosing and cocktails.', '投与経路別用量 + カクテル。')}</p>
            </div>

            <div className="bg-white border border-slate-200 p-3 rounded shadow-sm">
                <h4 className="font-bold text-slate-700 text-sm mb-2">{t('"Ketazolam" PO Mix', '「Ketazolam」経口ミックス')}</h4>
                <div className="flex flex-col gap-2">
                    <div className="bg-slate-50 px-3 py-2 rounded flex justify-between items-center border border-slate-100">
                        <span className="text-sm font-bold text-slate-700">{t('Ketamine', 'ケタミン')}</span>
                        <div className="text-right">
                            <span className="text-lg font-bold text-slate-800">{mix.ketamine} mg</span>
                            <span className="text-[10px] text-slate-400 block font-mono">({weight}×6)</span>
                        </div>
                    </div>
                    <div className="bg-slate-50 px-3 py-2 rounded flex justify-between items-center border border-slate-100">
                        <span className="text-sm font-bold text-slate-700">{t('Midazolam', 'Midazolam')}</span>
                        <div className="text-right">
                            <span className="text-lg font-bold text-slate-800">{mix.midaz} mg</span>
                            <span className="text-[10px] text-slate-400 block font-mono">({weight}×0.6)</span>
                        </div>
                    </div>
                    <div className="bg-slate-50 px-3 py-2 rounded flex justify-between items-center border border-slate-100">
                        <span className="text-sm font-bold text-slate-700">{t('Atropine', 'アトロピン')}</span>
                        <div className="text-right">
                            <span className="text-lg font-bold text-slate-800">{mix.atropine} mg</span>
                            <span className="text-[10px] text-slate-400 block font-mono">({weight}×0.02)</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="space-y-2">
                {list.map((d, i) => {
                    const rowBg = d.badge === 'contraindicated' ? 'bg-red-50' : '';
                    return (
                        <div key={i} id={`section-sedation-${i}`} className={`scroll-mt-[var(--nav-offset)] bg-white border border-slate-200 p-3 rounded flex justify-between items-start shadow-sm ${rowBg}`}>
                            <div>
                                <div className="font-bold text-slate-800">{lang === 'ja' && d.agentJa ? d.agentJa : d.agent}</div>
                                <div className="text-[10px] text-slate-500">{lang === 'ja' && d.noteJa ? d.noteJa : d.note}</div>
                            </div>
                            <div className="text-right flex flex-col items-end gap-1">
                                <div className="font-bold text-lg text-indigo-700">{d.calc}</div>
                                <div className="text-[10px] text-slate-400 font-mono">{d.formula}</div>
                                <DoseBadge badge={d.badge} label={lang === 'ja' && d.badgeLabelJa ? d.badgeLabelJa : d.badgeLabel} compact />
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default SedationCard;
