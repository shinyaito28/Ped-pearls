import React, { createContext, useContext, useEffect, useState } from 'react';
import { liverTaskIds } from '../data/liver';
import { useLanguage } from './LanguageContext';

const CaseContext = createContext(null);
const key = 'ped_pearls_case_v1';
const fresh = () => ({ tracker: { entries: [], startedAt: null } });
const identity = p => JSON.stringify(p);

function readSession() {
    try {
        const snapshot = JSON.parse(sessionStorage.getItem(key));
        const p = snapshot?.patient;
        if (!['male', 'female'].includes(p?.gender) || !Number.isFinite(p?.age) || p.age < 0 || !['days','months','years'].includes(p.ageUnit)
            || !Number.isFinite(p.weight) || p.weight <= 0 || typeof p.isManualWeight !== 'boolean') return null;
        const entries = snapshot.records?.tracker?.entries;
        if (!Array.isArray(entries) || !entries.every(e => Number.isFinite(e?.amount) && e.amount > 0 && Number.isFinite(Date.parse(e.time)))) return null;
        const { imri, startHb, minHb, liverPrep } = snapshot.records;
        if (liverPrep !== undefined && (!liverPrep || typeof liverPrep !== 'object' || Array.isArray(liverPrep)
            || !Object.entries(liverPrep).every(([id, checked]) => liverTaskIds.has(id) && typeof checked === 'boolean'))) return null;
        if (imri !== undefined && (!Array.isArray(imri) || !imri.every(v => typeof v === 'boolean'))) return null;
        if (![startHb, minHb].every(v => v === undefined || typeof v === 'string' || Number.isFinite(v))) return null;
        return snapshot;
    } catch { return null; }
}

// Each card uses the same tab-scoped snapshot. Standalone cards use ephemeral state.
export function useCaseField(field, initial) {
    const ctx = useContext(CaseContext);
    const fallback = useState(initial);
    if (!ctx) return fallback;
    const [records, setRecords] = ctx;
    const set = update => setRecords(previous => ({
        ...previous,
        [field]: typeof update === 'function' ? update(previous[field] ?? initial) : update,
    }));
    return [records[field] ?? initial, set];
}

export function useCaseSession(patient, restore) {
    const [pending, setPending] = useState(readSession);
    const [records, setRecords] = useState(fresh);
    const [anchor, setAnchor] = useState(null);
    const [revision, setRevision] = useState(0);
    const [failed, setFailed] = useState(false);
    const hasRecords = records.tracker.entries.length > 0 || records.startHb !== undefined || records.minHb !== undefined ||
        ['imri', 'setup', 'travel', 'timeline', 'liverPrep'].some(k => Object.values(records[k] || {}).some(Boolean));
    const changed = hasRecords && anchor !== null && anchor !== identity(patient);
    const valid = Number.isFinite(patient.age) && patient.age >= 0 && Number.isFinite(patient.weight) && patient.weight > 0;

    useEffect(() => {
        if (pending || changed) return;
        setAnchor(hasRecords ? identity(patient) : null);
        try {
            if (hasRecords && valid) sessionStorage.setItem(key, JSON.stringify({ patient, records }));
            else sessionStorage.removeItem(key);
            setFailed(false);
        } catch { setFailed(true); }
    }, [patient, records, pending, changed, hasRecords, valid]);

    const switchCase = (next, data = fresh()) => {
        setRecords(data);
        setAnchor(null);
        setPending(null);
        setRevision(n => n + 1);
        restore(next);
    };
    return { pending, records, setRecords, failed, revision, valid, changed, hasRecords,
        switchCase, resume: () => switchCase(pending.patient, pending.records),
        acceptEdit: () => setAnchor(identity(patient)) };
}

// Reset transient forms even for two cases with identical age and weight.
export function CaseBoundary({ session, children }) {
    const { pending, failed, records, setRecords, revision } = session;
    const { t } = useLanguage();
    if (pending) {
        const p = pending.patient;
        return <main className="mx-auto max-w-lg p-5 text-fg space-y-4">
            <h1 className="text-xl font-bold">{t('Resume this case?', '前の症例を再開しますか？')}</h1>
            <p>{p.age} {t(p.ageUnit, {days:'日',months:'か月',years:'歳'}[p.ageUnit])} · {p.weight} kg
                {!p.isManualWeight && t(' (estimated)', '（推定）')} · {pending.records.tracker.entries.length} {t('OR entries', '件の術中記録')}</p>
            {Object.values(pending.records.liverPrep || {}).some(Boolean) && <p>{t('Liver preparation checks saved', '肝移植の準備チェックあり')}</p>}
            <p className="text-sm">{t('A new case clears this tab’s previous Hb values, log and checklists.', '新規症例を開始すると、このタブの前のHb、術中記録とチェックを消去します。')}</p>
            <button className="p-3 rounded-xl bg-teal-700 text-white" onClick={session.resume}>{t('Resume case', '症例を再開')}</button>
            <button className="ml-2 p-3 border rounded-xl" onClick={() => session.switchCase(null)}>{t('New case', '新規症例')}</button>
        </main>;
    }
    return <CaseContext.Provider key={revision} value={[records, setRecords]}>
        {failed && <p role="alert">{t('Tab storage unavailable. Records may not survive reload.', '保存できません。再読み込みで記録が消える場合があります。')}</p>}
        {children}
    </CaseContext.Provider>;
}
