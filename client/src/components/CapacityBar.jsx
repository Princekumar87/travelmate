export default function CapacityBar({ occupied = 1, max = 6 }) {
  const pct = Math.min(100, Math.round((occupied / max) * 100));
  const spotsLeft = Math.max(0, max - occupied);
  const barColor =
    spotsLeft === 0 ? 'bg-rose-500' : spotsLeft <= 2 ? 'bg-accent' : 'bg-teal';

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs font-medium">
        <span className="text-slate-600">
          {occupied} / {max} Travellers
        </span>
        <span className={spotsLeft === 0 ? 'text-rose-600 font-semibold' : 'text-teal-dark font-semibold'}>
          {spotsLeft === 0 ? 'Full' : `${spotsLeft} spot${spotsLeft > 1 ? 's' : ''} left`}
        </span>
      </div>
      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
