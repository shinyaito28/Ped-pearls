import React from 'react';
import { it, afterEach, expect } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import App from '../src/App';
import { induction, rescue, strengths } from '../src/data/liverBolus';
import { drugList } from '../src/data/drugs';
import { bolusResult, bolusRange, ageHold, patientReady } from '../src/utils/liverBolus';

const [prop, lido, roc, cis, fent, succ] = induction;
const [epi, ca, phenyl, vaso, bicarb, albumin] = rescue;
afterEach(() => { cleanup(); localStorage.clear(); sessionStorage.clear(); });

it.each([
    [prop,'22–55'], [roc,'6.6–13.2'], [fent,'11–22'], [succ,'11–22'],
    [epi,'11–110'], [ca,'110–220'], [phenyl,'11–110'], [vaso,'0.055–5.5'],
    [bicarb,'5.5–11'], [albumin,'110–220']
])('checks reference arithmetic for $0.id', (drug,text) => {
    expect(bolusRange(drug,11).text).toBe(text);
});
it('does not infer induction doses from other indications, infusions or products', () => {
    for (const drug of [lido,cis]) expect(bolusRange(drug,10)).toBeNull();
    expect(bolusResult(albumin,10,'12','1')).toHaveProperty('error');
    expect(bolusResult(lido,10,'0.5')).toEqual({amount:'5'});
    expect(bolusResult(vaso,3.33,'0.005','0.01')).toEqual({amount:'0.01665',volume:'1.665',size:3});
});
it('checks dose caps, ambiguous concentrations and stale estimates', () => {
    expect(bolusRange(succ,100)).toEqual({text:'100–150',capped:true});
    expect(bolusRange(succ,151)).toEqual({overMax:true});
    expect(bolusResult(succ,100,'2','20').error).toBe('max');
    expect(strengths('ca',9.99)).toEqual(['10']);
    expect(strengths('ca',10)).toEqual([]);
    expect(strengths('ca',10.01)).toEqual(['100']);
    expect(strengths('fent',25)).toEqual([]);
    expect(strengths('epi',10)).toEqual(['1','10','100']);
    const p = {age:0,ageUnit:'days',weight:3.2,isManualWeight:true,session:{valid:true}};
    expect(patientReady(p)).toBe(true);
    expect(patientReady({...p,isManualWeight:false,idealWeight:3.2})).toBe(true);
    expect(patientReady({...p,isManualWeight:false,idealWeight:4})).toBe(false);
    for (const fields of [{age:''},{age:-1},{ageUnit:'weeks'},{weight:0},{weight:Infinity},{isManualWeight:false},{session:{changed:true,valid:true}}])
        expect(patientReady({...p,...fields})).toBe(false);
});
it.each([[prop,35,'months',false],[prop,3,'years',false],[fent,23,'months',false],[fent,24,'months',false],
    [cis,30,'days',true],[cis,1,'months',false],[prop,0,'days',false],[fent,0,'days',false]])('checks age $1 $2 for $0.id',(drug,age,ageUnit,expected)=>{
    expect(ageHold(drug,{age,ageUnit})).toBe(expected);
});
it.each([[prop,'Propofol (Induction)'],[fent,'Fentanyl (IV/Intranasal)'],[roc,'Rocuronium (IV)'],[succ,'Succinylcholine (IV)']])('uses Drugs for %s when the liver protocol has no bolus', (drug,key) => {
    const original = drugList.find(d => d.name===key);
    expect(drug.drugName).toBe(key);
    expect(drug.range.join('-')+' '+drug.unit+'/kg').toBe(original.dose);
    expect(drug.max).toBe(original.max);
});
it('keeps NCH transplant preparation ranges separate from the corresponding general and infusion doses',()=>{
    expect(rescue.map(d=>[d.range.join('-'),d.unit])).toEqual([
        ['1-10','mcg'],['10-20','mg'],['1-10','mcg'],['0.005-0.5','units'],['0.5-1','mEq'],['10-20','mL']
    ]);
    expect(rescue.every(d=>!d.drugName)).toBe(true);
});
it.each([[0.2,1],[1,1],[1.000001,3],[3,3],[3.001,5],[5,5],[5.01,10],[10,10],[10.1,20],[20,20]])('sizes at %s mL without rounding', (kg,size) => {
    expect(bolusResult(phenyl,kg,'1','1').size).toBe(size);
});
it('withholds sizes outside the capacity window and for a non-terminating decimal',()=>{
    expect(bolusResult(phenyl,1.999999,'1','10').hold).toBe('small');
    expect(bolusResult(phenyl,20.000001,'1','1').hold).toBe('large');
    expect(bolusResult(lido,1,'1','3')).toEqual({amount:'1',volume:'≈0.333333',hold:'precision'});
    expect(bolusResult(roc,12.5,'0.8','10')).toEqual({amount:'10',volume:'1',size:1});
});
it('rejects malformed concentrations, unsafe unit shifts and nonpositive inputs',()=>{
    for (const bad of ['-1','1e3',' 1','0','1.2.0','1,2','Infinity','1.','0.0000001']) {
        expect(bolusResult(epi,5,'1',bad).error).toBe('invalid');
        expect(bolusResult(epi,5,bad,'10').error).toBe('invalid');
    }
    expect(bolusResult(epi,5,'0.1','10').error).toBe('range');
    expect(bolusResult(fent,10,'1000','10').error).toBe('range');
});

