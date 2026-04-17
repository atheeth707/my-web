// Basic frontend deterrents. NOT real security — anyone determined can
// still inspect the page. Real security must live on the server.

let installed = false;

export function installFrontendProtection() {
  if (installed || typeof window === 'undefined') return;
  installed = true;

  // Skip in dev so we don't fight ourselves while building.
  if ((import.meta as any).env?.DEV) return;

  // 1) Disable right-click context menu
  document.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    showWarning('Right-click is disabled on this site.');
  }, true);

  // 2) Block common devtools / view-source shortcuts
  document.addEventListener('keydown', (e) => {
    const key = (e.key || '').toLowerCase();

    // F12
    if (key === 'f12') { e.preventDefault(); showWarning('Developer tools shortcut disabled.'); return; }
    // Ctrl+U / Cmd+U  (view source)
    if ((e.ctrlKey || e.metaKey) && key === 'u') { e.preventDefault(); showWarning('View source disabled.'); return; }
    // Ctrl+Shift+I / Cmd+Opt+I  (DevTools)
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && key === 'i') { e.preventDefault(); showWarning('Developer tools shortcut disabled.'); return; }
    // Ctrl+Shift+J  (Console)
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && key === 'j') { e.preventDefault(); showWarning('Console shortcut disabled.'); return; }
    // Ctrl+Shift+C  (Inspector)
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && key === 'c') { e.preventDefault(); showWarning('Inspector shortcut disabled.'); return; }
    // Ctrl+S (save page)
    if ((e.ctrlKey || e.metaKey) && key === 's') { e.preventDefault(); return; }
    // PrintScreen
    if (key === 'printscreen' || key === 'printscreensysrq') {
      e.preventDefault();
      showWarning('⚠ Screenshot detection — this action is monitored.');
      // Clear clipboard as extra deterrent
      try { navigator.clipboard.writeText(''); } catch {}
      return;
    }
  }, true);

  // 3) Detect DevTools opening (heuristic: window vs viewport size delta).
  //    This is a best-effort signal — never rely on it for security.
  let warned = false;
  const threshold = 160;
  const check = () => {
    const widthDelta = window.outerWidth - window.innerWidth;
    const heightDelta = window.outerHeight - window.innerHeight;
    const open = widthDelta > threshold || heightDelta > threshold;
    if (open && !warned) {
      warned = true;
      showWarning('⚠ Developer tools detected. This site is monitored for security.');
    } else if (!open) {
      warned = false;
    }
  };
  setInterval(check, 1500);

  // 4) Discourage drag-saving images/videos
  document.addEventListener('dragstart', (e) => {
    const target = e.target as HTMLElement | null;
    if (target && (target.tagName === 'IMG' || target.tagName === 'VIDEO')) {
      e.preventDefault();
    }
  }, true);

  // 5) Disable copy on images
  document.addEventListener('copy', (e) => {
    const sel = window.getSelection?.();
    const anchor = sel?.anchorNode?.parentElement;
    if (anchor?.closest('.pv-protected')) {
      e.preventDefault();
      showWarning('Content copying is disabled.');
    }
  }, true);
}

let toastTimer: number | undefined;
function showWarning(message: string) {
  let el = document.getElementById('__pv_warn');
  if (!el) {
    el = document.createElement('div');
    el.id = '__pv_warn';
    el.style.cssText = [
      'position:fixed', 'left:50%', 'top:20px', 'transform:translateX(-50%)',
      'background:rgba(217,70,239,0.95)', 'color:#fff',
      'padding:10px 18px', 'border-radius:9999px',
      'font:600 13px/1.2 system-ui,-apple-system,sans-serif',
      'box-shadow:0 10px 30px rgba(0,0,0,0.5)',
      'z-index:2147483647', 'pointer-events:none',
      'opacity:0', 'transition:opacity 200ms ease',
    ].join(';');
    document.body.appendChild(el);
  }
  el.textContent = message;
  requestAnimationFrame(() => { if (el) el.style.opacity = '1'; });
  if (toastTimer) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => { if (el) el.style.opacity = '0'; }, 2500);
}
