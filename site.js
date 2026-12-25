(() => {
  const root = document.documentElement, theme = document.getElementById('theme-toggle');
  const apply = (mode) => {
    root.dataset.theme = mode;
    theme.textContent = mode === 'light' ? 'Dark mode' : 'Light mode';
    theme.setAttribute('aria-label', 'Switch to ' + (mode === 'light' ? 'dark' : 'light') + ' mode');
    document.querySelector('meta[name="theme-color"]').content = mode === 'light' ? '#eaf7ff' : '#0a1a28';
  };
  apply(root.dataset.theme || 'dark');
  theme.addEventListener('click', () => {
    const mode = root.dataset.theme === 'light' ? 'dark' : 'light';
    apply(mode); try { localStorage.setItem('jaden-theme', mode); } catch (_) {}
  });
  const button = document.getElementById('mb'), links = document.getElementById('nl');
  const setMenu = (open) => { links.classList.toggle('active', open); button.setAttribute('aria-expanded', String(open)); };
  button.addEventListener('click', () => setMenu(!links.classList.contains('active')));
  links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && links.classList.contains('active')) { setMenu(false); button.focus(); } });
  document.addEventListener('click', e => { if (!e.target.closest('nav')) setMenu(false); });
})();
