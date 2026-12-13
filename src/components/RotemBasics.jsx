import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';

// Shape-only teaching examples. No patient context, thresholds or product recommendations.
const examples = [
    ['CT', 'Clot initiation', '凝固開始', 'The trace opens later. Check sampling, anticoagulant effect and the clinical context before interpreting a delay.', '波形が開き始めるまでの時間に注目。採血条件、抗凝固薬の影響、臨床状況と合わせて解釈します。', 102, 37, 1],
    ['A10', 'Early firmness', '早期の硬さ', 'Amplitude 10 minutes after CT. Compare EXTEM and FIBTEM at the same time point. A small FIBTEM amplitude suggests a weak fibrin contribution.', 'CTから10分後の振幅。同じ時点のEXTEMとFIBTEMを比較し、FIBTEMの振幅が小さければフィブリンの寄与を検討します。', 30, 29, 1],
    ['MCF', 'Maximum firmness', '最大の硬さ', 'Look for the widest part of the trace. EXTEM reflects several contributors, including platelets and fibrin. FIBTEM suppresses platelet contribution.', '波形の最も広い部分。EXTEMには血小板やフィブリンなどが寄与し、FIBTEMでは血小板の寄与を抑えて評価します。', 30, 44, 1],
    ['Lysis', 'Loss of firmness', '線溶の評価', 'Narrowing after the peak suggests loss of clot firmness. Compare EXTEM with APTEM if available and review the clinical picture.', 'ピーク後の狭まりは血餅の硬さの低下を示します。可能ならEXTEMとAPTEMを比較し、術野や臨床経過を確認します。', 30, 40, 0.18],
];

export default function RotemBasics({ liver = false }) {
    const { t } = useLanguage();
    const [selected, setSelected] = useState(0);
    const [term, en, ja, text, textJa, start, width, tail] = examples[selected];
    const end = width * tail;
    const x = [start, start+44, 200, 293][selected];
    return <section className="rounded-2xl border border-line bg-surface p-4 space-y-3" aria-label={t('ROTEM trace lesson','ROTEM波形学習')}>
        <h3 className="font-bold text-base">{t('ROTEM · reading the trace','ROTEM・波形の読み方')}</h3>
        <p className="text-sm text-fg-soft">{liver
            ? t('NCH liver guide · baseline before incision. During bleeding assess the field, ROTEM and coagulation labs together. Cardiac bypass thresholds do not apply here.', 'NCH肝移植手順書では切開前に基準検体を採取。出血時は術野、ROTEM、凝固検査を合わせて評価します。人工心肺用の基準は適用しません。')
            : t('Teaching example only. Changing the trace leaves patient calculations unchanged.', '学習用の模式図です。切り替えても患者の計算には反映されません。')}</p>
        <div className="grid grid-cols-4 gap-1">
            {examples.map(([name],i) => <button key={name} className={'min-h-11 text-sm rounded-lg font-bold ' + (i === selected ? 'bg-teal-700 text-white' : 'bg-surface-2 text-fg-soft')} onClick={() => setSelected(i)} aria-pressed={i === selected}>{name}</button>)}
        </div>
        <figure className="bg-surface-2 rounded-xl p-3">
            <svg role="img" aria-label={term + t(' schematic',' 模式図')} viewBox="0 0 320 120" className="w-full max-w-md mx-auto text-teal-600 dark:text-teal-400">
                <path d="M10 60 H310" stroke="currentColor" strokeWidth="1" opacity=".45"/>
                <path d={`M${start} 60 Q${start+22} ${60-width} 200 ${60-width} Q260 ${60-width} 310 ${60-end} V${60+end} Q260 ${60+width} 200 ${60+width} Q${start+22} ${60+width} ${start} 60Z`}
                    fill="currentColor" fillOpacity=".17" stroke="currentColor" strokeWidth="2"/>
                <path d={`M${x} 7 V113`} stroke="currentColor" strokeDasharray="4 3" strokeWidth="2"/>
            </svg>
            <figcaption className="text-center text-xs text-fg-soft">{t('Illustration · time → · no patient measurements','模式図・時間 →・患者データなし')}</figcaption>
        </figure>
        <div aria-live="polite"><h4 className="font-bold">{term} · {t(en,ja)}</h4><p className="text-sm leading-relaxed mt-1">{t(text,textJa)}</p></div>
        <p className="text-xs text-fg-soft">{t('Learning only. No treatment thresholds.','学習用。治療の閾値は示していません。')} <a className="underline" target="_blank" rel="noreferrer" href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6676023/">ROTEM</a> · <a className="underline" target="_blank" rel="noreferrer" href="https://pmc.ncbi.nlm.nih.gov/articles/PMC9790550/">Pediatric LT</a></p>
    </section>;
}
