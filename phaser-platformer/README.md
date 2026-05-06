# Phaser Educational Platformer

An educational platformer built on [Phaser 3](https://phaser.io/), ported from a hand-rolled canvas engine. Each chapter teaches a topic through quiz gates that block the player's path and a boss who asks 2–5 questions in a row.

## Run locally

Because Phaser loads JavaScript files via `<script>` tags, you need a tiny local web server to avoid `file://` CORS errors. Easiest options:

```bash
# Python 3
python3 -m http.server 8000

# Node
npx serve .
```

Then open `http://localhost:8000` in a browser.

## Project structure

```
.
├── index.html              Entry point — HTML/CSS, overlays, mounts Phaser
├── js/
│   ├── phaser.min.js       Phaser 3.80 library (bundled for offline use)
│   ├── main.js             Phaser game config + boot
│   ├── chapters.js         Chapter & question data — EDIT THIS for new games
│   ├── themes.js           Color palettes per theme key
│   ├── ui.js               DOM overlay flow (title, intro, quiz, victory)
│   └── scenes/
│       ├── BootScene.js    Generates programmatic textures at startup
│       └── PlayScene.js    Main gameplay scene
├── assets/                 Optional sprite art (currently empty — programmatic art)
└── README.md
```

## Making a new game

1. Edit `js/chapters.js` — replace the CHAPTERS array with your content.
2. (Optional) Edit `index.html` to update the title screen heading and intro.
3. (Optional) Add new themes to `js/themes.js`.
4. Test locally, push to GitHub, GitHub Pages serves it at `username.github.io/repo-name/`.

## Deploy to GitHub Pages

In repo Settings → Pages → Source: "Deploy from a branch" → Branch: `main`, folder: `/ (root)`. Live URL appears within ~30 seconds.

## What this is and isn't

- **Is**: a working platformer engine that turns CHAPTERS data into playable levels with quiz gates and boss fights.
- **Isn't**: a save system, multiplayer, or content-management system. By design — keep the focus on questions.
