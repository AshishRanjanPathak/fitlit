export function MacroBar({ label, current, target, color, unit }) {
  const percentage = Math.min((current / target) * 100, 100);

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="text-white/80">{label}</span>
        <span className="text-white">
          {current} / {target} {unit}
        </span>
      </div>
      <div className="relative w-full h-3 bg-white/10 rounded-full overflow-hidden">
        <div
          className={`absolute inset-y-0 left-0 bg-gradient-to-r ${color} rounded-full transition-all duration-500`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
