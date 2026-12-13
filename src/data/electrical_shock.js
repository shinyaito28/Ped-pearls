// AHA/AAP 2025 Pediatric Cardiac Arrest & Tachyarrhythmia With a Pulse.
// The legacy reference limits are review thresholds, not universal device limits.
export const electricalShockProtocols = [
    { id: 'defib', title: 'Biphasic Defibrillation', titleJa: '二相性除細動',
      description: 'Pulseless VT / VF', descriptionJa: '無脈性 VT / VF',
      first: [2], next: [4], reviewAbove: 200,
      url: 'https://cpr.heart.org/-/media/CPR-Files/CPR-Guidelines-Files/2025-Algorithms/Algorithm-PALS-CA-250123.pdf' },
    { id: 'cardioversion', title: 'Synchronized Cardioversion', titleJa: '同期式カルディオバージョン',
      description: 'Unstable tachyarrhythmia with a pulse', descriptionJa: '脈ありの不安定な頻拍性不整脈',
      first: [0.5, 1], next: [2], reviewAbove: 100,
      url: 'https://cpr.heart.org/-/media/CPR-Files/CPR-Guidelines-Files/2025-Algorithms/Algorithm-PALS-Tachyarrhythmia-250117.pdf' },
];
