// ============================================================
//  BOOT SCENE
// ============================================================
//  Runs once at startup. Generates all programmatic textures
//  (player, enemies, gates, projectiles) using Phaser's Graphics
//  API, so the game can run with zero external image files.
//
//  This is the "canvas primitives" half of the mixed-art approach.
//  When you want real sprite art for a level, you can either:
//    - load it in a PreloadScene before this one, OR
//    - call this.load.image() here and add a real preloader
//
//  For now, everything is drawn from primitives at boot time
//  so the game has zero asset files to manage.
// ============================================================

class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  create() {
    this.makePlayerTexture();
    this.makeEnemyTexture();
    this.makeProjectileTexture();
    this.makeGateTexture();
    this.makeBossTexture();
    this.makeParticleTexture();

    // Hide the loading screen
    document.getElementById('loading').classList.add('hidden');

    // Move on to gameplay (PlayScene waits for the title screen click)
    this.scene.start('PlayScene');
  }

  // Draw a 26x36 player and bake it into a texture called 'player'
  makePlayerTexture() {
    const g = this.make.graphics({ x: 0, y: 0 }, false);
    // Body
    g.fillStyle(0xc9a23a, 1);
    g.fillRect(4, 8, 18, 22);
    // Head
    g.fillStyle(0xf5e6c8, 1);
    g.fillRect(7, 0, 12, 12);
    // Eyes
    g.fillStyle(0x1a0f08, 1);
    g.fillRect(9, 4, 2, 2);
    g.fillRect(15, 4, 2, 2);
    // Legs
    g.fillStyle(0x2e1a0e, 1);
    g.fillRect(5, 30, 6, 6);
    g.fillRect(15, 30, 6, 6);
    g.generateTexture('player', 26, 36);
    g.destroy();
  }

  // Draw a 28x24 jaguar-ish enemy
  makeEnemyTexture() {
    const g = this.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0xc0392b, 1);
    g.fillRect(2, 6, 24, 16);
    // Head
    g.fillStyle(0xa02218, 1);
    g.fillRect(0, 4, 10, 12);
    // Eye
    g.fillStyle(0xf4c842, 1);
    g.fillRect(2, 8, 2, 2);
    // Spots
    g.fillStyle(0x1a0f08, 1);
    g.fillRect(12, 10, 3, 3);
    g.fillRect(18, 14, 3, 3);
    // Legs
    g.fillStyle(0x1a0f08, 1);
    g.fillRect(4, 22, 4, 2);
    g.fillRect(20, 22, 4, 2);
    g.generateTexture('enemy', 28, 24);
    g.destroy();
  }

  // Small throwable projectile (8x8)
  makeProjectileTexture() {
    const g = this.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0xf4c842, 1);
    g.fillCircle(4, 4, 4);
    g.fillStyle(0xc9a23a, 1);
    g.fillCircle(4, 4, 2);
    g.generateTexture('projectile', 8, 8);
    g.destroy();
  }

  // Quiz gate — full-height column with glowing accent
  // We'll generate a small base tile and tile-stretch it in PlayScene
  makeGateTexture() {
    const g = this.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0x7a1a13, 1);
    g.fillRect(0, 0, 20, 20);
    g.fillStyle(0xc0392b, 0.6);
    g.fillRect(2, 0, 16, 20);
    g.fillStyle(0xf4c842, 1);
    g.fillRect(8, 8, 4, 4);
    g.generateTexture('gate-tile', 20, 20);
    g.destroy();
  }

  // Boss — bigger sprite, somewhat ominous
  makeBossTexture() {
    const g = this.make.graphics({ x: 0, y: 0 }, false);
    // Body
    g.fillStyle(0x4a3520, 1);
    g.fillRect(4, 12, 56, 48);
    // Inner darker
    g.fillStyle(0x2e1a0e, 1);
    g.fillRect(8, 16, 48, 40);
    // Glowing eyes
    g.fillStyle(0xf4c842, 1);
    g.fillRect(16, 24, 8, 6);
    g.fillRect(40, 24, 8, 6);
    g.fillStyle(0xc0392b, 1);
    g.fillRect(18, 26, 4, 2);
    g.fillRect(42, 26, 4, 2);
    // Mouth
    g.fillStyle(0x1a0f08, 1);
    g.fillRect(20, 40, 24, 8);
    g.fillStyle(0xc9a23a, 1);
    for (let i = 0; i < 4; i++) {
      g.fillRect(22 + i * 6, 40, 2, 4);
    }
    g.generateTexture('boss', 64, 64);
    g.destroy();
  }

  // 4x4 dust particle
  makeParticleTexture() {
    const g = this.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0xffffff, 1);
    g.fillRect(0, 0, 4, 4);
    g.generateTexture('particle', 4, 4);
    g.destroy();
  }
}
