import { useMemo } from 'react';
import { useAppSelector } from '../app/hooks';
import { calculateCrs } from '../lib/crsCalculator';

const DEADLINE = new Date('2026-10-31');

export default function StatsBar() {
  const crsState = useAppSelector((s) => s.crs);
  const breakdown = useMemo(() => calculateCrs(crsState), [crsState]);

  const daysLeft = Math.max(
    0,
    Math.ceil((DEADLINE.getTime() - Date.now()) / 86400000)
  );

  return (
    <div className="grid grid-cols-3 gap-2.5 p-4">
      <div className="bg-surface border border-border rounded-xl p-3 text-center">
        <div className="text-xl font-bold font-mono tracking-tighter text-accent-blue">
          {breakdown.total}
        </div>
        <div className="text-[10px] text-text-muted uppercase tracking-wider mt-0.5">
          CRS Now
        </div>
      </div>
      <div className="bg-surface border border-border rounded-xl p-3 text-center">
        <div className="text-xl font-bold font-mono tracking-tighter text-accent-green">
          ~490+
        </div>
        <div className="text-[10px] text-text-muted uppercase tracking-wider mt-0.5">
          CRS Target
        </div>
      </div>
      <div className="bg-surface border border-border rounded-xl p-3 text-center">
        <div className="text-xl font-bold font-mono tracking-tighter text-accent-amber">
          {daysLeft}
        </div>
        <div className="text-[10px] text-text-muted uppercase tracking-wider mt-0.5">
          Days Left
        </div>
      </div>
    </div>
  );
}
