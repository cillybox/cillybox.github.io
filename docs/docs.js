// cilly docs: renders Markdown pages from pages/*.md, using nav.md for the sidebar.
// To add a page: write pages/<name>.md (start it with "# Title") and add a line to nav.md.
const CONFIG = {
  repo: 'cillybox/cilly',              // cilly itself: the GitHub links and "Report an issue"
  site: 'cillybox/cillybox.github.io', // this website's own repository: "Edit this page"
  branch: 'main',
  path: 'docs',                        // where this folder lives in the website's repository
};

const $ = s => document.querySelector(s);
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slugify = s => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/&\w+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const icon = name => `<span class="ico" style="--i:url(icons/${name.replace(/[^\w-]/g, '')}.png)"></span>`;
const gh = CONFIG.repo ? 'https://github.com/' + CONFIG.repo : 'https://github.com/';

let NAV = [], FLAT = [], cache = {}, current = null, searchIndex = null, sel = 0;

// ---------- Markdown ----------
function href(h) {
  const m = h.match(/^([\w-]+)\.md(?:#([\w-]+))?$/);
  if (m) return '#' + m[1] + (m[2] ? '/' + m[2] : '');
  if (/^(https?:\/\/|#|\.{0,2}\/|mailto:)/.test(h)) return h;
  return '#';
}
function inline(t) {
  t = esc(t);
  const codes = [];
  t = t.replace(/`([^`]+)`/g, (_, c) => (codes.push(c), '\u0000' + (codes.length - 1) + '\u0000'));
  t = t.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, a, s) => `<img alt="${a}" src="${/^(https?:|\.{0,2}\/)/.test(s) ? s : 'pages/' + s}">`);
  t = t.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, l, h) => { const u = href(h); return `<a href="${u}"${/^https?:/.test(u) ? ' target="_blank" rel="noopener"' : ''}>${l}</a>`; });
  t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  t = t.replace(/(^|[\s(])[*_]([^*_\s][^*_]*)[*_](?=[\s).,;:!?]|$)/g, '$1<em>$2</em>');
  return t.replace(/\u0000(\d+)\u0000/g, (_, i) => '<code>' + codes[i] + '</code>');
}
const corners = '<span class="c tl"></span><span class="c tr"></span><span class="c bl"></span><span class="c br"></span>';
function fence(lang, lines) {
  if (lang === 'diagram') {
    const rows = lines.map(l => '<div>' + esc(l).replace(/[▶◀]/g, g => `<span class="ar"><i>${g}</i></span>`).replace(/[▲▼]/g, g => `<span class="ar">${g}</span>`) + '</div>');
    return `<div class="card diagram">${corners}<pre><div>${rows.join('')}</div></pre></div>`;
  }
  if (lang === 'cards') {
    const items = lines.filter(l => l.trim()).map(l => {
      const m = l.match(/^-\s*(?:@([\w-]+)\s+)?\[([^\]]+)\]\(([^)]+)\):?\s*(.*)$/);
      if (!m) return '';
      return `<a class="card" href="${href(m[3])}">${corners}<span class="t">${icon(m[1] || 'file-file')}${esc(m[2])}<em>→</em></span><span class="d">${inline(m[4])}</span></a>`;
    });
    return `<div class="cards">${items.join('')}</div>`;
  }
  const body = lines.map(l => { let h = esc(l); h = h.replace(/^(\$ )/, '<span class="cm">$1</span>'); if (/^(bash|sh|shell|console)?$/.test(lang)) h = h.replace(/(\s#.*)$/, '<span class="cm">$1</span>'); return h; }).join('\n');
  return `<div class="code"><div class="h"><span>${esc(lang || 'text')}</span><button data-copy>${icon('action-copy')}<span>Copy</span></button></div><pre>${body}</pre></div>`;
}
function render(md) {
  const L = md.replace(/\r/g, '').split('\n'); const out = []; const heads = [];
  let i = 0;
  const isBlock = l => /^(#{1,3}\s|```|>|\s*[-*]\s|\s*\d+\.\s|\||---\s*$)/.test(l);
  while (i < L.length) {
    const l = L[i];
    if (!l.trim()) { i++; continue; }
    let m;
    if ((m = l.match(/^```\s*([\w-]*)/))) { const lang = m[1]; const buf = []; i++; while (i < L.length && !/^```/.test(L[i])) buf.push(L[i++]); i++; out.push(fence(lang, buf)); continue; }
    if ((m = l.match(/^(#{2,3})\s+(.*)$/))) { const lv = m[1].length, txt = inline(m[2]), id = slugify(m[2]); heads.push({ id, label: m[2].replace(/`/g, ''), sub: lv === 3 }); out.push(`<h${lv} id="${id}">${txt}</h${lv}>`); i++; continue; }
    if (/^---\s*$/.test(l)) { out.push('<hr>'); i++; continue; }
    if (/^>/.test(l)) { const buf = []; while (i < L.length && /^>/.test(L[i])) buf.push(L[i++].replace(/^>\s?/, ''));
      const k = (buf[0] || '').match(/^\[!(NOTE|TIP|WARNING|DANGER)\]\s*(.*)$/i); const kind = k ? k[1].toLowerCase() : 'note';
      const title = k ? (k[2] || { note:'Note', tip:'Tip', warning:'Warning', danger:'Careful' }[kind]) : '';
      const body = (k ? buf.slice(1) : buf).join(' ').trim();
      const img = kind === 'warning' || kind === 'danger' ? 'status-warning' : 'status-check';
      out.push(`<div class="note ${kind}"><img src="icons/${img}.png" alt=""><div>${title ? `<b>${esc(title)}</b>` : ''}<p>${inline(body)}</p></div></div>`); continue; }
    if (/^\|/.test(l) && /^\|?\s*:?-{3,}/.test(L[i + 1] || '')) { const row = r => r.replace(/^\||\|\s*$/g, '').split('|').map(c => c.trim());
      const hd = row(l); i += 2; const rows = []; while (i < L.length && /^\|/.test(L[i])) rows.push(row(L[i++]));
      out.push(`<div class="table"><table><thead><tr>${hd.map(c => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`); continue; }
    if (/^\s*([-*]|\d+\.)\s/.test(l)) { const ol = /^\s*\d+\./.test(l); const items = [];
      while (i < L.length && L[i].trim() && (/^\s*([-*]|\d+\.)\s/.test(L[i]) || /^\s{2,}\S/.test(L[i]))) { if (/^\s*([-*]|\d+\.)\s/.test(L[i])) items.push(L[i].replace(/^\s*([-*]|\d+\.)\s+/, '')); else items[items.length - 1] += ' ' + L[i].trim(); i++; }
      out.push(`<${ol ? 'ol' : 'ul'}>${items.map(t => `<li><span>${inline(t)}</span></li>`).join('')}</${ol ? 'ol' : 'ul'}>`); continue; }
    const buf = []; while (i < L.length && L[i].trim() && !isBlock(L[i])) buf.push(L[i++].trim());
    if (!buf.length) { buf.push(L[i++].trim()); }
    out.push(`<p>${inline(buf.join(' '))}</p>`);
  }
  return { html: out.join('\n'), heads };
}
function parseDoc(raw) {
  let meta = {}, body = raw;
  const fm = raw.match(/^---\n([\s\S]*?)\n---\n?/);
  if (fm) { fm[1].split('\n').forEach(l => { const m = l.match(/^(\w+):\s*(.*)$/); if (m) meta[m[1]] = m[2].replace(/^["']|["']$/g, ''); }); body = raw.slice(fm[0].length); }
  const t = body.match(/^#\s+(.*)$/m); const title = t ? t[1].trim() : '';
  if (t) body = body.replace(t[0], '');
  return { meta, title, body };
}

// ---------- data ----------
async function loadNav() {
  const txt = await (await fetch('nav.md')).text();
  let g = null;
  txt.split('\n').forEach(l => {
    let m;
    if ((m = l.match(/^#+\s+(.*)$/))) { g = { title: m[1].trim(), items: [] }; NAV.push(g); }
    else if ((m = l.match(/^\s*[-*]\s*\[([^\]]+)\]\(([\w-]+)\.md\)/)) && g) g.items.push({ label: m[1], slug: m[2], group: g.title });
  });
  FLAT = NAV.flatMap(x => x.items);
}
async function getPage(slug) {
  if (!cache[slug]) { const r = await fetch('pages/' + slug + '.md'); cache[slug] = r.ok ? await r.text() : null; }
  return cache[slug];
}

// ---------- view ----------
function drawSide() {
  $('#side').innerHTML = NAV.map(g => `<div class="group"><h4>${esc(g.title)}</h4>${g.items.map(it => `<a href="#${it.slug}" data-slug="${it.slug}"${current === it.slug ? ' class="on"' : ''}>${esc(it.label)}</a>`).join('')}</div>`).join('');
}
async function show(slug, anchor) {
  const changed = slug !== current; current = slug;
  const entry = FLAT.find(f => f.slug === slug) || { label: slug, group: '' };
  drawSide(); document.body.classList.remove('menu');
  if (changed) {
    const raw = await getPage(slug);
    if (raw == null) {
      $('#title').textContent = entry.label; $('#eyebrow').textContent = entry.group; $('#lead').hidden = $('#rule').hidden = true; $('#updated').textContent = '';
      $('#content').innerHTML = `<div class="missing"><span style="font:19px var(--pixel);color:var(--text)">This page doesn't exist yet</span><span>Add <code>pages/${esc(slug)}.md</code> to write it.</span></div>`;
      $('#rail').innerHTML = ''; pn(slug); return;
    }
    const doc = parseDoc(raw); const r = render(doc.body);
    document.title = (doc.title || entry.label) + ' · cilly docs';
    $('#title').textContent = doc.title || entry.label; $('#eyebrow').textContent = entry.group;
    $('#lead').textContent = doc.meta.description || ''; $('#lead').hidden = $('#rule').hidden = !doc.meta.description;
    $('#updated').textContent = doc.meta.updated ? 'Updated ' + new Date(doc.meta.updated + 'T12:00:00').toLocaleDateString('en', { month:'short', day:'numeric', year:'numeric' }) : '';
    $('#content').innerHTML = r.html;
    $('#rail').innerHTML = r.heads.length > 1 ? '<span>On this page</span>' + r.heads.map(h => `<a href="#${slug}/${h.id}" data-id="${h.id}"${h.sub ? ' class="sub"' : ''}>${esc(h.label)}</a>`).join('') : '';
    $('#edit').href = CONFIG.site ? `https://github.com/${CONFIG.site}/edit/${CONFIG.branch}/${CONFIG.path}/pages/${slug}.md` : gh;
    $('#issue').href = CONFIG.repo ? `${gh}/issues/new?title=${encodeURIComponent('Docs: ' + (doc.title || entry.label))}` : gh;
    pn(slug);
  }
  if (anchor) { const el = document.getElementById(anchor); if (el) window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 96, behavior: changed ? 'auto' : 'smooth' }); }
  else if (changed) window.scrollTo({ top: 0 });
  spy();
}
function pn(slug) {
  const i = FLAT.findIndex(f => f.slug === slug);
  [['#prev', FLAT[i - 1]], ['#next', FLAT[i + 1]]].forEach(([s, f]) => { const a = $(s); a.classList.toggle('hide', !f); if (f) { a.href = '#' + f.slug; a.querySelector('span').textContent = f.label; } });
}
function spy() {
  const links = [...document.querySelectorAll('#rail a')]; if (!links.length) return;
  let on = links[0];
  links.forEach(a => { const el = document.getElementById(a.dataset.id); if (el && el.getBoundingClientRect().top < 150) on = a; });
  links.forEach(a => a.classList.toggle('on', a === on));
}
function route() {
  const h = decodeURIComponent(location.hash.slice(1));
  const [slug, anchor] = h.split('/');
  show(slug || (FLAT[0] && FLAT[0].slug) || 'introduction', anchor);
}

// ---------- search ----------
async function buildIndex() {
  if (searchIndex) return searchIndex;
  searchIndex = [];
  await Promise.all(FLAT.map(async f => {
    const raw = await getPage(f.slug); if (raw == null) return;
    const doc = parseDoc(raw); const text = doc.body.replace(/```[\s\S]*?```/g, ' ').replace(/[#>*_`|[\]()-]/g, ' ').replace(/\s+/g, ' ');
    searchIndex.push({ slug: f.slug, label: doc.title || f.label, group: f.group, text: (doc.meta.description || '') + ' ' + text });
    render(doc.body).heads.forEach(h => searchIndex.push({ slug: f.slug, anchor: h.id, label: h.label, group: doc.title || f.label, text: '' }));
  }));
  return searchIndex;
}
async function doSearch() {
  const q = $('#q').value.trim().toLowerCase(); const idx = await buildIndex();
  let res = q ? idx.filter(x => x.label.toLowerCase().includes(q) || x.text.toLowerCase().includes(q)) : FLAT.map(f => ({ slug: f.slug, label: f.label, group: f.group, text: '' }));
  res.sort((a, b) => (b.label.toLowerCase().includes(q) ? 1 : 0) - (a.label.toLowerCase().includes(q) ? 1 : 0));
  res = res.slice(0, 10); sel = Math.min(sel, Math.max(0, res.length - 1));
  $('#res').innerHTML = res.length ? res.map((x, i) => {
    let snip = ''; if (q && x.text) { const p = x.text.toLowerCase().indexOf(q); if (p >= 0) snip = (p > 30 ? '…' : '') + x.text.slice(Math.max(0, p - 30), p + 70).trim() + '…'; }
    return `<a href="#${x.slug}${x.anchor ? '/' + x.anchor : ''}"${i === sel ? ' class="on"' : ''}><span><b>${esc(x.label)}</b><small>${esc(x.group)}</small></span>${snip ? `<em>${esc(snip)}</em>` : ''}</a>`;
  }).join('') : `<div class="none">No pages match "${esc(q)}".</div>`;
}
function openSearch() { $('#overlay').hidden = false; $('#q').value = ''; sel = 0; doSearch(); setTimeout(() => $('#q').focus(), 0); }
function closeSearch() { $('#overlay').hidden = true; }

// ---------- events ----------
document.addEventListener('click', e => {
  const c = e.target.closest('[data-copy]');
  if (c) { const t = c.closest('.code').querySelector('pre').textContent.replace(/^\$ /gm, ''); navigator.clipboard && navigator.clipboard.writeText(t);
    c.classList.add('ok'); c.lastChild.textContent = 'Copied'; setTimeout(() => { c.classList.remove('ok'); c.lastChild.textContent = 'Copy'; }, 1500); }
});
$('#copy-page').onclick = () => { const raw = cache[current]; if (raw && navigator.clipboard) navigator.clipboard.writeText(raw); const s = $('#copy-page span:last-child'); s.textContent = 'Copied'; setTimeout(() => s.textContent = 'Copy as Markdown', 1500); };
$('#menu-btn').onclick = () => document.body.classList.add('menu');
$('#scrim').onclick = () => document.body.classList.remove('menu');
$('#search-btn').onclick = openSearch;
$('#overlay').onclick = e => { if (e.target.id === 'overlay') closeSearch(); };
$('#res').onclick = e => { if (e.target.closest('a')) closeSearch(); };
$('#q').oninput = () => { sel = 0; doSearch(); };
$('#q').onkeydown = e => {
  const n = document.querySelectorAll('#res a').length;
  if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(n - 1, sel + 1); doSearch(); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); doSearch(); }
  else if (e.key === 'Enter') { const a = document.querySelectorAll('#res a')[sel]; if (a) { location.hash = a.getAttribute('href'); closeSearch(); } }
};
document.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); }
  else if (e.key === 'Escape') { closeSearch(); document.body.classList.remove('menu'); }
});
addEventListener('scroll', spy, { passive: true });
addEventListener('hashchange', route);
document.querySelectorAll('#gh, .gh').forEach(a => a.href = gh + (a.dataset.gh || ''));

loadNav().then(route).catch(() => { $('#title').textContent = 'Docs need a web server'; $('#content').innerHTML = '<p>Open this folder through GitHub Pages, or run <code>python3 -m http.server</code> in the website folder and visit <code>localhost:8000/docs/</code>.</p>'; });
