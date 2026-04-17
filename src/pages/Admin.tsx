import { useEffect, useState, useRef } from 'react';
import {
  adminAddItem,
  adminDeleteItem,
  apiCheckAuth,
  apiLogin,
  apiLogout,
  useItems,
} from '../store';
import type { MediaType } from '../types';

export function Admin() {
  const [authed, setAuthed] = useState<boolean | null>(null);

  useEffect(() => {
    let mounted = true;
    apiCheckAuth().then((ok) => { if (mounted) setAuthed(ok); });
    return () => { mounted = false; };
  }, []);

  if (authed === null) {
    return <div className="max-w-md mx-auto px-4 py-20 text-center text-gray-400">Checking session…</div>;
  }
  if (!authed) {
    return <Login onLogin={() => setAuthed(true)} />;
  }
  return <Panel onLogout={async () => { await apiLogout(); setAuthed(false); }} />;
}

function Login({ onLogin }: { onLogin: () => void }) {
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      const ok = await apiLogin(pw);
      if (ok) onLogin();
      else setErr('Incorrect password');
    } catch {
      setErr('Login failed. Check your connection.');
    } finally {
      setBusy(false);
      setPw('');
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="rounded-2xl bg-neutral-900 ring-1 ring-white/5 p-8 shadow-2xl">
        <div className="text-center mb-6">
          <div className="inline-flex w-14 h-14 rounded-2xl bg-gradient-to-br from-fuchsia-500 to-purple-600 items-center justify-center shadow-lg shadow-fuchsia-500/30 mb-3">
            <svg className="w-7 h-7 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="11" width="18" height="11" rx="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-white">Admin Access</h1>
          <p className="text-sm text-gray-400 mt-1">Server-validated login</p>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <input
            type="password"
            autoFocus
            value={pw}
            onChange={(e) => { setPw(e.target.value); setErr(''); }}
            placeholder="Password"
            autoComplete="current-password"
            className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-fuchsia-500/50 transition"
          />
          {err && <p className="text-sm text-red-400">{err}</p>}
          <button
            type="submit"
            disabled={busy}
            className="w-full py-3 rounded-lg bg-gradient-to-r from-fuchsia-500 to-purple-600 text-white font-semibold hover:opacity-90 transition disabled:opacity-50"
          >
            {busy ? 'Signing in…' : 'Sign In'}
          </button>
          <p className="text-xs text-gray-500 text-center leading-relaxed">
            🔒 Password verified server-side via <code className="bg-black/40 px-1.5 py-0.5 rounded">ADMIN_PASSWORD</code> env var.
          </p>
        </form>
      </div>
    </div>
  );
}

