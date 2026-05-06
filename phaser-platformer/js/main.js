// ============================================================
//  GAME ENTRY POINT
// ============================================================
//  Phaser 3 game configuration. The Scale Manager handles the
//  responsive canvas scaling that the original template did
//  manually with fitCanvas().
// ============================================================

const config = {
  type: Phaser.AUTO,                          // Use WebGL if available, else Canvas
  parent: 'game-container',                   // Inject canvas into this DOM element
  width: 960,
  height: 540,
  backgroundColor: '#1a0f08',
  pixelArt: true,                             // Crisp scaling, no blurring
  scale: {
    mode: Phaser.Scale.FIT,                   // Maintain aspect ratio
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 0 },                      // Set per-scene; world gravity is set in PlayScene
      debug: false                            // Flip to true to see hitboxes
    }
  },
  scene: [BootScene, PlayScene]
};

// Show touch controls if applicable
UI.setupTouchControls();

// Boot the game
const game = new Phaser.Game(config);
