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
const projectGrid = document.querySelector('.projects');
const initialProjects = JSON.parse(document.querySelector('#project-data').textContent);
projectGrid.innerHTML = ProjectRenderer.renderProjects(initialProjects);
const initialFilter = new URLSearchParams(location.search).get('filter');
if (filters.some(button => button.dataset.filter === initialFilter)) selectFilter(initialFilter);

// Pages CMS saves projects.json. Read its latest deployed version on each visit.
// Keep the pre-rendered content when offline or opening index.html directly.
if (location.protocol === 'https:' || location.protocol === 'http:') {
  fetch('./projects.json', {cache: 'no-cache'})
    .then(response => { if (!response.ok) throw Error('Project data unavailable'); return response.json(); })
    .then(data => {
      if (!Array.isArray(data)) return;


      const selected = document.querySelector('[data-filter][aria-pressed="true"]')?.dataset.filter || 'all';
      projectGrid.innerHTML = ProjectRenderer.renderProjects(data);
      selectFilter(selected);
    })
    .catch(() => { /* Keep the static project content available. */ });
}

const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const hero = document.querySelector('.hero');
const orbitField = document.querySelector('.orbit-field');
const rotatingLabel = document.querySelector('.rotating-label');
const labels = ['Identity', 'Graphics', 'Space', 'Architecture'];
let paused = false;
let labelIndex = 0;
document.addEventListener('motionchange', event => {
  paused = event.detail;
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

// Each letter follows a small spring. Pointer proximity pushes it aside.
const nameButton = document.querySelector('.name-play');
const letters = [...nameButton.querySelectorAll('.name-line > span')].map(element => ({
  element, x: 0, y: 0, angle: 0, vx: 0, vy: 0, va: 0, cx: 0, cy: 0
}));
let pointer = null;
let frame = 0;
let lastTime = 0;
function measureLetters() {
  letters.forEach(letter => {
    letter.element.style.transform = '';
    const rect = letter.element.getBoundingClientRect();
    letter.cx = rect.left + window.scrollX + rect.width / 2;
    letter.cy = rect.top + window.scrollY + rect.height / 2;
  });
}
function animateLetters(time) {
  frame = 0;
  const step = Math.min(2, (time - (lastTime || time - 16)) / 16);
  lastTime = time;
  let moving = false;
  letters.forEach(letter => {
    let tx = 0, ty = 0, ta = 0;
    if (pointer && !paused && !motionPreference.matches) {
      const dx = letter.cx - pointer.x;
      const dy = letter.cy - pointer.y;
      const distance = Math.hypot(dx, dy);
      const force = Math.max(0, 1 - distance / proximityRadius);
      if (force) {
        tx = (dx / (distance || 1) || .35) * 42 * force;
        ty = (dy / (distance || 1) || -1) * 32 * force;
        ta = (dx < 0 ? -24 : 24) * force;
      }
    }
    letter.vx = (letter.vx + (tx - letter.x) * .13 * step) * Math.pow(.73, step);
    letter.vy = (letter.vy + (ty - letter.y) * .13 * step) * Math.pow(.73, step);
    letter.va = (letter.va + (ta - letter.angle) * .13 * step) * Math.pow(.73, step);
    letter.x += letter.vx * step;
    letter.y += letter.vy * step;
    letter.angle += letter.va * step;
    const active = Math.abs(letter.x) + Math.abs(letter.y) + Math.abs(letter.angle) + Math.abs(letter.vx) + Math.abs(letter.vy) + Math.abs(letter.va) > .12;
    if (active) {
      letter.element.style.transform = `translate(${letter.x}px, ${letter.y}px) rotate(${letter.angle}deg)`;
      moving = true;
    } else {
      letter.x = letter.y = letter.angle = letter.vx = letter.vy = letter.va = 0;
      letter.element.style.transform = '';
    }
  });
  if (moving) frame = requestAnimationFrame(animateLetters);
  else lastTime = 0;
}
function startLetters() {
  if (!frame && !paused && !motionPreference.matches) frame = requestAnimationFrame(animateLetters);
}
measureLetters();
window.addEventListener('resize', measureLetters);
if (document.fonts) document.fonts.ready.then(measureLetters);
// Respond before the mouse reaches the name itself.
const proximityRadius = 170;
document.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse' || paused || motionPreference.matches) return;
  const x = event.pageX, y = event.pageY;
  const nearby = letters.some(letter => Math.hypot(letter.cx - x, letter.cy - y) < proximityRadius);
  if (nearby) {
    pointer = {x, y};
    startLetters();
  } else if (pointer) {
    pointer = null;
    startLetters();
  }
}, {passive: true});
function releasePointer() {
  if (!pointer) return;
  pointer = null;
  startLetters();
}
document.addEventListener('pointerout', event => {
  if (!event.relatedTarget) releasePointer();
});
window.addEventListener('blur', releasePointer);
window.addEventListener('scroll', releasePointer, {passive: true});
nameButton.addEventListener('click', () => {
  if (paused || motionPreference.matches) return;
  pointer = null;
  letters.forEach((letter, index) => {
    window.setTimeout(() => {
      if (paused || motionPreference.matches) return;
      letter.vy = -11 - (index % 4) * 2;
      letter.va = index % 2 ? 6 : -6;
      startLetters();
    }, index * 22);
  });
});
document.addEventListener('motionchange', () => {
  if (paused) {
    pointer = null;
    letters.forEach(letter => {
      letter.x = letter.y = letter.angle = letter.vx = letter.vy = letter.va = 0;
      letter.element.style.transform = '';
    });
  }
});

