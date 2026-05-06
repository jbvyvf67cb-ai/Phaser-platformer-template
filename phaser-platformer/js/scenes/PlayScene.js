// ============================================================
//  PLAY SCENE — main gameplay
// ============================================================
//  This is the meat of the port. Compare side-by-side with the
//  original template's update loop, buildLevel, and collision
//  code to see how Phaser replaces hand-rolled systems.
//
//  Phaser gives us for free:
//    - Arcade Physics (gravity, velocity, collision)
//    - Camera with smooth follow
//    - Input keyboard tracking
//    - Tweens / particle emitters
//    - Scene pause/resume (used during quiz overlays)
//
//  We still hand-build:
//    - Quiz gate behavior (overlap → pause → DOM overlay)
//    - Boss flow (multi-question loop)
//    - HP tracking and game-over routing
// ============================================================

// ---- Tunable constants — match the original template ----
const PHYSICS = {
  GRAVITY: 1100,           // Phaser uses px/s^2 (original was per-frame, ~0.7 * 60^2)
  MOVE_MAX: 280,           // px/s
  JUMP_POWER: 520,         // px/s
  DOUBLE_JUMP_POWER: 460,
  FRICTION_AIR: 0.92,
  FRICTION_GROUND: 0.78,
  THROW_VEL_X: 600,           // Faster horizontal — was 420, plopped before reaching anything
  THROW_VEL_Y: -260,          // Stronger initial up-kick — was -180
  THROW_GRAVITY: 600          // Reduced gravity for projectiles only — gives a light arc instead of a sharp drop
};

const GAME_W = 960;
const GAME_H = 540;
const GROUND_Y = GAME_H - 80;

class PlayScene extends Phaser.Scene {
  constructor() {
    super('PlayScene');
  }

  create() {
    // Game state — same fields as original `state` object
    this.chapterIdx = 0;
    this.maxHp = 3;
    this.hp = 3;
    this.invincibleUntil = 0;
    this.doubleJumpsUsed = 0;
    this.canDoubleJump = false;
    this.bossActive = false;
    this.bossDefeated = false;
    this.bossQuestionIdx = 0;

    // Wait for player to dismiss title screen before building anything
    document.getElementById('btn-start').onclick = () => {
      UI.hideAll();
      this.startChapter(0);
    };

    // Set up keyboard once
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keyA = this.input.keyboard.addKey('A');
    this.keyD = this.input.keyboard.addKey('D');
    this.keyW = this.input.keyboard.addKey('W');
    this.keySpace = this.input.keyboard.addKey('SPACE');
    this.keyX = this.input.keyboard.addKey('X');
    this.keyJ = this.input.keyboard.addKey('J');

    // Touch button state — written by event listeners, read in update()
    this.touch = { left: false, right: false, jump: false, jumpEdge: false, throw: false, throwEdge: false };
    this.bindTouchButtons();

    // Track which keys were just pressed this frame (for jump/throw "edge" detection)
    this.prevJump = false;
    this.prevThrow = false;
  }

  bindTouchButtons() {
    const press = (id, prop, edgeProp) => {
      const el = document.getElementById(id);
      const start = (e) => {
        e.preventDefault();
        if (!this.touch[prop] && edgeProp) this.touch[edgeProp] = true;
        this.touch[prop] = true;
        el.classList.add('pressed');
      };
      const end = (e) => {
        e.preventDefault();
        this.touch[prop] = false;
        el.classList.remove('pressed');
      };
      el.addEventListener('touchstart', start, { passive: false });
      el.addEventListener('touchend', end, { passive: false });
      el.addEventListener('touchcancel', end, { passive: false });
      el.addEventListener('mousedown', start);
      el.addEventListener('mouseup', end);
      el.addEventListener('mouseleave', end);
    };
    press('btn-left', 'left');
    press('btn-right', 'right');
    press('btn-jump', 'jump', 'jumpEdge');
    press('btn-throw', 'throw', 'throwEdge');
  }

  // ----------------------------------------------------------
  //  CHAPTER FLOW
  // ----------------------------------------------------------

  startChapter(idx) {
    this.chapterIdx = idx;
    this.hp = this.maxHp;
    const chapter = CHAPTERS[idx];
    UI.showChapterIntro(chapter, () => this.buildLevel(idx));
  }

  // ----------------------------------------------------------
  //  LEVEL CONSTRUCTION (replaces original buildLevel)
  // ----------------------------------------------------------

