import type { MediaItem } from '../types';
import { navigate } from '../router';

interface Props {
  item: MediaItem;
}

export function MediaCard({ item }: Props) {
  const thumb = item.thumbnail || item.src;

  return (
    <button
      onClick={() => navigate(`/view/${item.id}`)}
      className="group relative block w-full overflow-hidden rounded-2xl bg-neutral-900 shadow-lg shadow-black/40 ring-1 ring-white/5 hover:ring-fuchsia-500/40 hover:shadow-fuchsia-500/10 transition-all duration-300 text-left"
    >
      <div className="aspect-[3/4] w-full overflow-hidden bg-neutral-800 relative">
        {item.type === 'video' && !item.thumbnail ? (
          <video
            src={item.src}
            preload="metadata"
            muted
            playsInline
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <img
            src={thumb}
            alt={item.title}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            draggable={false}
          />
        )}

        {/* ═══════════════════════════════════════════ */}
        {/*  WATERMARK — diagonal repeating pattern    */}
        {/* ═══════════════════════════════════════════ */}
        <div className="absolute inset-0 z-10 pointer-events-none overflow-hidden" aria-hidden>
          {/* Repeating diagonal watermark text */}
          <div className="watermark-grid">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="watermark-grid-item">
                <span className="watermark-text-sm">PIXELVAULT</span>
              </div>
            ))}
          </div>
          {/* Center badge */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="bg-black/40 backdrop-blur-[2px] rounded-lg px-3 py-1.5 border border-white/10">
              <span className="text-[10px] font-bold text-white/60 tracking-wider uppercase whitespace-nowrap">
                🔒 Download for full quality
              </span>
            </div>
          </div>
        </div>

        {/* Transparent protection overlay — prevents right-click / drag-save */}
        <div className="absolute inset-0 z-15" />
      </div>

      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-90 group-hover:opacity-100 transition z-20" />

      {/* Type badge */}
      <div className="absolute top-2 left-2 flex items-center gap-1 px-2 py-1 rounded-full bg-black/60 backdrop-blur text-[10px] uppercase tracking-wider font-semibold text-white z-30">
        {item.type === 'video' ? (
          <>
            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
            Video
          </>
        ) : (
          <>
            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="9" cy="9" r="2" />
              <path d="m21 15-5-5L5 21" />
            </svg>
            Photo
          </>
        )}
      </div>

      {/* Play icon for videos */}
      {item.type === 'video' && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30">
          <div className="w-12 h-12 rounded-full bg-black/50 backdrop-blur flex items-center justify-center group-hover:scale-110 group-hover:bg-fuchsia-500/80 transition">
            <svg className="w-5 h-5 text-white ml-0.5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
        </div>
      )}

      {/* Title */}
      <div className="absolute bottom-0 left-0 right-0 p-3 z-30">
        <h3 className="text-sm font-semibold text-white line-clamp-2 group-hover:text-fuchsia-300 transition">
          {item.title}
        </h3>
      </div>
    </button>
  );
}
