// ============================================================
//  THEME PALETTES
// ============================================================
//  Each theme defines colors and atmospheric flags for a level.
//  Identical structure to the original template's THEMES object.
//
//  Colors are stored as hex strings for HTML/CSS use, and as
//  Phaser-compatible numbers (0xRRGGBB) for canvas drawing.
// ============================================================

const THEMES = {
  rainforest_dawn: {
    sky: ['#f4a261', '#e76f51', '#7a3a2a'],
    ground: 0x4a3520,
    groundTop: 0x6a5030,
    accent: 0xc9a23a,
    dust: 0xf4c842,
    stars: false
  },
  rainforest: {
    sky: ['#7fb069', '#4a8b3a', '#1a3c2a'],
    ground: 0x2a1f0a,
    groundTop: 0x4a3520,
    accent: 0x7fb069,
    dust: 0xa8d49a,
    stars: false
  },
  deep_forest: {
    sky: ['#1a3c2a', '#0d2818', '#050f0a'],
    ground: 0x1a0f08,
    groundTop: 0x2e2010,
    accent: 0xa8c97d,
    dust: 0x7fb069,
    stars: true,
    fog: true
  },
  ballcourt: {
    sky: ['#e8c878', '#c9a23a', '#7a5a30'],
    ground: 0xa08654,
    groundTop: 0xc9a76b,
    accent: 0xc0392b,
    dust: 0xf5e6c8,
    stars: false,
    stone: true
  },
  coast: {
    sky: ['#a8c8e8', '#5d8aae', '#2e4a6a'],
    ground: 0x3a4a5a,
    groundTop: 0x6a8aae,
    accent: 0xd4b88a,
    dust: 0xcfe6f2,
    stars: false,
    water: true
  },
  ruins: {
    sky: ['#5a3a2a', '#2a1a14', '#0a0505'],
    ground: 0x1a0a05,
    groundTop: 0x3a2010,
    accent: 0x7a1a13,
    dust: 0x888888,
    stars: true,
    fog: true,
    somber: true
  }
};