// A subtle response to pointer position within each service and endorsement card.
document.querySelectorAll('.service-card, .quote').forEach(card => {
  card.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || paused || motionPreference.matches) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--pointer-x', `${(event.clientX-r.left)/r.width*100}%`);
    card.style.setProperty('--pointer-y', `${(event.clientY-r.top)/r.height*100}%`);
  });
  card.addEventListener('pointerleave', () => {
    card.style.removeProperty('--pointer-x'); card.style.removeProperty('--pointer-y');
  });
});

document.querySelectorAll('.discipline-row').forEach(card => {
  card.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || paused || motionPreference.matches) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--pointer-x', ((e.clientX-r.left)/r.width*100)+'%');
    card.style.setProperty('--pointer-y', ((e.clientY-r.top)/r.height*100)+'%');
  });
  card.addEventListener('pointerleave', () => { card.style.removeProperty('--pointer-x'); card.style.removeProperty('--pointer-y'); });
});
// Respond to the pointer with a subtle portrait tilt and a moving highlight.
const about = document.querySelector('.about');
const portrait = document.querySelector('.profile-portrait');
function resetProfileMotion() {
  about.classList.remove('profile-near');
  for (const property of ['--tilt-x', '--tilt-y', '--light-x', '--light-y']) {
    portrait.style.removeProperty(property);
  }
}
document.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse' || paused || motionPreference.matches) return;
  const area = about.getBoundingClientRect();
  const margin = 80;
  if (event.clientX < area.left - margin || event.clientX > area.right + margin ||
      event.clientY < area.top - margin || event.clientY > area.bottom + margin) {
    if (about.classList.contains('profile-near')) resetProfileMotion();
    return;
  }
  about.classList.add('profile-near');
  const rect = portrait.getBoundingClientRect();
  const clamp = value => Math.max(0, Math.min(1, value));
  const x = clamp((event.clientX - rect.left) / rect.width);
  const y = clamp((event.clientY - rect.top) / rect.height);
  portrait.style.setProperty('--tilt-x', `${(0.5 - y) * 8}deg`);
  portrait.style.setProperty('--tilt-y', `${(x - 0.5) * 8}deg`);
  portrait.style.setProperty('--light-x', `${x * 100}%`);
  portrait.style.setProperty('--light-y', `${y * 100}%`);
}, {passive: true});
document.addEventListener('pointerout', event => {
  if (!event.relatedTarget) resetProfileMotion();
});
window.addEventListener('scroll', resetProfileMotion, {passive: true});
window.addEventListener('blur', resetProfileMotion);
document.addEventListener('motionchange', resetProfileMotion);
motionPreference.addEventListener('change', resetProfileMotion);
