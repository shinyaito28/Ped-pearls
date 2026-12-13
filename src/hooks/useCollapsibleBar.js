import { useState, useLayoutEffect, useRef, useCallback } from 'react';

const STORAGE_KEY = 'ped_pearls_bar_pref';
const COLLAPSE_DELAY_MS = 5000;

// Hook that manages the patient bar's expanded ↔ collapsed lifecycle.
//
//   mode:  'expanded' | 'collapsed'
//   pref:  'auto' | 'always-open'   (persisted in localStorage)
//
// Auto-collapse fires COLLAPSE_DELAY_MS after the last interaction, but only
// when pref === 'auto' and weight is valid. Any call to bumpInteraction()
// resets the timer; expand() forces expanded state immediately.
export const useCollapsibleBar = ({ canCollapse, stableView = null }) => {
    const [pref, setPrefState] = useState(() => {
        try {
            const v = localStorage.getItem(STORAGE_KEY);
            return v === 'always-open' ? 'always-open' : 'auto';
        } catch {
            return 'auto';
        }
    });
    const [mode, setMode] = useState('expanded');
    const timerRef = useRef(null);

    const clearTimer = () => {
        if (timerRef.current) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
        }
    };

    const scheduleCollapse = useCallback(() => {
        clearTimer();
        if (pref !== 'auto' || !canCollapse || stableView) return;
        timerRef.current = setTimeout(() => {
            setMode('collapsed');
            timerRef.current = null;
        }, COLLAPSE_DELAY_MS);
    }, [pref, canCollapse, stableView]);

    const expand = useCallback(() => {
        clearTimer();
        setMode('expanded');
        scheduleCollapse();
    }, [scheduleCollapse]);

    const collapse = useCallback(() => {
        clearTimer();
        setMode('collapsed');
    }, []);

    const bumpInteraction = useCallback(() => {
        // Re-arm the auto-collapse timer; only meaningful in expanded mode.
        if (mode === 'expanded') scheduleCollapse();
    }, [mode, scheduleCollapse]);

    const setPref = useCallback((next) => {
        try { localStorage.setItem(STORAGE_KEY, next); } catch { /* noop */ }
        setPrefState(next);
        if (next === 'always-open') {
            clearTimer();
            setMode('expanded');
        } else if (next === 'auto') {
            scheduleCollapse();
        }
    }, [scheduleCollapse]);

    // On a phone, changing header height after the user has aimed at a crisis
    // control can shift a different button under the pointer. Compact on entry
    // only. Reopening to edit leaves the form visible until explicitly closed.
    const previousView = useRef(null);
    useLayoutEffect(() => {
        const entering = stableView && previousView.current !== stableView;
        previousView.current = stableView;
        clearTimer();
        if (!canCollapse || pref === 'always-open') {
            setMode('expanded');
        } else if (entering && window.innerWidth < 640) {
            setMode('collapsed');
        } else if (!stableView) {
            scheduleCollapse();
        }
        return clearTimer;
    }, [canCollapse, pref, scheduleCollapse, stableView]);

    return { mode, pref, expand, collapse, bumpInteraction, setPref };
};
