(() => {
  try { const theme = localStorage.getItem('jaden-theme'); if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme; } catch (_) {}
})();
