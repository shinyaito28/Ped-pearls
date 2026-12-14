// NCH liver protocol (May 2021) takes precedence for the same indication and route.
// Its syringe list gives no induction boluses. Use matching Drugs references only
// for those missing doses. Never substitute arrest, infusion or IM dosing.
import { drugList } from './drugs';

function pearls(name) {
    const drug = drugList.find(d => d.name === name);
    const match = drug?.dose.match(/^(\d+(?:\.\d+)?)-(\d+(?:\.\d+)?) (mg|mcg)\/kg$/);
    if (!match) throw new Error('Review IV reference: ' + name);
    return { range: match.slice(1,3), unit: match[3], max: drug.max, source: 'pearls', drugName:drug.name };
}

export const induction = [
    { id:'prop', name:['Propofol','プロポフォール'], ...pearls('Propofol (Induction)'),
      note:['Confirm the induction agent with the attending per the liver protocol.', '肝移植手順書に沿って、導入薬の選択を担当指導医と確認してください。'] },
    { id:'lido', name:['Lidocaine','リドカイン'], unit:'mg',
      note:['Confirm the indication and IV order. No induction dose in the protocol.', '目的と静注指示を確認。手順書に導入量の記載はありません。'] },
    { id:'roc', name:['Rocuronium','ロクロニウム'], ...pearls('Rocuronium (IV)'),
      note:['IV intubation reference. Confirm the RSI plan separately.', '挿管時の一般静注量です。迅速導入（RSI）の計画は別途確認してください。'] },
    { id:'cis', name:['Cisatracurium','シスアトラクリウム'], unit:'mg',
      note:['The liver protocol lists this as an alternative to rocuronium. No matching induction dose in Drugs.', '肝移植手順書ではロクロニウムとの選択薬です。Drugsに対応する導入量の記載はありません。'],
      minMonths:1, ageNote:['Under 1 month · verify the formulation, preservatives and individual order before calculation.', '生後1か月未満は製剤・保存剤と個別指示の確認が必要なため、計算を保留します。'] },
    { id:'fent', name:['Fentanyl','フェンタニル'], ...pearls('Fentanyl (IV/Intranasal)'),
      note:['IV increment only. Check cumulative dose.', '静注の追加1回分。累積量を確認してください。'] },
    { id:'succ', name:['Succinylcholine','スキサメトニウム'], ...pearls('Succinylcholine (IV)'),
      note:['Emergency airway only. Check hyperkalemia risk.', '緊急気道確保時に限定。高カリウム血症のリスクを確認してください。'] },
];

// NCH Pediatric Liver Transplant Protocol, 5/4/21, syringe list.
// These are preparation references, not a regimen or a set of drugs to give together.
export const rescue = [
    { id:'epi', name:['Epinephrine','エピネフリン'], unit:'mcg', range:['1','10'],
      note:['Preparation range only. Portal release has a separate starting dose in Reperfusion.', '準備用の範囲です。門脈解除時の開始量は「再灌流」で別に確認してください。'] },
    { id:'ca', name:['Calcium chloride','塩化カルシウム'], unit:'mg', range:['10','20'],
      note:['Prepare five syringes. Calculations are for one dose.', '準備は5本です。計算は1回分です。'] },
    { id:'phenyl', name:['Phenylephrine','フェニレフリン'], unit:'mcg', range:['1','10'] },
    { id:'vaso', name:['Vasopressin','バソプレシン'], unit:'units', range:['0.005','0.5'],
      note:['Verify indication and single dose. Protocol specifies units/kg without frequency. Check units vs milliunits.', '原文は単位/kgで投与頻度の記載なし。1回の指示と単位を確認してください。ミリ単位とは異なります。'] },
    { id:'bicarb', name:['NaHCO₃','炭酸水素ナトリウム'], unit:'mEq', range:['0.5','1'] },
    { id:'albumin', name:['Albumin','アルブミン'], unit:'mL', range:['10','20'],
      note:['Preparation volume only. Reassess with ascites.', '準備量の目安です。腹水量に応じて再評価してください。'] },
];

export function strengths(id, kg) {
    // Nothing is preselected. Source: transplant protocol and Pearls standard cart.
    if (id === 'epi') return ['1','10','100'];
    if (id === 'ca' && kg !== 10) return [kg < 10 ? '10' : '100'];
    if (id === 'prop') return ['10'];
    if (id === 'fent' && kg < 25) return ['10'];
    return [];
}
