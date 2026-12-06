# Silfredo Núñez — Portfolio

Static portfolio (plain HTML + CSS + vanilla JS). No build step, ready for GitHub Pages.

## Structure

```
index.html      ← Home: Hero, About, Clients, Projects, Decks, Contact
projects.html   ← All projects
decks.html      ← All decks
assets/css/styles.css   ← design tokens at the top (red #fd392c); one font family: Archivo
assets/css/lenis.css, assets/js/lenis.min.js   ← smooth scrolling (Lenis, self-hosted)
assets/js/main.js       ← clock, mobile menu, smooth scroll, hero parallax, mouse trail, reveal
assets/img/             ← logo.svg, hero.jpg, about.gif, contact-banner.gif, project-01…10, deck-01…10
```

## Quick edits

- **Text**: open the .html file, edit the text between the tags, commit.
- **Hero image**: replace `assets/img/hero.jpg` (same name).
- **About GIF**: replace `assets/img/about.gif`. **Contact banner**: replace `assets/img/contact-banner.gif`.
- **Logo**: replace `assets/img/logo.svg`.
- **Red accent**: change `--red` at the top of `styles.css`.
- **Projects / Decks**: the same cards appear in `index.html` and in `projects.html` / `decks.html`.
  To add one, copy an `<article class="card">…</article>` block in each file you want it in.
- **Menu / footer links**: edit the `<nav>` and `<footer>` in each of the three .html files.

## Contact form

Uses [FormSubmit](https://formsubmit.co) and sends to `hello@silfredo.work`.
The first message sent triggers a one-time activation email to that address: click *Activate*.
After that, every message lands in the inbox.
