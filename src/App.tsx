import { Navbar } from './components/Navbar';
import { Home } from './pages/Home';
import { View } from './pages/View';
import { Download } from './pages/Download';
import { Admin } from './pages/Admin';
import { navigate, useRoute } from './router';

function App() {
  const route = useRoute();

  let page;
  switch (route.path) {
    case '/view':
      page = <View />;
      break;
    case '/download':
      page = <Download />;
      break;
    case '/admin':
      page = <Admin />;
      break;
    case '/':
    default:
      page = <Home />;
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-white flex flex-col">
      {/* Subtle ambient background */}
      <div
        aria-hidden
        className="fixed inset-0 pointer-events-none opacity-40"
        style={{
          background:
            'radial-gradient(circle at 20% 0%, rgba(217,70,239,0.12), transparent 50%), radial-gradient(circle at 80% 100%, rgba(139,92,246,0.10), transparent 50%)',
        }}
      />
      <div className="relative flex flex-col flex-1">
        <Navbar />
        <main className="flex-1">{page}</main>
        <footer className="mt-12 border-t border-white/5 py-6 text-center text-xs text-gray-500">
          <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
            <p>© {new Date().getFullYear()} PixelVault. Curated wallpapers & shorts.</p>
            <button
              onClick={() => navigate('/admin')}
              className="text-gray-600 hover:text-gray-400 transition"
              title="Admin"
            >
              ·
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default App;
