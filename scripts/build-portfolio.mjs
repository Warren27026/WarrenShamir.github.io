import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = name => readFile(path.join(root, name), 'utf8');
const write = (name, content) => writeFile(path.join(root, name), content, 'utf8');
const projects = JSON.parse(await read('projects.json'));
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
if (new Set(projects.map(project => project.file)).size !== projects.length) {
  throw new Error('Les URL des projets doivent être uniques.');
}
const tags = project => '<ul class="tags" aria-label="Technologies">' + project.tags.map(tag => '<li>' + escape(tag) + '</li>').join('') + '</ul>';
const externalLinks = project => (project.links || []).map(link => {
  const url = new URL(link.url);
  if (url.protocol !== 'https:') throw new Error('Les liens externes doivent utiliser HTTPS.');
  return '<a class="button secondary" href="' + escape(link.url) + '" target="_blank" rel="noopener noreferrer">' + escape(link.label) + '</a>';
}).join('');
const visual = project => project.image
  ? '<img src="' + escape(project.image) + '" alt="Aperçu du projet ' + escape(project.title) + '" width="800" height="450" loading="lazy" decoding="async">'
  : '<div class="project-art art-' + escape(project.category) + '" aria-hidden="true"><span>' + escape(project.mark || '{ data }') + '</span><small>' + escape(project.note || 'EXPLORER · ANALYSER · COMPRENDRE') + '</small></div>';
const demoLink = project => {
  if (!project.demo) return '';
  const url = new URL(project.demo.url);
  if (url.protocol !== 'https:') throw new Error('Les interfaces doivent utiliser HTTPS.');
  return '<a class="button primary demo-link" href="' + escape(project.demo.url) + '" target="_blank" rel="noopener noreferrer" aria-label="' + escape(project.demo.label + ' — ' + project.title + ' (nouvel onglet)') + '">' + escape(project.demo.label) + '</a>';
};
const cards = projects.map(project => '<article class="project-card" data-category="' + escape(project.category) + '"><a class="project-visual" href="' + escape(project.file) + '" tabindex="-1" aria-hidden="true">' + visual(project) + '</a><div class="project-content"><p class="eyebrow">' + escape(project.label) + '</p><h3><a href="' + escape(project.file) + '">' + escape(project.title) + '</a></h3><p>' + escape(project.description) + '</p>' + tags(project) + '<div class="project-card-actions"><a class="text-link" href="' + escape(project.file) + '" aria-label="Découvrir le projet ' + escape(project.title) + '">Découvrir le projet</a>' + demoLink(project) + '</div></div></article>').join('\n');

let index = await read('index.html');
const gridPattern = /<div class="project-grid">[\s\S]*?<\/div><\/section>/;
if (!gridPattern.test(index)) throw new Error('Grille projets introuvable.');
index = index.replace(gridPattern, '<div class="project-grid">' + cards + '</div></section>');
index = index.replace(/(<p id="project-count"[^>]*>)[^<]*/, '$1' + projects.length + ' projets');
if (!index.includes('data-filter="xr"')) {
  index = index.replace('<button type="button" data-filter="software" aria-pressed="false">Logiciel</button>', '<button type="button" data-filter="software" aria-pressed="false">Logiciel</button><button type="button" data-filter="xr" aria-pressed="false">AR & VR</button>');
}
await write('index.html', index);

// Réutiliser la navigation et le pied de page communs, sans toucher au design.
const template = await read('firmfactor.html');
const prefix = template.slice(0, template.indexOf('<main id="contenu"'));
const suffix = template.slice(template.lastIndexOf('<footer'));
for (const project of projects) {
  if (!/^[a-z0-9_-]+\.html$/.test(project.file)) throw new Error('Nom de fichier invalide.');
  const head = prefix
    .replace(/<title>[\s\S]*?<\/title>/, '<title>' + escape(project.title) + ' · Warren Shamir</title>')
    .replace(/(<meta name="description" content=")[^"]*"/, '$1' + escape(project.description) + '"')
    .replace(/(<meta property="og:title" content=")[^"]*"/, '$1' + escape(project.title) + ' · Warren Shamir"')
    .replace(/(<meta property="og:description" content=")[^"]*"/, '$1' + escape(project.description) + '"');
  const sections = project.sections.map(section => '<section><h2>' + escape(section.title) + '</h2>' + section.paragraphs.map(text => '<p>' + escape(text) + '</p>').join('') + '</section>').join('');
  const gallery = project.images?.length
    ? '<section class="gallery-section"><h2>Aperçus du projet</h2><p>Ouvrez une image pour la consulter en taille réelle.</p><div class="gallery">' + project.images.map((image, i) => '<a href="' + escape(image) + '" target="_blank" rel="noopener noreferrer"><img src="' + escape(image) + '" alt="' + escape(project.title) + ' — aperçu ' + (i + 1) + '" width="1200" height="700" loading="lazy" decoding="async"></a>').join('') + '</div></section>'
    : '';
  const links = externalLinks(project);
  const html = head + '<main id="contenu" class="wrap project-page"><a class="text-link" href="index.html#projets">Tous les projets</a><div class="project-heading"><p class="eyebrow">' + escape(project.label) + '</p><h1>' + escape(project.title) + '<span class="accent">.</span></h1><p class="hero-intro">' + escape(project.description) + '</p>' + tags(project) + ((links || project.demo) ? '<div class="actions">' + demoLink(project) + links + '</div>' + (project.demo?.note ? '<p class="demo-note">' + escape(project.demo.note) + '</p>' : '') : '') + '</div><div class="case-layout"><div class="case-content">' + sections + '</div><aside class="case-aside"><p class="eyebrow">TECHNOLOGIES</p>' + tags(project) + '<hr><p>Un projet du portfolio de<br><strong>Warren Shamir Betchem</strong></p><a class="text-link" href="index.html#contact">Échanger sur ce projet</a></aside></div>' + gallery + '<div class="case-bottom"><a class="button secondary" href="index.html#projets">Explorer les autres projets</a><a class="text-link" href="index.html#contact">Me contacter</a></div></main>' + suffix;
  await write(project.file, html);
}
console.log(projects.length + ' projets et leurs fiches générés.');
