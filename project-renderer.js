// Shared by the static build, project pages and Pages CMS content reader.
(function (root) {
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const asset = value => {
    const clean = String(value || '').replace(/^\/+/, '');
    return /^images\/[\p{L}\p{N}_./ -]+$/u.test(clean) && !clean.includes('..') ? escape(clean) : '';
  };
  const slug = project => String(project.slug || project.title || '').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
  const sorted = data => data.filter(p => p.visible !== false && slug(p)).sort((a,b) => (a.order ?? 10) - (b.order ?? 10));
  const url = project => `case.html?project=${encodeURIComponent(slug(project))}`;
  const categoryKey = project => {
    const raw = String(project.category || '').trim().toLowerCase();
    return raw === 'integrated design' || raw === 'interior design' ? 'integrated'
      : raw === 'architecture' || raw === 'visualization' ? 'architecture' : 'graphic';
  };
  const categoryLabel = project => ({graphic:'Graphic Design', architecture:'Architecture', integrated:'Integrated Design'})[categoryKey(project)];
  const paragraphs = text => String(text || '').split(/\n\s*\n/).filter(Boolean).map(p => `<p>${escape(p)}</p>`).join('');
  const arrow = '<svg class="arrow-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 19L19 5M7 5h12v12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function renderProjects(data) {
    return sorted(data).map((p,i) => {
      // Map historical categories without modifying CMS content.
      const category = categoryKey(p);
      const legacyTags = Array.isArray(p.disciplines) ? p.disciplines.filter(t => ['graphic','architecture','integrated'].includes(t)) : [];
      const tags = [...new Set([category, ...legacyTags])];
      const cover = asset(p.cover);
      return `<article class="project" id="project-${i+1}" data-tags="${escape(tags.join(' '))}">
        <a class="project-image" href="${url(p)}" aria-label="View ${escape(p.title)}">${cover ? `<img src="${cover}" alt="${escape(p.title)} cover" width="1200" height="900" loading="lazy" decoding="async">` : '<span class="image-placeholder">Project image pending</span>'}</a>
        <div class="project-info"><p class="project-meta">${escape(categoryLabel(p))} <span> / ${String(i+1).padStart(2,'0')}</span></p>
        <h3><a href="${url(p)}">${escape(p.title)}</a></h3>
        <a class="case-link" href="${url(p)}"><span class="case-arrow">${arrow}</span> View case</a></div></article>`;
    }).join('\n');
  }
  function renderCase(data, id) {
    const projects = sorted(data);
    const index = projects.findIndex(p => slug(p) === id);
    if (index < 0) return '<section class="case-page wrap"><h1>Project not found</h1><p><a href="index.html#work">Return to selected projects</a></p></section>';
    const p = projects[index], cover = asset(p.cover);
    const gallery = (p.gallery || []).map(asset).filter(Boolean).map((src,i) => `<img src="${src}" alt="${escape(p.title)} — image ${i+1}" loading="lazy" decoding="async">`).join('');
    const facts = [['Category',categoryLabel(p)],['Client',p.client],['Year',p.year],['Tools',p.software]].filter(([,v]) => v).map(([k,v]) => `<div><dt>${k}</dt><dd>${escape(v)}</dd></div>`).join('');
    const prev = projects[index-1], next = projects[index+1];
    return `<article class="case-page wrap"><a class="back-link" href="index.html#work">← Selected projects</a>
      <p class="eyebrow">${escape(categoryLabel(p))} / ${String(index+1).padStart(2,'0')}</p><h1>${escape(p.title)}</h1>
      ${cover ? `<img class="case-cover" src="${cover}" alt="${escape(p.title)} cover">` : ''}
      <div class="case-copy"><div><h2>Project overview</h2>${paragraphs(p.description)}${p.concept ? `<h2>Design concept</h2>${paragraphs(p.concept)}` : ''}</div><dl>${facts}</dl></div>
      <div class="gallery">${gallery}</div><nav class="case-navigation" aria-label="More projects">
      ${prev ? `<a href="${url(prev)}">← Previous <strong>${escape(prev.title)}</strong></a>` : '<a href="index.html#work">← All projects</a>'}
      ${next ? `<a href="${url(next)}">Next → <strong>${escape(next.title)}</strong></a>` : ''}</nav></article>`;
  }
  const api = {renderProjects, renderCase, escape, slug};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ProjectRenderer = api;
})(globalThis);
