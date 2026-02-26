import { useMemo } from 'react';
import { useAppSelector, useAppDispatch } from '../../app/hooks';
import { toggleItem, togglePhaseCollapse, resetAllProgress } from './planSlice';
import { calculateEoi } from '../eoi/eoiSlice';
import RingIndicator from '../../components/RingIndicator';
import ProgressBar from '../../components/ProgressBar';
import StatsBar from '../../components/StatsBar';
import type { Phase, PlanItem as PlanItemType } from '../../types';

const TAG_COLORS = {
  blue: 'bg-accent-blue/15 text-accent-blue',
  green: 'bg-accent-green/15 text-accent-green',
  amber: 'bg-accent-amber/15 text-accent-amber',
  red: 'bg-accent-red/15 text-accent-red',
};

const ICON_BG = {
  blue: 'bg-accent-blue/15',
  purple: 'bg-accent-purple/15',
  amber: 'bg-accent-amber/15',
  green: 'bg-accent-green/15',
};

function PlanItem({
  item,
  phaseId,
  metaOverride,
}: {
  item: PlanItemType;
  phaseId: string;
  metaOverride?: string;
}) {
  const dispatch = useAppDispatch();
  const meta = metaOverride ?? item.meta;
  return (
    <div
      onClick={() => dispatch(toggleItem({ phaseId, itemId: item.id }))}
      className={`flex items-start gap-3 px-4 py-3.5 bg-surface border-b border-border cursor-pointer select-none
        transition-all active:bg-surface-hover ${item.completed ? 'opacity-55' : ''}`}
    >
      <div
        className={`w-6 h-6 rounded-[7px] border-2 shrink-0 flex items-center justify-center mt-0.5
          transition-all duration-250
          ${item.completed ? 'bg-check-bg border-check-border' : 'border-text-dim'}`}
      >
        <svg
          width="14" height="14" viewBox="0 0 14 14" fill="none"
          className={`transition-all duration-250 ${item.completed ? 'opacity-100 scale-100' : 'opacity-0 scale-50'}`}
        >
          <path d="M2.5 7.5L5.5 10.5L11.5 3.5" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <div className="flex-1 min-w-0">
        <div className={`text-sm font-medium leading-snug tracking-tight ${item.completed ? 'line-through decoration-text-dim' : ''}`}>
          {item.label}
        </div>
        {meta && (
          <div className="text-[11px] text-text-muted mt-1 font-mono">{meta}</div>
        )}
        {item.tag && (
          <span className={`inline-block text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded mt-1.5 ${TAG_COLORS[item.tag.color]}`}>
            {item.tag.text}
          </span>
        )}
      </div>
    </div>
  );
}

function PhaseSection({ phase, eoiScore }: { phase: Phase; eoiScore: number }) {
  const dispatch = useAppDispatch();
  const completed = phase.items.filter((i) => i.completed).length;
  const progress = phase.items.length ? completed / phase.items.length : 0;

  return (
    <div className="mb-5">
      <div
        onClick={() => dispatch(togglePhaseCollapse(phase.id))}
        className={`flex items-center gap-2.5 px-4 py-3.5 bg-surface border border-border cursor-pointer select-none
          transition-colors active:bg-surface-hover
          ${phase.collapsed ? 'rounded-[14px]' : 'rounded-t-[14px]'}`}
      >
        <div className={`w-9 h-9 rounded-[10px] flex items-center justify-center text-lg shrink-0 ${ICON_BG[phase.color]}`}>
          {phase.icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[15px] font-semibold tracking-tight mb-0.5">{phase.title}</div>
          <div className="text-xs text-text-muted font-mono">{phase.timeline}</div>
        </div>
        <RingIndicator progress={progress} color={phase.color} />
        <div className={`text-text-dim transition-transform duration-300 shrink-0 ${phase.collapsed ? '-rotate-90' : ''}`}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
      </div>
      {!phase.collapsed && (
        <div className="border border-t-0 border-border rounded-b-[14px] overflow-hidden">
          {phase.items.map((item) => (
            <PlanItem
              key={item.id}
              item={item}
              phaseId={phase.id}
              metaOverride={item.id === 'oinp-eoi' ? `EOI ${eoiScore} pts · Employer app submitted` : undefined}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function PlanTab() {
  const phases = useAppSelector((s) => s.plan.phases);
  const eoiState = useAppSelector((s) => s.eoi);
  const eoiScore = useMemo(() => calculateEoi(eoiState).total, [eoiState]);
  const dispatch = useAppDispatch();

  const totalItems = phases.reduce((sum, p) => sum + p.items.length, 0);
  const completedItems = phases.reduce((sum, p) => sum + p.items.filter((i) => i.completed).length, 0);
  const percent = totalItems ? Math.round((completedItems / totalItems) * 100) : 0;
  const daysLeft = Math.max(0, Math.ceil((new Date('2026-10-31').getTime() - Date.now()) / 86400000));

  return (
    <div>
      <StatsBar />

      <div className="px-4 mb-1">
        <ProgressBar percent={percent} />
      </div>
      <div className="flex justify-between px-4 mb-3 text-[11px] text-text-dim font-mono">
        <span>{completedItems} / {totalItems} tasks</span>
        <span>{percent}%</span>
      </div>

      <div className="mx-4 mb-4 p-3 bg-linear-to-br from-accent-red/10 to-accent-amber/10 border border-accent-red/20 rounded-[14px] flex items-center gap-2.5">
        <div className="text-xl">&#9203;</div>
        <div className="flex-1">
          <div className="text-[13px] font-semibold text-accent-amber">Work Permit Expires Oct 2026</div>
          <div className="text-[11px] text-text-muted font-mono mt-0.5">{daysLeft} days remaining · Multiple paths active</div>
        </div>
      </div>

      <div className="px-4">
        {phases.map((phase) => (
          <PhaseSection key={phase.id} phase={phase} eoiScore={eoiScore} />
        ))}
      </div>

      <button
        onClick={() => {
          if (confirm('Reset all progress? This cannot be undone.')) {
            dispatch(resetAllProgress());
          }
        }}
        className="block mx-auto my-8 px-6 py-2.5 bg-transparent border border-border rounded-[10px] text-text-dim text-[13px] cursor-pointer
          transition-all active:bg-accent-red/10 active:border-accent-red active:text-accent-red"
      >
        Reset All Progress
      </button>
    </div>
  );
}