function Panel({ onLogout }: { onLogout: () => void }) {
  const { items } = useItems();
  const [tab, setTab] = useState<'upload' | 'manage'>('upload');

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Admin Panel</h1>
          <p className="text-sm text-gray-400">Manage your wallpapers and videos</p>
        </div>
        <button
          onClick={onLogout}
          className="text-sm px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white transition"
        >
          Sign Out
        </button>
      </div>

      <div className="flex gap-1 mb-6 p-1 bg-white/5 rounded-xl w-fit">
        {(['upload', 'manage'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition ${
              tab === t ? 'bg-fuchsia-500 text-white' : 'text-gray-400 hover:text-white'
            }`}
          >
            {t === 'manage' ? `Manage (${items.length})` : t}
          </button>
        ))}
      </div>

      {tab === 'upload' && <UploadForm />}
      {tab === 'manage' && <ManageList />}
    </div>
  );
}

// ---------------- Image compression helpers ----------------

/** Compress an image file to a data URL at reduced quality for gallery preview. */
function compressImage(file: File, maxDim: number, quality: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w > h) { h = Math.round((h * maxDim) / w); w = maxDim; }
          else { w = Math.round((w * maxDim) / h); h = maxDim; }
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = e.target?.result as string;
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

/** Read a file as a data URL (full quality for download). */
function readFileAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target?.result as string);
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

// ---------------- Upload Form ----------------

function UploadForm() {
  const [type, setType] = useState<MediaType>('image');
  const [title, setTitle] = useState('');
  const [src, setSrc] = useState('');
  const [thumbnail, setThumbnail] = useState('');
  const [downloadUrl, setDownloadUrl] = useState('');
  const [monetizedUrl, setMonetizedUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);

  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  async function handleImageFile(file: File) {
    setUploadProgress(10);
    try {
      // Compressed version for gallery preview (max 800px, 70% quality)
      const compressed = await compressImage(file, 800, 0.7);
      setUploadProgress(60);

      // Full-quality version for download (as data URL)
      const fullQuality = await readFileAsDataURL(file);
      setUploadProgress(90);

      setSrc(compressed);       // gallery shows compressed
      setDownloadUrl(fullQuality); // download gets full quality
      setThumbnail(compressed);
      setUploadProgress(100);
      setTimeout(() => setUploadProgress(0), 1000);
    } catch (e: any) {
      setErr(e?.message || 'Failed to process image');
      setUploadProgress(0);
    }
  }

  async function handleVideoFile(file: File) {
    setUploadProgress(10);
    try {
      // For videos, store as data URL (limited by browser storage)
      // Warn if file is too large
      if (file.size > 50 * 1024 * 1024) {
        setErr('Video file too large (max 50 MB). Please use a hosted URL instead.');
        setUploadProgress(0);
        return;
      }
      const dataUrl = await readFileAsDataURL(file);
      setUploadProgress(90);
      setSrc(dataUrl);
      setDownloadUrl(dataUrl);
      setUploadProgress(100);
      setTimeout(() => setUploadProgress(0), 1000);
    } catch (e: any) {
      setErr(e?.message || 'Failed to process video');
      setUploadProgress(0);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr('');
    if (!title.trim() || !src.trim()) {
      setErr('Title and media (URL or file upload) are required');
      return;
    }
    setBusy(true);
    try {
      await adminAddItem({
        type,
        title: title.trim(),
        src: src.trim(),
        thumbnail: thumbnail.trim() || undefined,
        downloadUrl: downloadUrl.trim() || src.trim(),
        monetizedUrl: monetizedUrl.trim() || undefined,
      });
      setTitle(''); setSrc(''); setThumbnail(''); setDownloadUrl(''); setMonetizedUrl('');
      if (imageInputRef.current) imageInputRef.current.value = '';
      if (videoInputRef.current) videoInputRef.current.value = '';
      setMsg('✓ Published successfully');
      setTimeout(() => setMsg(''), 3000);
    } catch (e: any) {
      setErr(e?.message || 'Failed to publish');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="rounded-2xl bg-neutral-900 ring-1 ring-white/5 p-6 space-y-5">
      {/* Type selector */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Type</label>
        <div className="flex gap-2">
          {(['image', 'video'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => { setType(t); setSrc(''); setThumbnail(''); setDownloadUrl(''); setUploadProgress(0); }}
              className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition ${
                type === t ? 'bg-fuchsia-500 text-white' : 'bg-white/5 text-gray-300 hover:bg-white/10'
              }`}
            >
              {t === 'image' ? '🖼 Wallpaper' : '🎬 Short Video'}
            </button>
          ))}
        </div>
      </div>

      {/* File upload */}
      <Field label={`Upload ${type === 'image' ? 'Image' : 'Video'} (or paste URL below)`}>
        <div className="space-y-3">
          {type === 'image' ? (
            <>
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleImageFile(file);
                }}
                className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-fuchsia-500/10 file:text-fuchsia-400 hover:file:bg-fuchsia-500/20 file:cursor-pointer"
              />
              <p className="text-xs text-gray-500">
                Images are auto-compressed for gallery preview. Full quality saved for download.
              </p>
            </>
          ) : (
            <>
              <input
                ref={videoInputRef}
                type="file"
                accept="video/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleVideoFile(file);
                }}
                className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-fuchsia-500/10 file:text-fuchsia-400 hover:file:bg-fuchsia-500/20 file:cursor-pointer"
              />
              <p className="text-xs text-gray-500">Max 50 MB. For larger videos, paste a hosted URL below.</p>
            </>
          )}

          {/* Upload progress */}
          {uploadProgress > 0 && uploadProgress < 100 && (
            <div className="w-full bg-neutral-800 rounded-full h-2 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-fuchsia-500 to-purple-600 transition-all duration-300 rounded-full"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          )}
          {uploadProgress === 100 && (
            <p className="text-xs text-emerald-400">✓ File processed and ready</p>
          )}
        </div>
      </Field>

      {/* Title */}
      <Field label="Title (SEO-friendly)" required>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. 4K Cyberpunk Neon City Wallpaper"
          className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-fuchsia-500/50 transition"
        />
      </Field>

      {/* Media URL (alternative to file upload) */}
      <Field label={`${type === 'image' ? 'Image' : 'Video'} URL (alternative)`}>
        <input
          type="url"
          value={src}
          onChange={(e) => setSrc(e.target.value)}
          placeholder="https://... (overrides file upload if provided)"
          className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-fuchsia-500/50 transition"
        />
        <p className="text-xs text-gray-500 mt-1">Paste a hosted URL (e.g. from your CDN, Cloudinary, or Imgur).</p>
      </Field>

      {/* Thumbnail for videos */}
      {type === 'video' && (
        <Field label="Thumbnail URL (optional, recommended for videos)">
          <input
            type="url"
            value={thumbnail}
            onChange={(e) => setThumbnail(e.target.value)}
            placeholder="https://... (poster image)"
            className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-fuchsia-500/50 transition"
          />
        </Field>
      )}

      {/* Download URL */}
      <Field label="Final Download URL (optional, defaults to media URL)">
        <input
          type="url"
          value={downloadUrl}
          onChange={(e) => setDownloadUrl(e.target.value)}
          placeholder="https://... (high-res / direct download)"
          className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-fuchsia-500/50 transition"
        />
      </Field>

      {/* Monetized link */}
      <Field label="Monetized Link (ShrinkMe / Linkvertise / etc.)">
        <input
          type="url"
          value={monetizedUrl}
          onChange={(e) => setMonetizedUrl(e.target.value)}
          placeholder="https://shrinkme.io/xxxxx"
          className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-fuchsia-500/50 transition"
        />
        <p className="text-xs text-gray-500 mt-1">
          Users will be redirected here first, then to the final download.
        </p>
      </Field>

      {/* Submit */}
      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={busy}
          className="px-6 py-2.5 rounded-lg bg-gradient-to-r from-fuchsia-500 to-purple-600 text-white font-semibold hover:opacity-90 transition disabled:opacity-50"
        >
          {busy ? 'Publishing…' : 'Publish'}
        </button>
        {msg && <span className="text-sm text-emerald-400">{msg}</span>}
        {err && <span className="text-sm text-red-400">{err}</span>}
      </div>
    </form>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-300 mb-2">
        {label} {required && <span className="text-fuchsia-400">*</span>}
      </label>
      {children}
    </div>
  );
}

