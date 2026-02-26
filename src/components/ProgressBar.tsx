export default function ProgressBar({ percent }: { percent: number }) {
  return (
    <div className="bg-border rounded-md h-1.5 overflow-hidden">
      <div
        className="h-full rounded-md bg-linear-to-r from-accent-blue to-accent-purple transition-all duration-600 ease-out"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
