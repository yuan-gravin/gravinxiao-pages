let region;
let toast;
let hideTimer;
let removeTimer;

const css = `
.gravin-toast-region {
  position: fixed;
  z-index: 2147483647;
  inset-inline: 1rem;
  bottom: calc(1rem + env(safe-area-inset-bottom, 0px));
  display: grid;
  justify-items: center;
  pointer-events: none;
}
.gravin-toast {
  box-sizing: border-box;
  max-inline-size: min(100%, 30rem);
  padding: .6rem .95rem;
  background: #f8f1e4;
  color: #302820;
  border: 1px solid #c6b39f;
  border-inline-start: 3px solid var(--gravin-toast-accent, #766247);
  border-radius: .4rem;
  box-shadow: 0 .2rem 1rem #20171024;
  font: 500 .9rem/1.45 system-ui, sans-serif;
  overflow-wrap: anywhere;
  white-space: pre-line;
  animation: gravin-toast-in 420ms both;
}
.gravin-toast[data-tone="success"] { --gravin-toast-accent: #4a684e; }
.gravin-toast[data-tone="error"] { --gravin-toast-accent: #9a3e35; }
.gravin-toast[data-tone="warning"] { --gravin-toast-accent: #895e22; }
.gravin-toast[data-leaving] { animation: gravin-toast-out 240ms both; }
@keyframes gravin-toast-in {
  0% { opacity: 0; transform: translateY(.65rem) scale(.97); }
  62% { opacity: 1; transform: translateY(-.14rem) scale(1.015); }
  82% { transform: translateY(.04rem) scale(.996); }
  100% { opacity: 1; transform: none; }
}
@keyframes gravin-toast-out {
  0% { opacity: 1; transform: none; }
  25% { transform: translateY(-.09rem); }
  100% { opacity: 0; transform: translateY(.55rem) scale(.98); }
}
@media (prefers-reduced-motion: reduce) {
  .gravin-toast, .gravin-toast[data-leaving] { animation: none; }
}
`;

export function showToast(message, { tone = 'info', duration = 2600 } = {}) {
  if (!region?.isConnected) {
    const style = document.createElement('style');
    style.textContent = css;
    document.head.append(style);
    region = document.createElement('div');
    region.className = 'gravin-toast-region';
    region.setAttribute('role', 'status');
    region.setAttribute('aria-live', 'polite');
    region.setAttribute('aria-atomic', 'true');
    (document.body ?? document.documentElement).append(region);
  }

  clearTimeout(hideTimer);
  clearTimeout(removeTimer);
  toast?.remove();

  const node = document.createElement('div');
  node.className = 'gravin-toast';
  node.dataset.tone = tone;
  toast = node;

  // Give assistive technology a rendering opportunity to register the live region.
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (toast !== node) return;
    node.textContent = String(message);
    region.append(node);
    const lifetime = Number.isFinite(duration) ? Math.max(0, duration) : 2600;
    hideTimer = setTimeout(() => {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        node.remove();
        return;
      }
      node.dataset.leaving = '';
      removeTimer = setTimeout(() => node.remove(), 240);
    }, lifetime);
  }));
}
