import React from 'react';
import { FolderOpen, Trash2, Save } from 'lucide-react';
import { usePatient } from '../context/PatientContext';
import { useLanguage } from '../context/LanguageContext';

const legacyKeys = [
    'ped_pearls_or_tracker', 'ped_pearls_cardiac_setup_state', 'ped_pearls_cardiac_timeline_state',
    'ped_pearls_cardiac_travel_state', 'pp_imri_checklist_v1',
];

const ProfileModal = ({ onClose }) => {
    const { savedProfiles, loadProfile, deleteProfile, saveProfile, canSave, validProfile, profileError, session } = usePatient();
    const { t } = useLanguage();

    const [legacy, setLegacy] = React.useState(() => {
        try { return legacyKeys.some(key => localStorage.getItem(key) !== null); }
        catch { return false; }
    });
    const [clearError, setClearError] = React.useState(false);
    const clearLegacy = () => {
        if (!confirm(t('Permanently delete earlier versions’ OR log and checklists on this device?', 'この端末の旧版の術中記録とチェックを完全に削除しますか？'))) return;
        try {
            legacyKeys.forEach(key => localStorage.removeItem(key));
            setLegacy(false);
            setClearError(false);
        } catch { setClearError(true); }
    };

    const handleLoad = (p) => {
        if (session.hasRecords && !confirm(t('Clear this case’s log and checks and load the profile?', '現在の術中記録とチェックを消去し、保存した患者を開きますか？'))) return;
        loadProfile(p);
        onClose();
    };

    const startNew = () => {
        if (!session.hasRecords || confirm(t('Clear the current log and checklists?', '現在の術中記録とチェックを消去しますか？'))) session.switchCase(null);
    };

    return (
        <div onClick={e => e.stopPropagation()} className="max-h-[75vh] overflow-auto absolute top-14 right-4 z-50 bg-white shadow-xl border border-slate-200 rounded-lg p-4 w-64">
            <button className="w-full p-2 mb-3 rounded-lg text-white bg-teal-700 font-bold" onClick={startNew}>{t('New case', '新規症例')}</button>
            <p className="text-xs mb-3 text-slate-600">{t('Profiles stay on this device until deleted. Opening a profile starts a new case. Re-enter weight for older profiles.', 'プロフィールは削除するまで端末に残ります。読み込みで新規症例を開始します。旧版の体重は再入力してください。')}</p>
            {legacy && <button className="mb-3 text-xs text-red-700 underline" onClick={clearLegacy}>
                {t('Delete old version’s OR log and checklists', '旧版の術中記録とチェックを削除')}
            </button>}
            {clearError && <p role="alert">{t('Could not clear earlier records.', '旧版の記録を削除できませんでした。')}</p>}
            {profileError && <p role="alert">{t('Could not update saved profiles.', '保存データを更新できませんでした。')}</p>}
            <h4 className="font-bold text-slate-700 mb-2 text-sm flex items-center gap-2">
                <FolderOpen size={16} /> {t('Saved Profiles', '保存済みプロファイル')}
            </h4>
            {savedProfiles.length === 0 && <div className="text-xs text-slate-400 italic">{t('No saved profiles.', '保存済みプロファイルなし。')}</div>}
            <ul className="space-y-2 max-h-48 overflow-y-auto">
                {savedProfiles.map(p => (
                    <li key={p.id} className="flex justify-between items-center bg-slate-50 p-2 rounded hover:bg-slate-100">
                        <button disabled={!validProfile(p.data)} onClick={() => handleLoad(p)} className="text-xs text-left font-bold text-slate-700 flex-1">
                            {p.name} {!validProfile(p.data) ? t('Invalid', '入力不備') : p.data.isManualWeight === false ? t('Estimated', '推定') : ''}
                        </button>
                        <button aria-label={t('Delete profile', 'プロフィール削除')} onClick={() => deleteProfile(p.id)} className="text-slate-400 hover:text-red-500">
                            <Trash2 size={14} />
                        </button>
                    </li>
                ))}
            </ul>
            <button onClick={() => { saveProfile(); }} disabled={!canSave} className="disabled:opacity-40 mt-3 w-full bg-teal-600 text-white text-xs font-bold py-2 rounded flex items-center justify-center gap-2 hover:bg-teal-700">
                <Save size={14} /> {t('Save Current', '現在を保存')}
            </button>
        </div>
    );
};

export default ProfileModal;
