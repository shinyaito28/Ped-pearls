import React, { useState } from 'react';
import { ChevronRight, Phone, Syringe, Activity, BookOpen } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { usePatient } from '../context/PatientContext';
import { liverGroups, liverPhases } from '../data/liver';
import { entries } from '../data/specialty/transplant';
import { renderBody } from './specialty/ManualCard';
import LiverBolus from './LiverBolus';

const [setup, drugs, flow] = ['setup', 'intraop', 'phases'].map(s =>
    entries.find(e => e.id === 'transplant_liver_' + s).sections);
const manual = [setup, drugs, flow];
const button = selected => 'min-h-11 rounded-xl px-2 py-2 text-xs font-bold transition-colors ' +
    (selected ? 'bg-teal-700 text-white shadow-sm' : 'bg-surface-2 text-fg-soft hover:text-teal-600');
const panel = 'rounded-2xl border border-line bg-surface overflow-hidden';
const note = 'rounded-xl bg-amber-50 text-amber-900 dark:bg-amber-950 dark:text-amber-100 text-xs p-3 leading-relaxed';

function Reference({ section }) {
    const { t } = useLanguage();
    return <details className={panel}>
        <summary className="p-3 cursor-pointer font-bold text-sm text-fg">{t(section.heading, section.headingJa)}</summary>
        <div className="px-4 pb-3 text-sm text-fg-soft leading-relaxed">{renderBody(t(section.body, section.bodyJa))}</div>
    </details>;
}

function RoomMap() {
    const { t } = useLanguage();
    return <figure className={panel}>
        <figcaption className="bg-surface-2 px-3 py-2 text-xs font-bold">{t('OR layout example · slide 9', '手術室の配置例・講義9')}</figcaption>
        <div className="grid grid-cols-2 gap-2 p-3 text-sm">
            <div className="col-span-2 border border-dashed border-line text-center p-2 rounded-lg">{t('Back wall · spare drugs and tubing', '奥の壁際・予備薬剤と回路')}</div>
            <div className="bg-teal-50 text-teal-900 rounded-xl p-3">
                <b>{t('Left', '左側')}</b><p>{t('Pumps', 'ポンプ')}</p><p>{t('Rapid infuser / warmer', '急速輸血・加温器')}</p>
            </div>
            <div className="bg-sky-50 text-sky-900 rounded-xl p-3">
                <b>{t('Right', '右側')}</b><p>{t('Triple transducer', '圧ライン3系統')}</p><p>Zoll · NIRS</p><p>{t('SedLine if needed', '必要時SedLine')}</p>
            </div>
            <div className="col-span-2 text-center text-xs text-fg-soft">{t('In room · blood cooler / refrigerator and ABG analyzer', '室内に製剤保冷庫・冷蔵庫と血ガス装置')}</div>
        </div>
    </figure>;
}

function Phase({ index, go, calculator }) {
    const { t } = useLanguage();
    const [id,,, cue, cueJa] = liverPhases[index];
    const next = liverPhases[index+1];
    const current = flow[index];
    return <div className="space-y-3">
        <nav aria-label={t('Surgical phases','術中の段階')} className="grid grid-cols-3 sm:grid-cols-4 gap-1">
            {liverPhases.map(([key,en,ja], i) => <button key={key} className={button(index === i)} aria-pressed={index === i} onClick={() => go(key)}>{i+1} · {t(en,ja)}</button>)}
        </nav>
        <section key={id} className={panel}>
            <div className="bg-teal-800 text-white p-4">
                <h3 className="font-bold text-lg">{t(current.heading,current.headingJa)}</h3>
                <p className="mt-1 text-sm">{t(cue,cueJa)}</p>
            </div>
            <div className="p-4 text-sm leading-relaxed space-y-3">
                {id === 'dissection' && <p className={note}>{t('Slide 13 · hourly blood gases, coagulation and ROTEM. Watch collateral bleeding and the IVC test clamp.', '講義13・血ガス、凝固、ROTEMは1時間ごと。側副血行からの出血とIVC試験遮断に注意。')}</p>}
                {id === 'anhepatic' && <p className={note}>{t('Guide ≈30 min. Slide 14 estimates 45–60 min. Confirm actual release timing with the surgeon.', '手順書は約30分、講義14は45〜60分。実際の解除予定は術者に確認。')}</p>}
                {id === 'reperfusion' && <p className={note}>{t('After release, review graft perfusion, avoid overtransfusion and reassess the field with ROTEM during hemostasis. Slides 15 and 17.', '解除後はグラフト灌流と過剰輸血に注意。止血時は術野とROTEMを再評価。講義15・17。')}</p>}
                {renderBody(t(current.body,current.bodyJa))}
                {id === 'closure' && <p className="p-3 bg-surface-2 rounded-lg">{t('Handoff · closure status, sedation for transport and hepatic artery Doppler plan. Slides 18–19.', '申し送りは閉腹の有無、移送時の鎮静、肝動脈ドプラの予定を確認。講義18〜19。')}</p>}
            </div>
        </section>
        {next && <button className="w-full bg-surface-2 text-left p-3 flex items-center justify-between rounded-xl" onClick={() => go(next[0])}>
            <span><b>{t('Next','次')} · {t(next[1],next[2])}</b><span className="block text-sm text-fg-soft">{t(next[3],next[4])}</span></span><ChevronRight className="shrink-0"/>
        </button>}
        {id === 'induce' && calculator}
    </div>;
}

