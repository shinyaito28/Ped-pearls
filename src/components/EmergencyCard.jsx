import React, { useState } from 'react';
import { AlertTriangle, ExternalLink, Zap, HeartPulse, Activity, Brain, ShieldAlert, Droplet, Flame, Library, ChevronRight } from 'lucide-react';
import { usePatient } from '../context/PatientContext';
import { useDrugList } from '../hooks/useDrugList';
import { useLanguage } from '../context/LanguageContext';
import { emergencyGroups, crisisLinks } from '../data/emergency_data';
import { emergencyEntries } from '../data/specialty';
import ElectricalShockCard from './ElectricalShockCard';
import MHProtocolCard from './MHProtocolCard';
import DoseBadge from './DoseBadge';

const groupIcon = (id) => {
    switch (id) {
        case 'code': return <Zap className="text-red-500" size={20} fill="currentColor" />;
        case 'arrhythmia': return <HeartPulse className="text-rose-500" size={20} />;
        case 'seizure': return <Brain className="text-purple-500" size={20} />;
        case 'anaphylaxis': return <Activity className="text-orange-500" size={20} />;
        case 'reversal': return <ShieldAlert className="text-teal-500" size={20} />;
        case 'last': return <Droplet className="text-yellow-600" size={20} />;
        case 'hyperK': return <Flame className="text-amber-500" size={20} />;
        default: return null;
    }
};

const shortNames = {
    code: ['Arrest', '心停止'], arrhythmia: ['Rhythm / CO', '不整脈・低拍出'],
    anaphylaxis: ['Anaphylaxis', 'アナフィラキシー'], seizure: ['Seizure', '痙攣'],
    reversal: ['Reversal', '拮抗'], last: ['LAST', '局麻中毒'], hyperK: ['High K / pH', '高K・酸血症'],
};

