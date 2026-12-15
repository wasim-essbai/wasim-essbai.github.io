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

// Publications: rendered from publications.json, which a weekly GitHub Action
// refreshes from DBLP (see .github/workflows/update-publications.yml).
// The static list in index.html stays as a fallback if the fetch fails.
const OWN_NAME = 'Wasim Essbai';
const publicationList = document.querySelector('#publication-list');

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  for (const child of [].concat(children)) node.append(child);
  return node;
}

function renderPublication(pub) {
  const authors = el('p', { class: 'work-authors' });
  pub.authors.forEach((name, i) => {
    if (i) authors.append(', ');
    authors.append(name.replace(/ \d{4}$/, '') === OWN_NAME ? el('strong', {}, OWN_NAME) : name.replace(/ \d{4}$/, ''));
  });
  const links = el('p', { class: 'work-links' });
  if (pub.link) links.append(el('a', { href: pub.link, target: '_blank', rel: 'noreferrer' }, 'Paper ↗'));
  links.append(el('a', { href: pub.dblp, target: '_blank', rel: 'noreferrer' }, 'DBLP ↗'));

  return el('details', { class: 'work-item' }, [
    el('summary', {}, [
      el('span', { class: 'status' }, [pub.year, pub.venue].filter(Boolean).join(' · ')),
      el('span', { class: 'work-title' }, pub.title),
      el('span', { class: 'work-plus', 'aria-hidden': 'true' }, '+'),
    ]),
    el('div', { class: 'work-detail' }, [authors, links]),
  ]);
}

async function loadPublications() {
  if (!publicationList) return;
  try {
    const response = await fetch('./publications.json', { cache: 'no-cache' });
    if (!response.ok) return;
    const { publications } = await response.json();
    if (!Array.isArray(publications) || !publications.length) return;
    publicationList.replaceChildren(...publications.map(renderPublication));
  } catch {
    // keep the static fallback
  }
}

loadPublications();
