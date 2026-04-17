interface AdBannerProps {
  size?: 'top' | 'inline';
  label?: string;
}

export function AdBanner({ size = 'top', label = 'Advertisement' }: AdBannerProps) {
  const heightClass = size === 'top' ? 'h-20 sm:h-24' : 'h-24 sm:h-28';
  return (
    <div
      className={`w-full ${heightClass} rounded-xl border border-dashed border-white/10 bg-white/[0.02] flex items-center justify-center text-xs uppercase tracking-widest text-gray-500 select-none`}
      aria-label={label}
    >
      <div className="flex flex-col items-center gap-1">
        <span className="text-[10px] text-gray-600">{label}</span>
        <span className="text-gray-500">— Ad slot {size === 'top' ? '728×90' : '300×250'} —</span>
      </div>
    </div>
  );
}
