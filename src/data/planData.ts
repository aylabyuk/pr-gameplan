import type { Phase } from '../types';

export const initialPhases: Phase[] = [
  {
    id: 'phase1',
    title: 'Phase 1 — CELPIP 9+',
    timeline: 'Feb 2026 — Until achieved',
    icon: '🎯',
    color: 'blue',
    collapsed: false,
    items: [
      { id: 'celpip-book', label: 'Book CELPIP test (Friday)', meta: 'Feb 28, 2026', completed: false },
      { id: 'celpip-take', label: 'Take CELPIP — aim for 9+ all bands', meta: 'Current: L7 R6.5 W7 S6.5', tag: { text: '+20-30 CRS', color: 'blue' }, completed: false },
      { id: 'celpip-achieve', label: 'Achieve CELPIP 9+ across the board', meta: 'Retake as needed (~$340/attempt)', tag: { text: 'CRS boost locked in', color: 'blue' }, completed: false },
      { id: 'wife-celpip', label: 'Wife retakes CELPIP for higher scores', meta: 'Current: L6.5 R6.5 W7 S7.5', tag: { text: 'Spouse CRS boost', color: 'blue' }, completed: false },
    ],
  },
  {
    id: 'phase2',
    title: 'Phase 2 — French CLB 5',
    timeline: 'Mar 2026 — Jun/Jul 2026',
    icon: '🇫🇷',
    color: 'purple',
    collapsed: false,
    items: [
      { id: 'french-start', label: 'Start French studies (daily 1-2 hrs)', meta: 'Classes, apps, immersion', completed: false },
      { id: 'tef-book-1', label: 'Book TEF/TCF test for CLB 5', meta: 'Check availability early — slots fill up', completed: false },
      { id: 'french-clb5', label: 'Achieve French CLB 5', meta: '~4 months of study', tag: { text: 'Unlocks Francophone Mobility', color: 'green' }, completed: false },
      { id: 'franco-wp', label: 'Apply for Francophone Mobility work permit', meta: 'LMIA-exempt, independent of employer', tag: { text: 'Safety net for Oct 2026', color: 'amber' }, completed: false },
    ],
  },
  {
    id: 'phase3',
    title: 'Phase 3 — French CLB 7 + ITA',
    timeline: 'Jul 2026 — Sep 2026',
    icon: '🏆',
    color: 'amber',
    collapsed: false,
    items: [
      { id: 'french-intensive', label: 'Intensive French study — CLB 5 → 7', meta: '~2 months, daily immersion', completed: false },
      { id: 'tef-book-2', label: 'Book TEF/TCF test for CLB 7', meta: 'Target Aug/Sep 2026', completed: false },
      { id: 'french-clb7', label: 'Achieve French CLB 7', meta: 'NCLC 7 in all 4 abilities', tag: { text: 'Unlocks French EE draws (~CRS 400)', color: 'red' }, completed: false },
      { id: 'ee-update', label: 'Update Express Entry profile with French scores', meta: '+50 CRS from bilingual bonus', tag: { text: 'CRS 424 → ~490+', color: 'blue' }, completed: false },
      { id: 'ita', label: 'Receive ITA via French-language draw 🎉', meta: 'Recent cutoff: CRS ~400', tag: { text: 'PR pathway activated', color: 'green' }, completed: false },
    ],
  },
  {
    id: 'backup',
    title: 'Backup Paths',
    timeline: 'Running in parallel',
    icon: '🛡️',
    color: 'green',
    collapsed: false,
    items: [
      { id: 'ct-lmia', label: 'Canadian Tire starts LMIA / WP renewal', meta: 'May 2026 — via KPMG', tag: { text: 'Employer backup', color: 'amber' }, completed: false },
      { id: 'oinp-eoi', label: 'OINP EOI active — watch for tech draws', meta: 'EOI 55 pts · Employer app submitted', tag: { text: '+600 CRS if nominated', color: 'green' }, completed: false },
      { id: 'kpmg-check', label: 'Check with KPMG re: Francophone Mobility + OINP compatibility', meta: 'Avoid conflicts between pathways', completed: false },
    ],
  },
];
