# cilly docs

Plain HTML, CSS and JS. Pages are Markdown files, rendered in the browser.

## Add a page
1. Create `pages/my-page.md`. Start it with `# Title`.
2. Add a line to `nav.md` under a group: `- [My page](my-page.md)`.
3. Push. GitHub Pages serves it at `https://cillybox.github.io/docs/#my-page`.

Optional front matter at the very top:
```
---
description: One sentence shown under the title.
updated: 2026-10-18
---
```

## What you can write
- Headings `##` and `###` (they fill "On this page"), paragraphs, **bold**, *italic*, `code`, links, images, lists, tables, `---`.
- Links to other pages: `[Install](install.md)` or `[Install](install.md#build-the-base-image)`.
- Code blocks with a language: ```bash. Lines starting with `$ `, and `# comments` in shell blocks, are dimmed. Copy leaves out the `$ `.
- Notes: `> [!NOTE]`, `> [!TIP]`, `> [!WARNING]` or `> [!DANGER]`, with an optional title after it.
- Link cards: a ```cards block with lines like `- @icon-name [Title](page.md): description`. Icons come from `icons/`.
- Box diagrams: a ```diagram block. Draw it with box characters. The arrows ▶ ◀ ▲ ▼ are kept one character wide.

Raw HTML isn't rendered, on purpose.

Lists don't nest, and a list item can't hold a code block. A list item can run over several lines when each one after the first starts with two spaces.

## Keep it true
Each page says how cilly behaves today, so check it against the code, the README and `docs/guide.md` when you write it. The guide stays the full reference. A page here is the short version, and can link to the guide for the rest.

The writing rules are the repository's, in `.claude/CLAUDE.md`: plain short sentences, sentence case, no em dashes, and `·` only between metadata.

## Settings
At the top of `docs.js`, `repo` is cilly's repository, for the GitHub and "Report an issue" links, and `site` is this website's, for "Edit this page".

## Preview locally
Browsers block loading Markdown from `file://`. In the website's folder, run `python3 -m http.server` and open `localhost:8000/docs/`.
