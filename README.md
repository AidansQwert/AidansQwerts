# Kays — Personal Portfolio

A small, static portfolio for [kays.my.id](https://kays.my.id/), built with plain HTML, CSS, and JavaScript. No build step or package manager required.

## What’s here

- `index.html` — English portfolio home page and project showcase.
- `style.css` — the core visual system, responsive layout, and motion.
- `polish.css` — progressive visual details layered over the core styles.
- `script.js` — saved accent themes, accessible reveal animations, scroll progress, and live public GitHub repositories.
- `404.html` — matching custom not-found page.
- `robots.txt` and `sitemap.xml` — basic search-engine discovery for the custom domain.

## Run locally

Open `index.html` in a browser, or serve the folder over HTTP:

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000`. The project cards use GitHub’s public API, so they need an internet connection; the rest of the page works without a backend.

## Edit the profile

Update the text and contact links in `index.html`. The GitHub username is set in `script.js` as `USER`. Theme color tokens and reduced-motion behavior are in `style.css` and `polish.css`.

The site honors the visitor’s reduced-motion preference and stores their selected accent theme locally in the browser.
