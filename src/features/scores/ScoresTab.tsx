import { useState } from 'react';
import { useAppSelector, useAppDispatch } from '../../app/hooks';
import { addScore, deleteScore } from './scoresSlice';
import type { TestType, Skill, ScoreEntry, PersonScores } from '../../types';
import { SKILLS, SKILL_LABELS } from '../../types';

function BandCard({ label, value, clb, target }: { label: string; value: number | null; clb: number | null; target: number }) {
  const status = value !== null && clb !== null
    ? clb >= target ? 'met' : clb >= target - 1 ? 'close' : 'below'
    : 'below';

  const scoreColors = { met: 'text-accent-green', close: 'text-accent-amber', below: 'text-text' };
  const dotColors = { met: 'bg-accent-green', close: 'bg-accent-amber', below: 'bg-border' };

  return (
    <div className="bg-bg border border-border rounded-[10px] p-2 text-center relative">
      <div className={`absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full ${dotColors[status]}`} />
      <div className="text-[10px] text-text-muted uppercase tracking-wider mb-1">{label}</div>
      <div className={`text-[22px] font-bold font-mono tracking-tighter min-h-[30px] flex items-center justify-center ${value !== null ? scoreColors[status] : 'text-text-dim text-sm'}`}>
        {value !== null ? value : '—'}
      </div>
      <div className="text-[9px] text-text-dim font-mono mt-0.5">
        {clb !== null ? `CLB ${clb}` : 'no data'}
      </div>
    </div>
  );
}

function LanguageSection({ label, flag, target, entry }: { label: string; flag: string; target: number; entry: ScoreEntry | null }) {
  return (
    <div className="px-4 py-3 border-b border-border last:border-b-0">
      <div className="flex items-center gap-2 text-[13px] font-semibold mb-2.5 tracking-tight">
        <span className="text-base">{flag}</span>
        {label}
        <span className="ml-auto text-[10px] font-mono text-text-dim uppercase tracking-wider">Target: {target}+</span>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {SKILLS.map((skill) => (
          <BandCard
            key={skill}
            label={SKILL_LABELS[skill]}
            value={entry?.rawScores[skill] ?? null}
            clb={entry?.clbScores[skill] ?? null}
            target={target}
          />
        ))}
      </div>
    </div>
  );
}

function PersonCard({ person }: { person: PersonScores }) {
  const isOriel = person.id === 'oriel';
  const engEntries = person.entries.filter((e) => e.language === 'english').sort((a, b) => b.date.localeCompare(a.date));
  const frEntries = person.entries.filter((e) => e.language === 'french').sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="bg-surface border border-border rounded-[14px] mb-4 overflow-hidden">
      <div className="flex items-center gap-2.5 px-4 py-3.5 border-b border-border">
        <div className={`w-9 h-9 rounded-[10px] flex items-center justify-center text-base font-bold shrink-0
          ${isOriel ? 'bg-accent-blue/15 text-accent-blue' : 'bg-accent-purple/15 text-accent-purple'}`}>
          {person.name[0]}
        </div>
        <div>
          <div className="text-[15px] font-semibold tracking-tight">{person.name}</div>
          <div className="text-[11px] text-text-muted font-mono">{person.role === 'primary' ? 'Primary applicant' : 'Spouse'}</div>
        </div>
      </div>
      <LanguageSection label="English" flag="🇬🇧" target={9} entry={engEntries[0] || null} />
      <LanguageSection label="French" flag="🇫🇷" target={7} entry={frEntries[0] || null} />
    </div>
  );
}

function HistoryEntry({ entry, person, onDelete }: { entry: ScoreEntry; person: PersonScores; onDelete: () => void }) {
  const isOriel = person.id === 'oriel';
  const d = new Date(entry.date + 'T12:00:00');
  const ds = d.toLocaleDateString('en-CA', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <div className="flex items-center gap-2 px-3 py-2.5 bg-surface border border-border rounded-[10px] mb-2 flex-wrap">
      <span className={`text-[11px] font-bold min-w-[18px] ${isOriel ? 'text-accent-blue' : 'text-accent-purple'}`}>
        {person.name[0]}
      </span>
      <span className="text-[11px] font-semibold text-text-muted font-mono min-w-[48px]">{entry.testType}</span>
      <div className="flex gap-1 flex-1">
        {SKILLS.map((s) => (
          <span key={s} className="text-[11px] font-mono bg-bg px-1.5 py-0.5 rounded text-text-muted">
            {s[0].toUpperCase()}{entry.rawScores[s]}
          </span>
        ))}
      </div>
      <span className="text-[10px] text-text-dim font-mono">{ds}</span>
      {!entry.id.startsWith('initial-') && (
        <button onClick={onDelete} className="w-6 h-6 flex items-center justify-center text-text-dim rounded-md text-sm transition-colors active:text-accent-red active:bg-accent-red/10">
          ✕
        </button>
      )}
    </div>
  );
}

