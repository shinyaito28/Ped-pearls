import React from 'react';
import { useCaseField } from '../../context/CaseContext';
import { MapPin, RotateCcw, Check } from 'lucide-react';
import { FlowchartShell, Section, Bullets } from './FlowchartShell';
import { introSteps, introStepsJa, checklist, checklistJa, closing, closingJa } from '../../data/specialty/flowcharts/imri_checklist';
import { useLanguage } from '../../context/LanguageContext';

const ImriChecklistCard = ({ entry }) => {
    const { lang, t } = useLanguage();
    const intro = lang === 'ja' ? introStepsJa : introSteps;
    const items = lang === 'ja' ? checklistJa : checklist;
    const closeMsg = lang === 'ja' ? closingJa : closing;

    const blank = Array(checklist.length).fill(false);
    const [saved, setChecked] = useCaseField('imri', blank);
    const checked = saved.length === blank.length ? saved : blank;

    const toggle = (i) => setChecked(checked.map((v, idx) => idx === i ? !v : v));
    const reset = () => setChecked(Array(checklist.length).fill(false));

    const completed = checked.filter(Boolean).length;
    const total = checklist.length;
    const allDone = completed === total;

    return (
        <FlowchartShell
            title={t(entry.title, entry.titleJa)}
            subtitle={`${t(entry.shortDescription, entry.shortDescriptionJa)} (${completed}/${total})`}
            icon={MapPin}
            accent="sky"
            source={entry.source}
            lastReviewed={entry.lastReviewed}
        >
            <Section title={t('Sequence', '手順')} emphasis="info">
                <Bullets items={intro} />
            </Section>

            <Section title={t('MR-safety checklist', 'MR 安全性チェックリスト')} emphasis="warn">
                <div className="space-y-1">
                    {items.map((item, i) => (
                        <label
                            key={i}
                            className={`flex items-start gap-2 cursor-pointer p-1.5 rounded ${checked[i] ? 'opacity-50 line-through' : ''}`}
                        >
                            <input
                                type="checkbox"
                                checked={checked[i]}
                                onChange={() => toggle(i)}
                                className="mt-1 w-4 h-4 accent-sky-600 flex-shrink-0"
                            />
                            <span className="text-[13px] text-fg-soft flex-1">{item}</span>
                        </label>
                    ))}
                </div>
                <button
                    onClick={reset}
                    className="mt-2 flex items-center gap-1.5 text-[11px] text-fg-muted hover:text-fg"
                >
                    <RotateCcw size={11} /> {t('Reset checklist', 'チェックリストをリセット')}
                </button>
            </Section>

            <Section title={t('Final step', '最終手順')} emphasis={allDone ? 'success' : 'plain'}>
                {allDone ? (
                    <div className="flex items-center gap-2 font-bold">
                        <Check size={16} /> {closeMsg}
                    </div>
                ) : (
                    <div>{t('Checklist incomplete', '未確認の項目があります')}</div>
                )}
            </Section>
        </FlowchartShell>
    );
};

export default ImriChecklistCard;
