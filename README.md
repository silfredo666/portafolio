# Silfredo Núñez — Portfolio

Static portfolio (plain HTML + CSS + vanilla JS). No build step, ready for GitHub Pages.

## Structure

```
index.html            ← Home
projects/index.html   ← All projects      (+ projects/<slug>.html, one per project)
decks/index.html      ← All decks          (+ decks/<slug>.html, one per deck)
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

## Decks (one page per deck, SEO-ready)

Each deck has its own page: `decks/<slug>.html` (title, description, keywords, structured data and sitemap entry are
already inside). Slides are in `assets/decks/<slug>/01.jpg, 02.jpg…`, a `cover.jpg`, and small hover images in `p/`.
`assets/decks-data.js` lists every deck (title, description, slide count, hover images) and feeds the cards and
"More decks". The SEO keywords of each deck are inside its own `deck-<slug>.html` (`<meta name="keywords">`,
JSON-LD). `sitemap.xml` and `robots.txt` assume the domain https://silfredo.work.
To add a deck: copy an existing `decks/<slug>.html`, change the slug, texts and keywords, add its images and an entry in
`assets/decks-data.js`, and add the page to `sitemap.xml`.

## Projects

Each project has a page `projects/<slug>.html` and its images in `assets/projects/<slug>/` (01.jpg…, `cover.jpg`, and small
`t/` images for the Home mouse trail). `assets/projects-data.js` lists every project with a `date`: the Projects page, the
Home list and the Home mouse trail are all ordered by that date, newest first, so a new project shows up first by itself.
To add one: add its images, an entry in `assets/projects-data.js` with its date, and its page (copy an existing
`projects/<slug>.html`); add the page to `sitemap.xml`.

## Languages (EN / ESP)

The HTML is written in English. `assets/i18n-es.js` holds the Spanish version: each line is `"exact English text": "texto en español"`.
`assets/i18n.js` switches the page when someone presses EN or ESP (the choice is remembered). If a text has no Spanish line it
stays in English, so after adding or editing any text, add its Spanish line (the key must match the English text exactly).
