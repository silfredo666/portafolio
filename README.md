# Silfredo Núñez — Portfolio

Static portfolio (plain HTML + CSS + vanilla JS). No build step, ready for GitHub Pages.

## Structure

```
index.html      ← Home: Hero, About, Clients, Projects, Decks, Contact
projects.html   ← All projects
decks.html      ← All decks
(styles are inline in each .html file, inside the <style> tag)

assets/js/main.js       ← clock, mobile menu, smooth scroll, hero parallax, mouse trail, reveal
assets/img/             ← logo.svg, hero.jpg, about.gif, contact-banner.gif, project-01…10, deck-01…10
```

## Quick edits

- **Text**: open the .html file, edit the text between the tags, commit.
- **Hero image**: replace `assets/img/hero.jpg` (same name).
- **About GIF**: replace `assets/img/about.gif`. **Contact banner**: replace `assets/img/contact-banner.gif`.
- **Logo**: replace `assets/img/logo.svg`.
- **Styles / red accent**: CSS lives inside the `<style>` tag at the top of each .html file. The red is `--red`; change it in all three files.
- **Projects / Decks**: the same cards appear in `index.html` and in `projects.html` / `decks.html`.
  To add one, copy an `<article class="card">…</article>` block in each file you want it in.
- **Menu / footer links**: edit the `<nav>` and `<footer>` in each of the three .html files.

## Contact form

Uses [FormSubmit](https://formsubmit.co) and sends to `hello@silfredo.work`.
The first message sent triggers a one-time activation email to that address: click *Activate*.
After that, every message lands in the inbox.

## Adding a deck (viewer page)

1. Put the slides in `assets/decks/<slug>/` named `01.jpg`, `02.jpg`… (about 2000 px wide, 16:9).
   Add a `cover.jpg` and, for the hover effect, small copies (about 960 px) in `assets/decks/<slug>/p/`.
2. In `assets/decks-data.js`, fill the entry for that deck: `slug`, `slides` (how many), `preview` (list of the small images), `desc`.
3. Link its card with `deck.html?d=<slug>`. The deck's page is `deck.html?d=<slug>`.
