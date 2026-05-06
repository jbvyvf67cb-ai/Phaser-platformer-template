# Phaser Educational Platformer — Engine Brief

A reusable Phaser 3 platformer engine for turning educational content into a playable game. Multi-file project. Hosted on GitHub Pages. Use this brief alongside the `phaser-platformer/` reference project when starting a new game.

This is the Phaser successor to the canvas-based `Educational_Platformer_Template.html`. Same design philosophy, same content schema, different rendering layer.

---

## Why we moved to Phaser

The hand-rolled canvas engine worked but had three growing pains:

1. **Custom physics** — every new game we'd hit edge cases (slope collision, projectile bouncing, boss attack patterns). Phaser's Arcade Physics handles all of that.
2. **No animation system** — sprite animations, tweens, particle effects all required hand-rolled state machines.
3. **Single-file constraint forced inlined art** — once we wanted real sprite art beyond canvas primitives, the single-file model strained.

We kept what worked (HTML overlays for menus/quizzes, opinionated CHAPTERS schema, theme palettes) and replaced what didn't (custom rendering loop, manual physics, manual scaling).

## What this template is NOT

Same exclusions as the original brief:
- Not multiplayer
- Not a save system (could add `localStorage` later)
- Not a leaderboard
- Not an RPG

Plus one new exclusion: **not single-file**. Phaser games are multi-file by design. They need a local web server or hosted environment to run because browsers block `file://` JS imports.

## Project structure (what every game looks like)

```
my-game/
├── index.html              HTML/CSS/overlays, ~250 lines
├── js/
│   ├── phaser.min.js       Phaser library, ~1.2MB, BUNDLED for offline use
│   ├── main.js             Phaser config + boot, ~30 lines
│   ├── chapters.js         CHAPTERS array — THE ONLY FILE YOU REGULARLY EDIT
│   ├── themes.js           Theme palettes (extend as needed)
│   ├── ui.js               DOM overlay management
│   └── scenes/
│       ├── BootScene.js    Programmatic texture generation at startup
│       └── PlayScene.js    Main gameplay (largest file, ~500 lines)
├── assets/                 Optional sprite/audio files (empty until needed)
└── README.md
```

The reference implementation lives in `phaser-platformer/` in the project. **Copy that whole folder to start a new game.**

## Core design principles (unchanged from original)

1. **Questions block progress, they don't decorate it.** Quiz gates are full-height physics zones the player overlaps.
2. **Wrong answers teach, they don't punish.** The `explain` field shows after every answer, regardless of correctness.
3. **Touch-first, keyboard-also.** Same approach as before — DOM buttons for touch, keyboard for desktop.
4. **Hard topics deserve hard chapters.** Use somber themes (`ruins`, `deep_forest`) for difficult content.

What changed from the original:

5. **Hosted, not airplane-mode-only.** GitHub Pages is the default deployment target. The "save to home screen and play offline" property is preserved by bundling Phaser locally — but we don't promise it works from `file://` anymore.

## Quick start: making a new game

1. Copy `phaser-platformer/` to `new-game-name/`
2. Edit `index.html` — change `<title>` and the title-screen card content
3. Replace the CHAPTERS array in `js/chapters.js` with your content
4. (Optional) Add new themes to `js/themes.js`
5. Run a local server (`python3 -m http.server 8000`) to test
6. Push to GitHub, enable Pages, share the URL

The CHAPTERS schema is **identical** to the original template. If you have a working game in the canvas template, the data array can be copy-pasted with zero changes.

## Schema reference

```js
{
  num:        1,                          // chapter number
  title:      "Chapter Title",
  subtitle:   "Italic tagline",
  intro:      "1-3 sentences of setup",
  theme:      "rainforest",               // see THEMES list
  bossName:   "The XYZ Guardian",
  quizGates:    [ /* 1-3 question objects */ ],
  bossQuestions: [ /* 2-5 question objects */ ]
}
```

A question object:

```js
{
  q:       "The question text",
  a:       ["Option A", "Option B", "Option C", "Option D"],
  correct: 2,                              // 0-based index
  explain: "Why this answer is right. Shown after every answer."
}
```

## Available themes

The reference implementation ships with 6 themes: `rainforest_dawn`, `rainforest`, `deep_forest`, `ballcourt`, `coast`, `ruins`. Add more by extending `js/themes.js`.

Each theme defines:
```js
{
  sky: ['#color1', '#color2', '#color3'],   // 3-stop vertical gradient
  ground: 0xRRGGBB,                          // ground color (Phaser hex number)
  groundTop: 0xRRGGBB,                       // ground top stripe
  accent: 0xRRGGBB,                          // platforms, glow
  dust: 0xRRGGBB,                            // particle color
  stars: bool,                               // add starfield to sky
  fog: bool,                                 // (not yet implemented in Phaser version)
  somber: bool                               // tonal flag for difficult chapters
}
```

## How the Phaser version differs from the canvas version

| Concern | Canvas template | Phaser version |
|---|---|---|
| Rendering | Manual `ctx.fillRect()` calls | Sprite system, programmatic textures via `BootScene` |
| Physics | Hand-rolled gravity/collision | Arcade Physics (`physics.add.collider`) |
| Camera | Manual `cameraX` offset in render | `cameras.main.startFollow(player)` |
| Scene flow | `state.scene` enum + overlay swap | Phaser Scenes (`BootScene`, `PlayScene`); overlays remain DOM |
| Scaling | `fitCanvas()` resize handler | Phaser Scale Manager (`Phaser.Scale.FIT`) |
| Input | Manual keyboard listeners | `cursors = createCursorKeys()` + DOM touch buttons |
| Tweens / animations | Manual lerping in update loop | `tweens.add({ targets, alpha, duration })` |
| Particles | Custom particle array + render | `add.particles(x, y, key, config)` |

