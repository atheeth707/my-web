import { useState, useEffect } from 'react';
import { navigate, useRoute } from '../router';

export function Navbar() {
  const route = useRoute();
  const [search, setSearch] = useState(route.query.q || '');

  useEffect(() => {
    setSearch(route.query.q || '');
  }, [route.query.q]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const q = search.trim();
    navigate(q ? `/?q=${encodeURIComponent(q)}` : '/');
  }

  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-black/70 border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-3 sm:gap-6">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 group shrink-0"
          aria-label="PixelVault home"
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-fuchsia-500 via-purple-500 to-indigo-500 flex items-center justify-center shadow-lg shadow-fuchsia-500/30 group-hover:scale-110 transition-transform">
            <svg viewBox="0 0 24 24" className="w-4 h-4 text-white" fill="currentColor">
              <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />
            </svg>
          </div>
          <span className="font-bold text-lg sm:text-xl tracking-tight text-white hidden sm:inline">
            Pixel<span className="text-fuchsia-400">Vault</span>
          </span>
        </button>

        <nav className="flex items-center gap-1 sm:gap-2">
          <button
            onClick={() => navigate('/')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
              route.path === '/' ? 'bg-white/10 text-white' : 'text-gray-300 hover:text-white hover:bg-white/5'
            }`}
          >
            Home
          </button>
        </nav>

        <form onSubmit={submit} className="flex-1 max-w-md ml-auto">
          <div className="relative">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search wallpapers & videos..."
              className="w-full bg-white/5 border border-white/10 rounded-full pl-9 pr-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-fuchsia-500/50 focus:bg-white/10 transition"
            />
          </div>
        </form>
      </div>
    </header>
  );
}
