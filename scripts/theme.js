/**
 * Theme management (Light / Dark mode persisted in localStorage).
 */
export function initTheme() {
  const themeToggle = document.getElementById('themeToggle');
  const html = document.documentElement;
  const savedTheme = localStorage.getItem('ks_theme') || 'dark';

  html.setAttribute('data-theme', savedTheme);

  if (!themeToggle) return;

  themeToggle.setAttribute('aria-pressed', String(savedTheme === 'light'));

  themeToggle.addEventListener('click', () => {
    const currentTheme = html.getAttribute('data-theme');
    const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', nextTheme);
    localStorage.setItem('ks_theme', nextTheme);
    themeToggle.setAttribute('aria-pressed', String(nextTheme === 'light'));
  });
}
