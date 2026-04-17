import { useEffect } from 'react';
import { useItem } from '../store';
import { navigate, useRoute } from '../router';
import { AdBanner } from '../components/AdBanner';

export function View() {
  const route = useRoute();
  const id = route.params.id;
  const { item, loading } = useItem(id);

  useEffect(() => {
    if (item) {
      document.title = `${item.title} — PixelVault`;
      const meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute('content', `Download ${item.title} — high-quality ${item.type === 'video' ? 'short video' : 'HD wallpaper'} from PixelVault.`);
    }
    return () => {
      document.title = 'PixelVault — HD Wallpapers & Short Videos';
    };
  }, [item]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
        <div className="aspect-video rounded-2xl bg-neutral-900 animate-pulse" />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-white mb-2">Not found</h2>
        <p className="text-gray-400 mb-6">This wallpaper or video doesn't exist.</p>
        <button
          onClick={() => navigate('/')}
          className="px-5 py-2 rounded-full bg-fuchsia-500 text-white font-medium hover:bg-fuchsia-600 transition"
        >
          ← Back to Home
        </button>
      </div>
    );
  }

  function handleDownload() {
    navigate(`/download/${item!.id}`);
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
      {/* Back */}
      <button
        onClick={() => navigate('/')}
        className="mb-4 inline-flex items-center gap-1 text-sm text-gray-400 hover:text-white transition"
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="m15 18-6-6 6-6" />
        </svg>
        Back to gallery
      </button>

      {/* Media — with watermark overlay */}
      <div className="rounded-2xl overflow-hidden bg-neutral-900 ring-1 ring-white/5 shadow-2xl shadow-black/50 relative pv-protected">
        {item.type === 'video' ? (
          <div className="relative">
            <video
              src={item.src}
              controls
              playsInline
              poster={item.thumbnail}
              className="w-full max-h-[75vh] bg-black"
              onContextMenu={(e) => e.preventDefault()}
            />
            {/* Video watermark overlay */}
            <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden" aria-hidden>
              {/* Repeating diagonal watermark */}
              <div className="watermark-grid">
                {Array.from({ length: 20 }).map((_, i) => (
                  <div key={i} className="watermark-grid-item">
                    <span className="watermark-text-lg">PIXELVAULT</span>
                  </div>
                ))}
              </div>
            </div>
            {/* Transparent protection overlay */}
            <div className="absolute inset-0 z-20" />
          </div>
        ) : (
          <div className="relative">
            <img
              src={item.src}
              alt={item.title}
              className="w-full max-h-[75vh] object-contain bg-black select-none"
              draggable={false}
              onContextMenu={(e) => e.preventDefault()}
            />
            {/* ═══════════════════════════════════════════════════ */}
            {/*  WATERMARK — diagonal repeating pattern + badge   */}
            {/* ═══════════════════════════════════════════════════ */}
            <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden" aria-hidden>
              {/* Repeating diagonal watermark text */}
              <div className="watermark-grid">
                {Array.from({ length: 20 }).map((_, i) => (
                  <div key={i} className="watermark-grid-item">
                    <span className="watermark-text-lg">PIXELVAULT</span>
                  </div>
                ))}
              </div>

              {/* Center watermark badge */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="bg-black/50 backdrop-blur-sm rounded-xl px-6 py-4 border border-white/10 text-center">
                  <div className="flex items-center gap-2 mb-1">
                    <svg className="w-5 h-5 text-fuchsia-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                    <span className="text-sm font-bold text-white/90 tracking-wider uppercase">
                      PixelVault
                    </span>
                  </div>
                  <p className="text-xs text-white/60 font-medium">
                    Download to get without watermark
                  </p>
                </div>
              </div>
            </div>

            {/* Transparent protection overlay */}
            <div className="absolute inset-0 z-20" />
          </div>
        )}
      </div>

      {/* Watermark notice bar */}
      <div className="mt-3 flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-fuchsia-500/5 border border-fuchsia-500/10">
        <svg className="w-4 h-4 text-fuchsia-400 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="16" x2="12" y2="12" />
          <line x1="12" y1="8" x2="12.01" y2="8" />
        </svg>
        <span className="text-xs text-fuchsia-300/80 font-medium">
          Preview shows watermarked version. <span className="text-white/70">Download to get the original without watermark.</span>
        </span>
      </div>

      {/* Info */}
      <div className="mt-5">
        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">{item.title}</h1>
        <p className="text-xs text-gray-500 mt-1 uppercase tracking-wider">
          {item.type === 'video' ? 'Short Video' : 'Wallpaper'} • Added{' '}
          {new Date(item.createdAt).toLocaleDateString()}
        </p>
      </div>

      {/* Download button */}
      <div className="mt-6">
        <button
          onClick={handleDownload}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-gradient-to-r from-fuchsia-500 to-purple-600 hover:from-fuchsia-600 hover:to-purple-700 text-white font-semibold shadow-lg shadow-fuchsia-500/30 hover:shadow-fuchsia-500/50 hover:scale-[1.02] transition"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          Download {item.type === 'video' ? 'Video' : 'Wallpaper'} — No Watermark
        </button>
      </div>

      {/* Ad below download */}
      <div className="mt-8">
        <AdBanner size="inline" label="Sponsored" />
      </div>
    </div>
  );
}
