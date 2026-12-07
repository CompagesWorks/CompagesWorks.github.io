// Discord and other link previews don't run JS, so each page gets a static copy of its meta tags.
// Run `node share.js` after changing projects/projects.js or adding a post.
const fs = require('fs');
const vm = require('vm');

const site = 'https://compagesworks.github.io/';
const { projects } = vm.runInNewContext(fs.readFileSync('projects/projects.js', 'utf8') + ';({ projects })');

const front = text => {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  return Object.fromEntries((m ? m[1].split(/\r?\n/) : []).map(l => l.match(/^(\w+):\s*(.*)$/)).filter(Boolean)
    .map(([, k, v]) => [k, v.replace(/^["']|["']$/g, '')]));
};
const blogs = {};
for (const [id, p] of Object.entries(projects)) {
  const dir = `projects/${id}/blog/`;
  if (!fs.existsSync(dir)) continue;
  p.blog = blogs[id] = fs.readdirSync(dir).filter(f => f.endsWith('.md')).map(f => {
    const meta = front(fs.readFileSync(dir + f, 'utf8'));
    const slug = f.slice(0, -3);
    const post = { slug, title: meta.title || slug, summary: meta.summary || meta.date || '', date: meta.date || '' };
    if (meta.cover) post.cover = meta.cover;
    if (meta.tags) post.tags = meta.tags.replace(/^\[|\]$/g, '').split(',').map(t => t.trim()).filter(Boolean);
    return post;
  }).sort((a, b) => b.date.localeCompare(a.date));
}
fs.writeFileSync('projects/blog.js', Object.entries(blogs).map(([id, list]) => `projects[${JSON.stringify(id)}].blog = ${JSON.stringify(list, null, 2)};\n`).join(''));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const intro = file => {
  const line = (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '').split(/\r?\n/).find(l => /^[A-Za-z0-9]/.test(l));
  return line && line.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_`]/g, '');
};

const page = (out, target, title, description, image, large) => {
  fs.writeFileSync(out, `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="theme-color" content="#c3ff00">
  <meta property="og:site_name" content="Compages Works">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:image" content="${esc(site + image)}">
  <meta property="og:url" content="${esc(site + out)}">
  <meta name="twitter:card" content="${large ? 'summary_large_image' : 'summary'}">
  <link rel="canonical" href="${esc(site + target)}">
  <meta http-equiv="refresh" content="0; url=${esc('/' + target)}">
</head>
<body><a href="${esc('/' + target)}">${esc(title)}</a></body>
</html>
`);
  return out;
};

const written = [];
for (const [id, p] of Object.entries(projects)) {
  const dir = `projects/${id}/`;
  written.push(page(`${dir}index.html`, `project.html?p=${id}`, p.name, intro(`${dir}about.md`) || p.name, p.logo, false));
  for (const [list, query] of [['changelog', '&changelog'], ['posts', ''], ['blog', '&news']]) {
    for (const post of p[list] || []) {
      const description = (list !== 'changelog' && post.summary) || intro(`${dir}${list}/${post.slug}.md`) || post.summary || p.name;
      written.push(page(`${dir}${list}/${post.slug}.html`, `project.html?p=${id}${query}&post=${post.slug}`, post.title.includes(p.name) ? post.title : `${post.title} · ${p.name}`, description, post.cover || p.logo, !!post.cover));
    }
  }
}

console.assert(front('---\ntitle: "A: b"\ntags: [x, y]\n---\n# A').title === 'A: b');
console.assert(esc('"<a&b>"') === '&quot;&lt;a&amp;b&gt;&quot;');
console.assert(written.every(f => fs.readFileSync(f, 'utf8').includes('og:title')));
console.log(written.join('\n'));
