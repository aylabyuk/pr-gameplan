import { useMemo, useState } from 'react';
import { useAppSelector, useAppDispatch } from '../../app/hooks';
import {
  calculateEoi,
  setNocTeer, setBroadCategory, setWageRange,
  setHasValidPermit, setJobTenureSixMonths, setEarningsOver40k,
  setJobLocation, importLanguageScores, setLanguageTestType, setLanguageRawScore,
} from './eoiSlice';
import type { NocTeer, BroadOccCategory, WageRange, JobLocation, EoiBreakdown, TestType, Skill, CrsLanguageInput, ScoreEntry } from '../../types';
import { SKILLS, SKILL_LABELS } from '../../types';

const NOC_TEER_OPTIONS: { value: NocTeer; label: string }[] = [
  { value: 'teer_0_1', label: 'TEER 0 or 1 — Management / Professional' },
  { value: 'teer_2_3', label: 'TEER 2 or 3 — Technical / Skilled' },
  { value: 'teer_4_5', label: 'TEER 4 or 5 — Intermediate / Labour' },
];

const BROAD_CAT_OPTIONS: { value: BroadOccCategory; label: string }[] = [
  { value: 'cat_0_2_3', label: 'Cat 0, 2, 3 — Mgmt / Science / Health' },
  { value: 'cat_7', label: 'Cat 7 — Trades / Transport' },
  { value: 'cat_1_9', label: 'Cat 1, 9 — Business / Manufacturing' },
  { value: 'cat_4_8', label: 'Cat 4, 8 — Education / Resources' },
  { value: 'cat_5_6', label: 'Cat 5, 6 — Art / Sales & Service' },
];

const WAGE_OPTIONS: { value: WageRange; label: string }[] = [
  { value: 'wage_40_plus', label: '$40/hr or higher' },
  { value: 'wage_35_40', label: '$35 – $39.99/hr' },
  { value: 'wage_30_35', label: '$30 – $34.99/hr' },
  { value: 'wage_25_30', label: '$25 – $29.99/hr' },
  { value: 'wage_20_25', label: '$20 – $24.99/hr' },
  { value: 'wage_below_20', label: 'Below $20/hr' },
];

const LOCATION_OPTIONS: { value: JobLocation; label: string }[] = [
  { value: 'northern', label: 'Northern Ontario' },
  { value: 'outside_gta', label: 'Outside GTA (not Northern)' },
  { value: 'inside_gta', label: 'Inside GTA (not Toronto)' },
  { value: 'toronto', label: 'Toronto' },
];

const TEST_OPTIONS_ENGLISH: { value: string; label: string }[] = [
  { value: '', label: 'None' },
  { value: 'CELPIP', label: 'CELPIP' },
  { value: 'IELTS', label: 'IELTS' },
];

const TEST_OPTIONS_FRENCH: { value: string; label: string }[] = [
  { value: '', label: 'None' },
  { value: 'TEF', label: 'TEF' },
  { value: 'TCF', label: 'TCF' },
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-surface border border-border rounded-[14px] mb-3 overflow-hidden">
      <div className="px-4 py-3 border-b border-border text-[13px] font-semibold tracking-tight">{title}</div>
      <div className="px-4 py-3 space-y-3">{children}</div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-[11px] text-text-muted uppercase tracking-wider mb-1">{label}</label>
      {children}
    </div>
  );
}

function SelectInput({ value, onChange, options, disabled }: { value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; disabled?: boolean }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      className={`w-full px-3 py-2 bg-bg border border-border rounded-lg text-text font-mono text-sm focus:outline-none focus:border-accent-blue ${disabled ? 'opacity-60 pointer-events-none' : ''}`}
    >
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

function NumberInput({ value, onChange, min = 0, max = 100, step = 1, disabled }: { value: number | null; onChange: (v: number | null) => void; min?: number; max?: number; step?: number; disabled?: boolean }) {
  return (
    <input
      type="number"
      inputMode="decimal"
      step={step}
      min={min}
      max={max}
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value === '' ? null : parseFloat(e.target.value))}
      disabled={disabled}
      className={`w-full px-3 py-2 bg-bg border border-border rounded-lg text-text font-mono text-sm focus:outline-none focus:border-accent-blue ${disabled ? 'opacity-60 pointer-events-none' : ''}`}
    />
  );
}

