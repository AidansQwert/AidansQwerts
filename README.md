# Kays — Personal Portfolio

A small, static portfolio for [kays.my.id](https://kays.my.id/), built with plain HTML, CSS, and JavaScript. No build step or package manager required.

## What’s here

- `index.html` — English portfolio home page, project discovery tools, GitHub stats, and contact actions.
- `style.css` — core visual system, responsive layout, and motion.
- `polish.css` — progressive details, responsive project filters, and profile-stat styling.
- `script.js` — themes, reveal animations, live GitHub projects and profile stats, search/filter/sort/show-more, clipboard email action, and local Jakarta clock.
- `copy-guard.js` / `copy-guard.css` — deter casual text selection and copying while leaving controls usable.
- `404.html` — matching custom not-found page.
- `robots.txt` and `sitemap.xml` — basic search-engine discovery for the custom domain.

## Run locally

```sh
python3 -m http.server 8000
```

Visit `http://localhost:8000`. Project cards and GitHub profile stats use GitHub’s public API, so they need an internet connection; the rest of the site works without a backend.

## Features

Search repositories by name, description, or language; filter by language; sort by latest update, stars, or name; and progressively show more. Press `/` to focus project search. Theme choice is saved locally, the footer shows current Jakarta time, and the contact section includes a copy-email button.

The copy guard only deters casual copying in the page UI. It is not a security or content-protection mechanism: visitors can still inspect source code or use browser tools. The repository and its source files remain public.
