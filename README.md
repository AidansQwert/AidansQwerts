# Kays — Personal Portfolio

A small, static portfolio for [kays.my.id](https://kays.my.id/), built with plain HTML, CSS, and JavaScript. No build step or package manager required.

## What’s here

- `index.html` — English portfolio home page, project discovery tools, and theme controls.
- `style.css` — core visual system, responsive layout, and motion.
- `polish.css` — progressive visual details and responsive project filters.
- `script.js` — saved accent themes, accessible reveal animations, scroll progress, live GitHub projects, and search/filter/show-more controls.
- `copy-guard.js` / `copy-guard.css` — deter casual text selection, long-press selection, and copying while leaving form controls usable.
- `404.html` — matching custom not-found page.
- `robots.txt` and `sitemap.xml` — basic search-engine discovery for the custom domain.

## Run locally

Open `index.html` in a browser, or serve the folder over HTTP:

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000`. Project cards use GitHub’s public API, so they need an internet connection; the rest of the page works without a backend.

## Notes

The project list can be searched by name, description, or language, filtered by language, and expanded with “Show more”. Press `/` to focus the project search. Accent theme preference is stored locally, and animations respect the visitor’s reduced-motion preference.

The copy guard only deters casual copying in the page UI. It is not a security or content-protection mechanism: visitors can still inspect source code or use browser tools. The repository and its source files remain public.
