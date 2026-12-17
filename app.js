const menu = document.querySelector('.menu');
const nav = document.querySelector('#navigation');
function closeMenu() {
  if (nav.open) nav.close();
  menu.setAttribute('aria-expanded', 'false');
}
menu.addEventListener('click', () => {
  nav.showModal();
  menu.setAttribute('aria-expanded', 'true');
});
document.querySelector('.drawer-close').addEventListener('click', closeMenu);
nav.addEventListener('close', () => menu.setAttribute('aria-expanded', 'false'));
nav.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
nav.addEventListener('click', event => {
  if (event.target !== nav) return;
  const bounds = nav.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closeMenu();
});
const filters = [...document.querySelectorAll('[data-filter]')];
function selectFilter(category) {
  filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === category)));
  document.querySelectorAll('.project').forEach(project => {
    project.hidden = category !== 'all' && !project.dataset.tags.split(' ').includes(category);
  });
  const count = document.querySelectorAll('.project:not([hidden])').length;
  document.querySelector('#filter-status').textContent = `${count} projects shown`;
}
filters.forEach(button => button.addEventListener('click', () => selectFilter(button.dataset.filter)));
document.querySelectorAll('[data-select]').forEach(link => {
  link.addEventListener('click', () => selectFilter(link.dataset.select));
});
function loadGallery(details) {
  if (!details.open) return;
  details.querySelectorAll('img[data-src]').forEach(image => {
    image.src = image.dataset.src;
    delete image.dataset.src;
  });
}
const projectGrid = document.querySelector('.projects');
projectGrid.addEventListener('toggle', event => {
  if (event.target.matches('.project details')) loadGallery(event.target);
}, true);
projectGrid.addEventListener('click', event => {
    const link = event.target.closest('[data-open-case]');
    if (!link) return;
    const target = document.querySelector(link.getAttribute('href'));
    const details = target?.matches('details') ? target : target?.querySelector('details');
    if (details) { details.open = true; loadGallery(details); }
    if (target?.closest('.project')?.hidden) selectFilter('all');
});

// Pages CMS saves projects.json. Read its latest deployed version on each visit.
// Keep the pre-rendered content when offline or opening index.html directly.
if (location.protocol === 'https:' || location.protocol === 'http:') {
  fetch('./projects.json', {cache: 'no-cache'})
    .then(response => { if (!response.ok) throw Error('Project data unavailable'); return response.json(); })
    .then(data => {
      if (!Array.isArray(data)) return;
      const initial = JSON.parse(document.querySelector('#project-data').textContent);
      if (JSON.stringify(data) === JSON.stringify(initial)) return;
      const selected = document.querySelector('[data-filter][aria-pressed="true"]')?.dataset.filter || 'all';
      projectGrid.innerHTML = ProjectRenderer.renderProjects(data);
      selectFilter(selected);
    })
    .catch(() => { /* Keep the static project content available. */ });
}

const motionButton = document.querySelector('.motion-toggle');
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const hero = document.querySelector('.hero');
const orbitField = document.querySelector('.orbit-field');
const rotatingLabel = document.querySelector('.rotating-label');
const labels = ['Identity', 'Graphics', 'Space', 'Architecture'];
let paused = false;
let labelIndex = 0;
const wordmark = document.querySelector('.brand-wordmark');
const wordmarks = [['Mohammed', 'Hawaj'], ['Architect'], ['Graphic', 'Designer']];
let wordmarkIndex = 0;
motionButton.addEventListener('click', () => {
  paused = !paused;
  document.body.classList.toggle('motion-paused', paused);
  motionButton.setAttribute('aria-pressed', String(paused));
  motionButton.setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation');
  motionButton.textContent = paused ? '▶' : 'Ⅱ';
  orbitField.style.removeProperty('--shift-x');
  orbitField.style.removeProperty('--shift-y');
});
hero.addEventListener('pointermove', event => {
  if (paused || motionPreference.matches || event.pointerType !== 'mouse') return;
  const bounds = hero.getBoundingClientRect();
  orbitField.style.setProperty('--shift-x', `${((event.clientX - bounds.left) / bounds.width - .5) * 32}px`);
  orbitField.style.setProperty('--shift-y', `${((event.clientY - bounds.top) / bounds.height - .5) * 24}px`);
});
hero.addEventListener('pointerleave', () => {
  orbitField.style.removeProperty('--shift-x');
  orbitField.style.removeProperty('--shift-y');
});
window.setInterval(() => {
  if (paused || motionPreference.matches || document.hidden) return;
  labelIndex = (labelIndex + 1) % labels.length;
  rotatingLabel.textContent = labels[labelIndex];
}, 3500);
window.setInterval(() => {
  if (paused || motionPreference.matches || document.hidden) return;
  wordmarkIndex = (wordmarkIndex + 1) % wordmarks.length;
  wordmark.replaceChildren(...wordmarks[wordmarkIndex].map(text => {
    const line = document.createElement('span');
    line.textContent = text;
    return line;
  }));
  wordmark.classList.remove('changing');
  void wordmark.offsetWidth;
  wordmark.classList.add('changing');
}, 1000);
