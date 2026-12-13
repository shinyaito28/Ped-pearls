// Selected dental regimens from the AHA wallet card (2026).
// https://www.heart.org/-/media/files/health-topics/infective%20endocarditis/infective-endocarditis-wallet-card.pdf
export const ieHighRiskConditions = [
    'Prosthetic valve or prosthetic valve repair material',
    'Previous infective endocarditis',
    'Unrepaired cyanotic CHD or repaired CHD with residual shunt or valve regurgitation at or near prosthetic material',
    'Transplant with regurgitation from a structurally abnormal valve'
];
export const ieHighRiskConditionsJa = [
    '人工弁または弁形成に用いた人工材料',
    '感染性心内膜炎の既往',
    '未修復のチアノーゼ性先天性心疾患、または修復後の人工材料部位やその近傍に短絡・弁逆流が残る場合',
    '心移植後、構造異常のある弁に逆流がある場合'
];
export const ieIndicatedProcedures = ['Dental work involving gingiva, periapical tissue or perforation of oral mucosa in high-risk patients.'];
export const ieIndicatedProceduresJa = ['高リスク患者の歯肉・歯根尖周囲の操作や口腔粘膜の穿通を伴う歯科処置。'];
export const ieNotIndicated = ['For non-dental procedures consult the applicable protocol separately.'];
export const ieNotIndicatedJa = ['歯科以外の手技については別途、該当する手順を確認してください。'];

// Give 30-60 min prior to procedure. Doses are given as kg-based formulae plus a hard maximum.
export const ieRegimens = [
    {
        scenario: 'Standard — Oral',
        scenarioJa: '標準 — 経口',
        rows: [
            { drug: 'Amoxicillin', dose: '50 mg/kg', max: '2 g' }
        ]
    },
    {
        scenario: 'Unable to take Oral — IV/IM',
        scenarioJa: '経口不可 — IV/IM',
        rows: [
            { drug: 'Ampicillin', dose: '50 mg/kg', max: '2 g' },
            { drug: 'Cefazolin', cephalosporin: true, dose: '50 mg/kg', max: '1 g (IE max)' },
            { drug: 'Ceftriaxone', cephalosporin: true, dose: '50 mg/kg', max: '1 g (IE max)' }
        ]
    },
    {
        penicillinAllergy: true,
        scenario: 'PCN allergy — Oral',
        scenarioJa: 'ペニシリンアレルギー — 経口',
        rows: [
            { drug: 'Cephalexin', cephalosporin: true, dose: '50 mg/kg', max: '2 g' },
            { drug: 'Azithromycin', dose: '15 mg/kg', max: '500 mg' },
            { drug: 'Clarithromycin', dose: '15 mg/kg', max: '500 mg' }
        ]
    },
    {
        penicillinAllergy: true,
        scenario: 'PCN allergy — IV/IM',
        scenarioJa: 'ペニシリンアレルギー — IV/IM',
        rows: [
            { drug: 'Cefazolin', cephalosporin: true, dose: '50 mg/kg', max: '1 g' },
            { drug: 'Ceftriaxone', cephalosporin: true, dose: '50 mg/kg', max: '1 g' }
        ]
    }
];