export default function LiverCard(props) {
    const { age, ageUnit, weight, isManualWeight, isPreemie, gender, height, session } = usePatient();
    const identity = JSON.stringify([session.revision, age, ageUnit, weight, isManualWeight, isPreemie, gender, height]);
    return <LiverWorkspace key={identity} {...props}/>;
}

function LiverWorkspace(props) {
    // Never store orders or concentrations in profiles, the case snapshot or the checklist.
    const [values, setValues] = useState({});
    return <LiverView key={props.visit} {...props} calculator={<LiverBolus values={values} setValues={setValues}/>}/>;
}

const labColors = { purple:'bg-violet-500', blue:'bg-sky-500', green:'bg-emerald-500', syringe:'bg-slate-400' };

function Preparation({ group }) {
    const { t } = useLanguage();
    const call = group.id === 'call';
    const labs = group.id === 'samples';
    const rows = call ? group.items.slice(2) : group.items;
    return <section aria-label={t(...group.title)} className="space-y-3">
        {call && <div className="grid grid-cols-2 gap-2">
            {group.items.slice(0,2).map(([id,en,ja,sub,subJa]) => {
                const [name,extension] = t(en,ja).split(' · ');
                return <div key={id} className="rounded-2xl bg-teal-50 dark:bg-teal-950 text-teal-950 dark:text-teal-50 p-3">
                    <h3 className="flex gap-1.5 items-center font-bold text-sm"><Phone size={15}/>{name}</h3>
                    <p className="text-2xl font-black tracking-wide tabular-nums mb-1">{extension}</p>
                    <p className="text-sm leading-snug">{t(sub,subJa)}</p>
                </div>;
            })}
        </div>}
        {group.id === 'room' && <RoomMap/>}
        <dl className={labs ? 'grid grid-cols-2 gap-2' : panel+' divide-y divide-line'}>
            {rows.map(([id,en,ja,sub,subJa]) =>
                <div key={id} className={labs ? panel+' p-3' : 'grid sm:grid-cols-[13rem_1fr] gap-1 sm:gap-4 px-4 py-3'}>
                    <dt className="font-bold text-teal-800 dark:text-teal-200 flex gap-2 items-baseline">
                        {labs && <span aria-hidden="true" className={'h-3 w-3 rounded-full shrink-0 '+labColors[id]}/>}
                        {t(en,ja)}
                    </dt>
                    <dd className="text-sm leading-relaxed text-fg">{t(sub,subJa)}</dd>
                </div>
            )}
        </dl>
    </section>;
}

// Existing v0.6.0 sessions can still review earlier marks without treating them
// as current readiness. Reading the guide creates no new patient records.
function PreviousPrep() {
    const { t } = useLanguage();
    const { session } = usePatient();
    const old = session.records.liverPrep;
    if (!old) return null;
    const rows = liverGroups.flatMap(group => group.items).filter(([id]) => old[id] === true);
    if (!rows.length) return null;
    return <details className={panel}>
        <summary className="p-3 cursor-pointer text-sm">{t('Previous version · saved preparation history','旧版の準備記録を見る')}</summary>
        <ul className="px-4 pb-3 text-sm">{rows.map(([id,en,ja]) => <li key={id}>{t(en,ja)}</li>)}</ul>
    </details>;
}

