// Regenerate index.html for static search content and local file previews.
const fs = require('node:fs');
const path = require('node:path');
const {renderProjects, escape} = require('./project-renderer.js');
const read = name => fs.readFileSync(path.join(__dirname,name),'utf8');
const data = JSON.parse(read('projects.json'));
const cards = renderProjects(data);
const quotes = JSON.parse(read('endorsements.json')).map(q=>`<figure class="quote"><blockquote>${escape(q.quote)}</blockquote><figcaption><strong>${escape(q.name)}</strong><span>${escape(q.role)}</span></figcaption></figure>`).join('\n');
const template = read('page-template.html');
const json = JSON.stringify(data).replace(/</g,'\\u003c');
fs.writeFileSync(path.join(__dirname,'index.html'),template.replace('{{PROJECTS}}',cards).replace('{{PROJECT_DATA}}',json).replace('{{QUOTES}}',quotes));
const header = template.match(/<header[\s\S]*?<\/header>/)[0].replace('href="#work" data-select="integrated"','href="index.html?filter=integrated#work" data-select="integrated"').replace(/href="#([^"]+)"/g, (_, id) => {
  const filter = {'graphic-design':'graphic',architecture:'architecture'}[id];
  return `href="index.html${filter ? '?filter='+filter+'#work' : '#'+id}"`;
});
fs.writeFileSync(path.join(__dirname,'case.html'),read('case-template.html').replace('{{HEADER}}',header).replace('{{PROJECT_DATA}}',json));