// ---------------- Manage List ----------------

function ManageList() {
  const { items, loading } = useItems();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  async function remove(id: string) {
    setBusyId(id);
    try {
      await adminDeleteItem(id);
      setConfirmDelete(null);
    } catch (e: any) {
      alert(e?.message || 'Failed to delete');
    } finally {
      setBusyId(null);
    }
  }

  if (loading) {
    return <div className="rounded-2xl bg-neutral-900 ring-1 ring-white/5 p-12 text-center text-gray-400">Loading…</div>;
  }
  if (items.length === 0) {
    return (
      <div className="rounded-2xl bg-neutral-900 ring-1 ring-white/5 p-12 text-center text-gray-400">
        No items yet. Use the Upload tab to add some.
      </div>
    );
  }
  return (
    <div className="rounded-2xl bg-neutral-900 ring-1 ring-white/5 divide-y divide-white/5">
      {items.map((it) => (
        <div key={it.id} className="flex items-center gap-4 p-3 sm:p-4">
          <div className="w-16 h-16 rounded-lg overflow-hidden bg-neutral-800 shrink-0">
            <img
              src={it.thumbnail || it.src}
              alt={it.title}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white font-medium truncate">{it.title}</p>
            <p className="text-xs text-gray-500 mt-0.5">
              {it.type === 'video' ? '🎬 Video' : '🖼 Image'} •{' '}
              {it.monetizedUrl ? '🔗 Monetized' : '⚡ Direct'} •{' '}
              {new Date(it.createdAt).toLocaleDateString()}
            </p>
          </div>
          {confirmDelete === it.id ? (
            <div className="flex gap-2 shrink-0">
              <button
                onClick={() => remove(it.id)}
                disabled={busyId === it.id}
                className="px-3 py-1.5 rounded-lg bg-red-500 text-white text-sm font-medium hover:bg-red-600 transition disabled:opacity-50"
              >
                {busyId === it.id ? 'Deleting…' : 'Confirm'}
              </button>
              <button
                onClick={() => setConfirmDelete(null)}
                className="px-3 py-1.5 rounded-lg bg-white/10 text-gray-300 text-sm font-medium hover:bg-white/20 transition"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmDelete(it.id)}
              className="px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 text-sm font-medium transition"
            >
              Delete
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
