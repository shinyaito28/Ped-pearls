import React from 'react';
import { electricalShockProtocols } from '../data/electrical_shock';
import { calculationWeight } from '../utils/eligibility';
import { usePatient } from '../context/PatientContext';
import { useLanguage } from '../context/LanguageContext';

export default function ElectricalShockCard() {
    const w = calculationWeight(usePatient());
    const { t } = useLanguage();
    const valid = Number.isFinite(w) && w > 0;
    return <section className="p-4 bg-surface border border-line rounded-xl space-y-3">
        <h3 className="font-bold">{t('Electrical Counter-Shock (Pediatric)', '電気的カウンターショック（小児）')}</h3>
        <p className="text-xs">{t('Check device settings and local adult energy limits. Results above the reference threshold are withheld.', '使用機器の設定と施設の成人上限を確認してください。参考値を超える場合は計算結果を保留します。')}</p>
        {!valid && <p role="alert">{t('Enter a positive weight.', '体重を入力してください。')}</p>}
        {electricalShockProtocols.map(p => <div key={p.id} className="p-3 bg-amber-50 border border-amber-200 text-amber-900 rounded-lg">
            <h4 className="font-bold">{t(p.title, p.titleJa)}</h4>
            <p className="text-xs">{t(p.description, p.descriptionJa)}</p>
            {[p.first, p.next].map((factors, i) => {
                const values = factors.map(f => w * f);
                const review = values.some(v => v > p.reviewAbove);
                return <div className="py-2 flex justify-between items-center gap-2" key={i}>
                    <span className="text-sm">{i === 0 ? t('First shock', '初回') : t('Second if needed', '必要時の2回目')}
                        <small className="block">{factors.join('–')} J/kg</small></span>
                    {valid && <strong className="text-right">{review
                        ? t('Verify device limit', '機器の上限を確認')
                        : values.map(n => String(Number(n.toPrecision(10)))).join('–') + ' J'}</strong>}
                </div>;
            })}
            <a href={p.url} target="_blank" rel="noreferrer" className="text-xs underline">AHA/AAP 2025 · {t('Full algorithm', '手順の全文')}</a>
        </div>)}
    </section>;
}
