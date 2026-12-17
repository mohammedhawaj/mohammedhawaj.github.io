// Shared by the static build and the live CMS content reader.
(function (root) {
const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const asset = value => {
  const clean = String(value || '').replace(/^\/+/, '');
  return /^images\/[\w./ -]+$/.test(clean) && !clean.includes('..') ? escape(clean) : '';
};
const paragraphs = text => String(text || '').split(/\n\s*\n/).filter(Boolean).map(p=>`<p>${escape(p)}</p>`).join('');

function renderProjects(data) {
const projects = data.filter(p=>p.visible !== false).sort((a,b)=>(a.order??10)-(b.order??10));
const cards = projects.map((p,i)=>{
  const category = /architecture|interior|visualization/i.test(p.category) ? 'architecture' : 'graphic';
  const selectedTags = Array.isArray(p.disciplines) ? p.disciplines.filter(t=>['architecture','graphic','integrated'].includes(t)) : [];
  const tags = selectedTags.length ? selectedTags : [category];
  const gallery = (p.gallery || []).map(asset).filter(Boolean).map((src,n)=>`<img data-src="${src}" alt="${escape(p.title)} — image ${n+1}" loading="lazy" decoding="async">`).join('');
  return `<article class="project ${i===0?'lead-project':''}" id="project-${i+1}" data-category="${category}" data-tags="${escape(tags.join(' '))}">
    <a class="project-image" href="#case-${i+1}" data-open-case><img src="${asset(p.cover)}" alt="${escape(p.title)} cover" width="1200" height="900" loading="lazy" decoding="async"><span class="image-arrow" aria-hidden="true">↗</span></a>
    <div class="project-meta"><span>${escape(p.category)}</span><span>${escape(p.year)} / ${String(i+1).padStart(2,'0')}</span></div>
    <h3>${escape(p.title)}</h3>
    <details id="case-${i+1}"><summary>View case study <span aria-hidden="true">＋</span></summary>
      <div class="case"><div class="case-copy"><div><h4>Project overview</h4>${paragraphs(p.description)}<h4>Design concept</h4>${paragraphs(p.concept)}</div>
      <dl>${[['Client',p.client],['Year',p.year],['Tools',p.software]].filter(([,v])=>v).map(([k,v])=>`<div><dt>${k}</dt><dd>${escape(v)}</dd></div>`).join('')}</dl></div>
      <div class="gallery">${gallery || '<p>Additional images are not available.</p>'}</div></div>
    </details></article>`;
}).join('\n');

return cards;
}
const api = {renderProjects, escape};
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else root.ProjectRenderer = api;
})(globalThis);
