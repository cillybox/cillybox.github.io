# The cilly website

The landing page and the docs for [cilly](https://github.com/cillybox/cilly), served by GitHub Pages at https://cillybox.github.io. Plain HTML, CSS and JavaScript, with no build step and nothing loaded from other sites. It's kept apart from cilly, so a clone of cilly holds only the code.

```
./
  index.html        the landing page, one self-contained file exported from the design
  tour.mp4, .webm   the tour video on the landing page, and tour-poster.jpg its first frame
  favicon.png
  cursors/          the pixel cursors the docs use
  docs/
    index.html      the docs page: top bar, sidebar, page, "On this page", search
    docs.css        all the docs' styles, with the colors and fonts at the top
    docs.js         shows the Markdown pages in the browser
    nav.md          the sidebar: its groups and the pages in them
    pages/*.md      one Markdown file per page
    icons/          16 px pixel icons
    fonts/          the fonts, with their licenses (FONTS.md)
    README.md       what a page can use
```

## Publishing

GitHub Pages serves this repository's `main` branch as it is, and `.nojekyll` keeps it from changing anything. A push to `main` is live within a minute or two.

## Previewing

Browsers don't load the Markdown pages from `file://`. In this folder, run `python3 -m http.server` and open `http://localhost:8000/docs/`.

## Adding a docs page

1. Create `docs/pages/my-page.md`, starting with `# Title`.
2. Add `- [My page](my-page.md)` under a group in `docs/nav.md`.

`docs/README.md` has what a page can use. `CONFIG` at the top of `docs.js` names cilly's repository, for the GitHub links and "Report an issue", and this one, for "Edit this page".

## The landing page

`index.html` is exported from the design as one file. Edit the design and export it again rather than editing the file. The export bundles its own fonts: Jersey 25, IBM Plex Mono, Pixelify Sans, Silkscreen, Geist and Geist Mono, all under the SIL Open Font License.