function LiverView({ page, go, onLearn, calculator }) {
    const { t } = useLanguage();
    const phase = liverPhases.findIndex(([key]) => key === page);
    const groupIndex = Math.max(0,liverGroups.findIndex(g => g.id === page));
    const group = liverGroups[groupIndex];
    const mode = phase >= 0 ? 2 : groupIndex >= 3 ? 1 : 0;
    const groups = liverGroups.slice(mode * 3, mode * 3 + 3);
    const next = liverGroups[groupIndex+1];
    const details = [manual[group.section[0]][group.section[1]]];
    if (group.id === 'call') details.unshift(setup[1]);
    if (group.id === 'lines') details.push(setup[4]);
    if (group.id === 'infusions') details.push(drugs[1]);
    if (group.id === 'syringes') details.push(drugs[3]);
    return <section className="space-y-3 text-fg">
        <div className="flex items-center justify-between gap-2">
            <div><h2 className="text-xl font-black">{t('Liver transplant','肝移植')}</h2>
                <p className="text-xs text-fg-soft">NCH · 2021-05-04 · {t('Verify current orders', '現行指示を優先')}</p>
            </div>
            {page !== 'syringes' && <button className="shrink-0 flex items-center gap-1 text-xs font-bold min-h-11 px-2 rounded-xl bg-teal-50 text-teal-900 dark:bg-teal-950 dark:text-teal-100 border border-line" onClick={() => go('syringes')}>
                <Syringe size={16}/>{t('Doses','薬量計算')}
            </button>}
        </div>
        <nav className="grid grid-cols-3 gap-1" aria-label={t('Transplant guide','肝移植ガイド')}>
            {[['call','OR prep','入室前'],['infusions','Drugs & labs','薬剤・採血'],['induce','Intra-op','術中の流れ']].map(([key,en,ja],i) =>
                <button key={key} aria-current={mode===i ? 'page' : undefined} className={button(mode===i)} onClick={() => go(key)}>{t(en,ja)}</button>)}
        </nav>
        {mode === 2 ? <Phase index={phase} go={go} calculator={calculator}/> : <>
            <nav className="grid grid-cols-3 gap-1" aria-label={t('Preparation topics','準備項目')}>
                {groups.map(g => <button key={g.id} aria-current={g===group ? 'page' : undefined}
                    className={'min-h-11 px-1 text-sm font-bold border-b-2 ' + (g===group ? 'border-teal-500 text-teal-700 dark:text-teal-300' : 'border-line text-fg-soft')}
                    onClick={() => go(g.id)}>{t(...g.title)}</button>)}
            </nav>
            {group.id === 'syringes' && calculator}
            <Preparation group={group}/>
            <h3 className="text-sm font-bold flex items-center gap-2"><BookOpen size={16}/>{t('NCH reference · verify current protocol','NCH手順書抜粋・現行版と照合')}</h3>
            {details.map(section => <Reference key={section.heading} section={section}/>)}
            {group.id === 'call' && <details className={panel}><summary className="cursor-pointer p-3 text-sm font-bold">{t('Pre-op review · slides 4–6','術前評価・講義4〜6')}</summary><p className="px-3 pb-3 text-sm">{t('Acute or chronic disease, pulmonary hypertension, hepatopulmonary syndrome, ventricular function, volume, prior transfusions and antibodies, coagulation, renal function, electrolytes and glucose. For metabolic disease check the patient-specific genetics plan.', '急性か慢性か、肺高血圧、肝肺症候群、心機能、容量、輸血歴・抗体、凝固、腎機能、電解質と血糖。代謝疾患では遺伝科の個別指示を確認。')}</p></details>}
            <button className="flex items-center justify-between w-full rounded-xl bg-teal-700 text-white p-3 text-sm font-bold" onClick={() => go(next?.id || 'induce')}>
                {t('Next','次')} · {next ? t(...next.title) : t('Induction','導入')}<ChevronRight size={16}/>
            </button>
        </>}
        <PreviousPrep/>
        <button className="w-full flex items-center gap-2 border border-line rounded-xl p-3 text-sm font-bold" onClick={onLearn}><Activity size={16}/> {t('ROTEM · learn the traces','ROTEM・波形の読み方')}<ChevronRight size={16} className="ml-auto"/></button>
        <p className="text-xs leading-relaxed text-fg-soft">{t('NCH Pediatric Liver Transplant Protocol (May 4, 2021). Room layout and marked notes from Liver Transplant Basics. Check current institutional guidance. For a different patient use Profiles → New case.', 'NCH小児肝移植手順書（2021年5月4日）。配置例と講義番号のある箇所は Liver Transplant Basics による補足です。現行の院内手順を確認し、患者変更時はプロフィールから新規症例を開始してください。')}</p>
    </section>;
}
