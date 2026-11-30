'use strict';
const root = document.documentElement;
const themeButton = document.querySelector('.theme-toggle');
function updateThemeLabel() {
  if (themeButton) {
    themeButton.setAttribute('aria-label', root.dataset.theme === 'dark' ? 'Activer le thème clair' : 'Activer le thème sombre');
    themeButton.title = themeButton.getAttribute('aria-label');
  }
}
updateThemeLabel();
themeButton?.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('warren-theme', root.dataset.theme); } catch (_) {}
  updateThemeLabel();
});
const menuToggle = document.getElementById('menu-toggle');
const navigation = document.getElementById('navigation');
function closeMenu() {
  navigation?.classList.remove('is-open');
  menuToggle?.setAttribute('aria-expanded', 'false');
}
menuToggle?.addEventListener('click', () => {
  const open = menuToggle.getAttribute('aria-expanded') !== 'true';
  navigation?.classList.toggle('is-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
});
navigation?.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuToggle?.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menuToggle.focus();
  }
});
document.addEventListener('click', event => {
  if (menuToggle && !event.target.closest('.site-header')) closeMenu();
});
window.matchMedia('(min-width: 761px)').addEventListener('change', event => {
  if (event.matches) closeMenu();
});
const cards = [...document.querySelectorAll('.project-card')];
const filters = [...document.querySelectorAll('[data-filter]')];
filters.forEach(button => button.addEventListener('click', () => {
  const category = button.dataset.filter;
  filters.forEach(filter => filter.setAttribute('aria-pressed', String(filter === button)));
  let count = 0;
  cards.forEach(card => {
    card.hidden = category !== 'all' && card.dataset.category !== category;
    if (!card.hidden) count++;
  });
  const status = document.getElementById('project-count');
  if (status) status.textContent = count + (count === 1 ? ' projet' : ' projets');
}));
document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
const sections = [...document.querySelectorAll('main > section[id]')];
const navLinks = [...document.querySelectorAll('#navigation a[href^="#"]')];
if ('IntersectionObserver' in window && sections.length && navLinks.length) {
  const observer = new IntersectionObserver(entries => {
    const active = entries.filter(entry => entry.isIntersecting).sort((a,b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (active) navLinks.forEach(link => {
      if (link.hash === '#' + active.target.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }, {rootMargin: '-15% 0px -45% 0px', threshold: [0, 0.2, 0.6]});
  sections.forEach(section => observer.observe(section));
}
const form = document.getElementById('contact-form');
form?.addEventListener('submit', event => {
  event.preventDefault();
  const status = document.getElementById('form-status');
  const data = new FormData(form);
  const name = String(data.get('name') || '').trim();
  const email = String(data.get('email') || '').trim();
  const message = String(data.get('message') || '').trim();
  if (!name || !email || !message) {
    status.textContent = 'Merci de renseigner votre nom, votre email et votre message.';
    return;
  }
  const subject = String(data.get('subject') || '').trim() || 'Contact depuis le portfolio';
  const body = 'Nom : ' + name + '\nEmail : ' + email + '\n\n' + message;
  status.textContent = 'Votre application mail va s’ouvrir. Envoyez le message depuis celle-ci. Si rien ne s’ouvre, écrivez à warrenshamir10@gmail.com.';
  window.location.href = 'mailto:warrenshamir10@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
});