  buildLevel(idx) {
    const chapter = CHAPTERS[idx];
    const theme = THEMES[chapter.theme] || THEMES.rainforest_dawn;
    this.theme = theme;

    // Clear any leftovers from previous level
    if (this.platforms) this.platforms.clear(true, true);
    if (this.enemies) this.enemies.clear(true, true);
    if (this.projectiles) this.projectiles.clear(true, true);
    if (this.gates) this.gates.forEach(g => g.sprite.destroy());

    // Level dimensions
    this.levelWidth = 3400;

    // Sky background — three-stop gradient drawn into a Graphics object
    if (this.skyGraphics) this.skyGraphics.destroy();
    this.skyGraphics = this.add.graphics();
    this.drawSky(theme);
    this.skyGraphics.setScrollFactor(0); // doesn't move with camera

    // World physics
    this.physics.world.gravity.y = PHYSICS.GRAVITY;
    this.physics.world.setBounds(0, 0, this.levelWidth, GAME_H);

    // Camera
    this.cameras.main.setBounds(0, 0, this.levelWidth, GAME_H);
    this.cameras.main.setBackgroundColor('#1a0f08');

    // Ground — one big static platform across the level width
    this.platforms = this.physics.add.staticGroup();
    const ground = this.add.rectangle(
      this.levelWidth / 2,
      GROUND_Y + (GAME_H - GROUND_Y) / 2,
      this.levelWidth,
      GAME_H - GROUND_Y,
      theme.ground
    );
    this.physics.add.existing(ground, true);
    this.platforms.add(ground);

    // Ground top stripe (visual only, not collidable)
    this.add.rectangle(this.levelWidth / 2, GROUND_Y - 2, this.levelWidth, 4, theme.groundTop);

    // Floating platforms — spaced out to avoid the "feel trapped" issue
    // mentioned in the original design brief
    const platformCount = 7;
    for (let i = 0; i < platformCount; i++) {
      const x = 350 + i * (340 + Math.random() * 120);
      const y = GROUND_Y - 100 - Math.random() * 140;
      const w = 110 + Math.random() * 80;
      const plat = this.add.rectangle(x, y, w, 14, theme.groundTop);
      this.physics.add.existing(plat, true);
      this.platforms.add(plat);
      // Top stripe
      this.add.rectangle(x, y - 8, w, 2, theme.accent);
    }

    // Player
    this.player = this.physics.add.sprite(80, GROUND_Y - 60, 'player');
    this.player.setCollideWorldBounds(true);
    this.player.setMaxVelocity(PHYSICS.MOVE_MAX, 900);
    this.physics.add.collider(this.player, this.platforms);

    // Camera follows player
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);

    // Enemies
    this.enemies = this.physics.add.group();
    const enemyCount = 4 + Math.min(idx, 5);
    for (let i = 0; i < enemyCount; i++) {
      const x = 500 + i * (this.levelWidth - 800) / enemyCount + (Math.random() - 0.5) * 100;
      this.spawnEnemy(x, GROUND_Y - 30);
    }
    this.physics.add.collider(this.enemies, this.platforms);
    this.physics.add.overlap(this.player, this.enemies, this.onPlayerEnemyOverlap, null, this);

    // Projectiles (player throws)
    this.projectiles = this.physics.add.group();
    this.physics.add.collider(this.projectiles, this.platforms, (proj) => {
      // Bounce a bit then die
      proj.setVelocityX(proj.body.velocity.x * 0.5);
    });
    this.physics.add.overlap(this.projectiles, this.enemies, (proj, enemy) => {
      proj.destroy();
      this.killEnemy(enemy);
    });

    // Quiz gates — at 32% and 64% of level width
    this.gates = [];
    chapter.quizGates.forEach((gateData, i) => {
      const fraction = (i + 1) / (chapter.quizGates.length + 1);
      const x = this.levelWidth * fraction;
      this.spawnGate(x, gateData, i);
    });

    // Boss — spawns at the far right
    this.boss = null;
    this.bossDefeated = false;
    this.bossActive = false;
    this.bossQuestionIdx = 0;
    this.bossSpawnX = this.levelWidth - 200;

    // Goal flag — appears after boss is defeated
    this.goal = null;