const click = name => fireEvent.click(screen.getByRole('button',{name}));
const change = (label, value) => fireEvent.change(screen.getByLabelText(label),{target:{value}});
const row = name => within(screen.getByRole('article',{name}));
it('isolates age and patient data, retains results across liver views and invalidates stale results',()=>{
    render(<App/>);
    click('Liver'); click('Drugs & labs'); click(/^Syringes/);
    expect(row('Rocuronium').getByText('5.76–11.52 mg')).toBeVisible();
    expect(row('Propofol').getByRole('button')).toBeEnabled();
    expect(row('Propofol').getByText('19.2–48 mg')).toBeVisible();
    expect(row('Fentanyl').getByText('9.6–19.2 mcg')).toBeVisible();
    change('weight in kg','12.5');
    expect(row('Propofol').getByText('25–62.5 mg')).toBeVisible();
    change('age value','4');
    expect(row('Propofol').getByText('25–62.5 mg')).toBeVisible();
    click(/^Rocuronium/); change('Rocuronium mg/kg','0.8'); change('Rocuronium mg/mL','10');
    click('Check & calculate');
    expect(row('Rocuronium').getByRole('status')).toHaveTextContent('1 mL tuberculin');
    change('Rocuronium mg/mL','5');
    expect(row('Rocuronium').queryByRole('status')).toBeNull();
    click('Check & calculate'); click('Intra-op');
    expect(row('Rocuronium').getByRole('status')).toHaveTextContent('2 mL');
    expect(row('Rocuronium').getByRole('status')).toHaveTextContent('3 mL');
    change('weight in kg','13');
    expect(row('Rocuronium').queryByRole('status')).toBeNull();
    expect(row('Rocuronium').getByText('7.8–15.6 mg')).toBeVisible();
    click(/^Rocuronium/);
    expect(screen.getByLabelText('Rocuronium mg/mL')).toHaveValue('');
    change('age value','');
    expect(row('Rocuronium').queryByText('7.8–15.6 mg')).toBeNull();
});
it('matches both Drugs rows at day zero with prematurity selected and permits an entered order',()=>{
    render(<App/>);
    click('age unit days'); change('age value','0'); change('weight in kg','1.2');
    fireEvent.click(screen.getByRole('checkbox',{name:'Preemie'}));
    click('Drugs');
    const reference = name => screen.getByText(name).parentElement.parentElement;
    expect(reference(prop.drugName)).toHaveTextContent('2.4 - 6.0 mg');
    expect(reference(fent.drugName)).toHaveTextContent('1.2 - 2.4 mcg');
    click('Liver'); click('Doses');
    expect(screen.getByText(/No gestational adjustment/)).toBeVisible();
    expect(document.querySelector('main')).not.toHaveTextContent(/DailyMed|below 3 years|under 2 years|US label/);
    expect(document.querySelector('main a[href*="dailymed"]')).toBeNull();
    expect(row('Propofol').getByText('2.4–6 mg')).toBeVisible();
    expect(row('Fentanyl').getByText('1.2–2.4 mcg')).toBeVisible();
    for (const [drug,rate,expected] of [[prop,'2','2.4 mg'],[fent,'1','1.2 mcg']]) {
        const group = row(drug.name[0]);
        fireEvent.click(group.getByRole('button'));
        expect(group.getByText('Drugs → '+drug.drugName)).toBeVisible();
        const input = group.getByLabelText(drug.name[0]+' '+drug.unit+'/kg');
        expect(input).toHaveValue('');
        fireEvent.change(input,{target:{value:rate}});
        fireEvent.click(group.getByRole('button',{name:'Check & calculate'}));
        expect(group.getByRole('status')).toHaveTextContent(expected);
    }
    click('Intra-op');
    expect(row('Fentanyl').getByRole('status')).toHaveTextContent('1.2 mcg');
    change('age value','');
    expect(row('Propofol').queryByRole('status')).toBeNull();
    expect(row('Fentanyl').getByRole('button')).toBeDisabled();
});
it('distinguishes the source and maturity caveat in Japanese without hiding neonatal IV ranges',()=>{
    localStorage.setItem('ped_pearls_lang','ja'); render(<App/>);
    click('age unit days'); change('age value','7'); change('weight in kg','2.5');
    click('Liver'); click('術中の流れ');
    expect(row('プロポフォール').getByText('5–12.5 mg')).toBeVisible();
    expect(row('フェンタニル').getByText('2.5–5 mcg')).toBeVisible();
    expect(row('フェンタニル').getByText('Drugs・一般静注')).toBeVisible();
    expect(row('エピネフリン').getByText('NCH・肝移植')).toBeVisible();
    expect(screen.getByText(/在胎週数による補正はありません/)).toBeVisible();
    expect(document.querySelector('main')).not.toHaveTextContent(/DailyMed|米国添付文書/);
});
it('uses the current estimate for the whole dose calculation and never carries it to another age',()=>{
    render(<App/>); click('Liver'); click('Doses');
    const result = () => row('Rocuronium').queryByRole('status');
    expect(row('Rocuronium').getByText('Estimated')).toBeVisible();
    click(/^Rocuronium/); change('Rocuronium mg/kg','1'); change('Rocuronium mg/mL','10');
    click('Check & calculate');
    expect(result()).toHaveTextContent('Estimated');
    expect(result()).toHaveTextContent('9.6 mg');
    expect(result()).toHaveTextContent('0.96 mL');
    expect(result()).toHaveTextContent('1 mL tuberculin');
    click('Intra-op'); expect(result()).toHaveTextContent('Estimated');
    change('age value','4');
    expect(result()).toBeNull();
    expect(row('Propofol').getByText('32.6–81.5 mg')).toBeVisible();
    click('female');
    expect(screen.getByLabelText('weight in kg')).toHaveValue(15.8);
    expect(row('Propofol').getByText('31.6–79 mg')).toBeVisible();
    change('weight in kg','15');
    expect(row('Propofol').getByText('30–75 mg')).toBeVisible();
    expect(row('Propofol').queryByText('Estimated')).toBeNull();
    fireEvent.click(screen.getByTitle('Reset to CDC 50th percentile'));
    expect(row('Propofol').getByText('31.6–79 mg')).toBeVisible();
    expect(row('Propofol').getByText('Estimated')).toBeVisible();
    change('age value','');
    expect(row('Propofol').getByRole('button')).toBeDisabled();
    expect(row('Propofol').queryByText('31.6–79 mg')).toBeNull();
    expect(sessionStorage.getItem('ped_pearls_case_v1')).toBeNull();
});
it('shows the Japanese estimate beside the formula and never requires re-entry of a matching weight',()=>{
    localStorage.setItem('ped_pearls_lang','ja');
    render(<App/>); click('Liver'); click('薬量計算');
    expect(row('エピネフリン').getByText('9.6–96 mcg')).toBeVisible();
    click(/^エピネフリン/); change('エピネフリン mcg/kg','1'); click('10 mcg/mL'); click('照合して計算');
    expect(row('エピネフリン').getByRole('status')).toHaveTextContent('推定');
    expect(row('エピネフリン').getByRole('status')).toHaveTextContent('0.96 mL');
    change('weight in kg','');
    expect(row('エピネフリン').queryByRole('status')).toBeNull();
    expect(row('エピネフリン').getByRole('button')).toBeDisabled();
});
it('shows original Japanese text, holds ambiguous Ca strength, clears order on tab exit',()=>{
    localStorage.setItem('ped_pearls_lang','ja');
    render(<App/>); change('weight in kg','10');
    click('Liver'); click('薬剤・採血'); click(/^シリンジ/);
    expect(screen.getByText('事前に引いておくシリンジ')).toBeInTheDocument();
    click(/^塩化カルシウム/);
    const caRow = row('塩化カルシウム');
    expect(caRow.getByText('10–20 mg/kg')).toBeVisible();
    expect(caRow.getByText('100–200 mg')).toBeVisible();
    expect(caRow.getByText(/10 kgちょうど/)).toBeVisible();
    change('塩化カルシウム mg/kg','10'); click('照合して計算');
    expect(caRow.getByRole('status')).toHaveTextContent('100 mg');
    expect(caRow.queryByText('シリンジ候補')).toBeNull();
    change('塩化カルシウム mg/mL','100'); click('照合して計算');
    expect(caRow.getByText('1 mL ツベルクリン')).toBeVisible();
    click('Crisis'); click('Liver');
    expect(row('塩化カルシウム').queryByRole('status')).toBeNull();
});
