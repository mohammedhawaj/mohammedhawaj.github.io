const menu = document.querySelector('.menu');
const nav = document.querySelector('#navigation');
function closeMenu() {
  if (nav.open) nav.close();
  menu.setAttribute('aria-expanded', 'false');
}
menu.addEventListener('click', () => { nav.showModal(); menu.setAttribute('aria-expanded', 'true'); });
document.querySelector('.drawer-close').addEventListener('click', closeMenu);
nav.addEventListener('close', () => menu.setAttribute('aria-expanded', 'false'));
nav.addEventListener('click', event => {
  if (event.target.closest('a')) closeMenu();
  if (event.target !== nav) return;
  const r = nav.getBoundingClientRect();
  if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) closeMenu();
});
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const motionButton = document.querySelector('.motion-toggle');
motionButton.addEventListener('click', () => {
  const paused = document.body.classList.toggle('motion-paused');
  motionButton.setAttribute('aria-pressed', String(paused));
  motionButton.textContent = paused ? 'Resume motion' : 'Pause motion';
  document.dispatchEvent(new CustomEvent('motionchange', {detail: paused}));
});
const wordmark = document.querySelector('.brand-wordmark');
const words = [['Mohammed','Hawaj'], ['Architect'], ['Graphic','Designer']];
let wordIndex = 0;
window.setInterval(() => {
  if (document.hidden || reducedMotion.matches || document.body.classList.contains('motion-paused')) return;
  wordIndex = (wordIndex + 1) % words.length;
  const old = wordmark.querySelector('.wordmark-layer');
  const layer = document.createElement('span');
  layer.className = 'wordmark-layer incoming';
  words[wordIndex].forEach(text => { const line = document.createElement('span'); line.textContent = text; layer.append(line); });
  wordmark.append(layer);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    old?.classList.add('outgoing');
    layer.classList.remove('incoming');
  }));
  window.setTimeout(() => old?.remove(), 420);
}, 1000);
