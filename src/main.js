const header = document.querySelector('#site-header');
const homePage = document.querySelector('#home-page');
const beyondPage = document.querySelector('#beyond-page');
const menu = document.querySelector('#mobile-menu');
const menuToggle = document.querySelector('#menu-toggle');
const menuLabel = menuToggle.querySelector('span');
let lastMenuFocus = null;

function setMenu(open) {
  if (open) lastMenuFocus = document.activeElement;
  menu.hidden = !open;
  document.body.classList.toggle('menu-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuLabel.textContent = open ? 'Close' : 'Menu';
  header.classList.toggle('menu-active', open);
  if (open) menu.querySelector('a').focus();
  else if (lastMenuFocus === menuToggle) menuToggle.focus();
}

menuToggle.addEventListener('click', () => {
  setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
});

menu.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !menu.hidden) {
    setMenu(false);
    menuToggle.focus();
  }
});

function updateHeader() {
  const onDarkOpening = location.hash !== '#/beyond' && window.scrollY < window.innerHeight - 100 && menu.hidden;
  header.classList.toggle('scrolled', !onDarkOpening);
  header.classList.toggle('light-header', !onDarkOpening);
}

function route() {
  const beyond = location.hash === '#/beyond';
  homePage.hidden = beyond;
  beyondPage.hidden = !beyond;
  document.title = beyond ? 'Beyond research — Wasim Essbai' : 'Wasim Essbai — Researcher';
  setMenu(false);

  if (beyond) {
    window.scrollTo({ top: 0, behavior: 'instant' });
  } else if (location.hash && location.hash !== '#top') {
    const target = document.getElementById(location.hash.slice(1));
    if (target) requestAnimationFrame(() => target.scrollIntoView({ block: 'start' }));
  } else if (location.hash === '#top') {
    requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  }
  updateHeader();
}

window.addEventListener('hashchange', route);
window.addEventListener('scroll', updateHeader, { passive: true });
window.addEventListener('resize', () => {
  if (window.innerWidth >= 1024 && !menu.hidden) setMenu(false);
});

route();
