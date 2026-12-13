import React from 'react';
import { afterEach, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import App from '../src/App';
import { PatientProvider } from '../src/context/PatientContext';
import { LanguageProvider } from '../src/context/LanguageContext';
import Cesarean from '../src/components/specialty/EmergencyCesareanCard';
import { entry as cesarean } from '../src/data/specialty/flowcharts/emergency_cesarean';
import Osa from '../src/components/specialty/OsaPatFlowsheetCard';
import { entry as osa } from '../src/data/specialty/flowcharts/osa_pat_flowsheet';
import IMRI from '../src/components/specialty/ImriChecklistCard';
import { entry as imri } from '../src/data/specialty/flowcharts/imri_checklist';
import { infusionPresets, calcInfusionMlPerHr, calcDoseFromMlPerHr } from '../src/data/infusion_presets';
import { formatRate } from '../src/utils/calc';
import { drugList } from '../src/data/drugs';
import { emergencyGroups } from '../src/data/emergency_data';

const change = (input, value) => fireEvent.change(input, {target:{value: String(value)}});
const label = text => screen.getByLabelText(text);
const click = text => fireEvent.click(screen.getByText(text));
const btn = text => fireEvent.click(label(text));
const age = v => change(label('age value'), v);
const kg = v => change(label('weight in kg'), v);
const open = (lang = 'en') => {
    localStorage.setItem('ped_pearls_lang', lang);
    return render(<App />);
};
afterEach(() => {
    cleanup();
    sessionStorage.clear();
    localStorage.clear();
    vi.useRealTimers();
    vi.restoreAllMocks();
});

it.each(['en', 'ja'])('isolates maternal weight (%s)', lang => {
    localStorage.setItem('ped_pearls_lang', lang);
    render(<LanguageProvider><PatientProvider><Cesarean entry={cesarean}/></PatientProvider></LanguageProvider>);
    click(lang === 'en' ? cesarean.title : cesarean.titleJa);
    expect(screen.queryByText('14–19 mg')).toBeNull();
    const maternal = screen.getByRole('spinbutton');
    change(maternal, 60);
    expect(screen.getByText('90–120 mg')).toBeVisible();
    change(maternal, '');
    expect(screen.queryByText('90–120 mg')).toBeNull();
});

it('restores age zero, manual height and weight together', () => {
    open(); btn('age unit days'); age(0); kg(3); change(label('height in cm'), 49);
    btn('profiles'); click('Save Current'); btn('profiles');
    btn('age unit months'); age(60); kg(20); change(label('height in cm'),110);
    btn('profiles'); click(/3kg \/ 0days/);
    expect(label('age value')).toHaveValue(0);
    expect(label('height in cm')).toHaveValue(49);
    expect(label('weight in kg')).toHaveValue(3);
    expect(screen.getByText(/Term neonate/)).toBeVisible();
});
it('keeps auto profiles estimated and refuses zero weight', () => {
    open(); btn('profiles'); click('Save Current'); btn('profiles'); kg(0);
    btn('profiles'); expect(screen.getByText('Save Current')).toBeDisabled();
    click(/9.6kg \/ 1years/); age(12);
    expect(label('weight in kg')).toHaveValue(39.9);
    btn('collapse patient bar');
    expect(screen.getByLabelText(/39.9 kg estimated/)).toBeVisible();
});
it('holds weight for legacy profiles without weight provenance', () => {
    localStorage.setItem('ped_pearls_profiles', JSON.stringify([{id:1,name:'legacy',data:{age:0,ageUnit:'days',gender:'female',weight:3}}]));
    open(); kg(30); btn('profiles'); click('legacy');
    expect(label('weight in kg')).toHaveValue(null);
    expect(label('age value')).toHaveValue(0);
});
it('does not read a legacy unbound OR log', () => {
    localStorage.setItem('ped_pearls_or_tracker', JSON.stringify({entries:[{type:'ebl',amount:350}]}));
    open(); expect(screen.getByText(/Session is empty/)).toBeInTheDocument();
});
it('removes only legacy records on explicit confirmation', () => {
    localStorage.setItem('ped_pearls_or_tracker', 'old');
    localStorage.setItem('pp_imri_checklist_v1', 'old');
    const confirm = vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true);
    open(); btn('profiles'); click('Save Current');
    click(/Delete old version/);
    expect(localStorage.getItem('ped_pearls_or_tracker')).toBe('old');
    click(/Delete old version/);
    expect(confirm).toHaveBeenCalledTimes(2);
    expect(localStorage.getItem('ped_pearls_or_tracker')).toBeNull();
    expect(localStorage.getItem('pp_imri_checklist_v1')).toBeNull();
    expect(JSON.parse(localStorage.getItem('ped_pearls_profiles'))).toHaveLength(1);
});
it('holds calculations for a blank case and binds edited Hb even before an OR entry', () => {
    open(); btn('profiles'); click('New case');
    expect(document.querySelector('main')).not.toHaveTextContent(/NaN|Infinity|ABL/);
    age(5); kg(20);
    change(screen.getAllByLabelText('Start Hb')[0], 10);
    kg(15); expect(screen.getByText('Same case')).toBeVisible();
    click('New case'); age(5); kg(20);
    expect(screen.getByText('ABL 600 mL')).toBeVisible();
});
it('requires deliberate resumption and restores the same age, weight and both Hb inputs', () => {
    const tab = open(); age(5); kg(20);
    change(screen.getAllByLabelText('Start Hb')[0], 11);
    change(screen.getByPlaceholderText('mL'), 350); click('Add');
    tab.unmount(); render(<App />);
    expect(screen.queryByText(/EBL vs ABL/)).toBeNull();
    click('Resume case');
    expect(label('weight in kg')).toHaveValue(20);
    expect(label('age value')).toHaveValue(5);
    expect(screen.getAllByLabelText('Start Hb').every(el => el.value === '11')).toBe(true);
    expect(screen.getByText('ABL 474 mL')).toBeVisible();
    kg(10);
    expect(screen.queryByText(/EBL vs ABL/)).toBeNull();
    click('Same case'); expect(screen.getByText(/EBL at or above/)).toBeVisible();
    cleanup(); render(<App />); click('New case'); age(5); kg(20);
    expect(screen.getByText(/Session is empty/)).toBeVisible();
});
it('resets a completed iMRI checklist on new case', () => {
    const view = <PatientProvider><IMRI entry={imri} /></PatientProvider>;
    render(view); click(imri.title);
    expect(screen.queryByText(/List complete/)).toBeNull();
    screen.getAllByRole('checkbox').forEach(box => fireEvent.click(box));
    expect(screen.getByText(/List complete/)).toBeVisible();
    cleanup(); render(view); click('New case'); click(imri.title);
    expect(screen.queryAllByRole('checkbox',{checked:true})).toHaveLength(0);
});
it('shares Hb across both inputs, tabs and alerts, including invalid and missing values', () => {
    open(); age(5); kg(20); change(screen.getAllByLabelText('Start Hb')[0], 10);
    expect(screen.getByText('333 mL')).toBeVisible();
    expect(screen.getByText('ABL 333 mL')).toBeVisible();
    btn('Workflow'); btn('Fluids');
    expect(screen.getByText('ABL 333 mL')).toBeVisible();
    change(screen.getByPlaceholderText('mL'), 350); click('Add');
    for (const v of [8, 7, 0, -1, '']) {
        change(screen.getAllByLabelText('Start Hb')[1],v);
        expect(screen.queryByText(/EBL at or above/)).toBeNull();
        expect(label('copy summary')).toBeDisabled();
        expect(screen.getByText(/ABL alert paused/)).toBeVisible();
    }
});
it('retains precision in the 810 rate and inverse calculation scenarios', () => {
    for (const w of [0.5,1,2,3,5,10,20,40,60]) for (const p of infusionPresets) {
        for (const dose of [p.defaultDose, ...p.doseRange]) {
            const args = [w,p.concentration,p.unit,p.concUnit];
            const rate = calcInfusionMlPerHr(dose, ...args);
            expect(Math.abs(Number(formatRate(rate)) / rate - 1)).toBeLessThan(1e-9);
            expect(calcDoseFromMlPerHr(Number(formatRate(rate)), ...args)).toBeCloseTo(dose, 7);
        }
    }
});
it('preserves 0.005 on screen and copy, and clears the previous reverse rate', async () => {
    const writeText = vi.fn().mockResolvedValue();
    const prior = Object.getOwnPropertyDescriptor(navigator,'clipboard');
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText}});
    try {
        open(); kg(0.5); btn('Drugs'); click('Infusion calculator');
        const select = screen.getByRole('combobox');
        change(select, infusionPresets.findIndex(p => p.drug === 'Furosemide'));
        change(document.querySelector('main input[type=number]'), 0.1);
        expect(screen.getByText('Pump rate').parentElement).toHaveTextContent('0.005 mL/hr');
        btn('copy'); await act(async () => {});
        expect(writeText).toHaveBeenCalledWith(expect.stringContaining('0.005 mL/hr'));
        click('mL/hr → Dose'); const rate = document.querySelector('main input[type=number]');
        change(rate,3); change(select,2);
        expect(rate).toHaveValue(null); expect(label('copy')).toBeDisabled();
    } finally {
        if (prior) Object.defineProperty(navigator,'clipboard',prior);
        else delete navigator.clipboard;
    }
});
it.each(['',0,1,28,29,30,31])('applies the same ceftriaxone hold in drug list, search and IE at day %s', d => {
    open(); btn('age unit days'); age(d); kg(3); btn('Workflow'); click('IE Ppx');
    change(screen.getByRole('combobox'),'none');
    const row = () => screen.getAllByText('Ceftriaxone')[0].closest('tr');
    expect(row().textContent.includes('150 mg')).toBe(d === 31);
    change(screen.getByRole('combobox'),'severe');
    expect(screen.getAllByText('Ceftriaxone').every(e => !e.closest('tr').textContent.includes('150 mg'))).toBe(true);
    expect(screen.queryByText('Clindamycin')).toBeNull();
    btn('search-mobile'); change(screen.getByPlaceholderText(/Search drugs, sections/),'ceftriaxone');
    const searchRow = screen.getAllByText('Ceftriaxone').find(el => el.closest('button'));
    expect(searchRow.closest('button').textContent.includes('150 mg')).toBe(d === 31);
    fireEvent.click(searchRow);
    expect(screen.getByText('Ceftriaxone').parentElement.parentElement.textContent.includes('150 mg')).toBe(d === 31);
});
it('requires renewed allergy confirmation after a patient change', () => {
    open(); age(5); kg(20); btn('Workflow'); click('IE Ppx');
    change(screen.getByRole('combobox'), 'none');
    kg(15); expect(screen.getByRole('combobox')).toHaveValue('');
    expect(screen.getAllByText('Ceftriaxone').every(el => !el.closest('tr').textContent.includes('750 mg'))).toBe(true);
});
it('withholds emergency and infusion values when an estimated weight loses its age', () => {
    open(); age(''); btn('Crisis'); click('Counter Shock');
    expect(screen.queryByText(/^[\d.]+ J$/)).toBeNull();
    click('MH Protocol'); expect(screen.queryByText(/Quick doses/)).toBeNull();
    btn('Drugs'); click('Infusion calculator'); expect(label('copy')).toBeDisabled();
});
it('enforces separate adenosine caps and guards shocks', () => {
    open(); age(16); kg(70); btn('Crisis');
    expect(screen.getByText(/First 6.0 mg .*Repeat 12 mg/)).toBeVisible();
    click('Counter Shock'); expect(screen.queryByText('280 J')).toBeNull();
    expect(screen.getAllByText('Verify device limit')).toHaveLength(2);
    kg(20); expect(screen.getByText('10–20 J')).toBeVisible();
    kg(0); expect(screen.queryByText(/^[\d.]+ J$/)).toBeNull();
    click('MH Protocol'); expect(screen.queryByText(/Quick doses/)).toBeNull();
});
it.each(['en','ja'])('holds until the exact fasting boundary in %s', lang => {
    vi.useFakeTimers(); vi.setSystemTime(new Date(2026,11,13,9,59,1));
    open(lang); btn('Workflow');
    const input = document.querySelector('input[type=datetime-local]');
    change(input,'2026-12-13T08:00');
    const elapsed = () => screen.queryByText(/Interval elapsed|設定時間が経過/);
    expect(elapsed()).toBeNull();
    act(() => vi.advanceTimersByTime(58000)); expect(elapsed()).toBeNull();
    act(() => vi.advanceTimersByTime(1000)); expect(elapsed()).toBeVisible();
    act(() => vi.advanceTimersByTime(1000)); expect(elapsed()).toBeVisible();
    expect(screen.queryByText(/OK to proceed|進行可能/)).toBeNull();
    change(input,'2026-12-13T12:00'); expect(screen.getByRole('alert')).toBeVisible();
});
it('retains seconds when setting last intake to now', () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date(2026,11,13,9,59,57));
    open(); btn('Workflow'); click('Set to now');
    expect(document.querySelector('input[type=datetime-local]').value).toContain('09:59:57');
    vi.setSystemTime(new Date(2026,11,13,11,59,55));
    act(() => vi.advanceTimersByTime(1000)); expect(screen.queryByText(/Interval elapsed/)).toBeNull();
    act(() => vi.advanceTimersByTime(1000)); expect(screen.getByText(/Interval elapsed/)).toBeVisible();
});
it('requires explicit answers and BMI before OSA classification', () => {
    render(<Osa entry={osa}/>); click(osa.title); click('Less than 12 years');
    expect(screen.queryByText(/Disposition:/)).toBeNull();
    change(screen.getByRole('combobox'),'under99');
    const negatives = screen.getAllByRole('radio',{name:'No'});
    negatives.slice(0,5).forEach(el => fireEvent.click(el));
    expect(screen.queryByText(/Disposition:/)).toBeNull();
    fireEvent.click(negatives[5]); expect(screen.getByText('Disposition: ASC OK')).toBeVisible();
    click('12 years and older'); expect(screen.queryByText(/Disposition:/)).toBeNull();
});
it.each(['malignant hyperthermia','MH','悪性高熱症'])('opens MH directly from %s', q => {
    open(q === '悪性高熱症' ? 'ja' : 'en'); btn('search-mobile');
    change(screen.getByPlaceholderText(/Search drugs, sections|薬剤・セクション/),q);
    click(/Malignant Hyperthermia protocol|悪性高熱症プロトコル/);
    expect(screen.getByRole('heading',{name:/^Malignant Hyperthermia$|^悪性高熱症$/})).toBeVisible();
});
it('reopens the requested view on a repeated search', () => {
    open();
    for (let i = 0; i < 2; i++) {
        btn('search-mobile');
        change(screen.getByPlaceholderText(/Search drugs, sections/),'MH');
        click(/Malignant Hyperthermia protocol/);
        expect(screen.getByRole('heading',{name:'Malignant Hyperthermia'})).toBeVisible();
        click('Counter Shock');
    }
});
it('opens the selected cardiac section instead of the collapsed overview', () => {
    open(); btn('search-mobile');
    change(screen.getByPlaceholderText(/Search drugs, sections/),'heparin');
    click(/Cardiac — Heparin/);
    expect(document.querySelector('#section-heparin button[aria-expanded]')).toHaveAttribute('aria-expanded','true');
});
it('resolves every emergency entry exactly once', () => {
    for (const name of emergencyGroups.flatMap(g => g.drugs)) {
        expect(drugList.filter(d => d.name === name)).toHaveLength(1);
    }
});
