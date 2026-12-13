import React, { useState } from 'react';
import { ChevronRight, ListChecks, RotateCcw, Activity, BookOpen } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useCaseField } from '../context/CaseContext';
import { usePatient } from '../context/PatientContext';
import { liverGroups, liverPhases } from '../data/liver';
import { entries } from '../data/specialty/transplant';
import { renderBody } from './specialty/ManualCard';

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

function Phase({ index, go }) {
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
    </div>;
}

export default function LiverCard({ page, go, onLearn }) {
    const { t, toggleLang } = useLanguage();
    const { session, isManualWeight } = usePatient();
    const [done, setDone] = useCaseField('liverPrep', {});
    const [pendingOnly, setPendingOnly] = useState(false);
    const phase = liverPhases.findIndex(([key]) => key === page);
    const groupIndex = Math.max(0,liverGroups.findIndex(g => g.id === page));
    const group = liverGroups[groupIndex];
    const mode = phase >= 0 ? 2 : groupIndex >= 3 ? 1 : 0;
    const groups = liverGroups.slice(mode * 3, mode * 3 + 3);
    const checked = g => g.items.filter(([id]) => done[id] === true).length;
    const completed = liverGroups.reduce((n,g) => n + checked(g),0);
    const total = liverGroups.reduce((n,g) => n + g.items.length,0);
    const change = id => { setPendingOnly(false); go(id); };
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
            <button className={button(false)} onClick={toggleLang}>{t('日本語','English')}</button>
        </div>
        <div className="grid grid-cols-3 gap-1">
            {[['call','OR prep','入室前'],['infusions','Drugs & labs','薬剤・採血'],['induce','Intra-op','術中の流れ']].map(([key,en,ja],i) =>
                <button key={key} aria-pressed={mode===i} className={button(mode===i)} onClick={() => change(key)}>{t(en,ja)}</button>)}
        </div>
        {mode === 2 ? <Phase index={phase} go={change}/> : <>
            <nav className="grid grid-cols-3 gap-1">
                {groups.map(g => <button key={g.id} aria-pressed={!pendingOnly && g===group} className={'rounded-lg px-1 py-2 text-xs font-bold border-b-2 ' + (!pendingOnly && g===group ? 'border-teal-500 text-teal-700 dark:text-teal-300' : 'border-line text-fg-soft')} onClick={() => change(g.id)}>
                    {t(...g.title)}<span className="block tabular-nums">{checked(g)} / {g.items.length}</span>
                </button>)}
            </nav>
            <div className="flex justify-between items-center gap-2">
                <button className="flex items-center gap-2 text-sm font-bold min-h-11" aria-pressed={pendingOnly} onClick={() => setPendingOnly(v => !v)}>
                    <ListChecks size={18}/>{pendingOnly ? t('Back to list','一覧に戻る') : t('All pending','未確認をまとめて表示')} · {total - completed}
                </button>
                <button disabled={!completed} className="min-h-11 text-xs disabled:opacity-40 flex items-center gap-1" onClick={() => {
                    if (confirm(t('Clear liver preparation checks only?', '肝移植の準備チェックだけを消去しますか？'))) { setDone({}); setPendingOnly(false); }
                }}><RotateCcw size={14}/>{t('Reset prep','準備をリセット')}</button>
            </div>
            {(!session.valid || !isManualWeight) && <p className={note}>{!session.valid
                ? t('Reference available. Until age and weight are entered, checks are temporary and lost on reload.', '資料は参照できます。年齢・体重の入力前は再読み込みでチェックが消えます。')
                : t('Estimated weight. Confirm measured weight before using weight bands.', '推定体重です。体重別の表は実測値を確認してから参照してください。')}</p>}
            {!pendingOnly && group.id === 'room' && <RoomMap/>}
            {(pendingOnly ? liverGroups : [group]).map(g => {
                const rows = g.items.filter(([id]) => !pendingOnly || !done[id]);
                if (!rows.length) return null;
                return <div className={panel} key={g.id}>
                    <h3 className="bg-surface-2 px-3 py-2 font-bold text-sm">{t(...g.title)}</h3>
                    <div className="divide-y divide-line">{rows.map(([id,en,ja,sub,subJa]) =>
                        <label key={id} className="flex gap-3 p-3 cursor-pointer items-start">
                            <input type="checkbox" className="mt-1 w-5 h-5 shrink-0 accent-teal-700" checked={done[id] === true}
                                onChange={() => setDone(prev => ({...prev, [id]: !prev[id]}))}/>
                            <span><b className="text-sm">{t(en,ja)}</b><span className="block text-sm text-fg-soft">{t(sub,subJa)}</span></span>
                        </label>)}</div>
                </div>;
            })}
            {pendingOnly && completed === total && <p role="status">{t('No unchecked preparation items.', '未確認の準備項目はありません。')}</p>}
            {!pendingOnly && <>
                <h3 className="text-sm font-bold flex items-center gap-2"><BookOpen size={16}/>{t('NCH reference · verify current protocol','NCH手順書抜粋・現行版と照合')}</h3>
                {details.map(section => <Reference key={section.heading} section={section}/>)}
                {group.id === 'call' && <details className={panel}><summary className="cursor-pointer p-3 text-sm font-bold">{t('Pre-op review · slides 4–6','術前評価・講義4〜6')}</summary><p className="px-3 pb-3 text-sm">{t('Acute or chronic disease, pulmonary hypertension, hepatopulmonary syndrome, ventricular function, volume, prior transfusions and antibodies, coagulation, renal function, electrolytes and glucose. For metabolic disease check the patient-specific genetics plan.', '急性か慢性か、肺高血圧、肝肺症候群、心機能、容量、輸血歴・抗体、凝固、腎機能、電解質と血糖。代謝疾患では遺伝科の個別指示を確認。')}</p></details>}
                <button className="flex items-center justify-between w-full rounded-xl bg-teal-700 text-white p-3 text-sm font-bold" onClick={() => change(liverGroups[groupIndex+1]?.id || 'induce')}>
                    {t('Next','次')} · {groupIndex === 5 ? t('Induction','導入') : t(...liverGroups[groupIndex+1].title)}<ChevronRight size={16}/>
                </button>
            </>}
        </>}
        <button className="w-full flex items-center gap-2 border border-line rounded-xl p-3 text-sm font-bold" onClick={onLearn}><Activity size={16}/> {t('ROTEM · learn the traces','ROTEM・波形の読み方')}<ChevronRight size={16} className="ml-auto"/></button>
        <p className="text-xs leading-relaxed text-fg-soft">{t('NCH Pediatric Liver Transplant Protocol (May 4, 2021). Room layout and marked notes from Liver Transplant Basics. Check current institutional guidance. For a different patient use Profiles → New case.', 'NCH小児肝移植手順書（2021年5月4日）。配置例と講義番号のある箇所は Liver Transplant Basics による補足です。現行の院内手順を確認し、患者変更時はプロフィールから新規症例を開始してください。')}</p>
    </section>;
}
