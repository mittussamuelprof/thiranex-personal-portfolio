const toggle = document.querySelector('#toggle');
const nav = document.querySelector('nav');
const results = document.querySelector('#results');
document.querySelector('#profile').href = document.querySelector('[data-leetcode]').href;

function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
}
toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    toggle.focus();
  }
});

function highlightSection() {
  for (const link of nav.querySelectorAll('a')) {
    if (link.hash === (location.hash || '#home')) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('hashchange', highlightSection);
highlightSection();

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function projectLink(label, value) {
  if (!URL.canParse(value)) return null;
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password) return null;
  if (label === 'GitHub' && url.hostname !== 'github.com') return null;
  const link = element('a', label + ' ↗');
  link.href = url.href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return link;
}

function projectCard(project) {
  const card = element('article');
  const status = element('span', project.status, 'status');
  if (project.status === 'In progress') status.classList.add('active');
  card.append(status, element('h3', project.title), element('p', project.description));
  const tags = element('div', null, 'tags');
  for (const name of project.technologies) tags.append(element('span', name));
  if (tags.childElementCount) card.append(tags);

  const links = element('div', null, 'links');
  const github = projectLink('GitHub', project.github_url);
  const demo = projectLink('Live demo', project.live_demo_url);
  if (github) links.append(github);
  if (demo) links.append(demo);
  if (links.childElementCount) card.append(links);
  return card;
}

async function loadProjects() {
  results.textContent = 'Loading projects…';
  try {
    const response = await fetch('/api/projects', { signal: AbortSignal.timeout(20000) });
    if (!response.ok) throw new Error();
    const projects = await response.json();
    if (!Array.isArray(projects)) throw new Error();
    results.replaceChildren(...projects.map(projectCard));
    if (!projects.length) results.textContent = 'No projects to display yet.';
  } catch {
    const message = element('p', 'Projects could not be loaded. ');
    const retry = element('button', 'Try again');
    retry.addEventListener('click', loadProjects);
    message.append(retry);
    results.replaceChildren(message);
  }
}
loadProjects();
