import React, { createContext, useState, useContext, useEffect } from 'react';

import { useCaseSession, CaseBoundary } from './CaseContext';

const PatientContext = createContext();
const validProfile = p => Number.isFinite(p?.age) && p.age >= 0 && ['days','months','years'].includes(p.ageUnit)
    && Number.isFinite(p.weight) && p.weight > 0 && ['male','female'].includes(p.gender);

export const usePatient = () => {
    const context = useContext(PatientContext);
    if (!context) {
        throw new Error('usePatient must be used within a PatientProvider');
    }
    return context;
};

export const PatientProvider = ({ children }) => {
    // --- State: Patient Data ---
    const [weight, setWeight] = useState(10); // kg
    const [age, setAge] = useState(1);
    const [ageUnit, setAgeUnit] = useState('years'); // 'days', 'months', 'years'
    const [isPreemie, setIsPreemie] = useState(false);
    const [gender, setGender] = useState('male'); // 'male' | 'female'
    const [isManualWeight, setIsManualWeight] = useState(false);

    // --- State: Profiles (Saved Settings) ---
    const [savedProfiles, setSavedProfiles] = useState(() => {
        try {
            const list = JSON.parse(localStorage.getItem('ped_pearls_profiles'));
            return Array.isArray(list) ? list.filter(p => p?.data && typeof p.name === 'string') : [];
        } catch { return []; }
    });
    const [profileError, setProfileError] = useState(false);
    const storeProfiles = profiles => {
        try {
            localStorage.setItem('ped_pearls_profiles', JSON.stringify(profiles));
            setSavedProfiles(profiles);
            setProfileError(false);
        } catch { setProfileError(true); }
    };

    // --- Helpers ---
    const getAgeInMonths = () => {
        if (ageUnit === 'years') return parseFloat(age) * 12;
        if (ageUnit === 'months') return parseFloat(age);
        if (ageUnit === 'days') return parseFloat(age) / 30.4;
        return 0;
    };

    const getAgeInDays = () => {
        if (ageUnit === 'years') return parseFloat(age) * 365;
        if (ageUnit === 'months') return parseFloat(age) * 30.4;
        if (ageUnit === 'days') return parseFloat(age);
        return 0;
    };

    const ageMonths = getAgeInMonths();
    const ageYears = ageMonths / 12;
    const isNeonate = getAgeInDays() <= 30;
    const isTeen = ageYears >= 12;

    // --- CDC Weight Logic ---
    // CDC 50th Percentile Weight Data (KG)
    // Points: Months (0-24), then Years (2-20)
    const cdcData = {
        male: {
            0: 3.5, 1: 4.5, 2: 5.6, 3: 6.4, 4: 7.0, 5: 7.5,
            6: 7.9, 9: 8.9, 12: 9.6, 15: 10.3, 18: 10.9, 21: 11.5,
            24: 12.2, // 2yr
            36: 14.3, // 3yr
            48: 16.3, // 4yr
            60: 18.3, // 5yr
            72: 20.5, // 6yr
            84: 22.9, // 7yr
            96: 25.4, // 8yr
            108: 28.1, // 9yr
            120: 31.2, // 10yr
            132: 35.3, // 11yr
            144: 39.9, // 12yr
            156: 45.0, // 13yr
            168: 50.8, // 14yr
            180: 56.0, // 15yr
            192: 60.8, // 16yr
            204: 64.6, // 17yr
            216: 67.2, // 18yr
            240: 70.0  // 20yr (Cap)
        },
        female: {
            0: 3.4, 1: 4.2, 2: 5.1, 3: 5.8, 4: 6.4, 5: 6.9,
            6: 7.3, 9: 8.2, 12: 8.9, 15: 9.6, 18: 10.2, 21: 10.9,
            24: 11.5, // 2yr
            36: 13.9, // 3yr
            48: 15.8, // 4yr
            60: 17.9, // 5yr
            72: 20.2, // 6yr
            84: 22.4, // 7yr
            96: 25.0, // 8yr
            108: 28.2, // 9yr
            120: 31.9, // 10yr
            132: 36.9, // 11yr
            144: 41.5, // 12yr
            156: 45.8, // 13yr
            168: 49.4, // 14yr
            180: 52.0, // 15yr
            192: 53.9, // 16yr
            204: 55.4, // 17yr
            216: 56.6, // 18yr
            240: 58.0  // 20yr (Cap)
        }
    };

    const getInterpolatedWeight = (months, sex) => {
        const data = cdcData[sex] || cdcData.male;
        const points = Object.keys(data).map(Number).sort((a, b) => a - b);

        // Cap at max age in data
        if (months >= points[points.length - 1]) return data[points[points.length - 1]];
        if (months <= points[0]) return data[points[0]];

        // Find range
        for (let i = 0; i < points.length - 1; i++) {
            if (months >= points[i] && months < points[i + 1]) {
                const x0 = points[i];
                const x1 = points[i + 1];
                const y0 = data[x0];
                const y1 = data[x1];
                // Linear interpolation
                return y0 + (months - x0) * (y1 - y0) / (x1 - x0);
            }
        }
        return 10;
    };

    const idealWeight = Number.isFinite(ageMonths) && ageMonths >= 0
        ? Number(getInterpolatedWeight(ageMonths, gender).toFixed(1)) : NaN;

    useEffect(() => {
        if (!isManualWeight && Number.isFinite(idealWeight)) setWeight(idealWeight);
    }, [idealWeight, isManualWeight]);

    const handleManualWeightChange = (val) => {
        setIsManualWeight(true);
        setWeight(val);
    };

    const resetToAutoWeight = () => {
        setIsManualWeight(false);
        if (Number.isFinite(idealWeight)) setWeight(idealWeight);
    };

    const [height, setHeight] = useState('');
    const [manualHeight, setManualHeight] = useState(false);
    const data = React.useMemo(() => ({
        age, ageUnit, weight, height, gender, isPreemie, isManualWeight, manualHeight
    }), [age, ageUnit, weight, height, gender, isPreemie, isManualWeight, manualHeight]);

    const restore = d => {
        setAge(d?.age ?? '');
        setAgeUnit(d?.ageUnit ?? 'years');
        setGender(d?.gender ?? 'male');
        setIsPreemie(d?.isPreemie === true);
        // Legacy profiles did not record the origin of the weight. Require re-entry.
        const legacy = d && typeof d.isManualWeight !== 'boolean';
        setIsManualWeight(legacy || d?.isManualWeight === true);
        setWeight(legacy ? '' : d?.weight ?? '');
        setManualHeight(d?.manualHeight === true);
        setHeight(d?.height ?? '');
    };
    const session = useCaseSession(data, restore);
    const canSave = validProfile(data);
    const saveProfile = () => {
        if (!canSave) return;
        storeProfiles([...savedProfiles, {
            id: Date.now(),
            name: `${gender === 'male' ? 'M' : 'F'} / ${weight}kg / ${age}${ageUnit} ${isPreemie ? '(Preemie)' : ''}`,
            data,
        }]);
    };
    const loadProfile = profile => {
        if (validProfile(profile?.data)) session.switchCase(profile.data);
    };
    const deleteProfile = id => storeProfiles(savedProfiles.filter(p => p.id !== id));

    // Height estimation (if not provided): formula age x 6 + 77 (for 2-12y) or similar approximation?
    // Better to just use CDC length/stature tables if we had them. 
    // For now, simple estimation:
    const estimateHeight = (ageY) => {
        if (ageY < 1) return 50 + (ageY * 25); // very rough: 50cm at birth, 75cm at 1yr
        if (ageY < 13) return (ageY * 6) + 77;
        return 160; // teen
    };


    // Update Height when Age changes (if auto)
    useEffect(() => {
        if (!manualHeight && Number.isFinite(ageYears) && ageYears >= 0) {
            setHeight(Math.round(estimateHeight(ageYears)));
        }
    }, [ageYears, manualHeight]);


    const handleHeightChange = (val) => {
        setManualHeight(true);
        setHeight(val);
    };

    return (
        <PatientContext.Provider value={{
            weight, setWeight: handleManualWeightChange,
            resetToAutoWeight, isManualWeight,
            age, setAge,
            ageUnit, setAgeUnit,
            gender, setGender,
            height, setHeight: handleHeightChange,
            idealWeight,
            isPreemie, setIsPreemie,
            savedProfiles, saveProfile, loadProfile, deleteProfile, canSave, validProfile, profileError,
            session, manualHeight, ageDays: getAgeInDays(),
            ageMonths, ageYears, isNeonate, isTeen
        }}>
            <CaseBoundary session={session}>{children}</CaseBoundary>
        </PatientContext.Provider>
    );
};
