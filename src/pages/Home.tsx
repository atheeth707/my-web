import { useMemo } from 'react';
import { useItems } from '../store';
import { MediaCard } from '../components/MediaCard';
import { AdBanner } from '../components/AdBanner';
import { useRoute } from '../router';

export function Home() {
  const { items, loading } = useItems();
  const route = useRoute();
  const q = (route.query.q || '').toLowerCase().trim();

  const filtered = useMemo(() => {
    if (!q) return items;
    return items.filter((i) => i.title.toLowerCase().includes(q));
  }, [items, q]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      {/* Top ad banner */}
      <div className="mb-6">
        <AdBanner size="top" label="Sponsored" />
      </div>

      {/* Hero / heading */}
      {!q && (
        <div className="mb-8 text-center sm:text-left">
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-br from-white via-fuchsia-100 to-purple-300 bg-clip-text text-transparent">
            HD Wallpapers & Short Videos
          </h1>
          <p className="mt-2 text-gray-400 text-sm sm:text-base max-w-2xl">
            A handpicked collection of stunning 4K wallpapers and viral short clips. Free to download.
          </p>
        </div>
      )}

      {q && (
        <div className="mb-6">
          <p className="text-gray-400 text-sm">
            {filtered.length} result{filtered.length === 1 ? '' : 's'} for{' '}
            <span className="text-white font-medium">"{q}"</span>
          </p>
        </div>
      )}

      {loading && items.length === 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="aspect-[3/4] rounded-2xl bg-neutral-900 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-20 text-center">
          <div className="text-5xl mb-3">🔍</div>
          <p className="text-gray-400">No wallpapers or videos found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
          {filtered.map((item) => (
            <MediaCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
