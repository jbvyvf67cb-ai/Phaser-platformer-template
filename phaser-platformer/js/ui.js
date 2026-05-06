// ============================================================
//  UI OVERLAYS
// ============================================================
//  All title screens, chapter intros, quizzes, and victory screens
//  are HTML overlays — same approach as the original template.
//
//  Phaser handles the gameplay; HTML/CSS handles the menus.
//  This separation keeps text crisp on mobile and avoids
//  re-implementing layout in Phaser's UI primitives.
// ============================================================

const UI = {
  // Show one overlay, hide the others
  show(overlayId) {
    document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden'));
    const el = document.getElementById(overlayId);
    if (el) el.classList.remove('hidden');
  },

  hideAll() {
    document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden'));
  },

  // Update HUD chapter, hp, ammo
  updateHud(chapterNum, chapterTitle, hp, maxHp, ammo) {
    document.getElementById('hud').classList.remove('hidden');
    document.getElementById('hud-chapter').textContent =
      `Chapter ${chapterNum}: ${chapterTitle}`;
    let hearts = '';
    for (let i = 0; i < maxHp; i++) hearts += i < hp ? '♥' : '♡';
    document.getElementById('hud-hp').textContent = hearts;
    document.getElementById('hud-ammo').textContent = ammo;
  },

  hideHud() {
    document.getElementById('hud').classList.add('hidden');
  },

  // Show touch controls only on touch devices
  setupTouchControls() {
    const isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
    if (isTouch) {
      document.getElementById('touch-controls').classList.remove('hidden');
    }
  },

  // Show chapter intro overlay with correct content
  showChapterIntro(chapter, onContinue) {
    document.getElementById('chapter-num').textContent = `CHAPTER ${chapter.num}`;
    document.getElementById('chapter-title').textContent = chapter.title;
    document.getElementById('chapter-subtitle').textContent = chapter.subtitle;
    document.getElementById('chapter-intro').textContent = chapter.intro;
    document.getElementById('btn-chapter-go').onclick = () => {
      this.hideAll();
      onContinue();
    };
    this.show('overlay-chapter');
  },

  // Show a quiz question (gate or boss)
  // payload: { isBoss, qData, sourceLabel }
  // onAnswer(isCorrect): callback after they click an answer + then continue
  showQuiz(payload, onContinue) {
    const { isBoss, qData, sourceLabel, bossName, questionIdx, totalQuestions } = payload;

    if (isBoss) {
      document.getElementById('quiz-label').textContent = `BOSS — ${bossName}`;
      document.getElementById('quiz-source').textContent =
        `Question ${questionIdx + 1} of ${totalQuestions}`;
    } else {
      document.getElementById('quiz-label').textContent = 'GATE QUESTION';
      document.getElementById('quiz-source').textContent = sourceLabel;
    }

    document.getElementById('quiz-question').textContent = qData.q;

    const ansContainer = document.getElementById('quiz-answers');
    ansContainer.innerHTML = '';

    let answered = false;

    qData.a.forEach((answer, i) => {
      const btn = document.createElement('button');
      btn.className = 'answer-btn';
      btn.textContent = String.fromCharCode(65 + i) + ') ' + answer;
      btn.onclick = () => {
        if (answered) return;
        answered = true;
        const isCorrect = i === qData.correct;

        // Visual feedback on buttons
        Array.from(ansContainer.children).forEach((b, idx) => {
          b.disabled = true;
          if (idx === qData.correct) b.classList.add('correct');
          else if (idx === i) b.classList.add('wrong');
        });

        // Show explanation
        const fb = document.getElementById('quiz-feedback');
        fb.classList.remove('hidden');
        fb.innerHTML = (isCorrect ? '✓ <b>Correct!</b><br>' : '✗ <b>Not quite.</b><br>')
          + qData.explain;

        // Show continue button
        const continueBtn = document.getElementById('btn-quiz-continue');
        continueBtn.classList.remove('hidden');
        continueBtn.onclick = () => {
          this.hideAll();
          onContinue(isCorrect);
        };
      };
      ansContainer.appendChild(btn);
    });

    document.getElementById('quiz-feedback').classList.add('hidden');
    document.getElementById('btn-quiz-continue').classList.add('hidden');

    this.show('overlay-quiz');
  },

  showVictory(chapter, isLast, onContinue) {
    document.getElementById('victory-label').textContent =
      isLast ? 'GAME COMPLETE' : `CHAPTER ${chapter.num} COMPLETE`;
    document.getElementById('victory-title').textContent =
      isLast ? 'You did it!' : `${chapter.title} cleared!`;
    document.getElementById('victory-text').textContent =
      isLast
        ? `You've defeated every guardian and learned every lesson. Well done.`
        : `You've defeated ${chapter.bossName} and uncovered ${chapter.bossQuestions.length} truths.`;

    document.getElementById('btn-victory-continue').textContent =
      isLast ? 'PLAY AGAIN' : 'NEXT CHAPTER';
    document.getElementById('btn-victory-continue').onclick = () => {
      this.hideAll();
      onContinue();
    };

    this.hideHud();
    this.show('overlay-victory');
  },

  showGameOver(onRetry) {
    document.getElementById('btn-retry').onclick = () => {
      this.hideAll();
      onRetry();
    };
    this.hideHud();
    this.show('overlay-gameover');
  }
};