const EmergencyCard = ({ navigateToSpecialty, initialView, onLearn, onLiver }) => {
    const { weight, isManualWeight, session } = usePatient();
    const [filter, setFilter] = useState(emergencyGroups.some(g => g.id === initialView) ? initialView : 'all');
    const groups = emergencyGroups.filter(g => filter === 'all' || g.id === filter);
    const allDrugs = useDrugList('all');
    const { lang, t } = useLanguage();
    const [view, setView] = useState(['mh','shock'].includes(initialView) ? initialView : 'drugs'); // 'drugs' | 'mh' | 'shock'

    const getDrug = (name) => allDrugs.find(d => d.name === name);
    const subspecialtyEmergencies = emergencyEntries();

    return (
        <div className="space-y-2 pb-8">
            <div className="rounded-2xl overflow-hidden border border-rose-300 bg-surface">
                <div className="px-3 py-2 bg-rose-800 text-white flex flex-wrap gap-2 items-center justify-between">
                    <h2 className="flex items-center gap-2 font-bold"><AlertTriangle size={18}/>{t('Emergency', '救急')}</h2>
                    <span className="text-sm font-bold">{session.valid
                        ? <>{weight} kg {isManualWeight ? t('· entered', '・手入力') : t('· estimate, verify', '・推定値を確認')}</>
                        : t('Check age and weight', '年齢・体重を確認')}</span>
                </div>
                <div className="grid grid-cols-3 gap-1 p-1">
                    {[
                        ['drugs', t('Drug Groups', '薬剤グループ')],
                        ['mh', t('MH Protocol', 'MH手順')],
                        ['shock', t('Counter Shock', '電気ショック')],
                    ].map(([id, label]) => <button key={id} aria-pressed={view===id}
                        onClick={() => { setView(id); if (id === 'drugs') setFilter('all'); }}
                        className={'min-h-11 rounded-lg text-xs sm:text-sm font-bold px-1 ' + (view===id ? 'bg-rose-700 text-white' : 'text-fg bg-surface-2')}>
                        {label}
                    </button>)}
                </div>
            </div>
            {view === 'drugs' && <nav aria-label={t('Filter by emergency','救急薬剤の絞り込み')} className="grid grid-cols-[.9fr_.95fr_1fr_1.3fr] sm:grid-cols-4 lg:grid-cols-8 gap-1">
                {['all',...emergencyGroups.map(g=>g.id)].map(id =>
                    <button key={id} onClick={() => setFilter(id)} aria-pressed={id===filter} className={'flex flex-col items-center justify-center gap-1 px-0.5 py-1 min-h-11 border rounded-lg text-[11px] sm:text-xs leading-tight font-bold [overflow-wrap:anywhere] ' +
                        (filter===id ? 'bg-rose-50 border-rose-500 text-rose-900 ring-1 ring-rose-500' : 'bg-surface border-line text-fg-soft')}>
                        <span className="hidden sm:block">{id==='all' ? <Library size={18}/> : groupIcon(id)}</span>
                        {id==='all' ? t('All groups','全薬剤群') : t(...shortNames[id])}
                    </button>)}
            </nav>}

            {view === 'mh' && <MHProtocolCard />}
            {view === 'shock' && <ElectricalShockCard />}
            <details key={view+filter} className="bg-surface px-3 py-2 text-sm rounded-lg border border-line">
                <summary className="font-bold cursor-pointer">{t('Emergency links and specialties', '救急リンク・専門領域')}</summary>
                <div className="space-y-3 mt-3">
                    <div className="grid grid-cols-2 gap-2 text-sm font-bold">
                        <button className="min-h-11 rounded-lg bg-surface-2" onClick={onLiver}>{t('Liver transplant','肝移植')}</button>
                        <button className="min-h-11 rounded-lg bg-surface-2" onClick={onLearn}>{t('ROTEM learning','ROTEM学習')}</button>
                    </div>
                    {/* External links */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {crisisLinks.map((link, idx) => (
                            <a
                                key={idx}
                                href={link.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="bg-white border-2 border-red-100 hover:border-red-400 p-3 rounded-lg shadow-sm flex items-center justify-between group transition-all"
                            >
                                <span className="font-bold text-red-700 flex items-center gap-2">
                                    <ShieldAlert size={18} />
                                    {link.name}
                                </span>
                                <ExternalLink size={16} className="text-slate-300 group-hover:text-red-500" />
                            </a>
                        ))}
                    </div>

                    {/* Subspecialty emergencies — cross-link into the Specialty tab */}
                    {subspecialtyEmergencies.length > 0 && navigateToSpecialty && (
                        <div className="bg-white dark:bg-surface border-2 border-rose-100 dark:border-rose-900 rounded-lg p-3">
                            <div className="flex items-center gap-2 text-rose-700 dark:text-rose-300 font-bold text-sm mb-2">
                                <Library size={16} />
                                {t('Subspecialty emergencies', '専門領域の緊急')}
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                                {subspecialtyEmergencies.map(e => (
                                    <button
                                        key={e.id}
                                        onClick={() => navigateToSpecialty(e.hub, e.id)}
                                        className="flex items-center justify-between gap-2 px-2.5 py-2 bg-surface-2/40 hover:bg-rose-50 dark:hover:bg-rose-950/30 border border-line hover:border-rose-300 rounded text-left tap-target"
                                    >
                                        <div className="flex-1 min-w-0">
                                            <div className="text-[12px] font-bold text-fg truncate">{t(e.title, e.titleJa)}</div>
                                            <div className="text-[10px] text-fg-muted truncate">{t(e.shortDescription, e.shortDescriptionJa)}</div>
                                        </div>
                                        <ChevronRight size={14} className="text-fg-muted flex-shrink-0" />
                                    </button>
                                ))}
                            </div>
                            <div className="text-[10px] text-fg-muted mt-1.5">→ {t('jumps to Specialty ›', '専門タブへジャンプ ›')} {subspecialtyEmergencies.length === 1 ? t('hub', 'ハブ') : t('respective hubs', '該当ハブ')}</div>
                        </div>
                    )}

                </div>
            </details>

            {view === 'drugs' && (
                <div className="space-y-4">
                    {groups.map(group => (
                        <div key={group.id} className="bg-surface rounded-2xl border border-line overflow-hidden shadow-sm">
                            <div className="px-3 py-2 border-b border-line bg-surface-2 flex items-center gap-2">
                                {groupIcon(group.id)}
                                <h3 className="font-bold text-base text-fg">{lang === 'ja' && group.titleJa ? group.titleJa : group.title}</h3>
                            </div>
                            <div className="divide-y divide-line">
                                {group.drugs.map(drugName => {
                                    const d = getDrug(drugName);
                                    if (!d) return (
                                        <div key={drugName} className="p-3 text-xs text-slate-400 italic">
                                            {drugName} ({t('entry not found', '項目が見つかりません')})
                                        </div>
                                    );
                                    const rowBg = d.hold ? 'border-l-4 border-amber-500' : '';
                                    return (
                                        <div key={d.name} className={`p-3 grid gap-1 sm:grid-cols-[1fr_auto] items-start hover:bg-slate-50 ${rowBg}`}>
                                            <div className="flex-1 min-w-0 break-words pr-2">
                                                <div className="font-bold text-slate-800 text-base">{d.name}</div>
                                            </div>
                                            <div className="sm:row-span-2 sm:text-right break-words flex flex-col items-start sm:items-end gap-1">
                                                <div className="text-xl font-black text-fg tracking-tight tabular-nums"><span className="whitespace-pre-line">{d.hold || d.calc}</span></div>
                                                <div className="text-xs text-fg-soft font-mono">{d.formula}</div>
                                                <DoseBadge badge={d.badge} label={lang === 'ja' && d.badgeLabelJa ? d.badgeLabelJa : d.badgeLabel} compact />
                                            </div>
                                            <div className="text-sm text-fg-soft leading-snug sm:col-start-1">{lang === 'ja' && d.noteJa ? d.noteJa : d.note}</div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default EmergencyCard;
