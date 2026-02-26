const RADIUS = 13;
const CIRC = 2 * Math.PI * RADIUS;

const STROKE_COLORS = {
  blue: 'stroke-accent-blue',
  purple: 'stroke-accent-purple',
  amber: 'stroke-accent-amber',
  green: 'stroke-accent-green',
};

export default function RingIndicator({
  progress,
  color,
}: {
  progress: number;
  color: 'blue' | 'purple' | 'amber' | 'green';
}) {
  const offset = CIRC - progress * CIRC;
  return (
    <div className="relative w-8 h-8 shrink-0">
      <svg width="32" height="32" viewBox="0 0 32 32" className="-rotate-90">
        <circle
          cx="16" cy="16" r={RADIUS}
          fill="none" strokeWidth="3"
          className="stroke-border"
        />
        <circle
          cx="16" cy="16" r={RADIUS}
          fill="none" strokeWidth="3" strokeLinecap="round"
          strokeDasharray={CIRC}
          strokeDashoffset={offset}
          className={`${STROKE_COLORS[color]} transition-all duration-600 ease-out`}
        />
      </svg>
    </div>
  );
}