function Toggle({ value, onChange, labelOn, labelOff, disabled }: { value: boolean; onChange: (v: boolean) => void; labelOn: string; labelOff: string; disabled?: boolean }) {
  return (
    <button
      onClick={() => !disabled && onChange(!value)}
      className={`w-full px-3 py-2 rounded-lg border text-[13px] font-semibold text-left transition-all
        ${value ? 'border-accent-blue bg-accent-blue/10 text-accent-blue' : 'border-border bg-bg text-text-muted'}
        ${disabled ? 'opacity-60 pointer-events-none' : ''}`}
    >
      {value ? labelOn : labelOff}
    </button>
  );
}

function LanguageInputSection({
  title,
  langInput,
  testOptions,
  onTestTypeChange,
  onScoreChange,
  importButton,
  disabled,
}: {
  title: string;
  langInput: CrsLanguageInput;
  testOptions: { value: string; label: string }[];
  onTestTypeChange: (t: TestType | null) => void;
  onScoreChange: (skill: Skill, value: number | null) => void;
  importButton?: React.ReactNode;
  disabled?: boolean;
}) {
  return (
    <Section title={title}>
      <div className="flex items-center gap-2">
        <div className="flex-1">
          <Field label="Test Type">
            <SelectInput
              value={langInput.testType ?? ''}
              onChange={(v) => onTestTypeChange(v === '' ? null : v as TestType)}
              options={testOptions}
              disabled={disabled}
            />
          </Field>
        </div>
        {!disabled && importButton}
      </div>
      {langInput.testType && (
        <>
          <div className="grid grid-cols-4 gap-2">
            {SKILLS.map((skill) => (
              <Field key={skill} label={SKILL_LABELS[skill]}>
                <NumberInput
                  value={langInput.rawScores[skill]}
                  onChange={(v) => onScoreChange(skill, v)}
                  step={0.5}
                  max={699}
                  disabled={disabled}
                />
              </Field>
            ))}
          </div>
          {langInput.clbScores && (
            <div className="grid grid-cols-4 gap-2">
              {SKILLS.map((skill) => (
                <div key={skill} className="text-center">
                  <span className={`inline-block text-xs font-mono font-bold px-2 py-0.5 rounded
                    ${langInput.clbScores![skill] >= 9 ? 'bg-accent-green/15 text-accent-green' :
                      langInput.clbScores![skill] >= 7 ? 'bg-accent-amber/15 text-accent-amber' :
                      'bg-border text-text-muted'}`}>
                    CLB {langInput.clbScores![skill]}
                  </span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </Section>
  );
}

function BreakdownDisplay({ breakdown }: { breakdown: EoiBreakdown }) {
  const rows = [
    { label: 'NOC TEER Category', value: breakdown.nocTeer, max: 10 },
    { label: 'Broad Occupational Category', value: breakdown.broadCategory, max: 10 },
    { label: 'Job Offer Wage', value: breakdown.wage, max: 10 },
    { label: 'Work / Study Permit', value: breakdown.permitStatus, max: 10 },
    { label: 'Job Tenure (6+ months)', value: breakdown.jobTenure, max: 3 },
    { label: 'Earnings History ($40k+)', value: breakdown.earningsHistory, max: 3 },
    { label: 'Language Ability', value: breakdown.languageAbility, max: 10 },
    { label: 'Knowledge of Languages', value: breakdown.knowledgeOfLanguages, max: 10 },
    { label: 'Job Location', value: breakdown.jobLocation, max: 10 },
  ];

  return (
    <div className="bg-surface border border-border rounded-[14px] mb-3 overflow-hidden">
      <div className="px-4 py-3 border-b border-border flex items-center justify-between">
        <div>
          <span className="text-[13px] font-semibold tracking-tight">EOI Score</span>
          <span className="text-[10px] text-text-dim ml-2 font-mono">OINP Foreign Worker</span>
        </div>
        <span className="text-2xl font-bold font-mono tracking-tighter text-accent-blue">{breakdown.total}</span>
      </div>
      <div className="px-4 py-2">
        {rows.map((r) => (
          <div key={r.label} className="flex justify-between items-center py-1.5 text-[13px]">
            <span className="text-text-muted">{r.label}</span>
            <span className="font-mono text-text-muted">
              {r.value}
              <span className="text-text-dim text-[10px]">/{r.max}</span>
            </span>
          </div>
        ))}
        <div className="flex justify-between items-baseline py-2 border-t border-border mt-1 text-base font-bold">
          <span>Total</span>
          <span className="font-mono text-accent-blue">
            {breakdown.total}
            <span className="text-text-dim text-[10px] font-normal">/76</span>
          </span>
        </div>
      </div>
    </div>
  );
}

function LockToggle({ editing, onToggle }: { editing: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all active:scale-95
        ${editing
          ? 'bg-accent-amber/15 border-accent-amber/30 text-accent-amber'
          : 'bg-surface border-border text-text-muted'}`}
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {editing ? (
          <>
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 9.9-1" />
          </>
        ) : (
          <>
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </>
        )}
      </svg>
      {editing ? 'Editing — Tap to Lock' : 'Locked — Tap to Edit'}
    </button>
  );
}

function ImportButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className="mt-5 px-2.5 py-1.5 text-[10px] font-semibold bg-accent-purple/15 text-accent-purple border border-accent-purple/30 rounded-lg whitespace-nowrap active:bg-accent-purple/25"
    >
      {label}
    </button>
  );
}

function ImportPicker({ entries, onSelect, onClose }: {
  entries: { entry: ScoreEntry; personName: string }[];
  onSelect: (entry: ScoreEntry) => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end justify-center" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="bg-surface border border-border rounded-t-[14px] w-full max-w-125 p-5 animate-[slideUp_0.3s_cubic-bezier(0.22,1,0.36,1)]">
        <div className="w-9 h-1 bg-text-dim rounded-full mx-auto mb-4" />
        <div className="text-[15px] font-bold mb-3 tracking-tight">Select Score to Import</div>
        {entries.length === 0 ? (
          <div className="text-center py-6 text-text-dim text-[13px]">No scores available</div>
        ) : (
          <div className="space-y-2 max-h-[50vh] overflow-y-auto">
            {entries.map(({ entry, personName }) => {
              const d = new Date(entry.date + 'T12:00:00');
              const ds = d.toLocaleDateString('en-CA', { month: 'short', day: 'numeric', year: 'numeric' });
              const minClb = Math.min(entry.clbScores.listening, entry.clbScores.reading, entry.clbScores.writing, entry.clbScores.speaking);
              return (
                <button
                  key={entry.id}
                  onClick={() => { onSelect(entry); onClose(); }}
                  className="w-full text-left px-3 py-2.5 bg-bg border border-border rounded-[10px] transition-all active:bg-surface-hover active:border-accent-purple/40"
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-[11px] font-bold text-accent-purple">{personName[0]}</span>
                    <span className="text-[12px] font-semibold font-mono">{entry.testType}</span>
                    <span className="text-[10px] text-text-dim font-mono ml-auto">{ds}</span>
                  </div>
                  <div className="flex gap-1.5">
                    {SKILLS.map((s) => (
                      <span key={s} className="text-[10px] font-mono bg-surface px-1.5 py-0.5 rounded text-text-muted">
                        {SKILL_LABELS[s]} {entry.rawScores[s]} <span className="text-text-dim">CLB{entry.clbScores[s]}</span>
                      </span>
                    ))}
                  </div>
                  <div className="text-[10px] font-mono text-text-dim mt-1">Min CLB {minClb}</div>
                </button>
              );
            })}
          </div>
        )}
        <button onClick={onClose} className="w-full mt-3 py-2.5 rounded-[10px] text-sm font-semibold bg-bg text-text-muted border border-border active:bg-surface-hover">
          Cancel
        </button>
      </div>
    </div>
  );
}

export default function EoiTab() {
  const dispatch = useAppDispatch();
  const eoiState = useAppSelector((s) => s.eoi);
  const scores = useAppSelector((s) => s.scores);
  const breakdown = useMemo(() => calculateEoi(eoiState), [eoiState]);
  const [editing, setEditing] = useState(false);
  const locked = !editing;
  const [importPicker, setImportPicker] = useState<{ target: 'english' | 'french'; entries: { entry: ScoreEntry; personName: string }[] } | null>(null);

  const getEntries = (language: 'english' | 'french') => {
    const person = scores.persons.find((p) => p.id === 'oriel');
    if (!person) return [];
    return person.entries
      .filter((e) => e.language === language)
      .sort((a, b) => {
        const aMin = Math.min(a.clbScores.listening, a.clbScores.reading, a.clbScores.writing, a.clbScores.speaking);
        const bMin = Math.min(b.clbScores.listening, b.clbScores.reading, b.clbScores.writing, b.clbScores.speaking);
        return bMin - aMin;
      })
      .map((entry) => ({ entry, personName: person.name }));
  };

  const openImportPicker = (target: 'english' | 'french') => {
    setImportPicker({ target, entries: getEntries(target) });
  };

  const handleImportSelect = (target: 'english' | 'french', entry: ScoreEntry) => {
    dispatch(importLanguageScores({
      target,
      testType: entry.testType,
      clbScores: entry.clbScores,
      rawScores: entry.rawScores,
    }));
  };

  return (
    <div className="p-4">
      <BreakdownDisplay breakdown={breakdown} />

      <div className="flex justify-end mb-3">
        <LockToggle editing={editing} onToggle={() => setEditing(!editing)} />
      </div>

      <Section title="Employment / Labour Market">
        <Field label="NOC TEER Category">
          <SelectInput value={eoiState.nocTeer} onChange={(v) => dispatch(setNocTeer(v as NocTeer))} options={NOC_TEER_OPTIONS} disabled={locked} />
        </Field>
        <Field label="Broad Occupational Category">
          <SelectInput value={eoiState.broadCategory} onChange={(v) => dispatch(setBroadCategory(v as BroadOccCategory))} options={BROAD_CAT_OPTIONS} disabled={locked} />
        </Field>
        <Field label="Job Offer Wage">
          <SelectInput value={eoiState.wageRange} onChange={(v) => dispatch(setWageRange(v as WageRange))} options={WAGE_OPTIONS} disabled={locked} />
        </Field>
        <Field label="Work / Study Permit Status">
          <Toggle value={eoiState.hasValidPermit} onChange={(v) => dispatch(setHasValidPermit(v))} labelOn="Valid work or study permit" labelOff="No valid permit" disabled={locked} />
        </Field>
        <Field label="Job Tenure with Employer">
          <Toggle value={eoiState.jobTenureSixMonths} onChange={(v) => dispatch(setJobTenureSixMonths(v))} labelOn="6+ months in job offer position" labelOff="Less than 6 months" disabled={locked} />
        </Field>
        <Field label="Earnings History (Notice of Assessment)">
          <Toggle value={eoiState.earningsOver40k} onChange={(v) => dispatch(setEarningsOver40k(v))} labelOn="$40k+ earnings in a year (last 5 yrs)" labelOff="Below $40k in any year" disabled={locked} />
        </Field>
      </Section>

      <LanguageInputSection
        title="English"
        langInput={eoiState.englishScore}
        testOptions={TEST_OPTIONS_ENGLISH}
        onTestTypeChange={(t) => dispatch(setLanguageTestType({ target: 'english', testType: t }))}
        onScoreChange={(skill, value) => dispatch(setLanguageRawScore({ target: 'english', skill, value }))}
        importButton={<ImportButton onClick={() => openImportPicker('english')} label="Import" />}
        disabled={locked}
      />

      <LanguageInputSection
        title="French"
        langInput={eoiState.frenchScore}
        testOptions={TEST_OPTIONS_FRENCH}
        onTestTypeChange={(t) => dispatch(setLanguageTestType({ target: 'french', testType: t }))}
        onScoreChange={(skill, value) => dispatch(setLanguageRawScore({ target: 'french', skill, value }))}
        importButton={<ImportButton onClick={() => openImportPicker('french')} label="Import" />}
        disabled={locked}
      />

      <Section title="Regional Immigration">
        <Field label="Location of Job Offer">
          <SelectInput value={eoiState.jobLocation} onChange={(v) => dispatch(setJobLocation(v as JobLocation))} options={LOCATION_OPTIONS} disabled={locked} />
        </Field>
      </Section>

      {importPicker && (
        <ImportPicker
          entries={importPicker.entries}
          onSelect={(entry) => handleImportSelect(importPicker.target, entry)}
          onClose={() => setImportPicker(null)}
        />
      )}
    </div>
  );
}