function AddScoreModal({ onClose }: { onClose: () => void }) {
  const dispatch = useAppDispatch();
  const [person, setPerson] = useState<'oriel' | 'wife'>('oriel');
  const [testType, setTestType] = useState<TestType>('CELPIP');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [scores, setScores] = useState<Record<Skill, string>>({ listening: '', reading: '', writing: '', speaking: '' });

  const handleSave = () => {
    const raw: Record<Skill, number> = {
      listening: parseFloat(scores.listening),
      reading: parseFloat(scores.reading),
      writing: parseFloat(scores.writing),
      speaking: parseFloat(scores.speaking),
    };
    if (Object.values(raw).some(isNaN) || !date) {
      alert('Please fill in all fields.');
      return;
    }
    dispatch(addScore({ personId: person, testType, date, rawScores: raw }));
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end justify-center" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="bg-surface border border-border rounded-t-[14px] w-full max-w-[500px] p-5 animate-[slideUp_0.3s_cubic-bezier(0.22,1,0.36,1)]">
        <div className="w-9 h-1 bg-text-dim rounded-full mx-auto mb-4" />
        <div className="text-[17px] font-bold mb-4 tracking-tight">Add Test Score</div>

        <div className="flex gap-2 mb-3">
          {(['oriel', 'wife'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPerson(p)}
              className={`flex-1 py-2.5 rounded-lg border text-[13px] font-semibold text-center transition-all
                ${person === p ? 'border-accent-blue bg-accent-blue/10 text-accent-blue' : 'border-border bg-bg text-text-muted'}`}
            >
              {p === 'oriel' ? 'Oriel' : 'Wife'}
            </button>
          ))}
        </div>

        <div className="flex gap-2.5 mb-3">
          <div className="flex-1">
            <label className="block text-[11px] text-text-muted uppercase tracking-wider mb-1">Test</label>
            <select
              value={testType}
              onChange={(e) => setTestType(e.target.value as TestType)}
              className="w-full px-3 py-2.5 bg-bg border border-border rounded-lg text-text font-mono text-sm focus:outline-none focus:border-accent-blue"
            >
              <option value="CELPIP">CELPIP (English)</option>
              <option value="IELTS">IELTS (English)</option>
              <option value="TEF">TEF (French)</option>
              <option value="TCF">TCF (French)</option>
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-[11px] text-text-muted uppercase tracking-wider mb-1">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2.5 bg-bg border border-border rounded-lg text-text font-mono text-sm focus:outline-none focus:border-accent-blue"
            />
          </div>
        </div>

        <div className="flex gap-2.5 mb-4">
          {SKILLS.map((skill) => (
            <div key={skill} className="flex-1">
              <label className="block text-[11px] text-text-muted uppercase tracking-wider mb-1">{SKILL_LABELS[skill]}</label>
              <input
                type="number"
                step="0.5"
                min="0"
                max="699"
                inputMode="decimal"
                placeholder="—"
                value={scores[skill]}
                onChange={(e) => setScores({ ...scores, [skill]: e.target.value })}
                className="w-full px-3 py-2.5 bg-bg border border-border rounded-lg text-text font-mono text-sm focus:outline-none focus:border-accent-blue"
              />
            </div>
          ))}
        </div>

        <div className="flex gap-2.5">
          <button onClick={onClose} className="flex-1 py-3 rounded-[10px] text-sm font-semibold bg-bg text-text-muted border border-border active:bg-surface-hover">
            Cancel
          </button>
          <button onClick={handleSave} className="flex-1 py-3 rounded-[10px] text-sm font-semibold bg-accent-blue text-white active:opacity-80">
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ScoresTab() {
  const [showModal, setShowModal] = useState(false);
  const persons = useAppSelector((s) => s.scores.persons);
  const dispatch = useAppDispatch();

  const allEntries = persons.flatMap((p) =>
    p.entries.map((e) => ({ entry: e, person: p }))
  ).sort((a, b) => b.entry.date.localeCompare(a.entry.date));

  return (
    <div className="p-4">
      {persons.map((p) => (
        <PersonCard key={p.id} person={p} />
      ))}

      <div className="mt-2">
        <div className="flex items-center justify-between mb-2.5">
          <div className="text-sm font-semibold tracking-tight">Score History</div>
          <button
            onClick={() => setShowModal(true)}
            className="px-3.5 py-1.5 bg-accent-blue/15 border border-accent-blue/30 rounded-lg text-accent-blue text-xs font-semibold cursor-pointer transition-all active:bg-accent-blue/25"
          >
            + Add Score
          </button>
        </div>
        {allEntries.length === 0 ? (
          <div className="text-center py-5 text-text-dim text-[13px]">No scores yet. Tap &quot;+ Add Score&quot; to start.</div>
        ) : (
          allEntries.map(({ entry, person }) => (
            <HistoryEntry
              key={entry.id}
              entry={entry}
              person={person}
              onDelete={() => dispatch(deleteScore({ personId: person.id, entryId: entry.id }))}
            />
          ))
        )}
      </div>

      {showModal && <AddScoreModal onClose={() => setShowModal(false)} />}
    </div>
  );
}
