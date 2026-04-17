import { useEffect, useState } from 'react';
import { useItem } from '../store';
import { navigate, useRoute } from '../router';
import { AdBanner } from '../components/AdBanner';

export function Download() {
  const route = useRoute();
  const id = route.params.id;
  const { item, loading } = useItem(id);
  const [countdown, setCountdown] = useState(5);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!item) return;
    if (countdown <= 0) {
      setReady(true);
      return;
    }
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown, item]);

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center text-gray-400">Loading…</div>
    );
  }

  if (!item) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-white mb-2">Not found</h2>
        <button
          onClick={() => navigate('/')}
          className="px-5 py-2 rounded-full bg-fuchsia-500 text-white font-medium hover:bg-fuchsia-600 transition"
        >
          ← Back to Home
        </button>
      </div>
    );
  }

  function startDownload() {
    if (!item) return;
    // Step 1: open monetized link in a new tab (if provided)
    if (item.monetizedUrl && item.monetizedUrl.trim()) {
      window.open(item.monetizedUrl, '_blank', 'noopener,noreferrer');
    }
    // Step 2: trigger final download
    const a = document.createElement('a');
    a.href = item.downloadUrl || item.src;
    a.download = item.title.replace(/[^\w\-]+/g, '_') + (item.type === 'video' ? '.mp4' : '.jpg');
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <AdBanner size="top" label="Sponsored" />
      </div>

      <div className="rounded-2xl bg-neutral-900 ring-1 ring-white/5 p-6 sm:p-8 shadow-2xl shadow-black/40">
        <div className="flex flex-col sm:flex-row gap-5 items-start">
          <div className="w-full sm:w-32 aspect-square rounded-xl overflow-hidden bg-neutral-800 shrink-0 relative pv-protected">
            <img
              src={item.thumbnail || item.src}
              alt={item.title}
              className="w-full h-full object-cover select-none"
              draggable={false}
              onContextMenu={(e) => e.preventDefault()}
            />
            {/* Watermark overlay */}
            <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden" aria-hidden>
              <div className="watermark-grid">
                {Array.from({ length: 12 }).map((_, i) => (
                  <div key={i} className="watermark-grid-item">
                    <span className="watermark-text-sm">PIXELVAULT</span>
                  </div>
                ))}
              </div>
              {/* Center badge */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="bg-black/50 backdrop-blur-[1px] rounded px-1.5 py-0.5 border border-white/10">
                  <span className="text-[7px] font-bold text-white/50 tracking-wider uppercase whitespace-nowrap">
                    🔒 Watermarked
                  </span>
                </div>
              </div>
            </div>
            {/* Transparent protection overlay */}
            <div className="absolute inset-0 z-20" />
          </div>
          <div className="flex-1">
            <p className="text-xs uppercase tracking-wider text-fuchsia-400 mb-1">
              {item.type === 'video' ? 'Short Video' : 'Wallpaper'}
            </p>
            <h1 className="text-xl sm:text-2xl font-bold text-white leading-tight">{item.title}</h1>
            <p className="mt-2 text-sm text-gray-400">
              Your download is being prepared. {item.monetizedUrl ? 'You will be redirected through our partner link, then your file will start automatically.' : 'Click the button below to download.'}
            </p>
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-white/5">
          {!ready ? (
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-fuchsia-500/10 ring-2 ring-fuchsia-500/30 mb-3">
                <span className="text-3xl font-bold text-fuchsia-400 tabular-nums">{countdown}</span>
              </div>
              <p className="text-gray-400 text-sm">Preparing your download…</p>
            </div>
          ) : (
            <button
              onClick={startDownload}
              className="w-full inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-gradient-to-r from-fuchsia-500 to-purple-600 hover:from-fuchsia-600 hover:to-purple-700 text-white font-bold text-lg shadow-lg shadow-fuchsia-500/30 hover:shadow-fuchsia-500/50 hover:scale-[1.01] transition"
            >
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Continue to Download
            </button>
          )}

          <button
            onClick={() => navigate(`/view/${item.id}`)}
            className="block mx-auto mt-4 text-sm text-gray-400 hover:text-white transition"
          >
            ← Cancel and go back
          </button>
        </div>
      </div>

      <div className="mt-6">
        <AdBanner size="inline" label="Sponsored" />
      </div>
    </div>
  );
}
