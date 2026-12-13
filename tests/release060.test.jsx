import React from 'react';
import { afterEach, it, expect, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import App from '../src/App';
import { liverGroups, liverPhases, liverTaskIds } from '../src/data/liver';
import { entries } from '../src/data/specialty/transplant';
import { emergencyGroups } from '../src/data/emergency_data';

const start = (lang='en') => {
    localStorage.setItem('ped_pearls_lang',lang);
    return render(<App/>);
};
const click = name => fireEvent.click(screen.getByRole('button',{name}));
const text = str => fireEvent.click(screen.getByText(str));
const change = (el,value) => fireEvent.change(el,{target:{value}});
const search = q => {
    fireEvent.click(screen.getByLabelText('search-mobile'));
    change(screen.getByPlaceholderText(/Search drugs, sections|薬剤・セクション/), q);
};
const checked = name => screen.getByRole('checkbox',{name});
afterEach(() => { cleanup(); localStorage.clear(); sessionStorage.clear(); vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

it.each(['Liver','Crisis'])('keeps phone controls stationary during %s use', tab => {
    vi.useFakeTimers(); vi.stubGlobal('innerWidth',320);
    start(); click(tab);
    expect(screen.queryByLabelText('weight in kg')).toBeNull();
    click(/Expand patient inputs/);
    act(() => vi.advanceTimersByTime(6000));
    expect(screen.getByLabelText('weight in kg')).toBeVisible();
    change(screen.getByLabelText('weight in kg'),'');
    click(tab==='Liver' ? 'Crisis' : 'Liver');
    expect(screen.getByLabelText('weight in kg')).toBeVisible();
});
it('respects a pinned patient bar on a phone', () => {
    vi.stubGlobal('innerWidth',320);
    localStorage.setItem('ped_pearls_bar_pref','always-open');
    start(); click('Crisis'); expect(screen.getByLabelText('weight in kg')).toBeVisible();
});
it('uses the NCH section order and unique preparation codes', () => {
    expect(liverTaskIds.size).toBe(26);
    expect(liverGroups.flatMap(g=>g.items)).toHaveLength(liverTaskIds.size);
    expect(entries.find(e=>e.id==='transplant_liver_phases').sections).toHaveLength(liverPhases.length);
    expect(new Set([...liverPhases.map(p=>p[0]),...liverGroups.map(g=>g.id)]).size).toBe(13);
});
it('keeps room setup and guide discrepancies visible in both languages', () => {
    start(); click('Liver'); click(/^OR setup/);
    expect(screen.getByText(/Slide 9 shows 12 pumps/)).toBeVisible();
    expect(screen.getByText(/Rapid infuser/)).toBeVisible();
    click('日本語'); expect(screen.getByText(/通常4＋シリンジ4/)).toBeVisible();
    click('術中の流れ'); click(/5 · 無肝期/);
    expect(screen.getByText(/手順書は約30分、講義14は45〜60分/)).toBeVisible();
    expect(screen.getAllByText(/再灌流15分前/).length).toBeGreaterThan(0);
    expect(document.querySelector('main').textContent).not.toContain('BE >-5');
});
it('restores preparation with the same patient and drops checks even for an identical new case', () => {
    const first = start(); click('Liver'); fireEvent.click(checked(/Blood Bank/));
    click('Drugs & labs'); click(/^Labs/); fireEvent.click(checked(/Purple/));
    click('Crisis'); click('Liver'); expect(checked(/Purple/)).toBeChecked();
    first.unmount(); render(<App/>); expect(screen.getByText('Liver preparation checks saved')).toBeVisible();
    click('Resume case'); expect(checked(/Purple/)).toBeChecked();
    click(/All pending/); expect(screen.queryByText(/Blood Bank ·/)).toBeNull();
    expect(screen.queryByText(/Purple ×/)).toBeNull();
    change(screen.getByLabelText('weight in kg'),15);
    expect(screen.getByText('Patient details changed')).toBeVisible();
    click('New case'); click('Liver'); expect(checked(/Blood Bank/)).not.toBeChecked();
    expect(sessionStorage.getItem('ped_pearls_case_v1')).toBeNull();
});
it('never treats corrupt preparation data as checked', () => {
    const first=start(); click('Liver'); fireEvent.click(checked(/Blood Bank/));
    first.unmount(); const key = 'ped_pearls_case_v1';
    const stored = JSON.parse(sessionStorage.getItem(key));
    stored.records.liverPrep.bank='false';
    sessionStorage.setItem(key, JSON.stringify(stored)); render(<App/>);
    expect(screen.queryByText('Resume case')).toBeNull();
    click('Liver'); expect(checked(/Blood Bank/)).not.toBeChecked();
});
it('reset is scoped to liver prep and leaves OR entries intact', () => {
    start(); change(screen.getByPlaceholderText('mL'),'123'); click('Add');
    click('Liver'); fireEvent.click(checked(/Blood Bank/));
    vi.spyOn(window,'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true);
    click('Reset prep'); expect(checked(/Blood Bank/)).toBeChecked();
    click('Reset prep'); expect(checked(/Blood Bank/)).not.toBeChecked();
    click('Fluids'); expect(screen.getByText('123 mL')).toBeVisible();
});
it.each([['index call','Liver transplant · Index call','Blood Bank · 25391'], ['再灌流','肝移植・再灌流','新肝期 / 再灌流'],['採血管','肝移植・採血管','紫 10本']])('navigates directly for %s', (q,result,destination) => {
    start(q==='index call'?'en':'ja'); search(q); text(result); expect(screen.getByText(destination)).toBeVisible();
});
it('opens every operative phase in order and explains the next transition', () => {
    start(); click('Liver'); click('Intra-op');
    const sections = entries.find(e=>e.id==='transplant_liver_phases').sections;
    sections.forEach((s,i)=>{
        expect(screen.getByRole('heading',{name:s.heading})).toBeVisible();
        if (i+1<sections.length) click(/^Next ·/);
    });
});
it('keeps the ROTEM lesson separate from patient data and returns to the same liver phase', () => {
    start(); click('Liver'); click('Intra-op'); click(/6 · Reperfusion/);
    click('ROTEM · learn the traces');
    expect(screen.getByText(/Cardiac bypass thresholds do not apply/)).toBeVisible();
    for (const id of ['A10','MCF','Lysis','CT']) {
        click(id); expect(screen.getByRole('img',{name:id+' schematic'})).toBeVisible();
        expect(document.querySelector('main').textContent).not.toMatch(/PCC|mL\/kg|U\/kg|Kcentra/);
    }
    click(/← Liver transplant/); expect(screen.getByRole('heading',{name:'Neohepatic / Reperfusion'})).toBeVisible();
    expect(sessionStorage.getItem('ped_pearls_case_v1')).toBeNull();
});
it('search opens the trace lesson with no age or weight', () => {
    start(); click('profiles'); click('New case'); search('rotem'); text('ROTEM · Trace lesson');
    expect(screen.getByRole('region',{name:'ROTEM trace lesson'})).toBeVisible();
});
it('filters emergency groups without changing calculated amounts', () => {
    start(); click('Crisis');
    const names=['Arrest','Rhythm / CO','Anaphylaxis','Seizure','Reversal','LAST','High K / pH'];
    const amount = () => screen.getByText('Epinephrine (Cardiac Arrest)').parentElement.parentElement.textContent;
    const before = amount();
    emergencyGroups.forEach((group,i)=>{
        click(names[i]); expect(screen.getByRole('heading',{name:group.title})).toBeVisible();
        for(const d of group.drugs) expect(screen.getByText(d)).toBeVisible();
    });
    click('All groups'); expect(amount()).toBe(before);
});
it('shows an emergency search result without other indications', () => {
    start(); search('アナフィラキシー'); text('Anaphylaxis / asthma');
    expect(screen.getByText('Epinephrine (Anaphylaxis)')).toBeVisible();
    expect(screen.queryByText('Epinephrine (Cardiac Arrest)')).toBeNull();
});