    // HUD
    UI.updateHud(chapter.num, chapter.title, this.hp, this.maxHp, '∞');
  }

  drawSky(theme) {
    const g = this.skyGraphics;
    g.clear();
    // Three-stop vertical gradient using two filled rectangles
    const [c1, c2, c3] = theme.sky;
    g.fillGradientStyle(
      Phaser.Display.Color.HexStringToColor(c1).color,
      Phaser.Display.Color.HexStringToColor(c1).color,
      Phaser.Display.Color.HexStringToColor(c2).color,
      Phaser.Display.Color.HexStringToColor(c2).color,
      1
    );
    g.fillRect(0, 0, GAME_W, GAME_H * 0.5);
    g.fillGradientStyle(
      Phaser.Display.Color.HexStringToColor(c2).color,
      Phaser.Display.Color.HexStringToColor(c2).color,
      Phaser.Display.Color.HexStringToColor(c3).color,
      Phaser.Display.Color.HexStringToColor(c3).color,
      1
    );
    g.fillRect(0, GAME_H * 0.5, GAME_W, GAME_H * 0.5);

    // Stars if the theme calls for them
    if (theme.stars) {
      g.fillStyle(0xffffff, 0.8);
      for (let i = 0; i < 40; i++) {
        g.fillRect(Math.random() * GAME_W, Math.random() * GAME_H * 0.6, 2, 2);
      }
    }
  }

  spawnEnemy(x, y) {
    const enemy = this.physics.add.sprite(x, y, 'enemy');
    enemy.setBounce(0);
    enemy.setCollideWorldBounds(true);
    enemy.dir = Math.random() < 0.5 ? -1 : 1;
    enemy.speed = 60 + Math.random() * 40;
    enemy.setVelocityX(enemy.dir * enemy.speed);
    this.enemies.add(enemy);
    return enemy;
  }

  spawnGate(x, gateData, gateIdx) {
    // A full-height visual column made of tiled mini-tiles
    const tileSprite = this.add.tileSprite(
      x, GAME_H / 2,
      24, GAME_H,
      'gate-tile'
    );
    // Glowing accent
    const glow = this.add.rectangle(x, GAME_H / 2, 30, GAME_H, 0xf4c842, 0.15);

    // Invisible physics body for collision
    const body = this.add.zone(x, GAME_H / 2, 24, GAME_H);
    this.physics.add.existing(body, false);
    body.body.setAllowGravity(false);
    body.body.setImmovable(true);

    const gate = {
      x, sprite: tileSprite, glow, body,
      data: gateData, idx: gateIdx, solved: false
    };

    this.physics.add.overlap(this.player, body, () => {
      if (!gate.solved) this.openGateQuiz(gate);
    });

    this.gates.push(gate);
  }

  spawnBoss() {
    const x = this.bossSpawnX;
    this.boss = this.physics.add.sprite(x, GROUND_Y - 40, 'boss');
    this.boss.setImmovable(true);
    this.boss.body.setAllowGravity(false);
    this.bossActive = true;

    // Big red banner via DOM would be ideal, but for the port we use Phaser text
    this.bossBanner = this.add.text(GAME_W / 2, 60,
      `⚔ ${CHAPTERS[this.chapterIdx].bossName} ⚔`, {
        fontFamily: 'Georgia',
        fontSize: '28px',
        color: '#e74c3c',
        stroke: '#1a0f08',
        strokeThickness: 4
      }).setOrigin(0.5).setScrollFactor(0);

    this.physics.add.overlap(this.player, this.boss, () => {
      if (this.bossActive && !this.bossQuizOpen) {
        this.openBossQuiz();
      }
    });
  }

  // ----------------------------------------------------------
  //  QUIZ FLOW
  // ----------------------------------------------------------

  openGateQuiz(gate) {
    if (this.quizOpen) return;
    this.quizOpen = true;
    this.physics.pause();
    const chapter = CHAPTERS[this.chapterIdx];

    UI.showQuiz({
      isBoss: false,
      qData: gate.data,
      sourceLabel: `From Chapter ${chapter.num}: ${chapter.title}`
    }, (isCorrect) => {
      this.quizOpen = false;
      this.physics.resume();
      if (isCorrect) {
        this.solveGate(gate);
      } else {
        this.takeDamage(1);
        if (this.hp > 0) {
          // Push player back so they're not still overlapping the gate
          this.player.x = gate.x - 60;
          this.player.setVelocityX(-100);
          this.invincibleUntil = this.time.now + 800;
        }
      }
    });
  }

  solveGate(gate) {
    gate.solved = true;
    // Visual: fade gate out, disable physics body
    this.tweens.add({
      targets: [gate.sprite, gate.glow],
      alpha: 0,
      duration: 400,
      onComplete: () => {
        gate.sprite.destroy();
        gate.glow.destroy();
      }
    });
    gate.body.destroy();
    this.spawnDust(gate.x, GAME_H / 2, 14, this.theme.dust);
  }

  openBossQuiz() {
    if (this.quizOpen) return;
    this.quizOpen = true;
    this.bossQuizOpen = true;
    this.physics.pause();
    const chapter = CHAPTERS[this.chapterIdx];
    const qData = chapter.bossQuestions[this.bossQuestionIdx];

    UI.showQuiz({
      isBoss: true,
      qData,
      bossName: chapter.bossName,
      questionIdx: this.bossQuestionIdx,
      totalQuestions: chapter.bossQuestions.length
    }, (isCorrect) => {
      this.quizOpen = false;
      this.bossQuizOpen = false;
      this.physics.resume();

      if (isCorrect) {
        this.bossQuestionIdx++;
        if (this.bossQuestionIdx >= chapter.bossQuestions.length) {
          this.defeatBoss();
        } else {
          // Brief pause then ask next question
          this.time.delayedCall(600, () => this.openBossQuiz());
        }
      } else {
        this.takeDamage(1);
        if (this.hp > 0) {
          // Push player back from boss
          this.player.x = this.boss.x - 100;
          this.player.setVelocityX(-100);
          this.invincibleUntil = this.time.now + 800;
          // Re-ask same question after a brief pause
          this.time.delayedCall(800, () => this.openBossQuiz());
        }
      }
    });
  }

  defeatBoss() {
    this.bossDefeated = true;
    this.bossActive = false;
    this.spawnDust(this.boss.x, this.boss.y, 30, 0xf4c842);
    this.tweens.add({
      targets: this.boss,
      alpha: 0,
      scaleX: 0,
      scaleY: 0,
      duration: 600,
      onComplete: () => {
        this.boss.destroy();
        this.bossBanner.destroy();
        this.spawnGoalFlag();
      }
    });
  }

  spawnGoalFlag() {
    const x = this.levelWidth - 80;
    this.goal = this.add.rectangle(x, GROUND_Y - 40, 8, 80, 0xf4c842);
    const flag = this.add.triangle(x + 18, GROUND_Y - 70, 0, 0, 24, 8, 0, 16, 0xc0392b);
    this.physics.add.existing(this.goal, true);
    this.physics.add.overlap(this.player, this.goal, () => this.completeChapter());
    // Gentle bobbing animation
    this.tweens.add({ targets: flag, y: flag.y - 4, duration: 800, yoyo: true, repeat: -1 });
  }

  completeChapter() {
    if (this.chapterComplete) return;
    this.chapterComplete = true;
    this.physics.pause();
    const chapter = CHAPTERS[this.chapterIdx];
    const isLast = this.chapterIdx === CHAPTERS.length - 1;
    UI.showVictory(chapter, isLast, () => {
      this.chapterComplete = false;
      if (isLast) {
        this.startChapter(0);
      } else {
        this.startChapter(this.chapterIdx + 1);
      }
    });
  }

  // ----------------------------------------------------------
  //  COMBAT
  // ----------------------------------------------------------

  onPlayerEnemyOverlap(player, enemy) {
    if (this.time.now < this.invincibleUntil) return;
    // Stomp from above
    if (player.body.velocity.y > 50 && (player.y + player.height / 2) - enemy.y < 16) {
      this.killEnemy(enemy);
      player.setVelocityY(-300);
    } else {
      this.takeDamage(1);
    }
  }

  killEnemy(enemy) {
    this.spawnDust(enemy.x, enemy.y, 12, this.theme.dust);
    enemy.destroy();
  }

  takeDamage(amount) {
    if (this.time.now < this.invincibleUntil) return;
    this.hp -= amount;
    this.invincibleUntil = this.time.now + 1000;
    this.cameras.main.flash(150, 255, 80, 80);
    UI.updateHud(
      CHAPTERS[this.chapterIdx].num,
      CHAPTERS[this.chapterIdx].title,
      this.hp, this.maxHp, '∞'
    );
    if (this.hp <= 0) {
      this.gameOver();
    }
  }

  gameOver() {
    this.physics.pause();
    UI.showGameOver(() => this.startChapter(this.chapterIdx));
  }

  // ----------------------------------------------------------
  //  PARTICLES
  // ----------------------------------------------------------

  spawnDust(x, y, count, color) {
    // One-shot burst using Phaser's particle system
    const emitter = this.add.particles(x, y, 'particle', {
      speed: { min: 60, max: 180 },
      angle: { min: 0, max: 360 },
      scale: { start: 1.5, end: 0 },
      lifespan: 600,
      tint: color,
      gravityY: 200,
      quantity: count,
      emitting: false
    });
    emitter.explode(count);
    this.time.delayedCall(800, () => emitter.destroy());
  }

  // ----------------------------------------------------------
  //  PER-FRAME UPDATE
  // ----------------------------------------------------------

  update(time, delta) {
    if (!this.player || this.quizOpen || this.chapterComplete) return;

    // ---- Read inputs ----
    const left = this.cursors.left.isDown || this.keyA.isDown || this.touch.left;
    const right = this.cursors.right.isDown || this.keyD.isDown || this.touch.right;
    const jumpHeld = this.cursors.up.isDown || this.cursors.space.isDown
                  || this.keyW.isDown || this.keySpace.isDown || this.touch.jump;
    const throwHeld = this.keyX.isDown || this.keyJ.isDown || this.touch.throw;

    // ---- Edge detection (was-pressed-this-frame) ----
    const jumpEdge = (jumpHeld && !this.prevJump) || this.touch.jumpEdge;
    const throwEdge = (throwHeld && !this.prevThrow) || this.touch.throwEdge;
    this.prevJump = jumpHeld;
    this.prevThrow = throwHeld;
    this.touch.jumpEdge = false;
    this.touch.throwEdge = false;

    // ---- Horizontal movement ----
    if (left) {
      this.player.setVelocityX(-PHYSICS.MOVE_MAX);
      this.player.flipX = true;
    } else if (right) {
      this.player.setVelocityX(PHYSICS.MOVE_MAX);
      this.player.flipX = false;
    } else {
      // Friction
      this.player.setVelocityX(this.player.body.velocity.x * 0.85);
    }

    // ---- Jump (with double-jump) ----
    const onGround = this.player.body.blocked.down || this.player.body.touching.down;
    if (onGround) {
      this.canDoubleJump = true;
    }
    if (jumpEdge) {
      if (onGround) {
        this.player.setVelocityY(-PHYSICS.JUMP_POWER);
      } else if (this.canDoubleJump) {
        this.player.setVelocityY(-PHYSICS.DOUBLE_JUMP_POWER);
        this.canDoubleJump = false;
        this.spawnDust(this.player.x, this.player.y + 18, 6, 0xffffff);
      }
    }

    // ---- Throw projectile ----
    if (throwEdge && (!this.lastThrow || time - this.lastThrow > 300)) {
      this.lastThrow = time;
      const dir = this.player.flipX ? -1 : 1;
      const proj = this.physics.add.sprite(
        this.player.x + dir * 16,
        this.player.y - 4,
        'projectile'
      );
      proj.setVelocity(dir * PHYSICS.THROW_VEL_X, PHYSICS.THROW_VEL_Y);
      // Per-projectile gravity (lighter than world gravity, so it floats in a light arc
      // instead of plummeting). Override is necessary because world gravity is tuned
      // for the player, who needs snappy fall behavior.
      proj.body.setAllowGravity(false);
      proj.body.setGravityY(PHYSICS.THROW_GRAVITY);
      proj.body.setAllowGravity(true);
      // Visual: rotate projectile while flying for a satisfying spin
      this.tweens.add({
        targets: proj,
        angle: dir * 360,
        duration: 500,
        repeat: -1
      });
      this.projectiles.add(proj);
      // Auto-destroy after 2 seconds
      this.time.delayedCall(2000, () => { if (proj.active) proj.destroy(); });
    }

    // ---- Enemy patrol logic (turn at edges) ----
    this.enemies.children.each(enemy => {
      // Flip direction at world edges
      if (enemy.body.blocked.left) { enemy.dir = 1; enemy.flipX = false; }
      else if (enemy.body.blocked.right) { enemy.dir = -1; enemy.flipX = true; }
      enemy.setVelocityX(enemy.dir * enemy.speed);
      // Hit flash from invincibility timeout
      enemy.setTint(0xffffff);
    });

    // ---- Spawn boss when player gets close to its X position ----
    if (!this.boss && !this.bossDefeated && this.player.x > this.bossSpawnX - 400) {
      this.spawnBoss();
    }

    // ---- Player flicker when invincible ----
    if (time < this.invincibleUntil) {
      this.player.alpha = 0.4 + 0.3 * Math.sin(time * 0.04);
    } else {
      this.player.alpha = 1;
    }
  }
}
