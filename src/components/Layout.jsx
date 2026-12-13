import React, { useState, useEffect, useLayoutEffect, useRef, useCallback, Suspense, lazy } from 'react';
import {
    Baby, Save, Droplet, Stethoscope, Brain, Anchor, Calculator, Syringe,
    ClipboardList, AlertTriangle, Search, HeartPulse, Library, ClipboardCheck
} from 'lucide-react';
import { usePatient } from '../context/PatientContext';
import { useLanguage } from '../context/LanguageContext';
import LiverCard from './LiverCard';
import RotemBasics from './RotemBasics';
import ProfileModal from './ProfileModal';
import ThemeToggle from './ThemeToggle';
import GlobalSearch from './GlobalSearch';
import PatientBar from './PatientBar';
import PatientChip from './PatientChip';
import { useCollapsibleBar } from '../hooks/useCollapsibleBar';

import FluidCard from './FluidCard';
import AirwayCard from './AirwayCard';
import RegionalCard from './RegionalCard';
import SedationCard from './SedationCard';
import CorrectionsCard from './CorrectionsCard';
import AllDrugsCard from './AllDrugsCard';
import ReferenceCard from './ReferenceCard';
import EmergencyCard from './EmergencyCard';
import CardiacRotemCard from './CardiacRotemCard';
import CardiacRoomSetupCard from './CardiacRoomSetupCard';
import HeparinProtamineCard from './HeparinProtamineCard';
import TransfusionProtocolCard from './TransfusionProtocolCard';
import CardiacWorkflowCard from './CardiacWorkflowCard';

// Specialty tab is loaded lazily so the new hub launcher and 100+ NCH manuals
// (added across phases 1-4) don't bloat the initial bundle.
const SpecialtyLauncher = lazy(() => import('./specialty/SpecialtyLauncher'));

// Cardiac tab — cards arranged by clinical workflow chronology so that the
// natural order top→bottom mirrors what the operator does during a case:
//   1. Timeline + TRAVEL          (whole-case orientation)
//   2. Pre-induction Room Setup   (very first thing)
//   3. Heparin / Protamine        (cannulation through end)
//   4. Transfusion Protocol       (TXA early; products post-CPB)
//   5. ROTEM Guidance             (post-CPB decision tool)
// Every card defaults to collapsed so opening the tab presents a calm overview;
// tap any header to expand the section you need.
const CardiacTabContent = () => (
    <>
        <div id="section-travel" className="scroll-mt-[var(--nav-offset)]"><CardiacWorkflowCard /></div>
        <div id="section-roomsetup" className="scroll-mt-[var(--nav-offset)]"><CardiacRoomSetupCard /></div>
        <div id="section-heparin" className="scroll-mt-[var(--nav-offset)]"><HeparinProtamineCard /></div>
        <div id="section-transfusion" className="scroll-mt-[var(--nav-offset)]"><TransfusionProtocolCard /></div>
        <div id="section-cardiac" className="scroll-mt-[var(--nav-offset)]"><CardiacRotemCard /></div>
    </>
);

const tabs = [
    { id: 'emergency',   label: 'Crisis',   labelJa: '救急',     icon: AlertTriangle, accent: 'red' },
    { id: 'liver',       label: 'Liver',     labelJa: '肝移植',   icon: ClipboardCheck, accent: 'teal' },
    { id: 'fluids',      label: 'Fluids',   labelJa: '輸液',     icon: Droplet,       accent: 'teal' },
    { id: 'airway',      label: 'Airway',   labelJa: '気道',     icon: Stethoscope,   accent: 'sky' },
    { id: 'sedation',    label: 'Sedation', labelJa: '鎮静',     icon: Brain,         accent: 'indigo' },
    { id: 'regional',    label: 'Regional', labelJa: '区域',     icon: Anchor,        accent: 'purple' },
    { id: 'corrections', label: 'Physio',   labelJa: '生理',     icon: Calculator,    accent: 'amber' },
    { id: 'cardiac',     label: 'Cardiac',  labelJa: '心臓',     icon: HeartPulse,    accent: 'rose' },
    { id: 'all_drugs',   label: 'Drugs',    labelJa: '薬剤',     icon: Syringe,       accent: 'teal' },
    { id: 'reference',   label: 'Workflow', labelJa: '基本',     icon: ClipboardList, accent: 'slate' },
    { id: 'specialty',   label: 'Specialty', labelJa: '専門',    icon: Library,       accent: 'teal' },
];

