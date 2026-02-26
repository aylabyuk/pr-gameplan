import { useMemo, useState } from 'react';
import { useAppSelector, useAppDispatch } from '../../app/hooks';
import { calculateCrs, ageFromBirthday, fullYearsSince, getUpcomingChanges } from '../../lib/crsCalculator';
import type { PointChange } from '../../lib/crsCalculator';
import {
  setEducation, setHasSpouse,
  setFirstLanguageTestType, setFirstLanguageRawScore,
  setSecondLanguageTestType, setSecondLanguageRawScore,
  setForeignWorkExperience,
  setHasTradeQualification,
  setSpouseEducation, setSpouseLanguageTestType, setSpouseLanguageRawScore,
  setSpouseCanadianWorkExperience,
  setProvincialNomination, setSiblingInCanada, setCanadianEducation,
  importLanguageScores,
} from './crsSlice';
import type { EducationLevel, TestType, Skill, CrsLanguageInput, CrsBreakdown, ScoreEntry } from '../../types';
import { SKILLS, SKILL_LABELS, EDUCATION_LABELS } from '../../types';

const EDU_OPTIONS = Object.entries(EDUCATION_LABELS) as [EducationLevel, string][];
const TEST_OPTIONS: { value: TestType | ''; label: string }[] = [
  { value: '', label: 'None' },
  { value: 'CELPIP', label: 'CELPIP' },
  { value: 'IELTS', label: 'IELTS' },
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

function LanguageInputSection({
  title,
  langInput,
  onTestTypeChange,
  onScoreChange,
  importButton,
  disabled,
}: {
  title: string;
  langInput: CrsLanguageInput;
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
              options={TEST_OPTIONS}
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

function ChangeTag({ change }: { change: PointChange }) {
  const isPositive = change.delta > 0;
  return (
    <div className={`text-[10px] font-mono ${isPositive ? 'text-accent-green' : 'text-accent-red'}`}>
      {isPositive ? '+' : ''}{change.delta} {change.dateLabel}
    </div>
  );
}

function BreakdownDisplay({ breakdown, changes }: { breakdown: CrsBreakdown; changes: Record<string, PointChange> }) {
  const rows: { label: string; value: number; bold?: boolean; changeKey?: string }[] = [
    { label: 'Age', value: breakdown.coreHumanCapital.age, changeKey: 'age' },
    { label: 'Education', value: breakdown.coreHumanCapital.education },
    { label: '1st Language', value: breakdown.coreHumanCapital.firstLanguage },
    { label: '2nd Language', value: breakdown.coreHumanCapital.secondLanguage },
    { label: 'Canadian Work Exp', value: breakdown.coreHumanCapital.canadianWorkExperience, changeKey: 'canadianWork' },
    { label: 'Human Capital Subtotal', value: breakdown.coreHumanCapital.subtotal, bold: true },
    { label: 'Spouse — Education', value: breakdown.spouseFactors.education },
    { label: 'Spouse — Language', value: breakdown.spouseFactors.language },
    { label: 'Spouse — Canadian Work', value: breakdown.spouseFactors.canadianWorkExperience },
    { label: 'Spouse Subtotal', value: breakdown.spouseFactors.subtotal, bold: true },
    { label: 'Transferability — Education', value: breakdown.skillTransferability.education, changeKey: 'transEducation' },
    { label: 'Transferability — Foreign Work', value: breakdown.skillTransferability.foreignWork, changeKey: 'transForeignWork' },
    { label: 'Transferability — Trade Cert', value: breakdown.skillTransferability.tradeQualification },
    { label: 'Transferability Subtotal', value: breakdown.skillTransferability.subtotal, bold: true },
    { label: 'Additional Points', value: breakdown.additionalPoints.subtotal },
  ];

  // Sum all upcoming deltas for total change
  const totalDelta = Object.values(changes).reduce((sum, c) => sum + c.delta, 0);

  return (
    <div className="bg-surface border border-border rounded-[14px] mb-3 overflow-hidden">
      <div className="px-4 py-3 border-b border-border flex items-center justify-between">
        <span className="text-[13px] font-semibold tracking-tight">CRS Breakdown</span>
        <span className="text-2xl font-bold font-mono tracking-tighter text-accent-blue">{breakdown.total}</span>
      </div>
      <div className="px-4 py-2">
        {rows.map((r) => (
          <div key={r.label} className={`flex justify-between items-start py-1.5 text-[13px] ${r.bold ? 'border-t border-border mt-1 pt-2 font-semibold' : ''}`}>
            <span className="text-text-muted">{r.label}</span>
            <div className="text-right">
              <div className={`font-mono ${r.bold ? 'text-text' : 'text-text-muted'}`}>{r.value}</div>
              {r.changeKey && changes[r.changeKey] && <ChangeTag change={changes[r.changeKey]} />}
            </div>
          </div>
        ))}
        <div className="flex justify-between items-baseline py-2 border-t border-border mt-1 text-base font-bold">
          <span>Total</span>
          <span className="font-mono text-accent-blue">
            {breakdown.total}
            {totalDelta !== 0 && (
              <span className={`text-[11px] ml-2 ${totalDelta > 0 ? 'text-accent-green' : 'text-accent-red'}`}>
                {totalDelta > 0 ? '+' : ''}{totalDelta}
              </span>
            )}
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
          // Unlocked icon
          <>
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 9.9-1" />
          </>
        ) : (
          // Locked icon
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
      <div className="bg-surface border border-border rounded-t-[14px] w-full max-w-[500px] p-5 animate-[slideUp_0.3s_cubic-bezier(0.22,1,0.36,1)]">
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

export default function CrsTab() {
  const dispatch = useAppDispatch();
  const crsState = useAppSelector((s) => s.crs);
  const scores = useAppSelector((s) => s.scores);
  const breakdown = useMemo(() => calculateCrs(crsState), [crsState]);
  const changes = useMemo(() => getUpcomingChanges(crsState, breakdown), [crsState, breakdown]);
  const [editing, setEditing] = useState(false);
  const locked = !editing;
  const [importPicker, setImportPicker] = useState<{ target: 'first' | 'second' | 'spouse'; entries: { entry: ScoreEntry; personName: string }[] } | null>(null);

  const getEntries = (personId: string, language?: 'english' | 'french') => {
    const person = scores.persons.find((p) => p.id === personId);
    if (!person) return [];
    const filtered = language ? person.entries.filter((e) => e.language === language) : person.entries;
    return filtered
      .sort((a, b) => {
        const aMin = Math.min(a.clbScores.listening, a.clbScores.reading, a.clbScores.writing, a.clbScores.speaking);
        const bMin = Math.min(b.clbScores.listening, b.clbScores.reading, b.clbScores.writing, b.clbScores.speaking);
        return bMin - aMin;
      })
      .map((entry) => ({ entry, personName: person.name }));
  };

  const openImportPicker = (target: 'first' | 'second' | 'spouse') => {
    let entries: { entry: ScoreEntry; personName: string }[];
    if (target === 'first') {
      entries = [...getEntries('oriel', 'english'), ...getEntries('oriel', 'french')];
    } else if (target === 'second') {
      const firstTest = crsState.firstLanguage.testType;
      const firstIsEnglish = firstTest === 'IELTS' || firstTest === 'CELPIP';
      const firstIsFrench = firstTest === 'TEF' || firstTest === 'TCF';
      if (firstIsEnglish) entries = getEntries('oriel', 'french');
      else if (firstIsFrench) entries = getEntries('oriel', 'english');
      else entries = [];
    } else {
      entries = [...getEntries('wife', 'english'), ...getEntries('wife', 'french')];
    }
    setImportPicker({ target, entries });
  };

  const handleImportSelect = (target: 'first' | 'second' | 'spouse', entry: ScoreEntry) => {
    dispatch(importLanguageScores({
      target,
      testType: entry.testType,
      clbScores: entry.clbScores,
      rawScores: entry.rawScores,
    }));
  };

  return (
    <div className="p-4">
      <BreakdownDisplay breakdown={breakdown} changes={changes} />

      <div className="flex justify-end mb-3">
        <LockToggle editing={editing} onToggle={() => setEditing(!editing)} />
      </div>

      <Section title="Personal Info">
        <div className="flex gap-3">
          <div className="flex-1">
            <Field label="Age">
              <div className="px-3 py-2 bg-bg border border-border rounded-lg font-mono text-sm text-text-muted">
                {ageFromBirthday(crsState.birthday)}
                <span className="text-[10px] text-text-dim ml-1.5">yrs</span>
              </div>
            </Field>
          </div>
          <div className="flex-1">
            <Field label="Has Spouse?">
              <SelectInput
                value={crsState.hasSpouse ? 'yes' : 'no'}
                onChange={(v) => dispatch(setHasSpouse(v === 'yes'))}
                options={[{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No' }]}
                disabled={locked}
              />
            </Field>
          </div>
        </div>
        <Field label="Education">
          <SelectInput
            value={crsState.education}
            onChange={(v) => dispatch(setEducation(v as EducationLevel))}
            options={EDU_OPTIONS.map(([val, label]) => ({ value: val, label }))}
            disabled={locked}
          />
        </Field>
      </Section>

      <LanguageInputSection
        title="First Official Language"
        langInput={crsState.firstLanguage}
        onTestTypeChange={(t) => dispatch(setFirstLanguageTestType(t))}
        onScoreChange={(skill, value) => dispatch(setFirstLanguageRawScore({ skill, value }))}
        importButton={<ImportButton onClick={() => openImportPicker('first')} label="Import" />}
        disabled={locked}
      />

      <LanguageInputSection
        title="Second Official Language"
        langInput={crsState.secondLanguage}
        onTestTypeChange={(t) => dispatch(setSecondLanguageTestType(t))}
        onScoreChange={(skill, value) => dispatch(setSecondLanguageRawScore({ skill, value }))}
        importButton={<ImportButton onClick={() => openImportPicker('second')} label="Import" />}
        disabled={locked}
      />

      <Section title="Work Experience">
        <div className="flex gap-3">
          <div className="flex-1">
            <Field label="Canadian (years)">
              <div className="px-3 py-2 bg-bg border border-border rounded-lg font-mono text-sm text-text-muted">
                {fullYearsSince(crsState.canadianWorkStartDate)}
                <span className="text-[10px] text-text-dim ml-1.5">yrs</span>
              </div>
            </Field>
          </div>
          <div className="flex-1">
            <Field label="Foreign (years)">
              <SelectInput
                value={String(crsState.foreignWorkExperienceYears)}
                onChange={(v) => dispatch(setForeignWorkExperience(parseInt(v)))}
                options={[0,1,2,3].map((n) => ({ value: String(n), label: n === 0 ? 'None' : n === 3 ? '3+ years' : `${n} year${n>1?'s':''}` }))}
                disabled={locked}
              />
            </Field>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={crsState.hasTradeQualification}
            onChange={(e) => dispatch(setHasTradeQualification(e.target.checked))}
            disabled={locked}
            className={`w-4 h-4 rounded accent-accent-blue ${locked ? 'opacity-60 pointer-events-none' : ''}`}
          />
          <span className={`text-[13px] ${locked ? 'text-text-muted' : ''}`}>Certificate of Qualification (trade)</span>
        </div>
      </Section>

      {crsState.hasSpouse && (
        <>
          <Section title="Spouse — Education & Work">
            <Field label="Spouse Education">
              <SelectInput
                value={crsState.spouse.education}
                onChange={(v) => dispatch(setSpouseEducation(v as EducationLevel))}
                options={EDU_OPTIONS.map(([val, label]) => ({ value: val, label }))}
                disabled={locked}
              />
            </Field>
            <Field label="Spouse Canadian Work (years)">
              <SelectInput
                value={String(crsState.spouse.canadianWorkExperienceYears)}
                onChange={(v) => dispatch(setSpouseCanadianWorkExperience(parseInt(v)))}
                options={[0,1,2,3,4,5].map((n) => ({ value: String(n), label: n === 0 ? 'None / <1 year' : n === 5 ? '5+ years' : `${n} year${n>1?'s':''}` }))}
                disabled={locked}
              />
            </Field>
          </Section>

          <LanguageInputSection
            title="Spouse — Language"
            langInput={crsState.spouse.firstLanguage}
            onTestTypeChange={(t) => dispatch(setSpouseLanguageTestType(t))}
            onScoreChange={(skill, value) => dispatch(setSpouseLanguageRawScore({ skill, value }))}
            importButton={<ImportButton onClick={() => openImportPicker('spouse')} label="Import" />}
            disabled={locked}
          />
        </>
      )}

      <Section title="Additional Points">
        <div className="space-y-2.5">
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={crsState.provincialNomination}
              onChange={(e) => dispatch(setProvincialNomination(e.target.checked))}
              disabled={locked}
              className={`w-4 h-4 rounded accent-accent-blue ${locked ? 'opacity-60 pointer-events-none' : ''}`}
            />
            <span className={`text-[13px] ${locked ? 'text-text-muted' : ''}`}>Provincial Nomination</span>
            <span className="ml-auto text-[11px] font-mono text-accent-green">+600</span>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={crsState.siblingInCanada}
              onChange={(e) => dispatch(setSiblingInCanada(e.target.checked))}
              disabled={locked}
              className={`w-4 h-4 rounded accent-accent-blue ${locked ? 'opacity-60 pointer-events-none' : ''}`}
            />
            <span className={`text-[13px] ${locked ? 'text-text-muted' : ''}`}>Sibling in Canada (citizen/PR)</span>
            <span className="ml-auto text-[11px] font-mono text-accent-green">+15</span>
          </div>
          <Field label="Canadian Education">
            <SelectInput
              value={String(crsState.canadianEducationYears)}
              onChange={(v) => dispatch(setCanadianEducation(parseInt(v)))}
              options={[
                { value: '0', label: 'None' },
                { value: '1', label: '1-2 year credential (+15)' },
                { value: '3', label: '3+ year credential (+30)' },
              ]}
              disabled={locked}
            />
          </Field>
        </div>
      </Section>

      {breakdown.additionalPoints.frenchAbility > 0 && (
        <div className="mx-0 mb-3 p-3 bg-accent-green/10 border border-accent-green/20 rounded-[14px] text-center">
          <div className="text-[13px] font-semibold text-accent-green">French Bilingual Bonus Active</div>
          <div className="text-[11px] text-text-muted font-mono mt-0.5">+{breakdown.additionalPoints.frenchAbility} CRS points</div>
        </div>
      )}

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
