// FoodWorld AI — Client JS

// Flash message auto-hide
document.addEventListener('DOMContentLoaded', () => {
  // Welcome message
  const params = new URLSearchParams(window.location.search);
  if (params.get('welcome') === '1') {
    showToast('🎉 Bienvenue sur FoodWorld AI !', 'success');
    window.history.replaceState({}, '', window.location.pathname);
  }

  // Limite atteinte
  document.querySelectorAll('[data-limit-check]').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      // géré côté serveur
    });
  });
});

// Toast notification
function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.style.cssText = `
    position: fixed; bottom: 2rem; right: 2rem; z-index: 9999;
    background: ${type === 'success' ? '#1a3a2a' : '#c0392b'};
    color: #f8f4ec; padding: 1rem 1.5rem; border-radius: 12px;
    box-shadow: 0 8px 32px rgba(0,0,0,0.2); font-size: 0.9rem;
    animation: slideIn 0.3s ease; max-width: 320px;
  `;
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 4000);
}

// PWA Service Worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}