const Layout = () => {
    const { weight, session } = usePatient();
    const { lang, toggleLang, t } = useLanguage();

    const [showProfiles, setShowProfiles] = useState(false);
    const [showSearch, setShowSearch] = useState(false);
    const [activeTab, setActiveTab] = useState(() => Object.values(session.records.liverPrep || {}).some(Boolean) ? 'liver' : 'fluids');
    const { setRecords } = session;
    const [target, setTarget] = useState(null);
    const navigate = useCallback(nav => {
        setTarget(previous => ({ ...nav, visit: (previous?.visit ?? 0) + 1 }));
        if (nav.tab === 'liver' && nav.section) {
            setRecords(prev => ({ ...prev, liverPage: nav.section }));
        }
        setActiveTab(nav.tab);
    }, [setRecords]);
    const navigateToSpecialty = useCallback((hubId, entryId) => navigate({ tab: 'specialty', hubId, entryId }), [navigate]);
    useLayoutEffect(() => {
        document.documentElement.scrollTop = 0;
        if (!target?.section || activeTab === 'liver') return;
        const section = document.getElementById('section-' + target.section);
        const header = activeTab === 'cardiac' && section?.querySelector('button[aria-expanded]');
        if (header && header.getAttribute('aria-expanded') === 'false') header.click();
        section?.scrollIntoView?.({ block: 'start' });
    }, [target, activeTab]);

    // Triple-tap on the brand logo flips the language. Hidden by design —
    // shareable in English, but the user can switch to JA for personal use.
    const tapTracker = React.useRef({ count: 0, lastAt: 0 });
    const handleBrandTap = useCallback(() => {
        const now = Date.now();
        const dt = now - tapTracker.current.lastAt;
        if (dt > 600) {
            tapTracker.current.count = 1;
        } else {
            tapTracker.current.count += 1;
        }
        tapTracker.current.lastAt = now;
        if (tapTracker.current.count >= 3) {
            toggleLang();
            tapTracker.current.count = 0;
        }
    }, [toggleLang]);

    const w = parseFloat(weight);
    const isWeightValid = Number.isFinite(w) && w > 0;

    const { mode, pref, expand, collapse, bumpInteraction, setPref } =
        useCollapsibleBar({
            canCollapse: session.valid && !session.changed,
            stableView: ['emergency', 'liver', 'rotem'].includes(activeTab) ? activeTab : null,
        });

    // Cmd / Ctrl + K opens global search.
    useEffect(() => {
        const onKey = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                if (!session.changed) setShowSearch(true);
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [session.changed]);

    const renderContent = () => {
        if (!session.valid && ['fluids', 'airway', 'sedation', 'regional', 'corrections', 'cardiac'].includes(activeTab)) {
            return <p role="status" className="p-4 text-fg">{t('Enter age and a positive weight to use these calculators.', '計算には年齢と0より大きい体重を入力してください。')}</p>;
        }
        switch (activeTab) {
            case 'emergency': return <EmergencyCard key={target?.visit} initialView={target?.section}
                onLearn={() => navigate({tab:'rotem', from:'emergency'})} onLiver={() => navigate({tab:'liver'})}
                navigateToSpecialty={navigateToSpecialty} />;
            case 'liver': return <LiverCard key={target?.visit} page={session.records.liverPage || 'call'}
                go={section => navigate({tab:'liver', section})} onLearn={() => navigate({tab:'rotem', from:'liver'})}/>;
            case 'rotem': return <>
                <button className="min-h-11 font-bold text-teal-700 dark:text-teal-300" onClick={() => navigate({tab:target.from || 'liver'})}>
                    ← {target.from === 'liver' ? t('Liver transplant','肝移植') : t('Back','戻る')}
                </button>
                <RotemBasics liver={target.from === 'liver'} />
            </>;
            case 'fluids': return <FluidCard />;
            case 'airway': return <AirwayCard />;
            case 'sedation': return <SedationCard />;
            case 'regional': return <RegionalCard />;
            case 'corrections': return <CorrectionsCard />;
            case 'cardiac': return <CardiacTabContent />;
            case 'all_drugs': return <AllDrugsCard target={target} />;
            case 'reference': return <ReferenceCard target={target} />;
            case 'specialty': return (
                <Suspense fallback={<div className="p-8 text-center text-fg-muted text-sm">{t('Loading specialty hub…', '専門ハブを読み込み中…')}</div>}>
                    <SpecialtyLauncher target={target} onLiver={() => navigate({tab:'liver'})} />
                </Suspense>
            );
            default: return <FluidCard />;
        }
    };

    // Measure the responsive header so sticky tabs stay below patient controls.
    const headerRef = useRef(null);
    const [headerHeight, setHeaderHeight] = useState(0);
    useLayoutEffect(() => {
        const header = headerRef.current;
        if (!header) return undefined;
        const measure = () => setHeaderHeight(Math.ceil(header.getBoundingClientRect().height));
        measure();
        const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
        observer?.observe(header);
        window.addEventListener('resize', measure);
        return () => { observer?.disconnect(); window.removeEventListener('resize', measure); };
    }, [mode, isWeightValid, lang]);

    return (
        <div
            className="min-h-screen bg-app text-fg pb-12 relative font-sans transition-colors"
            onClick={() => showProfiles && setShowProfiles(false)}
        >
            {/* ==================== HEADER ==================== */}
            <header ref={headerRef} className="glass sticky top-0 z-40 shadow-sm">
                <div className={`max-w-5xl mx-auto px-3 flex flex-col ${mode === 'collapsed' ? 'py-1 gap-1' : 'py-3 gap-3'}`}>
                    {/* Top row: brand + utility buttons */}
                    <div className="flex items-center justify-between gap-2">
                        <div
                            className="flex items-center gap-2 cursor-pointer select-none"
                            onClick={handleBrandTap}
                            title={t('Triple-tap to toggle language', '三段階タップで言語切替')}
                        >
                            <div className="bg-teal-500/10 text-teal-600 dark:text-teal-400 p-1.5 rounded-lg">
                                <Baby size={20} />
                            </div>
                            <div className="leading-tight">
                                <h1 aria-label={t('Pediatric Anesthesia Pearls', '小児麻酔パール')} className={`text-sm font-extrabold tracking-tight ${mode === 'collapsed' ? 'whitespace-nowrap' : ''}`}>
                                    {mode === 'collapsed' ? t('Ped Pearls', '麻酔パール') : <>{t('Pediatric', '小児')} <span className="text-teal-600 dark:text-teal-400 font-light">{t('Anesthesia Pearls', '麻酔パール')}</span></>}
                                </h1>
                                <p title="Nationwide Children's 2021" className={`text-[10px] text-fg-muted ${mode === 'collapsed' ? 'whitespace-nowrap' : ''}`}>
                                    {mode === 'collapsed' ? 'NCH 2021' : "Nationwide Children's 2021"}
                                    {lang === 'ja' && <span className="ml-2 px-1 rounded bg-teal-500/20 text-teal-700 dark:text-teal-300 font-bold">JA</span>}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                            <button
                                disabled={session.changed} onClick={() => setShowSearch(true)}
                                aria-label="search"
                                title={t('Search (⌘K / Ctrl+K)', '検索 (⌘K / Ctrl+K)')}
                                className="hidden sm:flex items-center gap-1.5 bg-surface-2 px-2.5 py-1.5 rounded-lg border border-line text-fg-soft hover:border-teal-500 transition-colors text-xs font-medium tap-target"
                            >
                                <Search size={14} />
                                <span className="hidden md:inline">{t('Search', '検索')}</span>
                                <kbd className="ml-1 text-[10px] font-mono bg-surface px-1 py-0.5 rounded border border-line text-fg-muted">⌘K</kbd>
                            </button>
                            <button
                                disabled={session.changed} onClick={() => setShowSearch(true)}
                                aria-label="search-mobile"
                                className="sm:hidden bg-surface-2 p-2 rounded-lg border border-line text-fg-soft tap-target"
                            >
                                <Search size={16} />
                            </button>

                            <ThemeToggle />

                            <button
                                onClick={(e) => { e.stopPropagation(); setShowProfiles(!showProfiles); }}
                                aria-label="profiles"
                                title="Saved profiles"
                                className="bg-surface-2 p-2 rounded-lg border border-line text-teal-600 dark:text-teal-400 hover:border-teal-500 transition-colors tap-target"
                            >
                                <Save size={16} /><span className="sr-only">{t('Profiles and new case', 'プロフィール・新規症例')}</span>
                            </button>
                        </div>
                    </div>

                    {/* Patient bar — collapses to a chip after 5 s of inactivity */}
                    {mode === 'expanded' ? (
                        <div id="patient-inputs">
                        <PatientBar
                            bumpInteraction={bumpInteraction}
                            onCollapse={collapse}
                            pref={pref}
                            setPref={setPref}
                        />
                        </div>
                    ) : (
                        <PatientChip onExpand={expand} pref={pref} setPref={setPref} />
                    )}

                    {/* Weight invalid warning — only relevant in expanded mode since
                        canCollapse=false forces expanded anyway. */}
                    {!isWeightValid && (
                        <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-200 text-xs px-3 py-1.5 rounded-lg flex items-center gap-2">
                            <AlertTriangle size={14} />
                            {t('Enter a positive weight to enable calculations.', '体重を入力してください（計算に必要）')}
                        </div>
                    )}
                </div>

                {showProfiles && <ProfileModal onClose={() => setShowProfiles(false)} />}
            </header>

            {/* ==================== TABS ==================== */}
            <div
                className="glass sticky z-30 tab-strip border-t-0"
                style={{ top: `${headerHeight}px` }}
            >
                <div className="max-w-5xl mx-auto flex overflow-x-auto no-scrollbar snap-x snap-mandatory scroll-smooth">
                    {tabs.map(tab => {
                        const isActive = activeTab === tab.id;
                        const Icon = tab.icon;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => { if (!isActive) navigate({ tab: tab.id }); else document.documentElement.scrollTop = 0; }}
                                aria-current={isActive ? 'page' : undefined}
                                aria-label={tab.label}
                                className={`flex-shrink-0 sm:flex-1 min-w-[68px] py-2.5 px-1 text-[10px] font-bold flex flex-col items-center gap-0.5 border-b-2 transition-all tap-target snap-start whitespace-nowrap leading-tight ${
                                    isActive
                                        ? `border-${tab.accent}-500 text-${tab.accent}-600 dark:text-${tab.accent}-400`
                                        : 'border-transparent text-fg-muted hover:text-fg-soft'
                                }`}
                            >
                                <Icon size={18} className={isActive && tab.id === 'emergency' ? 'animate-pulse-soft' : ''} />
                                {t(tab.label, tab.labelJa)}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* ==================== CONTENT ==================== */}
            <main style={{ '--nav-offset': (headerHeight + 76) + 'px' }} className="max-w-5xl mx-auto px-3 sm:px-4 py-5 space-y-6">
                {session.changed ? (
                    <section className="bg-amber-50 text-amber-900 rounded-xl border border-amber-300 p-4 space-y-3" role="alert">
                        <h2 className="font-bold">{t('Patient details changed', '患者情報が変わりました')}</h2>
                        <p>{t('Confirm the same case before using previous records. A new case clears the log and checks.', '記録を引き継ぐ場合は同じ症例か確認してください。新規症例では術中記録とチェックを消去します。')}</p>
                        <button className="bg-teal-700 text-white rounded-lg p-3 disabled:opacity-50" disabled={!session.valid} onClick={session.acceptEdit}>{t('Same case', '同じ症例')}</button>
                        <button className="ml-2 p-3 border rounded-lg" onClick={() => session.switchCase(null)}>{t('New case', '新規症例')}</button>
                    </section>
                ) : renderContent()}

                <footer className="text-center pt-10 text-[10px] text-fg-muted">
                    {t("Based on Nationwide Children's Pediatric Anesthesia Pearls (2021)", "Nationwide Children's 小児麻酔パール 2021 ベース")}<br />
                    {t('Always verify doses clinically.', '用量は必ず臨床的に確認してください。')} <span className="font-mono">{typeof __RELEASE__ === 'undefined' ? 'test' : __RELEASE__}</span>
                </footer>
            </main>

            {showSearch && !session.changed && (
                <GlobalSearch
                    onClose={() => setShowSearch(false)}
                    onNavigate={nav => navigate(nav.tab === 'rotem' ? {...nav, from:activeTab === 'rotem' ? target.from : activeTab} : nav)}
                />
            )}
        </div>
    );
};

export default Layout;
