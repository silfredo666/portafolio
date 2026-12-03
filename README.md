# Silfredo Núñez — Portfolio

Static portfolio website for Silfredo Núñez (Deck Presentations · Brand × Media, Bogotá).
Plain HTML + CSS + vanilla JS. No build step and no dependencies, so it is ready for GitHub Pages.

## Structure

```
index.html                     ← all sections: Hero, About, Clients, Projects, Decks, Contact
assets/css/styles.css          ← design tokens at the top (red #FD392C, ink, paper)
assets/js/main.js              ← clock, mobile menu, sticky hero, mouse trail, reveal on scroll
assets/img/                    ← hero, about, project-01…10, deck-01…10, pomegranate
assets/silfredo-nunez-deck-presentations.pdf   ← full deck, linked from the Decks section
.nojekyll                      ← tells GitHub Pages to serve files as-is
```

## Publish on GitHub Pages

1. Create a new repository (e.g. `silfredo-portfolio`) and upload everything in this folder to the root.
2. Go to **Settings → Pages → Build and deployment**, choose **Deploy from a branch**, select `main` / `/ (root)`, and save.
3. The site goes live at `https://<username>.github.io/silfredo-portfolio/` within a minute or two.
4. Custom domain (optional): add it under **Settings → Pages → Custom domain**, then point your DNS to GitHub.

## Contact form: emails go straight to the inbox

GitHub Pages can't send email by itself, so the form uses [FormSubmit](https://formsubmit.co) (free, no account needed).

1. In `index.html`, replace `hola@silfredonunez.com` with the real email. It appears in the form `action`, the contact links, and the footer.
2. Publish the site and send one test message through the form.
3. FormSubmit sends a **one-time activation email** to that address. Click *Activate*, and every message after that arrives in the inbox.

Tip: after activating, FormSubmit gives you a random alias. You can use it in the `action` URL instead of the visible email to keep the address out of the page source and away from spam bots.

## Interactions

- **Mouse image trail** (hero): deck images appear along the cursor path. This runs on desktop only (mouse/trackpad, ≥1024px). To change which images appear, edit the `data-images` list on the `.trail` element in `index.html`. You can tune `GAP` (distance between images) and `MAX` (images visible at once) in `main.js`.
- **Sticky hero image**: the cover image stays pinned and grows to full width while you scroll. On mobile it's a normal image.
- Everything respects the system's *reduce motion* setting.

## Editing content

- **Projects**: brand × media partnership covers (`project-XX.jpg`).
- **Decks**: inside slides from each deck (`deck-XX.jpg`).
- To add an item, copy an `<article class="card">…</article>` block and change the image, number and title. Add `card--wide` to make a card full width.
- Images: export at about 1280px wide as JPG (around 75% quality) to keep the site fast.

## Placeholders to replace

- Email: `hola@silfredonunez.com`
- LinkedIn / Instagram / Behance URLs (contact section and footer)
- Hours, budget ranges and service options in the form
- Stats (10 decks / 25+ networks)
- The Bogotá image in the contact section. It currently uses the pomegranate from the deck; swap `pomegranate.jpg` for a Bogotá photo.
