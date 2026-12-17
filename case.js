const caseContent = document.querySelector('#case-content');
const projectId = new URLSearchParams(location.search).get('project') || '';
function showCase(data) {
  caseContent.innerHTML = ProjectRenderer.renderCase(data, projectId);
  const project = data.find(p => p.visible !== false && ProjectRenderer.slug(p) === projectId);
  if (project) document.title = `${project.title} — Mohammed Hawaj`;
}
const initial = JSON.parse(document.querySelector('#project-data').textContent);
showCase(initial);
if (location.protocol === 'https:' || location.protocol === 'http:') {
  fetch('./projects.json', {cache: 'no-cache'}).then(response => {
    if (!response.ok) throw Error('Project data unavailable');
    return response.json();
  }).then(data => { if (Array.isArray(data)) showCase(data); }).catch(() => {});
}
