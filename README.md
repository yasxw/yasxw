# Yasmin's Portfolio

A lightweight personal portfolio for the SITE 1101 course at ADA University. It is a static site published with GitHub Pages: **[https://yasxw.github.io/yasxw/](https://yasxw.github.io/yasxw/)**

## Pages and files

- `index.html` — Home, mathematics profile, personal motto, and project shortcuts.
- `about.html` — Academic profile with expandable honors diplomas and test scores, language proficiencies, technical and collaborative skills, persistent shinobi rank progression, unlockable fact scrolls, and personal interests.
- `projects.html` — Three SITE 1101 project write-ups with photos and YouTube demos.
- `css/style.css` — Shared responsive editorial layout, shinobi image accents, and Crimson & Gold Editorial / Dark Shinobi themes.
- `js/main.js` — Shared theme switcher and cross-page Jutsu Mode game, rank progression, score persistence, and fact unlocks.
- `images/` — Profile and project photos, custom `YG` shinobi favicon (`logo.png`), plus kunai, cursor-size kunai, Akatsuki cloud (`akatsuki.png`), shuriken, and love-symbol decorations.

## Features

- Shared Home, About, and Projects navigation with a custom `YG` favicon and GitHub / pottery Instagram icon links in every footer.
- A `#F7EED3` / `#EFE0A8` parchment-gold and `#3D0C11` / `#7A1622` crimson editorial theme paired with an obsidian `#0D0D0F` Dark Shinobi theme; the selected theme is remembered in the browser.
- The About page displays saved rank progress and unlockable personal fact scrolls for Genin, Chunin, Jonin, and Hokage milestones.
- **Jutsu Mode** is available on every page: catch shuriken and Akatsuki clouds to earn points, trigger centered Rank-Up scroll modals (with auto-pause while reading), unseal fact scrolls, and persist rank progress across pages and browser tabs. Confirmed **Reset Rank** controls on About and in the game HUD clear progress and re-seal every fact scroll.
- Click-to-expand academic credentials include 9th- and 11th-grade honors diplomas, IELTS Academic and SAT results, language proficiencies, and technical skills.
- Project videos open on YouTube in a new tab.
- Supplied kunai, Akatsuki cloud, shuriken, and love-symbol image assets add subtle shinobi accents to the editorial design.
- Responsive layouts, keyboard-visible focus styles, and reduced-motion support.
- No build tools or dependencies are required.

## Run locally

Open `index.html` in a browser, or start a local static server from the project directory, for example:

```sh
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Publish with GitHub Pages

In the repository's **Settings → Pages**, choose the `main` branch and `/ (root)` as the publishing source. The relative page, stylesheet, script, and image links work from the project site's `/yasxw/` path (`https://yasxw.github.io/yasxw/`).

Project descriptions and photos are stored in the `projects.html` markup and `images/` folder.