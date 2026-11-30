/* Applied before first paint; storage may be unavailable in private browsing. */
(function () {
  let theme;
  try { theme = localStorage.getItem('warren-theme') || localStorage.getItem('theme'); } catch (_) {}
  if (theme !== 'light' && theme !== 'dark') {
    theme = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }
  document.documentElement.dataset.theme = theme;
})();