The HTML overlay layer (title, chapter intro, quiz, victory) is **unchanged**. Phaser draws gameplay; DOM/CSS handles menus. This separation works really well — text is crisp on mobile, layout is a CSS problem not a game-engine problem, and overlays don't need to know about Phaser at all.

## Tunable physics constants

In `js/scenes/PlayScene.js` at the top, the `PHYSICS` object:

| Constant | Default | Effect |
|---|---|---|
| `GRAVITY` | 1100 | Phaser uses px/s², not per-frame. Higher = snappier falls. |
| `MOVE_MAX` | 280 | Top horizontal speed in px/s |
| `JUMP_POWER` | 520 | Initial jump velocity |
| `DOUBLE_JUMP_POWER` | 460 | Second jump velocity |
| `THROW_VEL_X` | 420 | Projectile horizontal speed |
| `THROW_VEL_Y` | -180 | Projectile initial vertical speed (negative = up) |

**Important conversion note:** the original canvas template used per-frame velocities (e.g. `GRAVITY = 0.7`). Phaser uses per-second velocities. To convert: `phaser_value ≈ canvas_value * 60` for velocities, `* 3600` for accelerations. The defaults above are tuned for the same feel as the canvas version, so don't blindly multiply.

## Level pacing (carries over from original)

| Chapter count | Suggested level width | Boss questions |
|---------------|----------------------|----------------|
| 5 chapters    | 2800 px              | 2–3 per boss   |
| 9 chapters    | 3400 px (default)    | 2–4 per boss   |
| 12+ chapters  | 3000 px (shorter)    | 2 per boss     |

Total game length should target 20–40 minutes of play.

## Common pitfalls when porting/extending

1. **Don't use `localStorage` if you're previewing in a Claude artifact.** Storage APIs work in standalone HTML files but not in artifacts. Most of the time this doesn't matter because the game is hosted on GitHub Pages, but worth knowing if you preview in chat.

2. **Phaser physics bodies don't auto-update size when sprite changes.** If you swap a sprite's texture for one with different dimensions, call `body.setSize(w, h)` explicitly.

3. **Pause physics during quiz overlays.** The PlayScene calls `this.physics.pause()` before showing a quiz and `this.physics.resume()` after. Skipping this means enemies keep walking while the kid is reading the question.

4. **`update()` runs even when overlays are open.** Always check `this.quizOpen` flag at the top of `update()` and bail early.

5. **Procedural textures are the default.** `BootScene` generates textures via Graphics primitives. To use real sprite art, add a `PreloadScene` before `BootScene` and use `this.load.image('player', 'assets/sprites/player.png')`.

6. **Bundled Phaser must be served over HTTP, not opened as a file.** GitHub Pages handles this. Locally, run `python3 -m http.server` first.

## Adding sprite art when ready (mixed approach)

The user chose "mix both" — programmatic primitives for prototyping, real sprites when they elevate the game.

Path of least resistance:
1. Download CC0 sprite assets from [kenney.nl](https://kenney.nl) — game-ready, no attribution required
2. Drop PNGs into `assets/sprites/`
3. In `BootScene.create()`, replace a `make.graphics()` call with `this.load.image('player', 'assets/sprites/player.png')` — but you'll need to move that to a proper `preload()` method
4. Reference the sprite in `PlayScene` by the same key (`'player'`)

**When NOT to switch to sprite art:**
- For prototyping a new chapter — keep primitives until content is locked
- For backgrounds/decorations — Phaser's Graphics API is fine and saves asset bytes
- For boss/enemy variations — programmatic textures parameterize easily by chapter index

## Future variations worth considering for other games

(Same list as the original brief — these are different formats, would need different engines or significant Phaser modifications.)

- **Card-matching memory game** — for vocabulary
- **Top-down adventure with NPCs** — Phaser handles top-down too, but the quiz-gate metaphor needs rethinking
- **Sorting / drag-and-drop puzzle** — Phaser supports drag input natively
- **Trivia gameshow** — overkill for Phaser, just use HTML/CSS
- **Visual novel** — Twine or Ren'Py is a better fit than Phaser
- **Rhythm game** — Phaser can do this; the audio side is the hard part

The platformer format remains the right choice when content has chronological/progressive structure and there are 30+ discrete facts to fill questions.

## What lives in this project's knowledge base

- `Educational_Platformer_Design_Brief.md` — original canvas engine brief (still valid for offline-only games)
- `Educational_Platformer_Template.html` — original canvas template (still valid for quick prototypes)
- `MrBananagram.html` — example custom variant (poetry composition game)
- `Phaser_Engine_Brief.md` — this file
- `phaser-platformer/` — Phaser reference implementation (copy this for new games)

When starting a new game, the question is which template to copy:
- **Canvas template** — fastest path, single file, runs anywhere (including a USB stick), no internet ever required
- **Phaser template** — when the game needs sprite art, complex physics, or sufficient polish to be hosted publicly

For Chetan's son specifically: prototype on canvas, port to Phaser when a game graduates from "fun for our family" to "could share with the class."

---

*Built for Chetan's son. The Phaser version is the upgrade path; the canvas version is still the right tool for many jobs.*
